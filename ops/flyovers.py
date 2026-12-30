"""Measure road deck profiles above the terrain, using EA 1 m surface data.

Inputs are the Sussex PBFs, terrain.json and the local surface-model tiles.
Use the same 10.06 m offset as terrain.py. No source tiles go to the browser.
"""

import itertools
import json
import math
from collections import defaultdict
from pathlib import Path

import numpy as np
import osmium
import pyproj
from rooflines import raster
from scipy.ndimage import gaussian_filter1d, median_filter
from traffic import cache, extract, point


def waycache():
    f = cache / "road-levels.json"
    sources = sorted(cache.glob("*.osm.pbf"))
    if not sources:
        raise FileNotFoundError("Place the Sussex extracts in data/brighton")
    if not f.exists() or any(p.stat().st_mtime > f.stat().st_mtime for p in sources):

        class Links(osmium.SimpleHandler):
            def __init__(self):
                super().__init__()
                self.rows = {}

            def way(self, w):
                h = w.tags.get("highway")
                if h not in (
                    "primary",
                    "secondary",
                    "unclassified",
                    "primary_link",
                    "secondary_link",
                    "tertiary",
                    "residential",
                    "tertiary_link",
                    "trunk",
                    "trunk_link",
                    "motorway_link",
                    "motorway",
                ):
                    return
                if not w.nodes or not w.nodes[0].location.valid():
                    return
                x, z = point(w.nodes[0])
                if not (-8100 < x < 9200 and -7420 < z < 4160):
                    return
                if (
                    any(k in w.tags for k in ["tunnel", "covered", "bridge", "layer"])
                    or h.endswith("link")
                    or ("Woollard" in w.tags.get("name", ""))
                ):
                    keys = [
                        "name",
                        "ref",
                        "tunnel",
                        "layer",
                        "covered",
                        "bridge",
                        "highway",
                        "oneway",
                        "lanes",
                        "width",
                        "junction",
                        "bus",
                        "access",
                        "maxheight",
                    ]
                    self.rows[w.id] = [
                        {k: w.tags[k] for k in keys if k in w.tags},
                        [point(n) for n in w.nodes if n.location.valid()],
                    ]

        proc = Links()
        for file in sources:
            proc.apply_file(str(file), locations=True, idx="flex_mem")
        f.write_text(json.dumps(proc.rows))
    return {int(k): v for k, v in json.loads(f.read_text()).items()}


def graph():
    edges = defaultdict(dict)
    for t, p in extract():
        if t["highway"] == "service":
            continue
        pts = list(map(tuple, p))
        for a, b in itertools.pairwise(pts):
            if math.dist(a, b) < 0.2:
                continue
            edges[a][b] = edges[b][a] = t
    return edges


def follow(G, r, t, reach):
    # The bridge tag usually only covers the gap. Include both approaches
    # so the transition back onto the triangulated ground is continuous.
    a, b = tuple(r[-2]), tuple(r[-1])
    path = []
    seen = set(map(tuple, r))
    d = 0
    while d < reach:
        best = 0.58
        end = None
        for c, way in G[b].items():
            if c in seen or way.get("junction") == "roundabout":
                continue
            heading = (
                (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])
            ) / (math.dist(a, b) * math.dist(b, c))
            if heading < 0.52:
                continue
            if t.get("name") and t["name"] == way.get("name"):
                heading += 0.3
            if way["highway"] == t["highway"]:
                heading += 0.16
            if heading > best:
                end = c
                best = heading
        if not end:
            break
        L = math.dist(b, end)
        if L + d >= reach:
            if reach - d > 0.3:
                path.append(
                    tuple(p + (q - p) * (reach - d) / L for p, q in zip(b, end))
                )
            break
        path.append(end)
        seen.add(end)
        a, b = b, end
        d += L
    return path


def polyline(p):
    p = np.asarray(p)
    return np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]


def unit(p):
    d = np.gradient(p, axis=0)
    return d / np.linalg.norm(d, axis=1)[:, None]


