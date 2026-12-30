import { dimensions } from './contacts.js'
// Drivers may pull around a parked vehicle. Commit to the side with space,
// and join the lane again only once the rear bumper has cleared the car.
const clamp = (x, a, b) => Math.max(a, Math.min(x, b))
const ease = (x) => x * x * (3 - 2 * x)
function clearLine(x, z, dx, dz, view, active, car, blocking, walker, bus) {
  const reach = bus(car) ? 5.2 : 3.22
  for (let d = -reach; d < reach + 0.01; d += reach) {
    const X = x + dx * d,
      Z = z + dz * d
    if (walker && Math.hypot(walker.x - X, walker.z - Z) < 1.85) return false
    for (const w of view?.({ x: X, z: Z }) || []) {
      if (w.cameraOnly || w.min > 1.49 || w.h < 0.1) continue
      const t = clamp((X - w.x) * w.c + (Z - w.z) * w.s, 0, w.length)
      if ((X - w.x - t * w.c) ** 2 + (Z - w.z - t * w.s) ** 2 < 1.77) return false
    }
  }
  for (const o of active) {
    if (o === car || o === blocking || Math.abs(o.y - car.y) > 2.3) continue
    const ox = o.x - x,
      oz = o.z - z
    if (Math.abs(ox) > 38 || Math.abs(oz) > 38) continue
    const lat = Math.abs(oz * dx - ox * dz)
    const front = ox * dx + oz * dz
    const closing = o.vx * dx + o.vz * dz
    if (lat < 2.39 && front > -reach - 1.7 && front < reach + 3.7 + Math.max(0, -closing) * 2.81) return false
  }
  return true
}
export function tryPassing(t, other, active, walker, bus, view) {
  if (t.passing || t.checkGap > 0 || other.police || other.rival || other.train) return
  if (other.lane && !other.finished && other.occupied) return
  if (Math.abs(other.vx) + Math.abs(other.vz) > 0.81) return
  const { dx, dz, x, z } = t.here
  const dist = (other.x - x) * dx + (other.z - z) * dz
  if (dist < 5.25 || dist > 21) return
  t.checkGap = 0.43
  const ahead = t.lane.at(t.progress + dist, {})
  if (ahead.dx * dx + ahead.dz * dz < 0.95) return
  const diff = -(other.x - ahead.x) * ahead.dz + (other.z - ahead.z) * ahead.dx
  const angle = Math.abs(other.angle - Math.atan2(dx, -dz))
  const side = Math.abs(Math.sin(angle)),
    forward = Math.abs(Math.cos(angle))
  const half = bus(other) ? 4.66 : (dimensions(other)?.halfLength ?? 2.31)
  const wide = bus(other) ? 1.23 : (dimensions(other)?.halfWidth ?? 1.04)
  const gap = side * half + forward * wide + (bus(t) ? 1.24 : (dimensions(t)?.halfWidth ?? 1.04)) + 0.54
  if (Math.abs(diff) > gap - 0.47) return
  const sign = diff > 0 ? -1 : 1
  for (const direction of [sign, -sign]) {
    const shift = diff + direction * gap
    if (Math.abs(shift) > 3.65) continue
    const X = ahead.x - shift * dz,
      Z = ahead.z + shift * dx
    if (!clearLine(X, Z, dx, dz, view, active, t, other, walker, bus)) continue
    t.passing = {
      other,
      x: other.x,
      z: other.z,
      dx,
      dz,
      shift,
      margin: forward * half + side * wide + (bus(t) ? 4.68 : (dimensions(t)?.halfLength ?? 2.31)),
    }
    break
  }
}
export function pass(t, aim) {
  const p = t.passing
  if (!p) return null
  const front = (p.x - t.x) * p.dx + (p.z - t.z) * p.dz
  const start = front - p.margin,
    done = -front - p.margin
  if (done > 9.87 || front > 24 || (p.other.x - p.x) ** 2 + (p.other.z - p.z) ** 2 > 4.41) {
    t.passing = null
    return null
  }
  const fade = ease(clamp((15.5 - start) / 9.8, 0, 1)) * ease(clamp((9.87 - done) / 9.21, 0, 1))
  aim.x -= p.dz * p.shift * fade
  aim.z += p.dx * p.shift * fade
  return p.other
}
