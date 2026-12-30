// The game, simulated opponents and multiplayer referee share the same
// course geometry. Nothing here depends on a renderer or browser storage.
import roads from './roads.mjs'
// The 105.6 x 67.1 m court in places.json fixes the centre and bearing.
export const falmer = { id: 'stadium', x: 3652.2, z: -3934.9, a: Math.PI - 2.6113, w: 205 }
const c = Math.cos(falmer.a),
  s = Math.sin(falmer.a)
export const stadiumPoint = (x, z) => [falmer.x + x * c - z * s, falmer.z + x * s + z * c]
const kite = [
  [31, 1089],
  [139, 1097],
  [211, 1110],
  [267, 1144],
  [293, 1193],
  [298, 1243],
  [265, 1299],
  [217, 1323],
  [129, 1311],
  [57, 1305],
  [-8, 1264],
  [-35, 1198],
  [-22, 1123],
  [31, 1089],
]
const offshore = [
  [-4337, 165],
  [-3606, 242],
  [-2983, 367],
  [-2401, 472],
  [-1745, 604],
  [-1360, 811],
  [-1124, 986],
  [-845, 1023],
  [-491, 1114],
  [-285, 1297],
  [-129, 1388],
  [61, 1326],
  [317, 1204],
  [546, 1169],
  [947, 1308],
  [1452, 1485],
  [1735, 1702],
  [1869, 1966],
  [2108, 2072],
  [2541, 2110],
  [2835, 2112],
  [3064, 2062],
  [3202, 1923],
]
export const seaRaces = [
  ['kite-cup', 'Pier Jet Cup', 'Two laps by Palace Pier · Jet skis', kite, 2, 19, 2.41, 3, 23, 41],
  [
    'powerboat',
    'Offshore Grand Prix',
    'Hove Lagoon to the marina · Speedboats',
    offshore,
    1,
    42,
    4.04,
    3,
    42.7,
    42,
  ],
]
export const atan = (x, z) => Math.atan2(x, -z)
export const delta = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b))
const gap = ([x, z], [a, b]) => Math.hypot(x - a, z - b)
export const dir = ([x, z], [a, b]) => atan(a - x, b - z)
export function gate(a, across, d) {
  const [x, z, angle] = a
  return [
    x + Math.cos(angle) * across + Math.sin(angle) * d,
    z + Math.sin(angle) * across - Math.cos(angle) * d,
    angle,
  ]
}
// A three-lap oval tucked between the two goals.
const stadium = [
  [-13, -23],
  [5, -23],
  [20, -23],
]
for (const side of [1, -1]) {
  for (let j = 1; j <= 5; j++) {
    const a = (j * Math.PI) / 5
    stadium.push([side * (20 + 23 * Math.sin(a)), -side * 23 * Math.cos(a)])
  }
  if (side === 1) stadium.push([-2, 23], [-20, 23])
}
stadium.push(stadium[0])

// 402.3 metres along the straight section below Madeira Terrace.
const sprint = [
  [261.4, 800.9],
  [492.4, 873.1],
  [615.4, 914],
  [659, 927],
  [710.8, 943.6],
]
const drag = [[...sprint[0]]]
let length = 0
for (let i = 1; i < sprint.length; i++) {
  const l = gap(sprint[i], sprint[i - 1])
  const a = [...sprint[i - 1], dir(sprint[i - 1], sprint[i])]
  for (let d = 70; d < l - 18; d += 70) drag.push(gate(a, 0, d).slice(0, 2))
  const step = Math.min(l, 402.3 - length)
  drag.push(gate(a, 0, step).slice(0, 2))
  length += step
  if (length >= 402.29) break
}
const breakers = [
  [-239, 920],
  [-285, 920],
  [-355, 936],
  [-410, 964],
  [-425, 1007],
  [-401, 1046],
  [-347, 1052],
  [-265, 1039],
  [-221, 1005],
  [-210, 959],
  [-239, 920],
]
// Travel and corner advice is shared by races and solo time trials.
export function cornerGuide(points, r) {
  const turns = [],
    remaining = [],
    speeds = []
  // Work back from each bend to give the field enough braking distance.
  for (let j = points.length - 1; j >= 0; j--) {
    const d = j + 1 < points.length ? gap(points[j], points[j + 1]) : 0
    remaining[j] = d + (remaining[j + 1] || 0)
    const turn = j > 0 && d ? delta(dir(points[j], points[j + 1]), dir(points[j - 1], points[j])) : 0
    turns[j] = turn
    const limit =
      Math.abs(turn) < 0.102
        ? Infinity
        : Math.max(5.8, Math.sqrt((r * 12) / Math.max(0.04, 1 - Math.cos(turn))) * 0.81)
    speeds[j] = Math.min(limit, Math.sqrt((speeds[j + 1] ?? Infinity) ** 2 + 19 * d))
  }
  return { turns, remaining, speeds }
}

