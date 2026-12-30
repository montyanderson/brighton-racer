"""Measure Brighton's mapped footprints from the 2022 Environment Agency LiDAR.

Requires numpy, rasterio, pyproj, shapely and the tiles fetched by
ops/survey_tiles.py.  Only compact measurements are shipped, never rasters.
Building order is the original Brighton list followed by the outer districts.
"""
from collections import Counter
from pathlib import Path
import json
import math
import zipfile
import numpy as np
import pyproj
import rasterio
import rasterio.features
import shapely as geo
from survey_tiles import DATA, TILES


def raster(name, tile):
    path = DATA / name / (tile + '.zip')
    with zipfile.ZipFile(path) as f:
        member = next(n for n in f.namelist() if n.lower().endswith('.tif'))
    return rasterio.open('zip://' + str(path) + '!' + member)


def estimate(pts, cloud, ground):
    # Use a single local ground datum so a slope under the house cannot
    # masquerade as a sloping roof. Reject low returns and outliers first.
    above = cloud[:, 2] - ground
    valid = (above > 1.8) & (above < 178)
    if np.count_nonzero(valid) < max(5, len(cloud) * .48):
        return 0, 'excluded'
    sample = cloud[valid]
    heights = above[valid]
    ordered = np.sort(heights)
    n = len(ordered)
    low, high, mid = (ordered[int(n * f)] for f in [.14, .86, .56])
    if mid < 2.1 or high > 146:
        return 0, 'excluded'
    top = int(round(10 * min(high + .15, mid + 3.6)))
    if high - low < .71:
        return int(round(mid * 10)) | (1 << 11), 'flat'
    if n < 16 or high - low > 11 or n > 7000:
        return top, 'height'
    # Recover ridge bearing and offset in the building's own coordinate
    # system. Test both main axes, several ridgelines and hipped ends.
    diffs = np.roll(pts, 1, axis=0) - pts
    dx, dz = diffs[np.argmax((diffs**2).sum(axis=1))]
    angle = math.atan2(dz, dx) % math.pi
    cost, encoded, style = .71, top, 'height'
    for axis in (angle, (angle + math.pi / 2) % math.pi):
        bearing = int(round(axis * 256 / math.pi)) % 256
        a = math.pi * bearing / 256
        u, v = math.cos(a), math.sin(a)
        transform = np.array([[u, -v], [v, u]])
        corners = pts @ transform
        origin = corners.min(axis=0)
        span, depth = corners.max(axis=0) - origin
        if not (2.5 < depth < 36 and 2.8 < span < 76):
            continue
        x, z = (sample[:, :2] @ transform - origin).T
        x = np.minimum(x, span - x) / (min(depth, span) / 2)
        z = z / depth
        splits = np.array([.3125, .40625, .5, .59375, .6875])[:, None]
        slope = np.minimum(z / splits, (1 - z) / (1 - splits))
        modes = np.concatenate([slope, np.minimum(slope, x)]).clip(0, 1)
        # Winsorise roof returns to reduce the influence of flues, adjacent
        # taller buildings, tree canopies and side extensions.
        target = heights.clip(low - .44, high + .44)
        delta = modes - modes.mean(axis=1, keepdims=True)
        rise = delta @ (target - target.mean()) / (np.sum(delta*delta, axis=1) + 1e-6)
        eave = target.mean() - modes.mean(axis=1) * rise
        predictions = eave[:, None] + modes * rise[:, None]
        err = np.mean(np.minimum(np.abs(predictions-target), 1.9), axis=1)
        baseline = np.mean(np.minimum(np.abs(target-mid), 1.9))
        loss = err / max(.2, baseline)
        loss[5:] += .036
        i = int(np.argmin(loss))
        if (loss[i] < cost and err[i] < .89 and 2.04 <= eave[i] and
                .8 < rise[i] < min(10, depth * .63) and eave[i] + rise[i] < high + 2.3):
            cost = loss[i]
            peak = int(round(10 * (eave[i] + rise[i])))
            hip = i >= 5
            split = int(splits[i % 5, 0] * 64 - 16)
            encoded = (peak | (int(round(10 * rise[i])) << 11) | (bearing << 18) |
                       (split << 26) | (int(hip) << 31))
            style = 'hip' if hip else 'gable'
    return encoded, style


def calculate():
    buildings = [r[2] for n in ['brighton', 'districts']
                 for r in json.loads(Path('src/' + n + '.json').read_text())['buildings']]
    offsets = np.cumsum([0] + [len(b) for b in buildings])
    xy = np.asarray([p for b in buildings for p in b])
    projector = pyproj.Transformer.from_crs(4326, 27700, always_xy=True)
    east, north = projector.transform(xy[:, 0] / 70400 - .1355, 50.8262 - xy[:, 1] / 111240)
    polygons = geo.polygons(geo.linearrings(np.column_stack([east, north]),
                                          indices=np.repeat(np.arange(len(buildings)), np.diff(offsets))))
    tree = geo.STRtree(polygons)
    output = [0] * len(buildings)
    counts = Counter()
    samples = {}
    for tile in TILES:
        with raster('roofs', tile) as high, raster('elevation', tile) as ground:
            assert high.transform == ground.transform and high.crs.to_epsg() == 27700
            ids = tree.query(geo.box(*high.bounds))
            if not len(ids):
                continue
            # Keep the exact survey grid, with one label per 1 m pixel.
            ids.sort()
            label = rasterio.features.rasterize(((polygons[i].__geo_interface__, int(i+1)) for i in ids),
                                                high.shape, transform=high.transform, dtype='uint32')
            row, col = np.nonzero(label)
            tags = label[row, col] - 1
            del label
            surface = high.read(1)[row, col]
            floor = ground.read(1)[row, col]
            valid = (surface > -30) & (floor > -30) & (surface < 470) & (floor < 350)
            ix = np.flatnonzero(valid)
            ix = ix[np.argsort(tags[ix], kind='stable')]
            lon, lat = projector.transform(high.bounds.left + col[ix] + .5, high.bounds.top - row[ix] - .5,
                                             direction=pyproj.enums.TransformDirection.INVERSE)
            points = np.column_stack([(lon + .1355)*70400, (50.8262 - lat)*111240, surface[ix], floor[ix]])
            border = np.flatnonzero(np.diff(tags[ix])) + 1
            for group in np.split(ix, border):
                if not len(group):
                    continue
                i = int(tags[group[0]])
                samples[i] = samples.get(i, 0) + len(group)
            head = 0
            for stop in np.append(border, len(ix)):
                if head == stop:
                    continue
                i = int(tags[ix[head]])
                cloud = points[head:stop]
                head = stop
                if samples[i] > 2*len(cloud):
                    continue
                if len(cloud) > 12000:
                    cloud = cloud[::len(cloud)//6000]
                fit, kind = estimate(xy[offsets[i]:offsets[i+1]], cloud, float(np.median(cloud[:, 3])))
                if fit:
                    output[i] = fit
                counts[kind] += 1
            del points, row, col, ix
        print(tile, len(ids), dict(counts), flush=True)
    print('Measured', sum(bool(i) for i in output), 'of', len(output), 'footprints')
    assert all(0 <= n < 2**32 for n in output)
    assert sum(bool(i) for i in output) > .84 * len(buildings)
    data = ',\n'.join(','.join(map(str, output[j:j+100])) for j in range(0, len(output), 100))
    Path('src/rooflines.json').write_text('[\n' + data + '\n]\n')


if __name__ == '__main__':
    calculate()
