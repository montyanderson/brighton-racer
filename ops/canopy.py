"""Build Brighton's streamed tree inventory from council, OSM and LiDAR.

The first and last returns are different in leafy canopies. Test the vertical
spread and neighbourhood support of the returns before accepting a treetop.
Only positions, broad shape, approximate trunk, crown width and height ship.
Requires the GIS stack in docs/city.md and scipy. Run from the checkout root.
"""

import argparse
from collections import Counter, defaultdict
import base64
import json
import math
from pathlib import Path
import struct

import numpy as np
from scipy import ndimage
from scipy.spatial import cKDTree
import pyproj
import shapely as geo

from rooflines import raster
from survey_tiles import DATA, TILES
from tree_inventory import FOLDER, LAYERS

PROJECTION = pyproj.Transformer.from_crs(4326, 27700, always_xy=True)
CACHE = DATA / "canopy"
OUTPUT = Path("src/canopy.json")
X_MIN, X_MAX, Z_MIN, Z_MAX = -7840, 8930, -6950, 3830
RANGES = {
    "00 To 03.5m": (1.85, 3.5),
    "03.5 To 08m": (3.5, 8),
    "08 To 15m": (8, 15),
    "15 To 20m": (15, 20),
    "Over 20m": (20, 27),
}
TRUNK = {
    "0-150mm": 0.1,
    "150-300mm": 0.23,
    "300-450mm": 0.38,
    "450-600mm": 0.52,
    "600-750mm": 0.66,
    "> 750mm": 0.81,
}


def local(positions):
    lon, lat = PROJECTION.transform(
        *positions.T, direction=pyproj.enums.TransformDirection.INVERSE
    )
    return np.column_stack(((lon + 0.1355) * 70400, (50.8262 - lat) * 111240))


def council():
    attributes, pts = [], []
    for name in LAYERS:
        for f in json.loads((FOLDER / (name + ".json")).read_text()):
            if f.get("geometry"):
                pt = f["geometry"]
                pts.append((pt["x"], pt["y"]))
                attributes.append(f["attributes"])
    return local(np.asarray(pts)), attributes


def inside(x, z):
    return (x > X_MIN) & (x < X_MAX) & (z > Z_MIN) & (z < Z_MAX)


def scan(tile):
    """Find rough crowns in 1 m British National Grid cells. Cache offline."""
    path = CACHE / (tile + ".npz")
    if path.exists():
        return np.load(path)["peaks"]
    with (
        raster("crowns", tile) as first,
        raster("roofs", tile) as last,
        raster("elevation", tile) as floor,
    ):
        assert (
            first.transform == last.transform == floor.transform
            and first.crs.to_epsg() == 27700
        )
        xx, yy = PROJECTION.transform(
            [X_MIN / 70400 - 0.1355, X_MAX / 70400 - 0.1355] * 2,
            [50.8262 - Z_MIN / 111240] * 2 + [50.8262 - Z_MAX / 111240] * 2,
        )
        left, top = first.bounds.left, first.bounds.top
        x0, x1 = (
            max(0, int(min(xx) - left) - 24),
            min(first.width, int(max(xx) - left) + 24),
        )
        y0, y1 = (
            max(0, int(top - max(yy)) - 24),
            min(first.height, int(top - min(yy)) + 24),
        )
        if x1 <= x0 or y1 <= y0:
            return np.empty((0, 5))
        window = ((y0, y1), (x0, x1))
        high = first.read(1, window=window)
        low = last.read(1, window=window)
        ground = floor.read(1, window=window)
        ok = (
            (ground > -4)
            & (ground < 350)
            & (high > ground + 1.7)
            & (high < ground + 36)
            & (low > -8)
        )
        # Ground/building surfaces tend to have nearly identical first and last returns.
        with np.errstate(over="ignore", invalid="ignore"):
            leaves = ok & (high - low > 0.97)
            height = np.where(ok, high - ground, 0)
        del high, low, ground, ok
        count = ndimage.uniform_filter(leaves.astype("f"), 5)
        signal = ndimage.gaussian_filter(height * leaves, 0.92)
        extent = ndimage.uniform_filter(leaves.astype("f"), 9)
        peaks = (
            (signal > 1.1)
            & (count >= 0.195)
            & (signal == ndimage.maximum_filter(signal, size=7))
        )
        y, x = np.nonzero(peaks)
        # Use the upper decile instead of the maximum return. This rejects
        # tall isolated spikes at the edge of an otherwise small crown.
        vals = np.array(
            [
                height[
                    (y + j).clip(0, height.shape[0] - 1),
                    (x + k).clip(0, height.shape[1] - 1),
                ]
                for j in range(-2, 3)
                for k in range(-2, 3)
            ]
        )
        h = np.partition(vals, -3, axis=0)[-3]
        pos = local(np.column_stack((x + left + x0 + 0.5, top - y - y0 - 0.5)))
        keep = (h > 3.05) & (h < 32) & inside(*pos.T)
        result = np.column_stack((pos, h, count[y, x], extent[y, x]))[keep].round(3)
        np.savez_compressed(path, peaks=result)
        print(tile, len(result), flush=True)
        return result


