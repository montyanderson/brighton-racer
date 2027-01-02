import { bounds, airBody } from '../worker/vehicles.mjs'
// XZ rigid bodies. Positive yaw turns local -Z towards +X. Shape dimensions
// include the bumpers, but mirrors can pass one another in narrow streets.
const tram = { w: 1.0, l: 4.09, h: 2.77, im: 0, ii: 0 }
const busSpec = { bus: true }
const bodiesBySpec = new WeakMap()
export function dimensions(t) {
  return t.spec || t.rig?.spec || t.g?.userData.spec
}
function vehicle(t, isBus) {
  if (t.train) return tram
  const spec = bounds(isBus(t) ? busSpec : dimensions(t))
  if (!bodiesBySpec.has(spec)) {
    const { w, l, h, mass } = spec
    bodiesBySpec.set(spec, { w, l, h, im: 1 / mass, ii: 3 / (mass * (w * w + l * l)) })
  }
  const shape = bodiesBySpec.get(spec)
  if (t.anchored) return (shape.fixed ??= { ...shape, im: 0, ii: 0 })
  return shape
}
const spin = (t) => t.yaw ?? t.spin ?? 0
function rotate(t, d) {
  const w = Math.min(4, Math.max(-4, spin(t) + d))
  if (t.yaw != null) t.yaw = w
  else t.spin = w
}
function extent(t, x, z) {
  return Math.abs(t.cos * x + t.sin * z) * t.shape.w + Math.abs(t.sin * x - t.cos * z) * t.shape.l
}
function pair(a, b, onImpact) {
  if (a.tractor === b || b.tractor === a) return false
  const A = a.shape,
    B = b.shape,
    dx = b.x - a.x,
    dz = b.z - a.z
  if (
    Math.abs(dx) > a.ex + b.ex ||
    Math.abs(dz) > a.ez + b.ez ||
    a.y + (A.base || 0) + A.h < b.y + (B.base || 0) ||
    b.y + (B.base || 0) + B.h < a.y + (A.base || 0)
  )
    return false
  let depth = Infinity,
    nx,
    nz,
    ra
  // Separating axis test on both local frames. A zero-distance pair
  // still has a deterministic escape axis, including after a respawn.
  for (let i = 0; i < 4; i++) {
    const t = i < 2 ? a : b
    const x = i % 2 ? t.sin : t.cos,
      z = i % 2 ? -t.cos : t.sin
    const d = dx * x + dz * z,
      r = extent(a, x, z)
    const gap = r + extent(b, x, z) - Math.abs(d)
    if (gap <= 0) return false
    if (gap < depth) {
      depth = gap
      nx = d < 0 ? -x : x
      nz = d < 0 ? -z : z
      ra = r
    }
  }
  // Midpoint of the overlapping face interval. Use the same contact
  // for the linear impulse, both moments, deformation and sparks.
  const tx = -nz,
    tz = nx
  const ta = extent(a, tx, tz),
    tb = extent(b, tx, tz),
    offset = dx * tx + dz * tz
  const lateral = (Math.max(-ta, offset - tb) + Math.min(ta, offset + tb)) * 0.5
  const ax = nx * (ra - depth / 2) + tx * lateral,
    az = nz * (ra - depth / 2) + tz * lateral
  const bx = ax - dx,
    bz = az - dz
  const px = a.x + ax,
    pz = a.z + az
  const mass = A.im + B.im
  if (!mass) return false
  const correction = (depth + 0.0005) / mass
  a.x -= nx * correction * A.im
  a.z -= nz * correction * A.im
  b.x += nx * correction * B.im
  b.z += nz * correction * B.im
  a.corrected = b.corrected = true
  const vx = a.vx - spin(a) * az - b.vx + spin(b) * bz
  const vz = a.vz + spin(a) * ax - b.vz - spin(b) * bx
  const closing = vx * nx + vz * nz
  if (closing <= 0) return true
  const an = ax * nz - az * nx,
    bn = bx * nz - bz * nx
  const at = ax * tz - az * tx,
    bt = bx * tz - bz * tx
  const bounce = dimensions(a)?.bumper || dimensions(b)?.bumper
  const impulse =
    (closing * (bounce && closing > 1 ? 1.82 : closing > 3 ? 1.27 : 1)) /
    (mass + an * an * A.ii + bn * bn * B.ii)
  const drag = (vx * tx + vz * tz) / (mass + at * at * A.ii + bt * bt * B.ii)
  const friction = Math.min(impulse * 0.34, Math.max(-impulse * 0.34, drag))
  const x = nx * impulse + tx * friction,
    z = nz * impulse + tz * friction
  const intoA = a.vx * nx + a.vz * nz,
    intoB = -b.vx * nx - b.vz * nz
  a.vx -= x * A.im
  a.vz -= z * A.im
  b.vx += x * B.im
  b.vz += z * B.im
  rotate(a, -(an * impulse + at * friction) * A.ii)
  rotate(b, (bn * impulse + bt * friction) * B.ii)
  if (impulse > 0.75) {
    for (const t of [a, b])
      if (!t.train && t.yaw == null) t.hit = Math.max(t.hit || 0, Math.min(1.65, 0.19 + impulse * 0.076))
    onImpact?.(a, b, impulse, px, pz, intoA, intoB)
  }
  return true
}

export function solveTraffic(bodies, isBus, onImpact, walls, couple) {
  for (const t of bodies) {
    const shape = airBody(vehicle(t, isBus), t.flip, t.roll)
    const angle = t.angle + (t.spinTurn || 0)
    // A parked or straight-running car keeps the same broad-phase
    // extents. A turn, rollover or new body always invalidates them.
    if (shape === t.shape && angle === t.bodyAngle) continue
    t.shape = shape
    t.bodyAngle = angle
    t.cos = Math.cos(angle)
    t.sin = Math.sin(angle)
    t.ex = Math.abs(t.cos) * shape.w + Math.abs(t.sin) * shape.l
    t.ez = Math.abs(t.sin) * shape.w + Math.abs(t.cos) * shape.l
  }
  for (let pass = 0; pass < 9; pass++) {
    bodies.sort((a, b) => a.x - a.ex - (b.x - b.ex))
    let any = false
    for (let i = 0; i < bodies.length; i++) {
      const a = bodies[i]
      for (let j = i + 1; j < bodies.length; j++) {
        const b = bodies[j]
        if (b.x - b.ex > a.x + a.ex) break
        if (pair(a, b, onImpact)) any = true
      }
    }
    if (!any) break
    for (const t of bodies)
      if (t.corrected) {
        walls?.(t)
        t.corrected = false
      }
    couple?.()
  }
}
