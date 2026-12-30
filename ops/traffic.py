"""Build continuous left-hand traffic circuits from the Sussex extracts.

This is an optional map refresh tool, not part of the browser build. The
outputs are the directed lane geometry and service stop routes.
Uses the same coordinate frame and cached OSM extracts as streetscape.py.
"""

import json
import math
import heapq
from pathlib import Path
from collections import defaultdict

import osmium

cache = Path("data/brighton")
output = Path("src/traffic.json")
distance = math.dist
graph = defaultdict(dict)
tags = {}


def point(n):
    return round((n.lon + 0.1355) * 70400, 1), round((50.8262 - n.lat) * 111240, 1)


class Roads(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.ways = {}

    def way(self, w):
        if (
            "highway" not in w.tags
            or len(w.nodes) < 2
            or not w.nodes[0].location.valid()
        ):
            return
        if w.tags["highway"] not in (
            "residential",
            "living_street",
            "motorway",
            "motorway_link",
            "trunk",
            "trunk_link",
            "primary",
            "primary_link",
            "secondary",
            "secondary_link",
            "tertiary",
            "tertiary_link",
            "service",
            "unclassified",
        ):
            return
        x, z = point(w.nodes[0])
        if not (-7900 < x < 9000 and -7300 < z < 4000):
            return
        pts = [point(n) for n in w.nodes if n.location.valid()]
        if len(pts) < 2:
            return
        keys = (
            "highway",
            "name",
            "oneway",
            "oneway:motor_vehicle",
            "junction",
            "motorcar",
            "motor_vehicle",
            "lanes",
            "access",
            "bus",
            "vehicle",
            "ref",
            "service",
            "bicycle",
        )
        self.ways[w.id] = [{k: w.tags[k] for k in keys if k in w.tags}, pts]


def extract():
    file = cache / "traffic-way-cache.json"
    sources = sorted(cache.glob("*.osm.pbf"))
    if not sources:
        raise FileNotFoundError("Place both Sussex extracts in data/brighton")
    if not file.exists() or any(
        f.stat().st_mtime > file.stat().st_mtime for f in sources
    ):
        proc = Roads()
        for f in sources:
            proc.apply_file(str(f), locations=True, idx="flex_mem")
        file.write_text(json.dumps(list(proc.ways.values())))
    return json.loads(file.read_text())


def build():
    # Match road widths in the playable world. Avoid service roads, pedestrian
    # precincts and accesses which cross the station or a retail interior.
    widths = {}
    for stem in ("brighton", "districts", "links"):
        for _, w, p in json.loads(Path("src/" + stem + ".json").read_text())["roads"]:
            for a in p:
                # Give the through road priority over a driveway or a
                # slip road at the node where they meet.
                if stem == "links":
                    widths.setdefault(tuple(a), w)
                else:
                    widths[tuple(a)] = max(widths.get(tuple(a), 0), w)
    for t, p in extract():
        road = t["highway"]
        if road in ("service", "living_street") or t.get("access") in (
            "private",
            "customers",
            "delivery",
        ):
            continue
        name = t.get("name", "")
        if name in (
            "East Street",
            "Duke Street",
            "Gardner Street",
            "Bond Street",
            "New Road",
            "Kensington Gardens",
            "Ship Street Gardens",
            "Churchill Square",
            "Sydney Street",
            "The Lanes",
            "Brighton Place",
        ):
            continue
        bus = any(
            t.get(k) in ("no", "private", "delivery", "customers")
            for k in ["motor_vehicle", "motorcar", "vehicle", "access"]
        )
        if bus and t.get("bus") not in ("yes", "designated") and name != "North Street":
            continue
        oneway = t.get("oneway:motor_vehicle", t.get("oneway"))
        if oneway == "-1":
            p = p[::-1]
            oneway = "yes"
        one = oneway in ("yes", "1", "true") or t.get("junction") == "roundabout"
        major = road.startswith(("trunk", "primary", "secondary", "tertiary"))
        default = 8.2 if major else 6.5
        pts = [tuple(a) for a in p]
        if not any(a in widths for a in pts):
            continue
        for a, b in zip(pts, pts[1:]):
            d = distance(a, b)
            if (
                d < 0.1
                or min(a[0], b[0]) < -7630
                or max(a[0], b[0]) > 8690
                or min(a[1], b[1]) < -6800
            ):
                continue
            w = min(widths.get(a, default), widths.get(b, default))
            cost = d * (1 if major else 1.28 if road == "unclassified" else 1.6)
            offset = max(
                0.07, min(1.27, w * 0.14) if one else min(2.57, max(1.352, w * 0.223))
            )
            # Keep the single file on the centre of each split carriageway.
            if one and (w < 7.1 or t.get("lanes") == "1"):
                offset = 0.47
            for u, v in [(a, b)] if one else [(a, b), (b, a)]:
                graph[u][v] = cost
                tags[u, v] = (name, bus, offset, major)
    return graph


def cosine(a, b, c):
    return ((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])) / max(
        0.01, distance(a, b) * distance(b, c)
    )


