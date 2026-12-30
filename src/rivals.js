// Optional local races. Rival bodies share the same contact solver, walls,
// wheel sampling and hit recovery as everyday traffic. Timing is per client.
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
].map(([id, name, detail, local, laps, r, grid, opponents, pace]) => {
  const points = [local[0]]
  for (let lap = 0; lap < laps; lap++) points.push(...local.slice(1))
  const line = [...points[0], dir(points[0], points[1])]
  const start = gate(line, grid, 0)
  return {
    id,
    name,
    detail,
    points,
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
  const width = course.id === 'speed-trial' ? 14 : 11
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
  const road = (p) => {
    for (const r of rows.get(cell(p.x, p.z)) || []) {
      const x = p.x - r.x,
        z = p.z - r.z
      const u = Math.max(0, Math.min(1, (x * r.dx + z * r.dz) * r.inv))
      if ((x - u * r.dx) ** 2 + (z - u * r.dz) ** 2 < width * width) return true
    }
    return false
  }
  closures.set(course, road)
  return road
}
export function onStrip(course, p) {
  return course && (closures.get(course) || closure(course))(p)
}
export function rivalStart(course, i) {
  const [x, z, angle] = gate(course.line, i === 1 ? course.grid : -course.grid, i ? 8.3 : 0)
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
    pace: course.pace * (1 - 0.074 * i),
    laneSide: i === 1 ? 1 : i === 2 ? -0.17 : -1,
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
export function runRivals(run, P) {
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
    const lane = grid * t.laneSide
    const [x, z] = gate([...b, direction + bend * 0.5], lane, 0)
    const d = Math.hypot(t.x - x, t.z - z),
      v = Math.hypot(t.vx, t.vz)
    // Ease into corners before reaching the gate. A displaced rival aims
    // directly back at the missed gate, even after a spin or a head-on hit.
    const turnIn = Math.max(0, Math.min(1, (course.r + v * 0.54 - d) / (v * 0.54 + 1)))
    const yaw = atan(x - t.x, z - t.z) + bend * turnIn * 0.48
    t.turn = delta(yaw, t.angle)
    t.desired = Math.max(3.2, t.pace / (1 + 0.73 * Math.abs(t.turn) + 0.32 * Math.abs(bend) * turnIn))
  }
}