def profiles():
    ways = waycache()
    G = graph()
    widths = {}
    for filename in ["brighton", "districts", "links"]:
        for _, w, l in json.loads(Path("src/" + filename + ".json").read_text())[
            "roads"
        ]:
            for a in l:
                widths.setdefault(tuple(a), []).append(w)
    links = {
        k: (
            [k],
            140 if t["highway"].startswith("trunk") else 84,
            140 if t["highway"].startswith("trunk") else 84,
        )
        for k, (t, q) in ways.items()
        if "bridge" in t and t.get("name") != "Marina Way" and k != 979549973
    }
    # The two viaducts have different gradients, including on the long
    # section where the surface model sees the adjacent deck and gantries.
    links[330673951] = ([330673951, 330673947], 27, 14)
    links[330673949] = (
        [330673949, 1127618721, 1223342901, 1223342900, 1127618720],
        14,
        12,
    )
    # At the Patcham interchange both carriageways cross the cycle path
    # and then the A23. The link roads fan away from the main decks.
    del links[142599445], links[142599448]
    links[5051843] = ([5051843], 0, 112)
    links[142599452] = ([142599452], 100, 45)
    for k in (26549872, 721958478, 248000804, 16311813, 10703693):
        links[k] = ([k], 18, 18)
    links[224630615] = ([224630615], 170, 135)
    result = {}
    for k, (ids, before, after) in links.items():
        t, r = ways[k]
        r = r.copy()
        for i in ids[1:]:
            assert r[-1] == ways[i][1][0]
            r.extend(ways[i][1][1:])
        L = polyline(r)[-1]
        A = follow(G, r[::-1], t, before)[::-1]
        B = follow(G, r, t, after)
        poly = np.asarray(A + r + B)
        dist = polyline(poly)
        target = np.linspace(0, dist[-1], round(dist[-1] / 1.8) + 1)
        xy = np.column_stack([np.interp(target, dist, axis) for axis in poly.T])
        w = np.median([w for p in r for w in widths.get(tuple(p), [6.6])])
        normal = unit(xy)[:, ::-1] * [-1, 1]
        probe = xy[:, None, :] + normal[:, None, :] * np.arange(-2, 3)[
            None, :, None
        ] * min(0.81, w / 8)
        result[k] = {
            "t": t,
            "xy": xy,
            "q": probe,
            "w": w,
            "d": target - dist[len(A)],
            "L": L,
        }
    return result


def ground(pts):
    r = json.loads(Path("src/terrain.json").read_text())
    xs, zs = map(np.asarray, [r["xs"], r["zs"]])
    H = np.array(r["values"]).reshape(len(zs), len(xs))
    x, z = pts.T
    i, j = np.searchsorted(xs, x) - 1, np.searchsorted(zs, z) - 1
    u, v = (x - xs[i]) / (xs[i + 1] - xs[i]), (z - zs[j]) / (zs[j + 1] - zs[j])
    a, b, c, d = H[j, i], H[j, i + 1], H[j + 1, i], H[j + 1, i + 1]
    return np.where(
        u + v <= 1,
        a + (b - a) * u + (c - a) * v,
        d + (c - d) * (1 - u) + (b - d) * (1 - v),
    )


def measure(rows):
    pts = np.concatenate([r["q"].reshape(-1, 2) for r in rows.values()])
    x, z = pts.T
    e, n = pyproj.Transformer.from_crs(4326, 27700, always_xy=True).transform(
        x / 70400 - 0.1355, 50.8262 - z / 111240
    )
    out = np.full(len(pts), np.nan)
    for tile in (cache / "roofs").glob("*.zip"):
        with raster("roofs", tile.stem) as src:
            keep = (
                (e >= src.bounds.left)
                & (n > src.bounds.bottom)
                & (e < src.bounds.right)
                & (n <= src.bounds.top)
            )
            if not np.any(keep):
                continue
            ii = (e[keep] - src.bounds.left).astype(int)
            jj = (src.bounds.top - n[keep]).astype(int)
            band = src.read(1)
            out[keep] = band[jj, ii] - 10.06
    y = np.nanmedian(out.reshape(-1, 5), axis=1)
    offset = 0
    for row in rows.values():
        l = len(row["xy"])
        row["scan"] = y[offset : offset + l]
        row["ground"] = ground(row["xy"])
        offset += l


# The two Marina Way tunnels are absent from the surface model. Their
# grades interpolate the survey heights at the portals. Keep the A259 and
# the slip over the outbound tunnel on their own decks above these cuts.
def portals():
    # In the A259 cutting the westbound exit crosses above the lower
    # northbound tunnel. The eastbound entrance turns under the A259.
    return [
        [
            [2018, 1370, -1.95],
            [2026.4, 1338.9, -0.9],
            [2028.6, 1330.3, -0.24],
            [2033.7, 1310, 0.95],
            [2041.6, 1277.9, 2.32],
            [2047.3, 1257.8, 3.27],
            [2053, 1251.5, 3.82],
            [2061, 1250, 4.19],
        ],
        [
            [2061, 1250, 4.19],
            [2070, 1257, 4.2],
            [2076, 1269, 4.44],
            [2063.6, 1293.9, 5.05],
            [2054.6, 1314, 5.76],
            [2047.8, 1327.3, 6.24],
        ],
        [
            [2061, 1250, 4.19],
            [2088, 1250, 5.14],
            [2103.3, 1250.9, 5.85],
            [2124.2, 1250.5, 6.86],
            [2139.4, 1244, 7.67],
            [2156, 1215, 9.9],
            [2187.8, 1121.8, 17.27],
        ],
        [[2103.3, 1250.9, 5.85], [2085, 1261, 4.58], [2076, 1269, 4.44]],
        [
            [2124.2, 1250.5, 6.86],
            [2144.5, 1259.2, 7.7],
            [2172.2, 1280.1, 9.65],
            [2210.5, 1297.9, 12.09],
            [2274, 1304, 16.41],
            [2357, 1318, 20.26],
            [2432.4, 1338.2, 22.77],
        ],
        [[2063.6, 1293.9, 5.05], [2056, 1302, 5.21], [2043.5, 1313.3, 6.1]],
    ]