def scan_all():
    CACHE.mkdir(parents=True, exist_ok=True)
    return np.concatenate([scan(t) for t in TILES])


def genus(name):
    """Broad crown shapes. Use species only where the council reports it."""
    name = (name or "").upper()
    for k, genera in enumerate(
        [
            ["ULMUS", "TILIA"],
            ["ACER", "QUERCUS", "FRAXINUS", "PLATANUS", "AESCULUS"],
            ["PRUNUS", "MALUS", "CRATAEGUS", "PYRUS"],
            ["POPULUS", "CARPINUS", "CUPRESSUS", "SORBUS"],
            [
                "PINUS",
                "CEDRUS",
                "PICEA",
                "TAXUS",
                "ABIES",
                "CHAMAECYPARIS",
                "SEQUOIA",
                "LARIX",
            ],
            ["CORDYLINE", "PHOENIX", "TRACHYCARPUS", "CHAMAEROPS"],
            ["BETULA", "SALIX", "LABURNUM", "CORYLUS", "GINKGO"],
        ],
        start=1,
    ):
        if name.startswith(tuple(genera)):
            return k
    return 0


def obstacles(maps):
    rings = [p for data in maps for _, _, p, *_ in data["buildings"]]
    polys = geo.polygons(
        geo.linearrings(
            np.concatenate(rings),
            indices=np.repeat(np.arange(len(rings)), [len(p) for p in rings]),
        )
    )
    roads = [r for d in maps for r in d["roads"] if len(r[2]) >= 2]
    shapes = geo.linestrings(
        np.concatenate([r[2] for r in roads]),
        indices=np.repeat(np.arange(len(roads)), [len(r[2]) for r in roads]),
    )
    widths = np.array([max(1.25, r[1] / 2) for r in roads])
    street = geo.buffer(shapes, widths + 0.18, quad_segs=3)
    water = [geo.Polygon(p[1]) for d in maps for p in d["land"] if p[0] == "water"]
    # Open routes through bespoke buildings, marina, cliffs and fairground.
    other = [
        geo.box(-39, -619, 85, -549),
        geo.box(-448, -435, -322, -241),
        geo.box(1954, 1515, 3110, 2100),
        geo.Point(3652.2, -3934.9).buffer(107),
        geo.box(-128, 768, -28, 1323),
    ]
    return geo.STRtree(np.concatenate([polys, street, water, other]))


