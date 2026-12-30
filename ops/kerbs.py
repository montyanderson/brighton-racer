"""Match council kerb restrictions to the rendered road widths and curves.

A run is relative to a mapped street segment. This keeps paint and parked
cars on the same side of the street, even when the game road is narrower.
Coordinates and public feature IDs stay in the local survey archive.
"""

from pathlib import Path
import base64
import json
import math
import struct
from collections import Counter
import numpy as np
import pyproj
from scipy.spatial import cKDTree

DATA = Path("data/brighton/kerbs")
CRS = pyproj.Transformer.from_crs(27700, 4326, always_xy=True)
CODES = {
    "double": 1,
    "loading-line": 1,
    "single": 2,
    "red": 3,
    "zigzags": 4,
    "school": 5,
    "shared": 6,
    "paid": 6,
    "permit": 6,
    "short": 6,
    "disabled": 7,
    "loading": 8,
    "taxis": 9,
    "electric-taxi": 9,
    "bus": 10,
    "motorcycles": 11,
    "car-club": 12,
    "ev": 13,
    "cycle": 14,
    "doctor": 15,
    "emergency": 16,
}


def densify(a, length, spacing):
    count = np.maximum(1, np.ceil(length / spacing).astype(int))
    idx = np.repeat(np.arange(len(a)), count)
    offset = np.arange(len(idx)) - np.repeat(np.cumsum(count) - count, count)
    return idx, (offset + 0.5) / count[idx], count


def features(layer):
    rows = json.loads((DATA / (layer + ".json")).read_text())
    src = []
    for row in rows:
        geom = row["geometry"]
        if not geom:
            continue
        for path in geom.get("rings", geom.get("paths", [])):
            src.extend((p[:2], q[:2]) for p, q in zip(path, path[1:]))
    lines = np.array(src).reshape(-1, 2)
    lon, lat = CRS.transform(*lines.T)
    ends = np.stack(((lon + 0.1355) * 70400, (50.8262 - lat) * 111240), axis=1).reshape(
        -1, 2, 2
    )
    a, b = ends[:, 0], ends[:, 1]
    distance = np.linalg.norm(b - a, axis=1)
    keep = distance > 0.093
    a, b, distance = a[keep], b[keep], distance[keep]
    idx, t, _ = densify(a, distance, 0.49)
    return a[idx] + (b - a)[idx] * t[:, None], ((b - a) / distance[:, None])[idx]


def network():
    roads = []
    for file in ("brighton", "districts", "links"):
        roads.extend(json.loads(Path("src/" + file + ".json").read_text())["roads"])
    names = []
    rows = []
    for name, w, pts in roads:
        for a, b in zip(pts, pts[1:]):
            dx = b[0] - a[0]
            dz = b[1] - a[1]
            L = math.hypot(dx, dz)
            names.append(name)
            rows.append([*a, L, dx / max(0.001, L), dz / max(0.001, L), w * 0.5])
    return names, np.array(rows)


def match(names, rows):
    a, L, d, h = rows[:, :2], rows[:, 2], rows[:, 3:5], rows[:, 5]
    index, f, count = densify(a, L, 1.143)
    centre = a[index] + (d * (L[:, None]))[index] * f[:, None]
    normal = np.column_stack((-d[:, 1], d[:, 0]))
    # Sample the gutter a short distance inside the road. Exclude crossing
    # roads at junctions before mapping any kerb paint.
    plus = normal[index] * (h[index] - 0.317)[:, None]
    treePoints = np.concatenate((centre - plus, centre + plus))
    n = len(centre)
    edgeTree = cKDTree(treePoints)
    roadTree = cKDTree(centre)
    segment = np.tile(index, 2)
    score = np.full(n * 2, 1e5)
    tags = np.zeros(2 * n, dtype=np.int8)
    for layer, code in CODES.items():
        raw, tangent = features(layer)
        # The sides of a parking polygon run along the street. Ignore end
        # caps that would carry parking paint across the road at a junction.
        _, adj = edgeTree.query(raw, k=4, distance_upper_bound=4.16)
        valid = adj < len(treePoints)
        adj[~valid] = 0
        s = segment[adj]
        dist = np.linalg.norm(raw[:, None, :] - treePoints[adj], axis=2)
        dot = np.abs((tangent[:, None, :] * d[s]).sum(axis=2))
        ok = valid & (dot > (0.784 if code < 6 else 0.858)) & (h[s] > 1.92)
        weight = dist + 4 * (1 - dot)
        weight[~ok] = 1e6
        cid = np.arange(len(raw)), weight.argmin(axis=1)
        weights, ids = weight[cid], adj[cid]
        good = weights < (3.11 if code < 6 else 3.48)
        ids = ids[good]
        weights = weights[good] + (
            0.52 if code <= 2 else -0.33 if code in (4, 5, 10) else 0
        )
        np.minimum.at(score, ids, weights)
        tags[ids[weights == score[ids]]] = code
    marked = np.flatnonzero(tags)
    distance, near = roadTree.query(treePoints[marked])
    other = index[near]
    ours = segment[marked]
    crossing = (distance < h[other] - 0.46) & (
        np.abs((d[other] * d[ours]).sum(axis=1)) < 0.87
    )
    tags[marked[crossing]] = -1
    data = []
    offsets = np.cumsum(count) - count
    for side, base in ((-1, 0), (1, n)):
        for i in np.unique(segment[marked[(marked >= base) & (marked < base + n)]]):
            if names[i] == "Gardner Street" or L[i] < 0.54:
                continue
            start = base + offsets[i]
            q = tags[start : start + count[i]]
            for j in range(1, len(q) - 1):
                if (
                    q[j - 1] == q[j + 1]
                    and q[j - 1] > 0
                    and (q[j] == 0 or q[j] > 0 and q[j - 1] in (4, 5, 10))
                ):
                    q[j] = q[j - 1]
            step = L[i] / len(q)
            current, begin = q[0], 0
            for j in range(1, len(q) + 1):
                if j < len(q) and q[j] == current:
                    continue
                length = (j - begin) * step
                if current > 0 and length > (1.21 if current > 5 else 0.72):
                    data.append(
                        (
                            int(i),
                            int(current) * side,
                            round(begin * step * 10),
                            round(j * step * 10),
                        )
                    )
                if j < len(q):
                    current, begin = q[j], j
    return sorted(data)


def save(data, n):
    totals = Counter()
    for _, k, u, v in data:
        totals[abs(k)] += v - u
    print(len(data), "runs,", round(sum(totals.values()) * 0.1), "metres")
    print({k: round(v * 0.1) for k, v in sorted(totals.items())})
    raw = b"".join(struct.pack("<HbHH", *row) for row in data)
    obj = {"segments": n, "runs": base64.b64encode(raw).decode("ascii")}
    Path("src/kerbs.json").write_text(json.dumps(obj, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    names, rows = network()
    save(match(names, rows), len(names))
