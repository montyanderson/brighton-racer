// Marine Drive from the eastern end of the Marina to Saltdean.
// Road axis in world metres and smoothed centre heights (cm) every 12 m.
// Based on OpenStreetMap and Environment Agency 1 m LiDAR DTM, see README.
export const eastRoad = [
  [3060.0, 1531.3],
  [3133.8, 1557.6],
  [3199.5, 1583.8],
  [3236.3, 1599.3],
  [3260.1, 1610.1],
  [3280.7, 1620.9],
  [3409.7, 1677.6],
  [3556.3, 1744.8],
  [3984.2, 1935.6],
  [4103.2, 1986.2],
  [4222.4, 2036.0],
  [4292.5, 2066.4],
  [4358.6, 2094.4],
  [4392.2, 2106.8],
  [4451.3, 2128.9],
  [4484.7, 2139.4],
  [4515.0, 2143.0],
  [4538.0, 2149.0],
  [4556.5, 2159.0],
  [4580.5, 2181.9],
  [4621.6, 2209.8],
  [4638.3, 2220.9],
  [4659.9, 2233.3],
  [4682.6, 2245.9],
  [4718.8, 2265.0],
  [4798.8, 2304.0],
  [4897.9, 2349.7],
  [5011.2, 2399.9],
  [5061.4, 2423.2],
  [5092.3, 2436.0],
  [5127.7, 2452.6],
  [5293.0, 2527.9],
  [5301.9, 2531.4],
  [5329.6, 2540.9],
  [5346.3, 2545.5],
  [5363.2, 2549.5],
  [5398.1, 2556.6],
  [5411.0, 2558.7],
  [5419.0, 2559.9],
  [5434.0, 2561.0],
  [5454.6, 2560.1],
  [5465.1, 2557.9],
  [5479.0, 2553.2],
  [5502.8, 2542.7],
  [5524.0, 2534.3],
  [5530.0, 2532.4],
  [5536.8, 2531.2],
  [5550.2, 2532.0],
  [5556.7, 2532.9],
  [5568.0, 2536.3],
  [5574.3, 2539.2],
  [5586.2, 2545.6],
  [5617.7, 2564.9],
  [5645.2, 2585.7],
  [5649.3, 2588.7],
  [5670.1, 2605.4],
  [5673.2, 2608.1],
  [5720.1, 2640.0],
  [5734.1, 2648.3],
  [5748.6, 2655.8],
  [5763.7, 2662.8],
  [5778.5, 2668.9],
  [5814.2, 2682.0],
  [5851.8, 2691.1],
  [5868.6, 2693.8],
  [5875.8, 2695.1],
  [5903.5, 2698.5],
  [5916.6, 2699.7],
  [5929.8, 2700.3],
  [5989.1, 2701.9],
  [6025.9, 2703.1],
  [6062.3, 2706.2],
  [6081.4, 2708.9],
  [6118.5, 2716.3],
  [6136.9, 2720.8],
  [6148.2, 2723.7],
  [6159.2, 2727.6],
  [6176.9, 2732.1],
  [6188.0, 2735.7],
  [6298.6, 2765.8],
  [6412.6, 2793.4],
  [6476.7, 2802.4],
  [6503.3, 2807.0],
  [6554.9, 2817.1],
  [6581.8, 2822.3],
  [6635.6, 2837.5],
  [6651.5, 2841.7],
  [6669.1, 2846.8],
  [6681.2, 2850.6],
  [6695.1, 2855.5],
  [6729.2, 2866.6],
  [6797.7, 2890.3],
  [6821.6, 2898.5],
  [6880.6, 2919.0],
  [6922.1, 2934.8],
  [6986.3, 2962.0],
  [7022.7, 2978.7],
]
const levels = [
  2158, 2150, 2134, 2117, 2100, 2083, 2066, 2049, 2033, 2017, 2003, 1989, 1975, 1959, 1943, 1925, 1907, 1896,
  1892, 1897, 1908, 1923, 1943, 1966, 1991, 2017, 2043, 2067, 2093, 2119, 2144, 2167, 2190, 2213, 2235, 2255,
  2271, 2284, 2292, 2296, 2297, 2295, 2289, 2279, 2266, 2248, 2225, 2201, 2177, 2153, 2130, 2107, 2084, 2062,
  2043, 2025, 2010, 1996, 1985, 1974, 1966, 1961, 1957, 1955, 1956, 1958, 1962, 1968, 1975, 1983, 1991, 2000,
  2008, 2016, 2023, 2030, 2038, 2046, 2053, 2061, 2069, 2077, 2085, 2093, 2100, 2109, 2117, 2125, 2132, 2139,
  2144, 2145, 2141, 2134, 2124, 2110, 2093, 2071, 2045, 2018, 1987, 1953, 1915, 1874, 1834, 1794, 1755, 1715,
  1673, 1633, 1597, 1563, 1531, 1497, 1462, 1425, 1385, 1348, 1310, 1263, 1209, 1189, 1202, 1211, 1220, 1259,
  1315, 1375, 1433, 1489, 1546, 1605, 1662, 1718, 1776, 1834, 1894, 1954, 2011, 2069, 2126, 2182, 2236, 2287,
  2333, 2374, 2410, 2441, 2467, 2491, 2510, 2523, 2531, 2537, 2542, 2548, 2553, 2558, 2561, 2562, 2561, 2559,
  2559, 2557, 2554, 2548, 2542, 2535, 2528, 2520, 2510, 2497, 2482, 2460, 2430, 2393, 2351, 2305, 2252, 2192,
  2127, 2054, 1978, 1900, 1818, 1734, 1650, 1568, 1487, 1408, 1330, 1255, 1180, 1105, 1030, 954, 879, 805,
  731, 658, 587, 521, 464, 426, 421, 454, 514, 586, 665, 749, 838, 931, 1028, 1125, 1224, 1324, 1427, 1529,
  1628, 1724, 1816, 1905, 1992, 2076, 2158, 2239, 2318, 2394, 2468, 2538, 2603, 2664, 2724, 2781, 2834, 2884,
  2931, 2976, 3021, 3064, 3108, 3149, 3190, 3229, 3267, 3302, 3333, 3361, 3387, 3411, 3432, 3450, 3464, 3474,
  3478, 3473, 3460, 3435, 3403, 3363, 3317, 3263, 3203, 3138, 3069, 2996, 2918, 2837, 2756, 2675, 2595, 2515,
  2433, 2353, 2273, 2193, 2113, 2033, 1954, 1875, 1796, 1716, 1636, 1556, 1476, 1397, 1318, 1243, 1173, 1106,
  1040, 977, 917, 862, 816, 781, 758, 743, 738, 745, 766, 801, 851, 910, 976, 1045, 1115, 1182, 1247, 1307,
  1364, 1418, 1469, 1515, 1556, 1594, 1629, 1662, 1689, 1711, 1726, 1734, 1737, 1734, 1726, 1714, 1698, 1683,
  1676,
]
function ramp(t) {
  const s = Math.min(1, Math.max(0, t))
  return s * s * (3 - 2 * s)
}
function roadEdge(x) {
  let i = 0,
    j = eastRoad.length - 1
  while (j > i + 1) {
    const m = (i + j) >> 1
    if (x < eastRoad[m][0]) j = m
    else i = m
  }
  return i
}
export function eastAxis(x) {
  const i = roadEdge(x)
  const [X, Z] = eastRoad[i],
    [U, V] = eastRoad[i + 1]
  return Z + ((V - Z) * (x - X)) / (U - X)
}
export function roadLevel(x) {
  const t = Math.min(levels.length - 1, Math.max(0, (x - 3060) / 12)),
    i = Math.min(levels.length - 2, t | 0)
  return (levels[i] + (levels[i + 1] - levels[i]) * (t - i)) / 100
}