def marine():
    return [
        # The high service branch to the roof is open to players.
        [
            14,
            "Marina Way",
            4.95,
            1,
            [[2026.5, 1386.1, 5.93], [2020.7, 1406.1, 5.4], [2012.5, 1438.6, 3.41]],
        ],
        # Averaged centre of the two A259 carriageways, then the short
        # split around the island over the east slip.
        [
            11,
            "Marine Drive",
            13.65,
            0,
            [
                [1904, 1294.4, 11.28],
                [1922, 1298, 11.78],
                [1937.4, 1300.9, 11.85],
                [1952.7, 1302.8, 11.99],
                [1973, 1303.5, 12.1],
                [1992, 1302.4, 12.14],
                [2001.6, 1301, 12.23],
                [2024.8, 1296.4, 12.35],
                [2048.2, 1289.8, 12.46],
                [2063.7, 1285.6, 12.53],
                [2089, 1279.2, 12.86],
                [2094.4, 1278.4, 13.02],
                [2116.8, 1275, 13.89],
                [2142.7, 1272.5, 14.97],
                [2165.3, 1272.3, 16.01],
                [2172.8, 1272.6, 16.45],
                [2187.3, 1273.4, 17.11],
                [2191.4, 1273.3, 17.31],
                [2215.8, 1275.9, 18.47],
                [2243.3, 1281, 19.59],
                [2283.3, 1290.4, 21.02],
                [2319, 1301.3, 22.11],
                [2343.1, 1308.1, 22.45],
            ],
        ],
        [
            12,
            "Marine Drive",
            5.71,
            1,
            [
                [2063.6, 1293.9, 5.05],
                [2054.7, 1303.6, 5.57],
                [2043.5, 1313.3, 6.1],
                [2036.4, 1317.7, 6.57],
                [2029.4, 1321.1, 7.08],
                [2023, 1322.9, 7.43],
                [2011.1, 1325.2, 8.07],
                [1999.7, 1326.6, 8.83],
                [1987.7, 1326.9, 9.51],
                [1976, 1326.7, 10.24],
                [1966.7, 1325.8, 10.68],
                [1957.7, 1323.9, 11.16],
                [1948.6, 1321.9, 11.34],
                [1938.2, 1318.7, 11.57],
                [1920.9, 1310.9, 11.92],
                [1895.3, 1298.6, 11.71],
                [1887.9, 1293, 11.41],
            ],
        ],
        [
            13,
            "Marina Way",
            5.41,
            1,
            [
                [2187.8, 1121.8, 17.27],
                [2188.7, 1138.2, 16.86],
                [2174.3, 1179.9, 15.77],
                [2164.9, 1205.7, 15.22],
                [2160.7, 1218.5, 15.15],
                [2154, 1243.7, 15.39],
                [2153.4, 1251.2, 15.48],
                [2153.9, 1257.1, 15.53],
                [2157.5, 1272.4, 15.67],
            ],
        ],
    ]


def ease(t):
    x = np.clip(t, 0, 1)
    return x * x * (3 - 2 * x)


# A 48 m terrain cell spans both levels of several A27 crossings. Lower
# the cutting through those cells, leaving a separate surface above it.
def cut(rows):
    places = []
    for k, d, width in [
        (10703693, 47, 29),
        (26549872, 31, 28),
        (47731291, 17, 32),
        (721958478, 32, 35),
        (248000804, 26, 28),
    ]:
        row = rows[k]
        i = np.argmin(abs(row["d"] - d))
        target = 5.27
        gap = row["scan"][i] - row["ground"][i]
        p = row["xy"][i]
        if gap < target:
            places.append(
                [
                    *np.round(p, 1).tolist(),
                    round(float((target - gap) * 1.25), 2),
                    width,
                ]
            )
    return places