def connect(s, e, buses, avoid):
    queue = [(0, s)]
    costs = {s: 0}
    via = {s: None}
    while queue:
        cost, p = heapq.heappop(queue)
        if p == e:
            path = []
            while p:
                path.append(p)
                p = via[p]
            return path[::-1]
        if cost > costs[p]:
            continue
        for b, edge in graph.get(p, {}).items():
            if not buses and tags[p, b][1]:
                continue
            turn = 1 - cosine(via[p], p, b) if via[p] else 0
            value = cost + edge + turn * 13 + (17 if (p, b) in avoid else 0)
            if value < costs.get(b, 1e9):
                via[b] = p
                costs[b] = value
                heapq.heappush(queue, (value, b))
    raise ValueError((s, e))


def component(buses):
    start = (-75.2, 566.0)
    reverse = defaultdict(set)
    for p, links in graph.items():
        for q in links:
            reverse[q].add(p)
    available = set(graph)
    for links, back in ((graph, False), (reverse, True)):
        seen = {start}
        paths = [start]
        for p in paths:
            for b in links.get(p, ()):
                if not buses and tags[(b, p) if back else (p, b)][1]:
                    continue
                if b not in seen:
                    paths.append(b)
                    seen.add(b)
        available.intersection_update(seen)
    return sorted(available)


routable = {}


def circuit(pins, buses=False):
    if buses not in routable:
        routable[buses] = component(buses)
    nodes = routable[buses]
    pins = [min(nodes, key=lambda p: distance(p, target)) for target in pins]
    path = [pins[0]]
    used = set()
    for p in pins[1:] + pins[:1]:
        leg = connect(path[-1], p, buses, used)
        for a, b in zip(leg, leg[1:]):
            used.add((a, b))
            if len(path) > 1 and b == path[-2]:
                path.pop()
            else:
                path.append(b)
    while len(path) > 4 and path[-2] == path[1]:
        path = path[1:-1]
    # A pin beside a divided carriageway can create an unneeded return
    # through the same junction. Clip that detour when the direction of
    # the continuing road is compatible with the incoming turn.
    compact = []
    for p in path[:-1]:
        compact.append(p)
        if len(compact) < 5 or compact[-2] not in compact[:-2]:
            continue
        j = compact.index(compact[-2])
        if j and cosine(compact[j - 1], compact[j], p) > -0.58:
            length = sum(distance(a, b) for a, b in zip(compact[j:], compact[j + 1 :]))
            if length < 475:
                compact = compact[: j + 1] + [p]
    return compact + [compact[0]]