function strength(x) {
  return ramp((x - 3060) / 42) * ramp((6996 - x) / 42)
}

// Keep the meadow above the chalk face off the two lanes and pavement.
// The narrowest point has less than 17 m from the centre line to the lip.
export function crestWidth(x, walk) {
  if (x <= 3060 || x >= 6996) return 40
  return 40 - strength(x) * Math.max(0, 40 + 10.7 + divide(x) - walk + eastAxis(x))
}
function divide(x) {
  return (
    3.8 * ramp((x - 3170) / 25) * ramp((3300 - x) / 25) + 11 * ramp((x - 4338) / 78) * ramp((4640 - x) / 43)
  )
}

export function marineProfile(x, z, ground) {
  const delta = z - eastAxis(x)
  // Project to the perpendicular section, smoothing direction through the
  // junctions. An outward fall sends rain towards the two kerbs.
  const junction = ramp((x - 5320) / 30) * ramp((5610 - x) / 30)
  const half = 10 - 6 * junction
  const tangent = (eastAxis(x + half) - eastAxis(x - half)) / (2 * half)
  const d = delta / Math.hypot(1, tangent)
  const share = strength(x) * ramp((21 + divide(x) - Math.abs(d)) / 11)
  if (share === 0) return ground
  const centre = roadLevel(x + (delta * tangent) / (1 + tangent * tangent))
  return ground + share * (centre - (0.012 - 0.003 * junction) * Math.min(7, Math.abs(d)) - ground)
}

