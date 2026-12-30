"""Fit the concrete path and cliff edge to OSM and the 1 m EA terrain model.

Requires the existing Sussex OSM extracts in data/brighton, and the survey
tiles used by ops/terrain.py. Heights are relative to the game's street datum.
"""
import json
import zipfile
from pathlib import Path

import numpy as np
import osmium
import pyproj
import rasterio
from scipy.ndimage import gaussian_filter1d, median_filter

base = Path('data/brighton')
path, cliffs, skate, pools, groynes = [], [], [], [], []
seen = set()


def point(p):
    return round((p.lon + .1355) * 70400, 1), round((50.8262 - p.lat) * 111240, 1)


class Extract(osmium.SimpleHandler):
    def way(self, way):
        if len(way.nodes) < 2 or not way.nodes[0].location.valid() or way.id in seen:
            return
        t = way.tags
        walk = t.get('name') == 'Undercliff Walk'
        cliff = t.get('natural') == 'cliff'
        groyne = t.get('man_made') == 'groyne'
        ramp = t.get('sport') == 'skateboard'
        pool = t.get('leisure') == 'swimming_pool'
        if not any((walk, cliff, groyne, ramp, pool)):
            return
        x, z = point(way.nodes[0])
        seen.add(way.id)
        polygon = [point(p) for p in way.nodes if p.location.valid()]
        if len(polygon) < 2:
            return
        if ramp and -7280 < x < 8064 and -6800 < z < 3700 and not (300 < x < 350 and 390 < z < 430):
            part = t.get('name', '')
            skate.append([part if part in ('quarter pipe', 'crescent quarter pipe', 'half pipe', 'transition', 'deck', 'bowl') else 'park', polygon])
        elif pool and 6500 < x < 6650 and 2700 < z < 2810:
            pools.append(polygon)
        elif 1980 < x < 7730 and 1100 < z < 3500:
            if walk:
                path.extend(polygon)
            elif cliff:
                cliffs.extend(polygon)
            elif groyne:
                groynes.append(polygon)


for region in ['east', 'west']:
    Extract().apply_file(str(base / (region + '-sussex.osm.pbf')), locations=True)
# Export a succession of sections in increasing easting. Limit the curvature
# of the path through the switchback at Rottingdean for the playable surface.
start, step = 3040, 4
columns = np.arange(start, 7080 + step, step)
trail = gaussian_filter1d(np.interp(columns, *zip(*sorted(path))), 1.47)
edge = gaussian_filter1d(np.interp(columns, *zip(*sorted(cliffs))), 1.2)
offsets = np.arange(-38, 6)
x, z = np.meshgrid(columns, offsets)
z = z + trail
e, n = pyproj.Transformer.from_crs(4326, 27700, always_xy=True).transform(x / 70400 - .1355, 50.8262 - z / 111240)
h = np.full(x.shape, np.nan)
for file in (base / 'elevation').glob('TQ*00.zip'):
    name = next(a for a in zipfile.ZipFile(file).namelist() if a.lower().endswith('.tif'))
    with rasterio.open('zip://' + str(file) + '!' + name) as raster:
        i, j = (e - raster.bounds.left).astype(int), (raster.bounds.top - n).astype(int)
        valid = (i >= 0) & (i < raster.width) & (j >= 0) & (j < raster.height)
        if np.any(valid):
            h[valid] = raster.read(1)[j[valid], i[valid]] - 10.06
h[(h < -10) | (h > 100)] = np.nan
for row in h:
    ok = np.isfinite(row)
    row[~ok] = np.interp(columns[~ok], columns[ok], row[ok])
deck = gaussian_filter1d(median_filter(np.median(h[37:41], axis=0), 7).clip(-4.53, -2.3), 3)
run = (trail - edge).clip(10, 23)
top = np.stack([h[(38 - run - i).astype(int), np.arange(len(columns))] for i in (0, 2, 4, 6)])
crest = gaussian_filter1d(median_filter(np.median(top, axis=0), 3), .85)
# At the access gaps the embankment tapers to pedestrian level.
crest = np.maximum(deck + .8, crest)
rows = np.round(np.stack((trail, deck, run, crest), axis=1), 2).tolist()
out = dict(start=start, step=step, rows=rows, groynes=groynes, pools=pools, skate=skate)
assert len(rows) == 1011 and 6700 < max(p[0] for p in path) < 7200
assert len(pools) and len(skate) > 10 and max(crest) > 30
Path('src/foreshore.json').write_text(json.dumps(out, separators=(',', ':'), allow_nan=False))
print(len(rows), 'coast sections,', len(skate), 'skate outlines,', len(groynes), 'groynes')