# A series of junctions for each circuit, clockwise or anticlockwise.
# No player pathfinding or route construction is required on the phone.
runs = {
    "James": [(-75, 566), (189, 617), (377, 664), (351, 792), (-27, 706), (-122, 678)],
    "Kemp": [(427, 478), (1335, 759), (1800, 1175), (502, 831), (-65, 362)],
    "Seafront": [
        (1920, 1290),
        (1230, 1073),
        (365, 807),
        (-66, 731),
        (623, 920),
        (1630, 1251),
    ],
    "Whitehawk": [
        (780, 783),
        (1212, 950),
        (2041, 1063),
        (2330, 129),
        (1631, -575),
        (406, -652),
        (0, 80),
        (503, 495),
    ],
    "Queens Park": [(660, 556), (764, -377), (399, -650), (70, -346), (227, 409)],
    "Level": [
        (87, -587),
        (406, -654),
        (774, -1075),
        (107, -1764),
        (-180, -810),
        (-55, -570),
    ],
    "Station": [
        (-504, 305),
        (-234, 481),
        (-55, 272),
        (35, -160),
        (-322, -301),
        (-470, -152),
        (-575, 276),
    ],
    "North Laine": [(-369, -99), (-80, -64), (-105, 242), (-330, 205), (-473, 0)],
    "Seven Dials": [
        (-518, -292),
        (-625, -669),
        (-1190, -544),
        (-1099, 175),
        (-586, 287),
    ],
    "Preston": [
        (-392, -1021),
        (-961, -1876),
        (-1670, -1871),
        (-989, -494),
        (-719, -639),
    ],
    "Ditchling": [
        (40, -354),
        (0, -1524),
        (600, -2980),
        (2047, -2247),
        (780, -1106),
        (412, -664),
    ],
    "Elm Grove": [(408, -650), (1655, -574), (2202, -924), (811, -1081)],
    "Brunswick": [(-1460, 77), (-1870, -27), (-1936, 270), (-1353, 430), (-1230, 146)],
    "Regency": [(-1221, 147), (-781, 241), (-842, 558), (-1487, 384)],
    "West Pier": [
        (-1055, 505),
        (-410, 700),
        (-158, 744),
        (-511, 670),
        (-1141, 505),
        (-1648, 318),
        (-1098, 514),
    ],
    "Hove": [(-1967, -76), (-2525, -525), (-2953, -706), (-3039, -291), (-2542, -170)],
    "Palmeira": [(-2971, -266), (-3179, 34), (-2034, 256), (-1848, -65)],
    "Kingsway": [
        (-1934, 273),
        (-3179, 40),
        (-4168, -93),
        (-4930, -350),
        (-4780, -718),
        (-3040, -291),
        (-2079, -106),
    ],
    "Portland": [(-4980, -998), (-3447, -798), (-3004, -290), (-4941, -725)],
    "Portslade": [
        (-7272, -565),
        (-5241, -365),
        (-4860, -1111),
        (-5741, -1255),
        (-7026, -1515),
    ],
    "Stadium": [
        (-3040, -1274),
        (-2166, -1113),
        (-1743, -1572),
        (-2705, -2476),
        (-3250, -1571),
    ],
    "Hangleton": [(-4029, -1383), (-4154, -2270), (-3207, -2352), (-3300, -1423)],
    "Rottingdean": [
        (2260, 1372),
        (4903, 2366),
        (5512, 2461),
        (5348, 1868),
        (4750, 2150),
    ],
    "Marina": [
        (1507, 977),
        (2042, 1116),
        (2537, 1479),
        (2361, 1647),
        (1957, 1300),
        (1345, 1111),
    ],
    "Bus centre": [
        (-1527, 86),
        (-760, 255),
        (-553, 285),
        (-241, 475),
        (-83, 570),
        (344, 650),
        (360, 790),
        (-214, 748),
        (-1088, 477),
    ],
    "Bus west": [
        (-494, 308),
        (-761, 258),
        (-1680, 114),
        (-2478, -149),
        (-2997, -290),
        (-2740, 106),
        (-1184, 458),
        (-385, 696),
        (-143, 591),
    ],
    "Bus London": [
        (11, -248),
        (-101, -679),
        (-312, -904),
        (-216, -789),
        (-116, -508),
        (-85, -118),
    ],
    # Run both sides of the A27, then use smaller circuits for the
    # estates and suburbs along the coast and under the Downs.
    "Bypass": [(-5353, -3003), (7892, -4501)],
    "Patcham": [
        (-1312, -4535),
        (-1102, -3751),
        (-1123, -2278),
        (-684, -3236),
        (140, -3374),
        (562, -4472),
    ],
    "Withdean": [
        (-2189, -2876),
        (-1679, -2211),
        (-1133, -2237),
        (-1386, -3069),
        (-1946, -3310),
    ],
    "Hollingbury": [
        (-585, -3337),
        (9, -3214),
        (523, -4132),
        (180, -4591),
        (-362, -3817),
    ],
    "Fiveways": [
        (-1063, -1973),
        (-128, -1921),
        (-417, -2264),
        (-755, -2400),
        (-862, -2790),
        (-1102, -2240),
    ],
    "Stanmer": [(1371, -2228), (3508, -4161), (2844, -3786), (2237, -3408)],
    "Coldean": [
        (1511, -4537),
        (2022, -3944),
        (2022, -3594),
        (2248, -3448),
        (1209, -4665),
    ],
    "Moulsecoomb": [(1210, -2130), (1841, -2445), (1752, -2661), (1733, -2107)],
    "Coombe": [
        (1028, -1436),
        (1445, -1210),
        (2053, -1437),
        (1634, -1128),
        (1326, -950),
    ],
    "Woodingdean": [
        (1728, -758),
        (3315, -1003),
        (4234, -1231),
        (4399, -729),
        (5062, -299),
        (5237, -963),
        (4276, -1588),
        (3316, -960),
    ],
    "Rottingdean village": [
        (4136, -706),
        (4746, 893),
        (5251, 1898),
        (5469, 2330),
        (5051, 2419),
        (4273, 1446),
        (4430, 814),
        (4725, -82),
    ],
    "Saltdean": [
        (5665, 2584),
        (6375, 2591),
        (6986, 2879),
        (7368, 2601),
        (7302, 1781),
        (6846, 1634),
        (6356, 2252),
    ],
    "East Saltdean": [
        (7088, 2964),
        (7966, 3262),
        (8124, 3126),
        (7718, 2176),
        (7334, 2354),
        (6837, 2548),
    ],
    "Bristol": [(1637, 848), (2003, 977), (1949, 1154), (1302, 860), (1138, 667)],
    "Freshfield": [
        (734, 513),
        (993, 162),
        (1643, -524),
        (1239, -801),
        (967, -1043),
        (760, -395),
    ],
    "Albion Hill": [
        (241, 179),
        (381, -164),
        (699, -527),
        (1001, -192),
        (768, 74),
        (513, 75),
    ],
    "Hove Park": [
        (-2921, -1450),
        (-2942, -2035),
        (-2456, -1690),
        (-1798, -1529),
        (-1772, -1140),
    ],
    "Dyke": [
        (-1608, -2103),
        (-2540, -3312),
        (-2974, -3428),
        (-3388, -2644),
        (-2967, -2059),
        (-2095, -1862),
    ],
    "Goldstone": [
        (-3124, -1240),
        (-2914, -267),
        (-2381, -154),
        (-2154, -653),
        (-2314, -1244),
    ],
    "Aldrington": [
        (-4814, -843),
        (-4070, -656),
        (-3365, -1104),
        (-3166, -801),
        (-3586, -368),
        (-4135, -595),
    ],
    "West Blatchington": [
        (-4731, -1386),
        (-4759, -2337),
        (-4124, -2066),
        (-3965, -1538),
        (-4178, -1012),
    ],
    "Mile Oak": [
        (-6154, -1567),
        (-6263, -2315),
        (-6533, -3235),
        (-7069, -3423),
        (-6831, -2117),
        (-6058, -1747),
    ],
    "Southwick": [
        (-7278, -1508),
        (-6418, -1465),
        (-5644, -1082),
        (-5190, -808),
        (-6652, -515),
        (-7044, -684),
    ],
    "Bus Lewes": [
        (-218, -855),
        (592, -985),
        (2182, -3337),
        (1831, -2984),
        (1737, -2362),
        (228, -506),
    ],
    "Bus Pavilion": [
        (-445, 305),
        (-107, 439),
        (106, 464),
        (916, 744),
        (1910, 1190),
        (-139, 647),
    ],
}