export const school = { id: 'roedean', x: 3565.2, z: 1535.35, a: 0.474, w: 224, level: 1, extent: 113 }
export const pavilion = { id: 'practice', x: 3539.8, z: 1690.7, a: 0.427, w: 34 }
export const courtBanks = [
  // The hockey, football and tennis pitches occupy four different benches.
  // Width, depth, base level and longitudinal and cross slopes are in m.
  {
    id: 'playingField',
    kind: 'hockey',
    x: 3766,
    z: 1662.9,
    a: -0.0603,
    w: 101.5,
    d: 61,
    y: 31.72,
    dx: 0.0029,
    dz: -0.0084,
  },
  {
    id: 'playingField',
    kind: 'football',
    x: 3868.4,
    z: 1655,
    a: 0.418,
    w: 59.6,
    d: 30,
    y: 35.74,
    dx: 0,
    dz: -0.016,
  },
  {
    id: 'playingField',
    kind: 'tennis',
    x: 3860.2,
    z: 1697.8,
    a: 0.425,
    w: 70.8,
    d: 36.4,
    y: 31.89,
    dx: 0,
    dz: -0.0066,
    courts: [
      [3835.6, 1686.6],
      [3852.2, 1694.1],
      [3868.3, 1701.5],
      [3884.9, 1709],
    ],
  },
  {
    id: 'playingField',
    kind: 'tennis',
    x: 3834.88,
    z: 1739.24,
    a: 0.429,
    w: 120.84,
    d: 34.56,
    y: 27.59,
    dx: 0,
    dz: -0.015,
    courts: [
      [3786.6, 1717.5],
      [3799.7, 1723.3],
      [3812.7, 1729.3],
      [3825.8, 1735.3],
      [3838.9, 1741],
      [3852, 1747],
      [3865.1, 1753],
      [3881.9, 1756.8],
    ],
  },
]
export const carBallStart = [
  'carball',
  'Car Football',
  courtBanks[0].x - 24 * Math.cos(courtBanks[0].a),
  courtBanks[0].z - 24 * Math.sin(courtBanks[0].a),
  courtBanks[0].a + Math.PI / 2,
  'Roedean · Score three goals against a rival',
]
export function campusFootprint([x, z]) {
  return (x === 3655.8 && z === 1574.9) || (x === 3538.7 && z === 1683.6)
}
export function coordinates(site, x, z) {
  const c = Math.cos(site.a),
    s = Math.sin(site.a)
  return [(x - site.x) * c + (z - site.z) * s, (z - site.z) * c - (x - site.x) * s]
}

export function campusProfile(x, z, ground) {
  if (x < 3435 || x > 3930 || z < 1440 || z > 1810) return ground
  if (x < 3680 && z <= 1660) {
    const [u, v] = coordinates(school, x, z)
    const share = ramp((100 - Math.abs(u)) / 24) * ramp((v + 20) / 20) * ramp((57 - v) / 16)
    if (!share) return ground
    // Front lawns and the terrace are almost level before the sudden drop
    // to the cricket ground. A short rise leads up to the clock tower.
    const bank = 41.68 + 2.1 * ramp((18 - v) / 23) - Math.max(0, Math.abs(u) - 14) * 0.037
    return ground + (bank - ground) * share
  }
  if (x < 3690 || z < 1590) return ground
  let weight = 0,
    surface = 0
  for (const f of courtBanks) {
    const [u, v] = coordinates(f, x, z)
    const edge = Math.max(Math.abs(u) - f.w * 0.5, Math.abs(v) - f.d * 0.5)
    if (edge >= 9) continue
    const blend = ramp((7 - edge) / 5) ** 2
    weight += blend
    surface += blend * (f.y + f.dx * u + f.dz * v)
  }
  if (!weight) return ground
  return ground + (surface / weight - ground) * Math.min(1, weight)
}

export const entranceSteps = Array.from({ length: 15 }, (_, i) => ({
  top: 45.017 - i * 0.186,
  z: 5.44 + i * 0.366,
  w: 4.831 + i * 0.061,
}))
export function campusFloor(x, z, relief) {
  if (x < 3554 || x > 3902 || z < 1534 || z > 1782) return
  if (x < 3570 && z < 1552) {
    const [u, v] = coordinates(school, x, z)
    if (v < 4.9 || v > 10.77) return
    const step = entranceSteps[Math.max(0, Math.round((v - 5.44) / 0.366))]
    if (step && Math.abs(u - 1.31) <= step.w * 0.5) return Math.max(relief(x, z) + 0.091, step.top)
  }
  if (x < 3712 || z < 1628) return
  for (const f of courtBanks) {
    const [u, v] = coordinates(f, x, z)
    if (Math.abs(u) <= f.w / 2 && Math.abs(v) <= f.d / 2) return relief(x, z) + 0.123
  }
}

export const flint = [
  [
    [3313.2, 1625.5],
    [3322.1, 1627.4],
    [3342.8, 1636.7],
    [3346.6, 1639.9],
    [3409.4, 1667.1],
  ],
  [
    [3418.7, 1671.2],
    [3625.7, 1763.6],
    [3845.8, 1862.5],
  ],
]
export const cricket = { id: 'cricket', x: 3478.2, z: 1626.6, a: 0.435, w: 156 }
export const roadsides = [
  { id: 'flintWall', x: 3364, z: 1646, a: 0, w: 114, wall: 0 },
  { id: 'flintWall', x: 3632, z: 1765, a: 0, w: 516, wall: 1 },
  cricket,
]
for (const [left, right] of [
  [3140, 4358],
  [4641, 5328],
  [5840, 6476],
  [6687, 6940],
]) {
  const sections = Math.ceil((right - left) / 135)
  for (let i = 0; i < sections; i++) {
    const x = left + ((i + 0.5) * (right - left)) / sections
    roadsides.push({ id: 'downland', x, z: eastAxis(x) + 15, a: 0, w: (right - left) / sections })
  }
}
