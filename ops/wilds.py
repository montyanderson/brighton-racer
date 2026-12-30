"""Map additional chalk downland, the allotment gardens and their paths.

Run from the project root with 'python3 ops/wilds.py'. Source is the pair
of local OSM PBFs used by gardens.py. No resident data, contact fields or
garden plot numbers are collected.
"""
from pathlib import Path
from collections import Counter
import math
import json

import osmium
import numpy as np
import shapely as geo

FIELDS = {'allotments', 'nature_reserve', 'heath', 'orchard', 'scrub',
          'meadow', 'grassland', 'grass', 'forest', 'recreation_ground'}
PLOTS = {'allotments', 'orchard'}
HOMES = {'residential', 'detached', 'apartments', 'house', 'flats', 'school'}
CACHE = Path('data/brighton/open-space.json')
FRAME = geo.box(-7750, -6890, 8820, 3660)


def xy(node):
    return (round((node.lon+.1355)*70400, 2), round((50.8262-node.lat)*111240, 2))


def read(name):
    return json.loads(Path(f'src/{name}.json').read_text())


def save(path, contents):
    path.write_text(json.dumps(contents, separators=(',', ':'), ensure_ascii=False)+'\n')


class Collect(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.rows = {}

    def way(self, w):
        if w.id in self.rows or len(w.nodes) < 2 or not w.nodes[0].location.valid():
            return
        x, z = xy(w.nodes[0])
        if not (-7900 < x < 9000 and -7060 < z < 3700):
            return
        tags = w.tags
        area = next((tags.get(k) for k in ('landuse', 'leisure', 'natural')
                     if tags.get(k) in FIELDS), None)
        if area and w.is_closed():
            if tags.get('access') == 'no' and area != 'allotments':
                return
            title = tags.get('name', '') if area in (PLOTS | {'nature_reserve'}) else ''
            item = ('field', area, title)
        elif tags.get('building') and tags['building'] not in HOMES and w.is_closed():
            item = ('shed', tags['building'], '')
        elif tags.get('barrier') in ('fence', 'hedge', 'wall'):
            item = ('bound', tags['barrier'], '')
        elif tags.get('highway') in ('path', 'track', 'footway', 'bridleway'):
            item = ('path', tags['highway'], '')
        else:
            return
        self.rows[w.id] = (*item, [xy(n) for n in w.nodes if n.location.valid()])


def collect():
    if not CACHE.exists():
        features = Collect()
        for region in ('east', 'west'):
            features.apply_file(f'data/brighton/{region}-sussex.osm.pbf', locations=True)
        save(CACHE, list(features.rows.values()))
    return json.loads(CACHE.read_text())


def parts(p):
    if p.geom_type == 'Polygon':
        if p.area > 1.1:
            yield p
    elif hasattr(p, 'geoms'):
        for sub in p.geoms:
            yield from parts(sub)


def points(q):
    return np.round(q.coords[:-1], 1).tolist()


def closest(tree, area):
    return [tree.geometries[i] for i in tree.query(area, predicate='intersects')]



def current():
    inner = read('brighton')
    outer = read('districts')
    excluded = []
    houses = []
    anchors = []
    for city in [inner, outer]:
        for category, poly, *_ in city['land']:
            if len(poly) >= 3 and category != 'sea':
                excluded.append(geo.Polygon(poly).buffer(.14))
        for _, _, payload in city.get('packed', []):
            city['buildings'].extend(b for i, b in json.loads(payload))
        for b in city['buildings']:
            if b and len(b[2]) >= 3:
                houses.append(geo.Polygon(b[2]))
                anchors.append(b[2][0])
    for _, width, poly, *_ in inner['roads']+outer['roads']+read('links')['roads']:
        if len(poly) > 1:
            excluded.append(geo.LineString(poly).buffer(width*.5+1.83, quad_segs=2))
    for _, _, ring, _, _ in read('carparks'):
        excluded.append(geo.Polygon(np.array(ring)*.1).buffer(.27))
    return geo.STRtree(excluded), geo.STRtree(houses), anchors


def measure(polygon):
    # GEOS can report divide-by-zero for parallel calipers even when
    # the chosen envelope is well defined. Validate the winning rectangle.
    with np.errstate(divide='ignore', invalid='ignore'):
        rect = np.array(geo.oriented_envelope(polygon).exterior.coords)[:3]
    if not np.isfinite(rect).all():
        raise ValueError('Missing plot dimensions')
    mid = (rect[0]+rect[2])*.5
    width, depth = np.linalg.norm(np.diff(rect, axis=0), axis=-1)
    a = math.atan2(*(rect[1]-rect[0])[::-1])
    if depth < width:
        width, depth = depth, width
        a += math.pi*.5
    return (*np.round(mid, 2), round(a, 4), round(width, 2), round(depth, 2))


def areas(rows, exclude):
    areas = []
    zones = []
    plots = []
    counts = Counter()
    for role, kind, name, pp in rows:
        if role != 'field' or len(pp) < 4:
            continue
        shp = geo.Polygon(pp).buffer(0).intersection(FRAME)
        if shp.area < 21:
            continue
        for p in parts(shp):
            counts[kind] += 1
            if kind in PLOTS:
                plots.append((kind, p))
            if name:
                zones.append([name, points(p.exterior)])
            areas.append(p)
    # The public grass between the rail, the road and the nature reserve
    # lacks a closed way. Fit a verge to the mapped boundaries and the
    # gravel drive (OSM 904226374). Existing roads and car parks win.
    areas.extend([
        geo.Polygon([(1602,-289), (1660,-316), (1668,-347), (1834,-631),
                     (1921,-668), (1917,-553), (1761,-161), (1712,-91),
                     (1644,-95), (1580,-172)]),
        geo.Polygon([(1572,-181), (1612,-125), (1584,88), (1540,128),
                     (1491,107), (1494,62), (1525,-89)]),
    ])
    print('Open areas:', counts, flush=True)
    # Subtract existing gardens, streams and streets before tiling. Do not
    # ship tiny slivers between slightly different revisions of a feature.
    patches = []
    for p in parts(geo.union_all(areas)):
        cuts = closest(exclude, p)
        diff = p.difference(geo.union_all(cuts)) if cuts else p
        for q in parts(diff):
            if q.area < 23 or q.buffer(-.95).is_empty:
                continue
            for poly in parts(geo.set_precision(q.simplify(.38), .1)):
                if poly.area > 20:
                    patches.append([points(poly.exterior), *[points(h) for h in poly.interiors]])
    return patches, zones, plots



def gardens(rows, plots, houses, anchors):
    # Open agricultural structures and plot edges only. Avoid changing a
    # residential footprint or the appearance of an adjoining street.
    allotment = geo.union_all([p for k, p in plots if k == 'allotments'])
    orchard = geo.union_all([p for k, p in plots if k == 'orchard'])
    borders = geo.union_all([allotment, orchard]).buffer(.92)
    geo.prepare(allotment)
    geo.prepare(borders)
    down = geo.Polygon([(1559,-308), (1863,-682), (2094,-713), (1829,-68), (1681,-89), (1572,-151), (1552,79), (1517,79)])
    sheds = []
    remove = []
    walks = []
    detail = []
    for role, kind, _, pp in rows:
        if role == 'field' or len(pp) < 2:
            continue
        if role == 'shed':
            if len(pp) < 4 or not geo.contains_xy(allotment, *pp[0]):
                continue
            poly = geo.Polygon(pp).buffer(0)
            if not .86 < poly.area < 57 or not allotment.contains(poly):
                continue
            x, z, a, w, d = measure(poly)
            if w < .6 or d > 14 or w*d > poly.area*1.22:
                continue
            clashes = houses.query(poly)
            if any(houses.geometries[i].area > 61 for i in clashes):
                continue
            for i in clashes:
                if houses.geometries[i].intersection(poly).area > .67*poly.area:
                    remove.append(anchors[i])
            sheds.append([x, z, a, w, d, int(kind == 'greenhouse')])
            continue
        if role == 'path' and geo.contains_xy(down, *pp[0]):
            path = np.round(geo.LineString(pp).simplify(.48).coords, 1).tolist()
            detail.append(['walk', path])
            continue
        if not any(geo.contains_xy(borders, *q) for q in pp[::max(1, len(pp)//4)]):
            continue
        line = geo.LineString(pp).intersection(borders)
        if line.length <= 1.35:
            continue
        for edge in geo.get_parts(line):
            if edge.geom_type != 'LineString' or edge.length < 1:
                continue
            path = np.round(edge.simplify(.48).coords, 1).tolist()
            detail.append(['walk' if role == 'path' else kind, path])
            if role == 'path':
                walks.append(edge)


    # Mark beds and fruit trees inside the surveyed plots. Rows and crops
    # are generated scenery, not claims about individual tenancies.
    blocked = geo.union_all(walks).buffer(1.5)
    occupied = geo.union_all([geo.Point(x, z).buffer(.64*d+.28, quad_segs=2)
                              for x, z, a, w, d, _ in sheds])
    room = allotment.buffer(-2.5).difference(blocked).difference(occupied)
    fruit = orchard.buffer(-3).difference(blocked)
    rng = np.random.default_rng(2027)
    beds, trees = [], []
    for kind, patch in plots:
        cell = (room if kind == 'allotments' else fruit).intersection(patch)
        if cell.is_empty or patch.area < 53:
            continue
        geo.prepare(cell)
        x, z, a, width, depth = measure(patch)
        c, s = math.cos(a), math.sin(a)
        for i in np.arange(-width*.5+2.1, width*.5, 8.41 if kind == 'allotments' else 9.21):
            for j in np.arange(-depth*.5+3.2, depth*.5, 9.44):
                u, v = i+rng.uniform(-.92, .92), j+rng.uniform(-.89, .89)
                X, Z = round(x+u*c-v*s, 1), round(z+v*c+u*s, 1)
                if not geo.contains_xy(cell, X, Z):
                    continue
                if kind == 'orchard':
                    trees.append([X, Z])
                elif cell.contains(geo.Point(X, Z).buffer(2.72, quad_segs=2)):
                    beds.append([X, Z, round(a, 3)])
    return dict(sheds=sheds, remove=remove, edges=detail, beds=beds, fruit=trees)


if __name__ == '__main__':
    source = collect()
    excluded, buildings, xy0 = current()
    greens, zones, plots = areas(source, excluded)
    output = gardens(source, plots, buildings, xy0)
    output.update(fields=greens, names=zones)
    save(Path('src/openSpace.json'), output)
    print({k: len(v) for k, v in output.items()})