def lane(path, closed=True):
    # A quadratic through the offset of each corner prevents a discontinuity
    # when the side of the road changes at a junction. Keep the wraparound
    # identical to any other corner.
    rows = []

    def displace(p, q, d, h):
        ux = (q[0] - p[0]) / distance(p, q)
        uz = (q[1] - p[1]) / distance(p, q)
        return p[0] + d * ux + uz * h, p[1] + d * uz - ux * h

    before = [path[-2]] + path if closed else path
    if not closed:
        rows.append(displace(path[0], path[1], 0, tags[path[0], path[1]][2]))
    for a, b, c in zip(
        before, path if closed else path[1:], path[1:] if closed else path[2:]
    ):
        h = tags[a, b][2]
        k = tags[b, c][2]
        turn = cosine(a, b, c)
        u = displace(b, a, 0, -h)
        v = displace(b, c, 0, k)
        p = ((u[0] + v[0]) / 2, (u[1] + v[1]) / 2)
        if turn > 0.975:
            rows.append(p)
            continue
        inset = 3.6 + min(1, 1 - turn) * 3.2
        left = displace(b, a, min(inset, 0.48 * distance(a, b)), -h)
        right = displace(b, c, min(inset, 0.48 * distance(b, c)), k)
        steps = 2 + int((1 - turn) * 3)
        for i in range(steps + 1):
            t = i / steps
            x, z = (
                left[j] * (1 - t) ** 2 + 2 * p[j] * t * (1 - t) + right[j] * t * t
                for j in (0, 1)
            )
            rows.append((x, z))
    if not closed:
        rows.append(displace(path[-1], path[-2], 0, -tags[path[-2], path[-1]][2]))
    # Remove sub-metre slivers and redundant points along straight streets.
    line = []
    for p in rows:
        if line and distance(p, line[-1]) < 1.18:
            continue
        line.append(p)
    if closed and distance(line[0], line[-1]) < 1:
        line.pop()

    # A heading threshold alone let many shallow bends collapse into a
    # single chord. On long streets that could cross the oncoming lane.
    # Restrict the maximum error of every displaced survey point to 12 cm.
    def simplify(a, b):
        if b <= a + 1:
            return [line[a]]
        x, z = line[a]
        dx, dz = line[b][0] - x, line[b][1] - z
        length = max(0.001, math.hypot(dx, dz))
        farthest = -1
        error = 0.12
        for j in range(a + 1, b):
            u, v = line[j][0] - x, line[j][1] - z
            offset = max(0, min(length, (u * dx + v * dz) / length))
            deviation = math.hypot(u - offset * dx / length, v - offset * dz / length)
            if deviation > error:
                error = deviation
                farthest = j
        if farthest == -1:
            return [line[a]]
        return simplify(a, farthest) + simplify(farthest, b)

    line = simplify(0, len(line) - 1) + line[-1:]
    return [[round(x, 2), round(z, 2)] for x, z in line]