def smooth(k, row, cuts):
    x = row["xy"]
    d = row["d"]
    L = row["L"]
    raw = row["scan"].copy()
    g = row["ground"].copy()
    # Replace high returns from the viaduct signs and the upper tunnel.
    if k == 330673949:
        cover = ((d > 187) & (d < 255)) | (d > 286)
        raw[cover] = np.interp(
            d[cover],
            [187, 218, 245, 253, 285, 305, 325],
            [-3.11, -2.99, -2.69, -2.55, -1.44, -0.34, 1.8],
        )
    if k == 330673951:
        raw[d < 0] = np.interp(d[d < 0], [-27, -14, 0], [7.62, 6.53, 6.24])
    if not np.isfinite(raw).all() or raw.min() < -12:
        raise ValueError(k)
    cleaned = median_filter(raw, 9, mode="nearest")
    h = gaussian_filter1d(cleaned, 3.4, mode="nearest")
    for u, v, drop, span in cuts:
        dist = np.linalg.norm(x - [u, v], axis=1)
        g -= drop * np.exp(-0.5 * (dist / span) ** 2)
    blend0 = min((L * 0.5 - 6) - d[0], 85)
    blend1 = min(d[-1] - (L * 0.5 + 6), 85)
    if k == 330673951:
        blend0 = 19
        blend1 = 27
    if k == 330673949:
        blend0 = 30
        blend1 = 16
    if k == 5051843:
        blend0 = 0.001
    if k in (224630614, 224630618, 4777153, 4777155):
        blend0 = blend1 = 106
    if k == 3997132:
        blend0 = 81
        blend1 = 94
    start = ease((d - d[0]) / blend0) if k != 5051843 else 1
    weight = np.minimum(start, ease((d[-1] - d) / blend1))
    g += 0.123
    y = np.maximum(g, g + weight * (h - g))
    # Limit the approach grade where the grid undersamples a cutting.
    # Easing the transition reduces the crest impulse on fast cars.
    y = gaussian_filter1d(y, 2.8)
    height = np.maximum(g, y)
    if k == 5051843:
        height[:2] = h[:2]
    else:
        height[0] = g[0]
    height[-1] = g[-1]
    if k == 330673951:
        height = np.maximum(gaussian_filter1d(raw, 2.65), -7.51)
        height[d > 282] = np.interp(d[d > 282], [282, 290, 304], [-6.63, -7.08, -7.5])
        height[d < 0] = np.interp(d[d < 0], [-27, -14, 0], [5.29, 5.76, 6.24])
    if k == 330673949:
        height[d > 260] = np.interp(
            d[d > 260], [260, 285, 296, 307, 319], [-2.44, -1.44, -0.82, -0.24, 0.49]
        )
    keep = [0]

    def fit(a, b):
        if b <= a + 1:
            return
        f = (d[a + 1 : b] - d[a]) / (d[b] - d[a])
        p = x[a] + (x[b] - x[a]) * f[:, None]
        delta = np.linalg.norm(p - x[a + 1 : b], axis=1) / 0.091
        err = np.maximum(
            delta,
            np.abs(height[a + 1 : b] - height[a] - (height[b] - height[a]) * f) / 0.033,
        )
        if err.max() < 1 and d[b] - d[a] < 7.63:
            return
        mid = (a + b) // 2 if err.max() < 1 else np.argmax(err) + a + 1
        fit(a, mid)
        keep.append(mid)
        fit(mid, b)

    fit(0, len(x) - 1)
    keep.append(len(x) - 1)
    tags = row["t"]
    name = tags.get("name", tags.get("ref", ""))
    oneway = tags.get("oneway") == "yes"
    width = (
        7.6
        if tags["highway"] == "trunk" or name == "Marina Way"
        else max(6.41, row["w"])
    )
    if k in (5051843, 142599452):
        width = 5.26
    if k == 224630615:
        width = 6.11
    road = [
        [round(float(x[i][0]), 2), round(float(x[i][1]), 2), round(float(height[i]), 2)]
        for i in keep
    ]
    if k == 330673951:
        road.insert(0, [2063.6, 1293.9, 5.05])
    print(
        k,
        name[:9],
        len(keep),
        round(float(max(height - g)), 1),
        round(float(max(abs(np.diff(height) / np.diff(d)))), 2),
        round(float((height - g)[0]), 2),
        round(float((height - g)[-1]), 2),
    )
    return [k, name, width, int(oneway), road]


def tunnels():
    # The centre bore splits. Model its two mouths and the central
    # chamber together so the fork remains open in both directions.
    ways = waycache()
    return [
        [k, diameter, ways[k][1]]
        for k, diameter in [
            (61640497, 9.2),
            (111810945, 9.2),
            (953003084, 11.9),
            (953003083, 9.2),
            (238556535, 6.2),
        ]
    ]


def build(rows):
    cuts = cut(rows)
    decks = [smooth(k, row, cuts) for k, row in sorted(rows.items())]
    Path("src/elevated.json").write_text(
        json.dumps(
            {
                "cuts": cuts,
                "portals": portals(),
                "tunnels": tunnels(),
                "decks": decks + marine(),
            },
            separators=(",", ":"),
        )
        + "\n"
    )


if __name__ == "__main__":
    rows = profiles()
    measure(rows)
    build(rows)
