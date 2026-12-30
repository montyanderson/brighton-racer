"""Build the two 4 x 3 m terrain inserts for the eastern downland.

Run after ops/survey_tiles.py. Uses the elevation product, never the roofs.
Only heights on the game's existing subdivision vertices are shipped.
"""
from pathlib import Path
import json

import numpy as np
import pyproj
import rasterio
from scipy.ndimage import gaussian_filter
from rooflines import raster

grid = pyproj.Transformer.from_crs(4326, 27700, always_xy=True)
bounds = [
    (4592, 1944, 4800, 2124),
    (5024, 2148, 5184, 2400),
]


def section(left, top, right, bottom):
    pad = 6
    x, z = np.meshgrid(np.arange(left - pad, right + pad + 1), np.arange(top - pad, bottom + pad + 1))
    e, n = grid.transform(x / 70400 - .1355, 50.8262 - z / 111240)
    height = np.full_like(x, np.nan, dtype=float)
    for tile in ['TQ3500', 'TQ4000', 'TQ3505', 'TQ4005']:
        with raster('elevation', tile) as f:
            col = np.floor(e - f.bounds.left).astype(int)
            row = np.floor(f.bounds.top - n).astype(int)
            keep = (col >= 0) & (row >= 0) & (col < f.width) & (row < f.height)
            if not keep.any():
                continue
            i, j = col[keep], row[keep]
            window = rasterio.windows.Window(i.min(), j.min(), int(np.ptp(i)) + 1, int(np.ptp(j)) + 1)
            read = f.read(1, window=window)
            height[keep] = read[j - j.min(), i - i.min()] - 10.06
    if not np.isfinite(height).all() or np.min(height) < -10:
        raise ValueError('Incomplete downland survey')
    metres = gaussian_filter(height, 1.74)[pad:-pad:3, pad:-pad:4]
    return dict(left=left, top=top, right=right, bottom=bottom,
                values=np.rint(metres * 100).astype(int).ravel().tolist())


if __name__ == '__main__':
    result = [section(*area) for area in bounds]
    Path('src/downland.json').write_text(json.dumps(result, separators=(',', ':')) + '\n')
    print(sum(len(q['values']) for q in result), 'downland survey points')
