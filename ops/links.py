"""Restore links omitted from the original road and pavement layer.

Coordinates are the end nodes of ways in the two Sussex extracts. Use
the full OSM geometry, including split links, when rebuilding those roads.
Run before traffic.py and kerbs.py. Geometry order matters for kerbs.
"""

import json
import math
from pathlib import Path

from traffic import extract

# Start, end, fallback label (unnamed links), carriageway width
links = [
    ((2432.4, 1338.2), (2210.5, 1297.9), "Marine Drive", 5.1),
    ((2210.5, 1297.9), (2144.5, 1259.2), "Marine Drive", 7.6),
    ((2144.5, 1259.2), (2124.2, 1250.5), "Marina Way", 4.8),
    ((2144.5, 1259.2), (2139.4, 1244), "Marina Way", 4.8),
    ((2187.8, 1121.8), (2157.5, 1272.4), "Marina Way", 5.2),
    ((2061.3, 1250), (2076.3, 1269.8), "", 5.2),
    ((2207, 1062.1), (2194, 1027.2), "", 5.2),
    ((2063.6, 1293.9), (2043.5, 1313.3), "Marina Way", 5.5),
    ((2043.5, 1313.3), (1887.9, 1293), "Marine Drive", 5.5),
    ((2832.7, -3640.6), (2624.2, -3457.1), "", 6.1),
    ((-749.5, -516.2), (-745.4, -504.8), "A2010", 4.5),
    ((-1064.6, -831.6), (-1055.9, -848.4), "", 4.5),
    ((-2829.2, -238.7), (-2806.7, -331.9), "", 8.6),
    ((3911.4, -1271.3), (3946.9, -1276.3), "", 4.3),
]


def build():
    ways = {(tuple(p[0]), tuple(p[-1])): (tags, p) for tags, p in extract()}
    roads = []
    for a, b, label, width in links:
        tags, points = ways[a, b]
        roads.append([tags.get("name", label), width, points])
    print(
        len(roads),
        "links",
        round(
            sum(math.dist(p, q) for _, _, line in roads for p, q in zip(line, line[1:]))
        ),
        "m",
    )
    Path("src/links.json").write_text(
        json.dumps({"roads": roads}, separators=(",", ":")) + "\n"
    )


if __name__ == "__main__":
    build()