def layout(peaks):
    maps = [
        json.loads(Path("src/" + name + ".json").read_text())
        for name in ("brighton", "districts")
    ]
    pts, attrs = council()
    tree = cKDTree(peaks[:, :2])
    mapped = [list(p[:2]) for m in maps for p in m["trees"]]
    # Retain individual trees along OSM hedgerows, with the old 8 m spacing.
    for kind, x, z, a, b, *_ in json.loads(Path("src/gardens.json").read_text()):
        if kind == "row":
            n = math.ceil(math.hypot(a - x, b - z) / 8)
            mapped.extend(
                [
                    [x + (a - x) * (j + 0.5) / n, z + (b - z) * (j + 0.5) / n]
                    for j in range(n)
                ]
            )
    mapped = np.asarray(mapped)
    xyz = np.concatenate([pts, mapped, peaks[:, :2]])
    print("mask", len(xyz), flush=True)
    mask = inside(*xyz.T)
    # Exclude water, beach, tracks along the sea wall and roads. Keep a small
    # margin around buildings to avoid interpreting chimneys as a canopy.
    coast = np.asarray(maps[1]["shore"])
    _, indices = np.unique(coast[:, 0], return_index=True)
    distance = np.interp(xyz[:, 0], coast[indices, 0], coast[indices, 1]) - xyz[:, 1]
    mask &= distance > 2.0
    threshold = len(pts) + len(mapped)
    mask[threshold:] &= distance[threshold:] > 44.0
    zones = obstacles(maps)
    hits = zones.query(
        geo.points(xyz),
        predicate="dwithin",
        distance=np.where(np.arange(len(xyz)) >= threshold, 1.1, 0.14),
    )
    mask[hits[0]] = False
    out = []
    # Grid keyed by short cells. Adjacent trees may overlap in their branches,
    # but remove duplicate stems and secondary returns from the same crown.
    cells = defaultdict(list)

    def add(x, z, h, width, typ, trunk, source):
        i, j = math.floor(x / 10), math.floor(z / 10)
        for a in range(i - 1, i + 2):
            for b in range(j - 1, j + 2):
                for X, Z, H, W, src in cells.get((a, b), ()):
                    if source == 0:
                        gap = 1.2
                    elif source == 1:
                        gap = (
                            max(3.6, min(6.3, (W + width) * 0.306))
                            if src == 0
                            else 2.95
                        )
                    else:
                        gap = max(4.8, min(9.8, (W + width) * 0.381, max(h, H) * 0.7))
                    if (x - X) ** 2 + (z - Z) ** 2 < gap * gap:
                        return
        cells[i, j].append((x, z, h, width, source))
        out.append([x, z, h, width, typ, trunk, source])

    d, index = tree.query(pts)
    for k, ((x, z), attr) in enumerate(zip(pts, attrs)):
        if not mask[k]:
            continue
        name = attr["Species"] or ""
        if any(
            b in name.upper() for b in ["STUMP", "REMOVED", "VACANT", "EMPTY", "FELLED"]
        ):
            continue
        low, high = RANGES.get(attr["Height"], (4, 12))
        sample = peaks[index[k]]
        h = (
            sample[2]
            if d[k] < max(2.2, high * 0.32)
            else low + (high - low) * (0.48 + 0.22 * math.sin(x - z))
        )
        h = min(max(low, h), high)
        shape = genus(name)
        factor = [0.69, 0.68, 0.79, 0.81, 0.43, 0.55, 0.5, 0.61][shape]
        width = max(1.6, min(17, h * (factor + 0.13 * math.sin(x + z))))
        trunk = TRUNK.get(attr["StemDiameter"], h * 0.033)
        add(x, z, h, width, shape, trunk, 0)
    print("inventory", len(out), flush=True)

    d, index = tree.query(mapped)
    for i, (x, z) in enumerate(mapped):
        # Old point layer also contains procedural planting in fields.
        if not mask[len(pts) + i] or d[i] > 5.4:
            continue
        h = min(27, peaks[index[i], 2])
        add(
            x,
            z,
            h,
            max(1.6, min(14, h * (0.65 + 0.113 * math.sin(x + z)))),
            0,
            h * 0.034,
            1,
        )
    print("with mapped", len(out), flush=True)

    for i in np.argsort(-peaks[:, 2], kind="stable"):
        if not mask[threshold + i]:
            continue
        x, z, h, density, reaches = peaks[i]
        if density < 0.42 or reaches < 0.174 or h < 3.84:
            continue
        width = max(2.22, min(13, 0.54 * h + 2.7 * reaches))
        add(x, z, h, width, 0, h * 0.031, 2)
    print(
        "counts by source",
        Counter(o[-1] for o in out),
        "shape",
        Counter(o[4] for o in out),
    )
    return np.array(out)


def clamp(v, n):
    return min(n, max(0, int(round(v))))


def pack(rows, output):
    cells = defaultdict(bytearray)
    for x, z, h, width, typ, d, source in rows:
        i, j = math.floor(x / 192), math.floor(z / 192)
        u, v = clamp((x - 192 * i) * 5, 959), clamp((z - 192 * j) * 5, 959)
        proportion = clamp((width / h - 0.32) / 0.05, 15)
        trunk = clamp(d * 10 - 1, 7)
        detail = int(typ) | trunk << 3 | int(source) << 6
        n = u | (v << 10) | (proportion << 20) | (clamp(h * 8, 255) << 24)
        cells[i, j].extend(struct.pack("<IB", n, detail))
    data = [[i, j, base64.b64encode(cells[i, j]).decode()] for i, j in sorted(cells)]
    print(len(cells), "cells,", len(rows), "trees")
    output.write_text(json.dumps(data, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, default=OUTPUT)
    options = parser.parse_args()
    peaks = scan_all()
    print(len(peaks), "candidate crowns", flush=True)
    trees = layout(peaks)
    np.save(CACHE / "trees.npy", trees)
    pack(trees, options.output)
