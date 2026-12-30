// Mapped centre line of Madeira Drive. The lower road lies below the top
// promenade. A coarse terrain tile otherwise tilts the whole street sideways.
const drive = [
  [217.7, 787.9],
  [261.4, 800.9],
  [283.56, 807.79],
  [492.36, 873.1],
  [615.4, 914],
  [659, 927],
  [710.8, 943.6],
  [729.9, 949.1],
  [857.4, 988.1],
  [905.5, 1003.2],
  [1031.5, 1040.2],
  [1069, 1053.8],
  [1097.3, 1063.5],
  [1160.12, 1086.18],
  [1308.7, 1137.28],
  [1430, 1170],
]
// Front fence of the deck, much of OSM way 1012236978. Use the
// pre-indentation alignment behind the bow windows of Shelter Hall.
const edge = [
  [279.61, 797.01],
  [339.14, 813.43],
  [445.84, 846.66],
  [588.3, 892.23],
  [751.36, 944.41],
  [815.89, 964.34],
  [869.4, 980.48],
  [881.48, 984.69],
  [943.18, 1003.61],
  [950.67, 1005.85],
  [1085.77, 1047.94],
  [1100.85, 1052.69],
]
const bank = [
  [279.2, 789.1],
  [339, 805.8],
  [376, 816.88],
  [449, 839.61],
  [470.71, 843.94],
  [493.04, 849.73],
  [515.82, 858.56],
  [543.84, 867.51],
  [567.42, 875.06],
  [585.97, 880.65],
  [638.72, 898.35],
  [665.62, 906.55],
  [708.12, 919.89],
  [754.28, 934.03],
  [792.8, 945.72],
  [851.62, 964.47],
  [878.15, 972.48],
  [912.45, 983.39],
  [918.39, 985.09],
  [946.51, 993.97],
  [1017.93, 1016.17],
  [1053.49, 1027.15],
  [1090.4, 1038.27],
  [1120.52, 1047.26],
  [1159, 1057.53],
  [1282, 1086.7],
]
// Median heights on the landward and seaward sides of the retaining
// wall from transverse EA LiDAR strips, shifted into the game datum.
const upper = [
  [260, 8.26],
  [295, 8.6],
  [348, 9.26],
  [420, 10.01],
  [565, 10.6],
  [620, 10.78],
  [735, 11.23],
  [916, 11.95],
  [980, 12.2],
  [1090, 12.7],
  [1166, 12.92],
  [1300, 13.254],
]
const lower = [
  [180, -1.35],
  [258, -1.88],
  [295, -2.39],
  [420, -2.3],
  [565, -2.37],
  [735, -2.31],
  [916, -2.47],
  [980, -2.41],
  [1090, -2.57],
  [1166, -2.64],
  [1256, -2.59],
  [1342, -2.28],
]
function sample(xs, x) {
  let i = 0,
    j = xs.length - 1
  while (i + 1 < j) {
    const k = (i + j) >> 1
    if (xs[k][0] <= x) i = k
    else j = k
  }
  const [u, y] = xs[i],
    [v, Y] = xs[j]
  return y + ((Y - y) * (x - u)) / (v - u)
}
export const lowerRoad = (x) => sample(drive, x),
  parade = (x) => sample(upper, x),
  madeiray = (x) => sample(lower, x)
export const esplanade = (x) => sample(edge, x),
  cliffEdge = (x) => sample(bank, x)
export const terraceY = 3.55
export const bayCount = 151
export const spanWidth = (edge.at(-1)[0] - edge[0][0]) / bayCount
export function ironBay(i) {
  const x = edge[0][0] + spanWidth * i
  return [x, esplanade(x)]
}
const bounded = (t) => Math.min(1, Math.max(0, t))
function smooth(t) {
  t = bounded(t)
  return t * t * (3 - 2 * t)
}
const mix = (a, b, t) => a + (b - a) * t
export function madeiraProfile(x, z, ground) {
  const delta = z - lowerRoad(x)
  if (x <= 171 || x >= 1382 || delta <= -52 || delta >= 29) return ground
  const cliff = z - cliffEdge(x)
  const low = madeiray(x) + Math.min(0.169, -delta * 0.012)
  const high = parade(x) - Math.min(0, cliff) * 0.011
  // Keep the steep transition behind the flint face. Between the
  // carriageways the road rises again at the foot of Duke's Mound.
  const back = mix(high, low, smooth((cliff + 4.19) / 1.76))
  const duke = sample(
    [
      [1106, 1058.72],
      [1166.01, 1072.67],
      [1214.32, 1086.33],
      [1256.99, 1099.16],
      [1342.11, 1124.88],
    ],
    x,
  )
  const ramp = sample(
    [
      [1106, 0],
      [1166, 1.917],
      [1214, 3.463],
      [1257, 4.794],
      [1342, 7.18],
    ],
    x,
  )
  const rise = ramp * smooth((x - 1108) / 25) * smooth((z - duke + 9) / 6) * smooth((duke + 7.2 - z) / 3.35)
  let profile = back + rise
  if (x < 291) {
    const lowerBlend = smooth((27 + delta) / 13)
    profile = mix(mix(ground, low, lowerBlend), profile, smooth((x - 259) / 32))
  }
  const mixX = smooth((x - 171) / 63) * smooth((1382 - x) / 111)
  const mixZ = smooth((delta + 52) / 13) * smooth((29 - delta) / 22)
  return mix(ground, profile, mixX * mixZ)
}

