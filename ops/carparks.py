"""Rebuild the off-street driving surfaces from the cached Sussex PBFs.

Use osmium and Shapely 2.1+. Only the geometry needed by the game is
published. The optional cache stays in the ignored survey directory.
"""

import itertools
import json
import math
from pathlib import Path

import osmium
from shapely import LineString, Point, Polygon, STRtree, box, prepare, union_all

root = Path("data/brighton")
store = root / "parking" / "aisles.json"
output = Path("src/carparks.json")


class Lots(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.places = {}
        self.aisles = {}
        self.bays = {}

    def way(self, w):
        t = w.tags.get("amenity", "")
        if (
            t not in ("parking", "parking_space")
            and w.tags.get("service") != "parking_aisle"
        ):
            return
        if len(w.nodes) < 2:
            return
        a = w.nodes[0].location
        if not a.valid() or not -0.247 < a.lon < -0.009 or not 50.793 < a.lat < 50.888:
            return
        path = [
            [round((p.lon + 0.1355) * 70400, 2), round((50.8262 - p.lat) * 111240, 2)]
            for p in w.nodes
            if p.location.valid()
        ]
        if len(path) < 2:
            return
        row = {
            k: w.tags[k]
            for k in (
                "capacity",
                "parking",
                "surface",
                "access",
                "highway",
                "service",
                "amenity",
                "layer",
                "building",
                "name",
                "covered",
            )
            if k in w.tags
        }
        target = (
            self.places
            if t == "parking"
            else self.bays
            if t == "parking_space"
            else self.aisles
        )
        target[w.id] = [row, path]


def load():
    if not store.exists():
        store.parent.mkdir(exist_ok=True, parents=True)
        lots = Lots()
        for area in ["west", "east"]:
            lots.apply_file(str(root / (area + "-sussex.osm.pbf")), locations=True)
        store.write_text(json.dumps([lots.places, lots.aisles, lots.bays]))
    return json.loads(store.read_text())


def as_poly(points):
    return Polygon(points).buffer(0)


def nearby(index, clip):
    return [
        index.geometries[i] for i in sorted(index.query(clip, predicate="intersects"))
    ]


def parts(poly):
    return (
        [poly]
        if poly.geom_type == "Polygon"
        else [q for q in getattr(poly, "geoms", []) if q.geom_type == "Polygon"]
    )


def ring(coords):
    return [[round(x * 10), round(z * 10)] for x, z in list(coords)[:-1]]


def survey():
    places, aisles, bays = load()
    lanes = STRtree([LineString(p) for _, p in aisles.values()])
    individual = STRtree([as_poly(p) for _, p in bays.values() if len(p) > 3])
    obstacles = []
    roads = []
    for tile in ["brighton", "districts", "links"]:
        data = json.loads(Path(f"src/{tile}.json").read_text())
        obstacles.extend(
            as_poly(p) for _, _, p, *_ in data.get("buildings", []) if len(p) >= 3
        )
        roads.extend(
            LineString(p).buffer(w / 2 + 0.56, quad_segs=2)
            for _, w, p, *_ in data["roads"]
            if len(p) >= 2
        )
    built = STRtree(obstacles)
    streets = STRtree(roads)
    boundary = box(-7731, -6791, 8800, 3750)
    # The purpose-built leisure area, car park and coach bays have their own
    # textured aprons, stacked levels and collision surfaces.
    marina = Polygon([(1960, 1414), (2228, 1482), (2193, 1654), (1923, 1582)])
    for id, (t, p) in sorted(places.items(), key=lambda pair: int(pair[0])):
        if len(p) < 4 or p[0] != p[-1] or t.get("parking", "surface") != "surface":
            continue
        if (
            t.get("layer", "0") != "0"
            or t.get("covered") == "yes"
            or t.get("building", "no") != "no"
        ):
            continue
        poly = as_poly(p).intersection(boundary).difference(marina)
        if poly.area < 64:
            continue
        obs = nearby(built, poly)
        if obs:
            poly = poly.difference(union_all(obs))
        for site in parts(poly):
            if site.area < 64:
                continue
            site = site.simplify(0.176)
            pad = site.buffer(4)
            paths = nearby(lanes, pad)
            streets_near = nearby(streets, pad)
            bays_near = nearby(individual, site)
            material = (
                1
                if t.get("surface") in {"unpaved", "gravel", "ground"}
                else 2
                if t.get("surface") in {"paved", "concrete", "paving_stones"}
                else 0
            )
            yield int(id), site, paths, streets_near, bays_near, material


def frame(a, b):
    dx, dz = b[0] - a[0], b[1] - a[1]
    length = math.hypot(dx, dz)
    return (length, dx / length, dz / length) if length > 0.05 else (0, 1, 0)


def spaces(poly, paths, roads, bays):
    """Prioritise surveyed bays. Infer rows along mapped parking aisles.
    For smaller car parks, use inward-facing rows along uninterrupted edges.
    Keep a clear approach and leave room beside the entrances.
    """
    claimed = []
    rows = []
    protect = roads + [p.buffer(2.56, quad_segs=2) for p in paths]
    pad = poly.buffer(-0.105, quad_segs=1).difference(union_all(protect))
    prepare(pad)

    def accept(x, z, c, s, step, depth, place=False):
        w = step * 0.5 - 0.026
        d = depth * 0.5 - 0.04
        shape = Polygon(
            [
                (x + c * u - s * v, z + s * u + c * v)
                for u, v in ((-w, -d), (w, -d), (w, d), (-w, d))
            ]
        )
        if not pad.contains(shape):
            return False
        if not place and not poly.covers(Point(x + s * 4.93, z - c * 4.93)):
            return False
        if any(
            abs(x - a) < 6 and abs(z - b) < 6 and rect.intersects(shape)
            for a, b, rect in claimed
        ):
            return False
        claimed.append((x, z, shape))
        return True

    def record(x, z, c, s, n, step, depth):
        rows.append(
            [
                round(x * 10),
                round(z * 10),
                round(math.atan2(s, c) * 1000),
                n,
                round(step * 100),
                round(depth * 100),
            ]
        )

    for shape in bays:
        if not 7 < shape.area < 22:
            continue
        rect = list(shape.minimum_rotated_rectangle.exterior.coords)
        (w, c, s), (d, *_) = sorted([frame(*rect[:2]), frame(*rect[1:3])])
        if not 1.99 < w < 4 or not 4 < d < 6.51:
            continue
        x, z = shape.centroid.coords[0]
        if accept(x, z, c, s, w, d, True):
            record(x, z, c, s, 1, w, d)

    def fill(a, b, offset, trim):
        length, c, s = frame(a, b)
        n = math.floor((length - 2 * trim) / 2.55)
        if n < 2:
            return
        step = min(2.68, (length - 2 * trim) / n)
        gap = 0.5 * (length - (n - 1) * step)
        streak = 0
        for i in range(n):
            x = a[0] + c * (gap + step * i) - s * offset
            z = a[1] + s * (gap + step * i) + c * offset
            if accept(x, z, c, s, step, 4.97):
                if not streak:
                    start = x, z
                streak += 1
            else:
                if streak:
                    record(*start, c, s, streak, step, 4.97)
                streak = 0
        if streak:
            record(*start, c, s, streak, step, 4.97)

    runs = []
    for way in paths:
        segment = way.simplify(0.57)
        for a, b in itertools.pairwise(segment.coords):
            if math.dist(a, b) > 5.8:
                runs.append((math.dist(a, b), a, b))
    for _, a, b in sorted(runs, reverse=True):
        fill(a, b, 5.45, 0.41)
        fill(b, a, 5.45, 0.41)
    # Where there are no mapped aisles, limit estimates to the perimeter.
    # The normal points away from the public aisle towards the back of a bay.
    coords = list(poly.simplify(0.44).exterior.coords)
    edges = sorted(
        ((math.dist(a, b), a, b) for a, b in itertools.pairwise(coords)), reverse=True
    )
    for length, a, b in edges:
        if length < 9.8:
            break
        for start, end in [(a, b), (b, a)]:
            _, c, s = frame(start, end)
            x, z = (start[0] + end[0]) / 2, (start[1] + end[1]) / 2
            if poly.contains(Point(x + s * 8.63, z - c * 8.63)):
                fill(start, end, -2.77, min(2.15, length * 0.155))
    return rows


def build():
    records = []
    for id, site, lanes, roads, bays, kind in survey():
        rows = spaces(site, lanes, roads, bays) if kind != 1 else []
        footprint = ring(site.exterior.coords)
        holes = [ring(q.coords) for q in site.interiors if Polygon(q).area > 1.65]
        records.append([id, kind, footprint, holes, rows])
    output.write_text(json.dumps(records, separators=(",", ":")) + "\n")
    print(
        "Surface polygons",
        len(records),
        "rows",
        sum(len(t[-1]) for t in records),
        "bays",
        sum(r[3] for t in records for r in t[-1]),
        "bytes",
        output.stat().st_size,
    )


if __name__ == "__main__":
    build()
