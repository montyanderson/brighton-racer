import { parkLocal, parkPoint, angle } from './deckPlan.js'
// Along the Boulevard, in the same local coordinates as the car park.
// The bowling building is OSM way 61636512. Its north-east corner is
// set back for the entrance and the pedestrian plaza.
export const leisureY = -7.26
export const north = 88.56,
  alleyLeft = 71.68,
  alleyRight = 129.31
export const laneCount = 26,
  lanePitch = 1.984,
  foulLine = 114.32
export const lanePos = (i) => 100.45 + (12.5 - i) * lanePitch
export function alley(u, v) {
  return u > alleyLeft && u < alleyRight && v < 142.12 && v > (u >= 109.7 ? 84.5 : north)
}
export function laneAt(p) {
  if (!(p.x > 2020 && p.x < 2112 && p.z > 1532 && p.z < 1614)) return
  const [x, z] = parkLocal(p.x, p.z)
  const lane = Math.round(12.5 - (x - 100.45) / lanePitch)
  if (lane >= 0 && lane < laneCount && z > 104.5 && z < 114.42) return lane
}
export function atBowl({ x, z }) {
  return x > 2018 && x < 2112 && z > 1524 && z < 1613 && alley(...parkLocal(x, z))
}
export function plaza(x, z) {
  if (x < 1945 || x > 2243 || z < 1480 || z > 1663) return false
  const [u, v] = parkLocal(x, z)
  return u > -1 && (u < 249 || (u < 263.5 && v < 124)) && v >= 47.2 && v <= 148.3
}
export function leisureGrade(xs, zs, h) {
  for (let j = 0; j < zs.length; j++) {
    const z = zs[j]
    if (z < 1480 || z > 1668) continue
    for (let i = 0; i < xs.length; i++) {
      const x = xs[i]
      if (x < 1940 || x > 2248) continue
      const [u, v] = parkLocal(x, z)
      const gap = Math.min(u - 4, 252 - u, v - 46, 153 - v)
      if (gap <= 0) continue
      const d = j * xs.length + i
      const w = Math.min(1, gap / 13)
      h[d] += (leisureY - 0.24 - h[d]) * w
    }
  }
}
export const bowlStart = [
  'bowling',
  'Hollywood Bowl',
  ...parkPoint(lanePos(12), 110.66),
  angle + Math.PI,
  'Marina · Play ten frames',
]
export const golfStart = [
  'crazy-golf',
  'Pirates Cave',
  ...parkPoint(91.34, 78.673),
  angle,
  'Marina · 12 holes of crazy golf',
]
export function atGolf({ x, z }) {
  if (x < 2054 || x > 2098 || z < 1506 || z > 1543) return false
  const [u, v] = parkLocal(x, z)
  return (
    (u > 88.69 && u < 94.05 && v > 76.941 && v < 79.823) ||
    (u > 93.39 && u < 120.34 && ((v > 78.94 && v < 81.21) || (v > 60.32 && v < 62.06)))
  )
}
export const plazaStops = [
  golfStart,
  bowlStart,
  [
    'drive-thru',
    'McDonald’s drive-through',
    ...parkPoint(235.36, 83.31),
    angle + Math.PI,
    'Marina · Order at the intercom',
  ],
  ['boulevard', 'The Boulevard', ...parkPoint(210, 56), angle - Math.PI / 2, 'Westbound past Cineworld'],
]
export const hallNames = new Set([
  'Hollywood Bowl',
  'Cineworld',
  'Pirates Cave Adventure Golf (FunPlay Leisure)',
  'Trampolines (FunPlay Leisure)',
  'KFC',
  "McDonald's",
])
export const customBay = ([x, z, , , name]) =>
  x > 1980 && x < 2220 && z > 1490 && z < 1612 && hallNames.has(name)

