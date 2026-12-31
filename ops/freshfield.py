"""Fit the Kemp Town cutting from Environment Agency 2022 terrain tile TQ3000.

Run from the checkout root after fetching terrain with survey_tiles.py.
Only the two-metre surface corrections in the game grid are published.
"""
import json
from pathlib import Path

import numpy as np
from pyproj import Transformer
from rasterio.transform import rowcol
from rasterio.windows import Window

from rooflines import raster


def weight(v):
    a = np.clip(v, 0, 1)
    return a * a * (3 - 2 * a)


def main():
    # End on full cells. A zero blend on each outside edge leaves the
    # adjoining unrefined triangle (including its diagonal) unchanged.
    left, right, top, bottom = 832, 976, 224, 384
    x, z = np.meshgrid(np.arange(left, right + 1, 2), np.arange(top, bottom + 1, 2))
    east, north = Transformer.from_crs(4326, 27700, always_xy=True).transform(
        x / 70400 - 0.1355, 50.8262 - z / 111240
    )
    with raster('elevation', 'TQ3000') as terrain:
        rows, cols = rowcol(terrain.transform, east.ravel(), north.ravel())
        rows, cols = np.asarray(rows), np.asarray(cols)
        box = Window.from_slices(
            (rows.min(), rows.max() + 1), (cols.min(), cols.max() + 1)
        )
        raw = terrain.read(1, window=box)
        ground = raw[rows - rows.min(), cols - cols.min()].reshape(x.shape)
    assert 20 < ground.min() < 40 and 50 < ground.max() < 90

    # Align the actual yard floor and bank crest to the game's steeper
    # hillside. The unsmoothed data preserves the old railway cutting.
    a = 0.384
    u = (x - 936.02) * np.cos(a) + (z - 285.78) * np.sin(a)
    v = (z - 285.78) * np.cos(a) - (x - 936.02) * np.sin(a)
    target = 30.55 + (ground - 33.82) * 1.20
    # The gridded DTM rounds off the toe of a retaining wall. Keep a
    # continuous apron in front of the shutter and around the loading dock.
    apron = weight((v + 2.6) / 3.6) * weight((8.8 - u) / 4.3) * weight((u + 53) / 5)
    target += (30.55 - target) * apron
    t = weight((u + 70) / 15) * weight((19 - u) / 9) * weight((v + 31) / 11) * weight((93 - v) / 12)
    t *= weight((x - left) / 16) * weight((right - x) / 16)
    t *= weight((z - top) / 16) * weight((bottom - z) / 16)
    target = np.where(t > 0, np.rint(target * 100), 0).astype(int)
    heights = (target * 256 + np.rint(t * 255).astype(int)).ravel().tolist()
    result = dict(left=left, top=top, right=right, bottom=bottom, values=heights)
    Path('src/freshfield/cutting.json').write_text(
        json.dumps(result, separators=(',', ':')) + '\n'
    )
    print('Cutting', np.count_nonzero(target), 'samples inside', x.size, 'grid points')


if __name__ == '__main__':
    main()
