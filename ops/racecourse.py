"""Survey Brighton Racecourse in metres, using the local OSM and EA data.

Generate the course guide and width from the mapped grass boundary. Terrain
uses the same OS projection as rooflines.py. The only new elevation samples
are the vertices of the subdivided terrain cells touched by the course.
"""
import bisect
import json
from pathlib import Path

import numpy as np
import osmium
import pyproj
import rasterio
import shapely as geo
from scipy import interpolate
from scipy.ndimage import gaussian_filter, gaussian_filter1d

from rooflines import raster

# Sparse route hints keep the fitted line out of the paddock, runoff and
# side starts. The survey corrects these against each normal cross-section.
HINTS = [
    (3114, -226), (3116, -265), (3132, -350), (3154, -513), (3167, -649),
    (3168, -687), (3160, -713), (3146, -735), (3112, -784), (3028, -870),
    (2982, -907), (2949, -924), (2900, -921), (2705, -899), (2672, -894),
    (2649, -894), (2588, -900), (2539, -911), (2480, -927), (2250, -990),
    (2190, -996), (2157, -995), (2119, -987), (2082, -975), (2045, -951),
    (1999, -898), (1943, -839), (1908, -784), (1828, -667), (1775, -567),
    (1731, -497), (1690, -423), (1671, -388), (1642, -330), (1624.6, -298.4),
    (1605, -245), (1591, -195), (1577, -167), (1567, -97), (1553, 0), (1539, 88),
]
END = np.array(HINTS[34])


class Course(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.areas = {}

    def way(self, way):
        if way.id in (32930024, 904437604, 972013280):
            pts = [(round((q.lon + .1355)*70400, 2), round((50.8262 - q.lat)*111240, 2))
                   for q in way.nodes]
            self.areas[way.id] = geo.Polygon(pts)


def centre(boundary):
    knots, _ = interpolate.splprep(np.array(HINTS).T, s=20)
    length = round(geo.LineString(HINTS).length)
    pts = np.array(interpolate.splev(np.linspace(0, 1, length + 1), knots)).T
    for step in range(3):
        tangents = np.gradient(pts, axis=0)
        tangents /= np.linalg.norm(tangents, axis=1)[:, None]
        normal = np.stack([-tangents[:, 1], tangents[:, 0]], axis=1)
        offsets = np.linspace(-28, 28, 225)
        sample = pts[:, None, :] + offsets[None, :, None]*normal[:, None, :]
        inside = geo.contains_xy(boundary, sample[:, :, 0], sample[:, :, 1])

        def edge(side):
            row = inside[:, 112::side]
            return np.argmax(np.c_[~row, np.ones(len(pts), bool)], axis=1)*.25

        left, right = edge(-1), edge(1)
        mid, width = (right - left)*.5, (right + left)*.5
        if step < 2:
            mid[(width < 6) | (width > 17.2)] = 0
            pts += gaussian_filter1d(mid, 9)[:, None]*normal
            pts = gaussian_filter1d(pts, 6, axis=0, mode='nearest')
    length = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=-1))]
    finish = np.argmin(np.linalg.norm(pts - END, axis=1))
    width = gaussian_filter1d(np.minimum(left, right), 4)
    marks = np.arange(-2472, 377, 4)
    metric = length - length[finish]
    rows = np.array([np.interp(marks, metric, col) for col in [*pts.T, width]]).T
    if rows[:, 2].min() < 6.2:
        raise ValueError('The course boundaries have changed. Check lane widths.')
    return rows.round(2)


def dem(xx, zz):
    grid = pyproj.Transformer.from_crs(4326, 27700, always_xy=True)
    east, north = grid.transform(xx / 70400 - .1355, 50.8262 - zz / 111240)
    result = np.full_like(xx, np.nan, dtype=float)
    for tile in ('TQ3000', 'TQ3005'):
        with raster('elevation', tile) as data:
            i = np.floor(east - data.bounds.left).astype(int)
            j = np.floor(data.bounds.top - north).astype(int)
            keep = (i >= 0) & (i < data.width) & (j >= 0) & (j < data.height)
            if not keep.any():
                continue
            u, v = i[keep], j[keep]
            window = rasterio.windows.Window(u.min(), v.min(), int(np.ptp(u))+1, int(np.ptp(v))+1)
            raw = data.read(1, window=window)
            result[keep] = raw[v - v.min(), u - u.min()] - 10.06
    if not np.isfinite(result).all() or np.min(result) < 20:
        raise ValueError('Incomplete eastern survey')
    return gaussian_filter(result, 1.84)


def terrain(boundary):
    grid = json.loads(Path('src/terrain.json').read_text())
    xs, zs = grid['xs'], grid['zs']
    nodes = {}
    cells = []
    # Add a transition strip outside the rails, picking cells by their
    # footprint. Keep the original adjoining diagonals at all free edges.
    field = boundary.buffer(24)
    geo.prepare(field)
    for j, (z, Z) in enumerate(zip(zs, zs[1:])):
        if Z < -1100 or z > 180:
            continue
        for i, (x, X) in enumerate(zip(xs, xs[1:])):
            if X < 1420 or x > 3290 or not field.intersects(geo.box(x, z, X, Z)):
                continue
            keys = [(u, v) for v in range(z, Z+1, 4) for u in range(x, X+1, 4)]
            for k in keys:
                nodes.setdefault(k, len(nodes))
            cells.append([j*len(xs)+i, [nodes[k] for k in keys]])
    # Sample and filter the original one-metre surface before decimating.
    plane = dem(*np.meshgrid(np.arange(1360, 3341), np.arange(-1190, 240)))
    pts = np.array(list(nodes))
    x, z = pts.T
    heights = plane[z+1190, x-1360]
    distance = geo.distance(geo.points(pts), boundary)
    f = np.clip(1 - distance/22, 0, 1)
    blend = f*f*(3-2*f)
    # Store zero at the border and final absolute centimetres elsewhere.
    def base(u, v):
        i, j = bisect.bisect_right(xs, u)-1, bisect.bisect_right(zs, v)-1
        k = j*len(xs) + i
        values = grid['values']
        a, b = values[k:k+2]
        c, d = values[k+len(xs):k+len(xs)+2]
        t = (u-xs[i])/(xs[i+1]-xs[i])
        s = (v-zs[j])/(zs[j+1]-zs[j])
        if t+s <= 1:
            return a + (b-a)*t + (c-a)*s
        return d + (c-d)*(1-t) + (b-d)*(1-s)

    original = np.array([base(u, v) for u, v in pts])
    y = np.where(blend > 0, np.rint((original+(heights-original)*blend)*100), 0)
    return cells, y.astype(int).tolist()


if __name__ == '__main__':
    collect = Course()
    for region in ('east', 'west'):
        collect.apply_file(f'data/brighton/{region}-sussex.osm.pbf', locations=True)
    if len(collect.areas) != 3:
        raise ValueError('Missing track polygons')
    boundary = geo.union_all(list(collect.areas.values()))
    guide = centre(boundary)
    cells, heights = terrain(boundary)
    data = dict(rail=guide.tolist(), cells=cells, heights=heights)
    Path('src/racecourse.json').write_text(json.dumps(data, separators=(',', ':'))+'\n')
    print(len(guide), 'rail sections,', len(cells), 'refined cells,', np.count_nonzero(heights), 'LiDAR heights')
