import { seaRaces } from './oceanPlan.js'
// Optional local races. Rival bodies share the same contact solver, walls,
// wheel sampling and hit recovery as everyday traffic. Timing is per client.
import roads from './roadCourses.json' with { type: 'json' }
import { stadiumPoint } from './falmerPlan.js'
const atan = (x, z) => Math.atan2(x, -z)
const delta = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b))
const gap = ([x, z], [a, b]) => Math.hypot(x - a, z - b)
const dir = ([x, z], [a, b]) => atan(a - x, b - z)
function gate(a, across, d) {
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
].map(([id, name, detail, local, laps, r, grid, opponents, pace, boat]) => {
  const points = [local[0]]
  for (let lap = 0; lap < laps; lap++) points.push(...local.slice(1))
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

// Local, temporary road closure during a timed event. Index only the
// event corridor. Streets elsewhere in the city carry on as usual.
const closures = new WeakMap()
const cell = (x, z) => Math.floor(x / 48) * 10000 + Math.floor(z / 48)
function closure(course) {
  // On divided streets, a missed gate or wide corner can carry racers
  // onto the parallel carriageway. Keep both lanes and the run-off clear.
  const width = course.road ? 17 : course.id === 'speed-trial' ? 14 : 11
  const rows = new Map()
  for (let i = 1; i < course.points.length; i++) {
    const [x, z] = course.points[i - 1],
      [X, Z] = course.points[i]
    const dx = X - x,
      dz = Z - z,
      inv = 1 / (dx * dx + dz * dz || 1)
    for (
      let u = Math.floor((Math.min(x, X) - width) / 48);
      u <= Math.floor((Math.max(x, X) + width) / 48);
      u++
    )
      for (
        let v = Math.floor((Math.min(z, Z) - width) / 48);
        v <= Math.floor((Math.max(z, Z) + width) / 48);
        v++
      ) {
        const key = u * 10000 + v
        if (!rows.has(key)) rows.set(key, [])
        rows.get(key).push({ x, z, dx, dz, inv })
      }
  }
  const road = (p, margin = width) => {
    for (const r of rows.get(cell(p.x, p.z)) || []) {
      const x = p.x - r.x,
        z = p.z - r.z
      const u = Math.max(0, Math.min(1, (x * r.dx + z * r.dz) * r.inv))
      if ((x - u * r.dx) ** 2 + (z - u * r.dz) ** 2 < margin * margin) return true
    }
    return false
  }
  closures.set(course, road)
  return road
}
export function onStrip(course, p, margin) {
  if (course?.flags) return Math.hypot(p.x - course.x, p.z - course.z) < course.r + (margin ?? 5.7)
  return course && (closures.get(course) || closure(course))(p, margin)
}
export function rivalStart(course, i) {
  const [x, z, angle] = gate(
    course.line,
    i === 1 ? course.grid : -course.grid,
    i ? (course.road ? 11.34 : 8.3) : 0,
  )
  return {
    x,
    z,
    angle,
    desired: 0,
    vx: 0,
    vz: 0,
    spin: 0,
    hit: 0,
    turn: 0,
    rival: true,
    ground: undefined,
    air: 0,
    lastX: x,
    lastZ: z,
    index: 1,
    finish: 0,
    road: course.road,
    boat: course.boat,
    pace: course.road ? course.pace * [1.025, 1.091, 0.967][i] : course.pace * (1 - 0.074 * i),
    laneSide: i === 1 ? 1 : i === 2 && !course.road ? -0.17 : -1,
  }
}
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

function gapToGate(body, index, course) {
  const p = course.points[index]
  return p ? Math.hypot(body.x - p[0], body.z - p[1]) : 0
}
export function runRivals(run, P, dt) {
  const { course, cars } = run
  const { points, grid } = course
  run.place = 1
  for (const t of cars) {
    if (!t.finish && passedGate(t, t, course) && t.index === points.length) t.finish = run.time
    if (
      t.finish ||
      t.index > run.index ||
      (t.index === run.index && gapToGate(t, t.index, course) < gapToGate(P, run.index, course))
    )
      run.place++
    if (t.finish) {
      t.desired = 0
      t.turn = 0
      continue
    }
    const a = points[t.index - 1],
      b = points[t.index]
    const direction = dir(a, b),
      after = points[t.index + 1] || b
    const bend = after === b ? 0 : delta(dir(b, after), direction)
    let side = t.laneSide
    if (course.road) {
      // Leave room for a slower player or a car parked on the start line.
      const dx = P.x - t.x,
        dz = P.z - t.z
      const towards = dx * Math.sin(direction) - dz * Math.cos(direction)
      if (towards > 0 && towards < 43 && P.speed + 1.5 < Math.hypot(t.vx, t.vz)) {
        const offset = (P.x - a[0]) * Math.cos(direction) + (P.z - a[1]) * Math.sin(direction)
        if (Math.abs(offset) < 3.7) side = offset > 0 ? -1 : 1
      }
    }
    const lane = grid * side * (course.road ? Math.max(0.21, 1 - Math.abs(bend) * 0.6) : 1)
    const [x, z] = gate([...b, direction + bend * 0.5], lane, 0)
    const d = Math.hypot(t.x - x, t.z - z),
      v = Math.hypot(t.vx, t.vz)
    // Ease into corners before reaching the gate. A displaced rival aims
    // directly back at the missed gate, even after a spin or a head-on hit.
    const turnIn = Math.max(0, Math.min(1, (course.r + v * 0.54 - d) / (v * 0.54 + 1)))
    const yaw = atan(x - t.x, z - t.z) + bend * turnIn * 0.48
    t.turn = delta(yaw, t.angle)
    t.desired = Math.max(3.2, t.pace / (1 + 0.73 * Math.abs(t.turn) + 0.32 * Math.abs(bend) * turnIn))
    if (course.boat) {
      t.desired = Math.min(t.desired, Math.sqrt(course.speeds[t.index] ** 2 + 19 * Math.max(0, d - course.r)))
    }
    if (course.road) {
      const cap = course.speeds[t.index]
      t.desired = Math.min(t.desired, Math.sqrt(cap * cap + 18.4 * Math.max(0, d - course.r - 2.1)))
      if (Math.abs(t.turn) > 0.55) t.desired = Math.min(t.desired, Math.max(4.7, 8.3 / Math.abs(t.turn)))
      // Pull back and steer away from a wall after a collision.
      t.blocked = v < 1.3 && !t.hit && !t.back ? (t.blocked || 0) + dt : 0
      if (t.blocked > 0.86) {
        t.back = 0.81
        t.blocked = 0
      }
      if (t.back > 0) {
        t.desired = -4
        t.turn = Math.sign(t.turn || 1) * 1.32
        t.back = Math.max(0, t.back - dt)
      }
    }
  }
}
