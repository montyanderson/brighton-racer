import { bounds, airBody, loadingBody } from '../worker/vehicles.mjs'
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
  if (dimensions(t)?.forks && !t.flip && !t.roll) {
    const shape = loadingBody(spec, t.hoist ?? 0, t.cargoId ?? 0)
    const { l, w, mass, tip } = shape
    shape.im = tip.im = t.anchored ? 0 : 1 / mass
    shape.ii = tip.ii = t.anchored
      ? 0
      : 1 / ((spec.mass * (w * w + l * l)) / 3 + (mass - spec.mass) * tip.offset ** 2)
    return shape
  }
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
function extent(t, shape, x, z) {
  return Math.abs(t.cos * x + t.sin * z) * shape.w + Math.abs(t.sin * x - t.cos * z) * shape.l
}
function pair(a, b, onImpact) {
  if (
    a.tractor === b ||
    b.tractor === a ||
    Math.abs(a.x - b.x) > a.ex + b.ex ||
    Math.abs(a.z - b.z) > a.ez + b.ez
  )
    return false
  const A = a.shape,
    B = b.shape
  if (contact(a, b, A, B, onImpact)) return true
  if (A.tip && contact(a, b, A.tip, B, onImpact)) return true
  if (B.tip && contact(a, b, A, B.tip, onImpact)) return true
  return !!(A.tip && B.tip && contact(a, b, A.tip, B.tip, onImpact))
}
function contact(a, b, A, B, onImpact) {
  if (a.y + (A.base || 0) + A.h < b.y + (B.base || 0) || b.y + (B.base || 0) + B.h < a.y + (A.base || 0))
    return false
  const ox = a.sin * (A.offset || 0),
    oz = -a.cos * (A.offset || 0)
  const rx = b.sin * (B.offset || 0),
    rz = -b.cos * (B.offset || 0)
  const dx = b.x + rx - a.x - ox,
    dz = b.z + rz - a.z - oz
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
      r = extent(a, A, x, z)
    const gap = r + extent(b, B, x, z) - Math.abs(d)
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
  const ta = extent(a, A, tx, tz),
    tb = extent(b, B, tx, tz),
    offset = dx * tx + dz * tz
  const lateral = (Math.max(-ta, offset - tb) + Math.min(ta, offset + tb)) * 0.5
  const ax = ox + nx * (ra - depth / 2) + tx * lateral,
    az = oz + nz * (ra - depth / 2) + tz * lateral
  const bx = ax + a.x - b.x,
    bz = az + a.z - b.z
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
    const l = shape.tip ? shape.tip.offset + shape.tip.l : shape.l
    t.ex = Math.abs(t.cos) * shape.w + Math.abs(t.sin) * l
    t.ez = Math.abs(t.sin) * shape.w + Math.abs(t.cos) * l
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
