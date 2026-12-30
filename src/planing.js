// Forward speeds in m/s. The hull slides across its old heading for a
// moment after turning. Reducing throttle lets the stern dig in again.
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-dt * k))
export function pilot(p, keys, dt, rough) {
  const { jet } = p.spec
  const s = Math.sin(p.angle),
    c = Math.cos(p.angle)
  const old = p.vx * s - p.vz * c,
    v = Math.abs(old)
  const turn = Number(!!keys.d) - Number(!!keys.a)
  const gas = Number(!!keys.w) - Number(!!keys.s)
  const stop = keys.brake || old * gas < -0.12 || (keys.w && keys.s)
  let u = old
  if (stop) u = Math.sign(old) * Math.max(0, v - dt * (jet ? 17.5 : 13.4))
  else {
    const power = gas < 0 ? 5.07 : jet ? (keys.boost ? 21.3 : 13.8) : keys.boost ? 22.7 : 14.3
    u += dt * gas * power
  }
  u *= Math.exp(-dt * ((gas ? 0.119 : 0.275) + v * (jet ? 0.0136 : 0.0075)) * (rough ? 1.095 : 1))
  u = clamp(u, -8.5, 59)
  p.steer = ease(p.steer, turn, jet ? 7.5 : 4.54, dt)
  const yaw = (jet ? 2.045 : 1.44) / (1 + v * (jet ? 0.017 : 0.015))
  const steerage = Math.min(1, 0.11 + v * 0.237)
  const spin = yaw * steerage * p.steer * Math.sign(u || 1) * (keys.brake ? 1.27 : 1)
  p.yaw = ease(p.yaw, spin, jet ? 8.3 : 4.3, dt)
  const slip = (p.vx * c + p.vz * s) * Math.exp(-dt * (jet ? 6.6 : 4.86) * (keys.brake ? 0.68 : 1))
  p.vx = s * u + c * slip
  p.vz = -c * u + s * slip
  p.angle += p.yaw * dt
  p.lean = ease(p.lean, clamp(-p.yaw * u * (jet ? 0.012 : 0.0068), -0.41, 0.41), 6.4, dt)
  p.dive = ease(p.dive, clamp(((u - old) * 0.0028) / dt, -0.052, 0.06), 6, dt)
  p.rpm = ease(p.rpm, 0.15 + 0.198 * (gas ? 1 : 0) + Math.min(0.64, v * (jet ? 0.018 : 0.0136)), 7, dt)
  p.skid = 0
  p.brakeDelay = 0
  p.stopping = stop
  p.gear = u < -0.26 ? 'R' : 'D'
}
// Waterline and gradient at the bow, stern, port and starboard rests.
// Dampen short wavelengths more heavily on the long wooden launch.
// At speed the water lifts the nose and the hull begins to plane.
export function floatHull(p, spec, level, dt) {
  const s = Math.sin(p.angle),
    c = Math.cos(p.angle)
  const { jet, track, axle } = spec
  const { x, z } = p
  const bow = level(x + s * axle, z - c * axle)
  const stern = level(x - s * axle, z + c * axle)
  const right = level(x + c * track, z + s * track)
  const left = level(x - c * track, z - s * track)
  const water = (bow + stern + right + left) * 0.25
  const speed = Math.max(0, s * p.vx - c * p.vz)
  const lift = 1 - Math.exp(-speed * 0.114)
  const target = water + (jet ? 0.006 : 0.057) + lift * (jet ? 0.091 : 0.156)
  const roughness = jet ? 0.98 : 0.8
  const pitch = clamp(((bow - stern) * roughness) / (axle * 2), -0.146, 0.147) + lift * (jet ? 0.096 : 0.066)
  const bank = clamp(((right - left) * roughness) / (track * 2), -0.16, 0.16)
  if (!p.planing) {
    p.y = target
    p.pitch = pitch
    p.bank = bank
    p.planing = true
    p.vy = 0
  }
  const k = jet ? 14 : 10
  p.vy += ((target - p.y) * k * k - 1.29 * k * p.vy) * dt
  p.y = clamp(p.y + p.vy * dt, target - 0.122, target + 0.253)
  p.vy = clamp(p.vy, -3, 3)
  p.pitch = ease(p.pitch, pitch, k * 0.84, dt)
  p.bank = ease(p.bank, bank, k * 0.746, dt)
  p.ground = water
  p.afloat = true
  p.spring = p.twist = p.air = 0
}
