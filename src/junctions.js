import { dimensions } from './contacts.js'
// Look far enough down both lanes to yield upstream of a meeting point.
// A straight-line bumper check alone can strand two cars nose to nose when
// they both turn into the same narrow exit from opposite directions.
const spacing = 2.15,
  intervals = 10
function projection(car) {
  const path = (car.forecast ??= Array.from({ length: intervals + 1 }, () => ({})))
  if (car.projected) return path
  for (let j = 0; j <= intervals; j++) car.lane.at(car.progress + spacing * j, path[j])
  car.projected = true
  return path
}
function slow(t, d) {
  // Keep the nose of a long saloon behind the turning envelope too.
  const nose = t.long ? 4.34 : Math.max(2.31, dimensions(t)?.halfLength ?? 2.31)
  const gap = Math.max(0, d - (4.04 + nose))
  t.allowed = Math.min(t.allowed, gap * 1.17, Math.sqrt(10 * gap))
}
export function crossings(active, bus) {
  const drivers = []
  for (const a of active) {
    if (!a.lane?.loop) continue
    a.allowed = Infinity
    if (a.hit || a.passing) continue
    a.projected = false
    a.long = !!bus(a)
    a.pace = Math.hypot(a.vx, a.vz)
    drivers.push(a)
  }
  for (let i = 0; i < drivers.length; i++) {
    const a = drivers[i]
    for (let j = 0; j < i; j++) {
      const b = drivers[j]
      const dx = a.x - b.x,
        dz = a.z - b.z
      if (Math.abs(dx) > 38 || Math.abs(dz) > 38 || dx * dx + dz * dz > 38 * 38 || Math.abs(a.y - b.y) > 2.48)
        continue
      if ((a.lane === b.lane && Math.abs(a.progress - b.progress) < 55) || Math.cos(a.angle - b.angle) > 0.82)
        continue
      const p = projection(a),
        q = projection(b)
      let first = Infinity,
        du,
        dv
      for (let u = 0; u <= intervals; u++) {
        for (let v = 0; v <= intervals; v++) {
          if (u + v >= first) break
          const x = p[u].x - q[v].x,
            z = p[u].z - q[v].z
          if (x * x + z * z > (a.long || b.long ? 7.29 : 5.76)) continue
          first = u + v
          du = u * spacing
          dv = v * spacing
        }
      }
      if (!Number.isFinite(first)) continue
      const rank = du - dv - 0.72 * (a.pace - b.pace) - (a.long ? 1.6 : 0) + (b.long ? 1.6 : 0)
      if (rank >= 0) slow(a, du)
      else slow(b, dv)
    }
  }
}