# Longitude and latitude projected to the game grid for each stop.
# These are game services. The sightseeing loop uses the CSS timing points
# from https://www.buses.co.uk/services/BH/CSS in season order.
stops = {
    "ambulance": [(387.8, 481.1), (805.6, 598.2), (1415.2, 780.3)],
    "park-medic": [(74.5, -255.9), (465.9, 236.1), (1415.2, 780.3)],
    "pier-medic": [(-918.5, 547.0), (215.6, 754.5), (1415.2, 780.3)],
    "downs-medic": [(5134.1, 2442.2), (3556.3, 1744.8), (1415.2, 780.3)],
    "hove-medic": [(-4405.8, -465.4), (-1942.1, 282.3), (1415.2, 780.3)],
    "east-medic": [(6495.2, 2708.9), (4798.8, 2304.0), (1415.2, 780.3)],
    "station-medic": [(-1423.2, -485.7), (-408.7, -273.4), (1415.2, 780.3)],
    "cab": [
        (-411, -235),
        (-434, -161),
        (-398, 336),
        (355, 657),
        (-87, 747),
        (-336, 721),
        (-1018, 522),
    ],
    "bus": [
        (-1495, 86),
        (-1224, 143),
        (-744, 264),
        (-532, 298),
        (-255, 452),
        (102, 599),
        (355, 658),
        (215, 754),
        (-88, 748),
    ],
    "delivery": [
        (-54.7, 571.1),
        (27.4, 583.5),
        (354.9, 657.8),
        (620, 757),
        (1339, 981),
        (1767, 1115),
    ],
    "hove-cab": [
        (-2438, -955),
        (-2571, -668),
        (-2241, -154),
        (-1990, -75),
        (-1778, 317),
    ],
    "sightseeing": [
        (-199.5, 764.2),   # Palace Pier
        (-1030, 523.6),    # West Pier / i360
        (-2379, 165),      # Grand Avenue
        (-1925.1, -67.2),  # Palmeira Square
        (-768.5, -520.5),  # Seven Dials
        (-424.3, -250.7),  # Brighton Station
        (-545.8, 258.3),   # Clock Tower
        (-83, 509),        # Royal Pavilion
        (724.4, -144.6),   # Pepper Pot
        (1588.8, -565.8),  # Race Hill on Freshfield Road
        (2388.9, 1527.6),  # Marina / The Waterfront
        (1091, 1021.9),    # Paston Place
        (-199.5, 764.2),
    ],
    # The vehicle leaves each engine hall on its own apron before
    # picking up the main road here. Incidents are fictional.
    "fire": [(-221.5,-820.2), (77,-479), (-96,185), (-498.2,670)],
    "hove-watch": [(-3899.2,-1435.6), (-4405.8,-465.4), (-4245,-126), (-2115,245)],
    "coast-watch": [(2245.3,1042.8), (2097,1094), (857.7,144.1), (729.9,949.1)],
    # Dispatchers send a recovery truck via a stranded car to a workshop.
    "recovery": [(-111, 732),(-75,208),(137,-1315)],
    "tow": [(682,934),(1030,1041),(1639,-721)],
    "hove-tow": [(-3545, -85),(-4304,-136),(-5141,-570)],
    "market-run": [(-300, 49), (-24, 10), (-15, -381), (-62, -566), (-176, -764)],
}


