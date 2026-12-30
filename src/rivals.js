// Rival bodies use the same contacts, suspension and hit recovery as traffic.
import { gate, atan, dir, delta, passedGate } from '../worker/courses.mjs'
export { races, passedGate } from '../worker/courses.mjs'

// Local, temporary road closure during a timed event. Index only the
// event corridor. Streets elsewhere in the city carry on as usual.
const closures = new WeakMap()
const cell = (x, z) => Math.floor(x / 48) * 10000 + Math.floor(z / 48)
function closure(course) {
  // On divided streets, a missed gate or wide corner can carry racers
  // onto the parallel carriageway. Keep both lanes and the run-off clear.
  const width = course.road ? 17 : course.id === 'speed-trial' ? 14 : 11
  const rows = new Map()
  const points = course.closed ?? course.points
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1],
      [X, Z] = points[i]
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