// Landside outlines, rounded in the car park's survey frame. The old casino's
// south wall follows the full site outline, including the former service area.
export const gym = [
  [16.9, 85.6],
  [63.4, 85.5],
  [63.5, 139.9],
  [17, 140],
]
export const casino = [
  [141.2, 88],
  [191.4, 88.1],
  [191.3, 139.8],
  [141.1, 139.9],
]
export const chicken = [
  [48.2, 75.1],
  [75.2, 75.2],
  [75.3, 60.7],
  [48.3, 60.6],
]
export const burger = [
  [218.8, 81.2],
  [216.4, 81.3],
  [216.6, 94.7],
  [218.3, 94.9],
  [218.2, 98.6],
  [219.8, 98.5],
  [219.9, 102.6],
  [223.1, 102.4],
  [230.9, 97.4],
  [232.5, 95],
  [232.5, 84.2],
  [230.5, 84.2],
  [230.4, 72.5],
  [218.6, 72.5],
]
const sites = [
  [2193.7, 1700.4],
  [2239.8, 1611.1],
  [2226, 1719.4],
  [2214, 1745],
  [2027.8, 1585.7],
  [2151.4, 1590],
  [1989.2, 1521.3],
  [2052.1, 1512.5],
  [2182.9, 1569.4],
]
export function leisureSite([x, z]) {
  return x > 1970 && x < 2250 && z > 1490 && z < 1748 && sites.some(([u, v]) => x === u && z === v)
}
// Centre the lane a little further out at the windows than the mapped
// service line so the wide cars can fit, and round the two hairpins.
export const loop = [
  [203, 73.3],
  [211, 73.3],
  [219.3, 68.6],
  [221.3, 68.1],
  [223.5, 67.7],
  [225.9, 67.9],
  [229.1, 68.4],
  [231.8, 70.3],
  [233.5, 73],
  [235.36, 82],
  [235.67, 97.2],
  [234, 101.1],
  [231.3, 104.8],
  [228.5, 106.7],
  [224.1, 107.5],
  [221.4, 107],
  [217.6, 105.3],
  [214.2, 101.1],
  [213.2, 97.6],
  [213.17, 81.7],
  [213, 77.2],
  [211, 73.3],
]

// A delivery shift that starts on the approach, enters the clockwise
// one-way lane, serves the cinema and gym, and ends by the waterfront.
export const supperRun = [
  [[203, 57.33], [203, 66.2], [203.63, 70.29], [206, 72.63], ...loop.slice(1, 10), [235.5, 85.47]],
  [[235.5, 85.47], ...loop.slice(10, 19), [213.21, 88.71]],
  [
    [213.21, 88.71],
    [213, 80.2],
    [212.11, 76.62],
    [210.12, 74.24],
    [206.2, 72.6],
    [203.99, 70],
    [203, 65.9],
    [202, 60.16],
    [199.1, 56.81],
    [195, 55.62],
    [165, 56.45],
    [141, 57.05],
    [100, 56.8],
  ],
  [
    [100, 56.8],
    [87, 56.62],
    [79, 53.88],
    [34, 53.51],
    [26, 56.2],
    [20, 61.11],
    [12.4, 69.7],
    [9.7, 76.8],
    [10.1, 91.13],
  ],
  [
    [10.1, 91.13],
    [11.6, 128.12],
    [13.6, 138.8],
    [16.4, 143.04],
    [20.4, 145.56],
    [58, 145.28],
    [114, 145.03],
    [236, 144.9],
    [241.9, 143.7],
    [245.93, 139.61],
    [248, 129],
    [248, 90],
    [248, 73.4],
  ],
].map((path) => path.map((p) => parkPoint(...p)))

export function atCafe({ x, z }) {
  if (x < 2010 || x > 2215 || z < 1490 || z > 1604) return false
  const [u, v] = parkLocal(x, z)
  return (
    (u > 48.25 && u < 75.19 && v > 60.63 && v < 75.11) ||
    (u > 218.65 && u < 230.4 && v > 72.46 && v < 84.21) ||
    (u > 216.48 && u < 232.5 && v > 84.21 && v < 95.03)
  )
}
export function foodStop(p, foot) {
  const { x, z } = p
  if (x < 2010 || x > 2215 || z < 1490 || z > 1604) return
  const [u, v] = parkLocal(x, z)
  if (foot) {
    if (u > 51.6 && u < 71.7 && v > 67.31 && v < 69.96) return 'bucket'
    if (u > 218.7 && u < 226 && v > 77.27 && v < 79.87) return 'meal'
  }
  if (u > 232.86 && u < 239.37 && v > 81.824 && v < 89.69) return 'order'
  if (u > 209.65 && u < 215.97 && v > 85.33 && v < 92.51) return 'collect'
}

// The inland half of the apron is behind continuous frontages and a high
// breakwater. Keep the water itself and far horizon when passing a gap.
export function behindQuay(p) {
  if (p.y > -2.5 || !plaza(p.x, p.z)) return false
  const [u, v] = parkLocal(p.x, p.z)
  return u > 25 && u < 232 && v < 116
}