export const races = [
  ['speed-trial', 'Madeira quarter mile', 'Madeira Drive · Head to head', drag, 1, 5.5, 1.51, 1, 45],
  [
    'stadium-cup',
    'Stadium Cup',
    'Falmer · Three laps',
    stadium.map((p) => stadiumPoint(...p)),
    3,
    8.1,
    1.86,
    3,
    20.4,
  ],
  ['surf-cup', 'Surf Cup', 'Race offshore at Palace Pier', breakers, 1, 15.1, 2.43, 3, 8.45],
  [
    'kemp-circuit',
    'Kemp Town Circuit',
    'Two laps · St James’s and Marine Parade',
    roads['kemp-circuit'],
    2,
    6.3,
    1.47,
    3,
    25.5,
  ],
  [
    'station-dash',
    'Last Train',
    'Station to Kemp Town via the Clock Tower',
    roads['station-dash'],
    1,
    6.2,
    1.5,
    3,
    28,
  ],
  ['kings-cup', 'Kingsway Cup', 'Hove Lagoon to Palace Pier', roads['kings-cup'], 1, 8.8, 1.62, 3, 40],
  [
    'west-circuit',
    'Brunswick Circuit',
    'Two laps · Western Road and Kingsway',
    roads['west-circuit'],
    2,
    6.6,
    1.58,
    3,
    30.7,
  ],
  ['downs-run', 'Downs to Sea', 'Ditchling Road to the pier', roads['downs-run'], 1, 8.65, 1.53, 3, 38.6],
  [
    'city-enduro',
    'Coast to Coast',
    'Southwick to the east end of the map',
    roads['city-enduro'],
    1,
    9.5,
    1.65,
    3,
    41.3,
  ],
  ...seaRaces,
  ['whitehawk', 'Whitehawk Stakes', 'Brighton Racecourse · Turf race', roads.whitehawk, 1, 7.2, 1.67, 3, 39],
].map(([id, name, detail, local, laps, r, grid, opponents, pace, boat]) => {
  const points = [local[0]]
  for (let lap = 0; lap < laps; lap++) points.push(...local.slice(1))
  const { turns, remaining, speeds } = cornerGuide(points, r)
  const line = [...points[0], dir(points[0], points[1])]
  const start = gate(line, grid, 0)
  return {
    id,
    name,
    detail,
    points,
    road: !!roads[id],
    boat,
    turns,
    remaining,
    speeds,
    r,
    grid,
    opponents,
    pace,
    line,
    laps,
    start,
    gates: local.length - 1,
    length: Math.round(points.reduce((v, p, i) => (i ? v + gap(points[i - 1], p) : 0), 0)),
  }
})

// Advance only when the vehicle's actual swept path touched this gate.
// Use the same rule for the human driver and every rival.
export function passedGate(rider, body, course) {
  const [x, z] = course.points[rider.index]
  const dx = body.x - rider.lastX,
    dz = body.z - rider.lastZ
  const t = Math.min(
    1,
    Math.max(0, ((x - rider.lastX) * dx + (z - rider.lastZ) * dz) / (dx * dx + dz * dz || 1)),
  )
  const passed = Math.hypot(rider.lastX + t * dx - x, rider.lastZ + t * dz - z) <= course.r
  rider.lastX = body.x
  rider.lastZ = body.z
  if (passed) rider.index++
  return passed
}

// The quarter mile runs side by side. Four-vehicle events use two rows,
// including clearance for double-deckers and the long offshore hull.
export const seats = (course) => (course.id === 'speed-trial' ? 2 : 4)
export function startBox(course, slot) {
  return gate(
    course.line,
    slot % 2 ? -course.grid : course.grid,
    slot < 2 ? 0 : -(course.boat === 42 ? 11.8 : 10.02),
  )
}