export const staircase = [
  { x: 735.29, end: 706.18, treads: 84, land: 36 },
  { x: 595.48, end: 568.16, treads: 80, land: 34 },
]
export function stepPoint(s, i) {
  const l = s.land,
    at = l / s.treads,
    t = bounded(i / s.treads)
  const x = mix(s.x, s.end, t)
  const bottom = esplanade(s.x) - 3.68,
    top = cliffEdge(s.end) + 1.521
  const z = mix(bottom, top, t)
  const y =
    i < l
      ? mix(madeiray(s.x) + 0.254, terraceY, t / at)
      : mix(terraceY, parade(s.end) + 0.17, (t - at) / (1 - at))
  return [x, z, y]
}
export function stairFloor(x, z, prior) {
  if (prior == null) return
  for (const s of staircase) {
    if (x < s.end - 4.05 || x > s.x + 1.24) continue
    if (
      x <= s.end + 0.395 &&
      prior > parade(s.end) - 0.72 &&
      z >= cliffEdge(x) - 4.18 &&
      z <= cliffEdge(s.end) + 2.867
    )
      return parade(s.end) + 0.21
    const [a, b] = stepPoint(s, 0),
      [u, v] = stepPoint(s, s.treads)
    const d = Math.hypot(u - a, v - b),
      t = ((x - a) * (u - a) + (z - b) * (v - b)) / d
    if (t < -0.293 || t > d + 0.418 || Math.abs((x - a) * (v - b) - (z - b) * (u - a)) > 1.353 * d) continue
    const y = stepPoint(s, Math.ceil(bounded(t / d) * s.treads))[2]
    if (Math.abs(y - prior) < 0.861) return y + 0.015
  }
}
export function terraceFloor(x, z, prior) {
  if (prior == null || x < 275 || x > 1105 || z < 780 || z > 1060) return
  if (x > 558 && x < 740) {
    const stair = stairFloor(x, z, prior)
    if (stair != null) return stair
  }
  const upper = parade(x),
    offset = z - cliffEdge(x)
  if (Math.abs(prior - upper) < 0.9 && offset >= -5.373 && offset <= 0.43) return upper + 0.084
  if (
    Math.abs(prior - terraceY) < 0.61 &&
    x >= 279.13 &&
    x <= 1101.57 &&
    z >= cliffEdge(x) - 0.24 &&
    z <= esplanade(x) + (x > 875 && x < 947 ? 6.96 : 0.83)
  )
    return terraceY + 0.018
}

export const galleries = Array.from({ length: 8 }, (_, i) => {
  const [x, z] = ironBay(i * 19 + 9)
  return { id: 'terrace', x, z, a: 0, w: 109, index: i }
})
export function upperLip(x, z) {
  if (x < 279.61 || x > 1100.85 || z < 780 || z > 1050) return
  const margin = z - cliffEdge(x)
  if (margin >= -5.348 && margin <= 0.251) return parade(x) + 0.073
}
export const venueFront = [
  [-32.17, 7.32],
  [-32.17, 11.2],
  [-14.86, 11.2],
  [-14.86, 13.64],
  [14.86, 13.64],
  [14.86, 11.2],
  [32.13, 11.2],
  [32.13, 7.27],
]
export const liftX = 914.62,
  liftZ = 987.19,
  liftA = 0.299
export const liftSite = { id: 'concorde', x: liftX, z: liftZ, a: liftA, w: 74 }
export const concordeStart = [
  'concorde',
  'Concorde 2',
  899.922,
  998.205,
  0.299,
  'Live room · DJ booth and lights',
]
export const terraceStops = [
  ['lift', 'Madeira Lift', 909.91, 1001.27, 0.298, 'Concorde 2 · Ride to Marine Parade'],
  ['walk', 'Madeira Walk', 912.98, 992.42, 0.298, 'Madeira Terrace · Middle stop'],
  ['east-cliff', 'Marine Parade', 917.03, 979.53, Math.PI + 0.298, 'Madeira Lift · Upper stop'],
]
export const liftFloors = [-2.269, terraceY, 11.992]
export function liftAt(p) {
  if (p.x < 902 || p.x > 925 || p.z < 970 || p.z > 1008) return
  return terraceStops.find(
    (s, i) =>
      Math.abs(p.y - liftFloors[i]) < 1.48 && Math.hypot(p.x - s[2], p.z - s[3]) < (i === 0 ? 4.11 : 4.47),
  )
}
export const shelters = [
  [348.8, 804.49, 0.248, 7],
  [382.85, 820.59, 0.26, 15.99],
  [434.32, 835.79, 0.26, 14.78],
  [481.26, 850.66, 0.312, 14.4],
  [518.13, 862.36, 0.311, 14.56],
  [606.27, 891.21, 0.312, 13.71],
  [643.5, 903.175, 0.309, 13.44],
].map(([x, z, a, w]) => ({ id: 'shelter', x, z, a, w }))
const cleared = new Set(['910.8,989.2', '880.5,988.4', '946.6,990.7'])
export const madeirafront = ([x, z]) =>
  x >= 880 && x <= 948 && z > 980 && z < 1000 && cleared.has(x + ',' + z)