def jobs():
    result = {}
    for key, targets in stops.items():
        buses = key != "delivery"
        if buses not in routable:
            routable[buses] = component(buses)
        nodes = routable[buses]
        pins = [min(nodes, key=lambda n: distance(n, pin)) for pin in targets]
        # Roads can be one-way and the opposing lane may be busy. Keep
        # navigation, the initial heading and stop targets on the left.
        path = [pins[0]]
        for i, (a, b) in enumerate(zip(pins, pins[1:])):
            if key == "sightseeing" and i == 10:
                # Round The Strand's one-way turning circle to return to town.
                # A U-turn at the stop would need more than both lanes.
                turn = min(nodes, key=lambda n: distance(n, (2437.7, 1533.8)))
                path.extend(connect(a, turn, buses, ())[1:])
                a = turn
            path.extend(connect(a, b, buses, ())[1:])
        line = lane(path, False)
        result[key] = []
        start = 0
        for pin in pins[1:-1]:
            # A named stop can be halfway along a simplified segment.
            def closest(j):
                x, z = line[j - 1]
                dx, dz = line[j][0] - x, line[j][1] - z
                t = ((pin[0] - x) * dx + (pin[1] - z) * dz) / (dx * dx + dz * dz)
                t = max(0, min(1, t))
                q = [round(x + dx * t, 2), round(z + dz * t, 2)]
                return distance(pin, q), j, q

            gap, end, q = min(closest(j) for j in range(start + 1, len(line)))
            assert gap < 6, (pin, q)
            if distance(q, line[end - 1]) < 0.93 and end - 1 > start:
                end -= 1
            elif distance(q, line[end]) > 0.93:
                line.insert(end, q)
            result[key].append(line[start : end + 1])
            start = end
        result[key].append(line[start:])
    Path("src/workRoutes.json").write_text(
        json.dumps(result, separators=(",", ":")) + "\n"
    )


def main():
    build()
    lines = {}
    for name, points in runs.items():
        path = circuit(points, name.startswith("Bus"))
        line = lane(path)
        size = sum(distance(a, b) for a, b in zip(line, line[1:] + line[:1]))
        if size < 600 or len(line) < 12:
            raise ValueError(name)
        lines[name] = line
        print(name, len(line), round(size))
    jobs()
    output.write_text(json.dumps(lines, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    main()
