// Speeds in metres per second. All state belongs to an individual vehicle.
const clamp = (x, lo, hi) => Math.max(lo, Math.min(x, hi))
export function damageModel(bus = false, spec = {}) {
  const length = bus ? 4.6 : (spec.halfLength ?? 2.24),
    width = bus ? 1.18 : (spec.halfWidth ?? 1)
  // Three crumple zones on each bumper and three on each flank.
  const zones = []
  for (const s of [-1, 1])
    for (const i of [-1, 0, 1]) {
      zones.push({ x: i * width * 0.77, z: s * length, side: false, amount: 0 })
      zones.push({ x: s * width, z: i * length * 0.61, side: true, amount: 0 })
    }
  const wear = { front: 0, rear: 0, left: 0, right: 0, total: 0 }
  function strike(x, z, speed) {
    if (!speed) {
      for (const q of zones) q.amount = 0
      for (const k in wear) wear[k] = 0
      return
    }
    if (speed < 4.6) return
    const energy = clamp((speed * speed - 20) / (bus ? 1150 : 710), 0, 1)
    const side = Math.abs(z) / length < 0.78 && Math.abs(x) > 0.63 * width
    const key = side ? (x < 0 ? 'left' : 'right') : z < 0 ? 'front' : 'rear'
    wear[key] = Math.min(1, wear[key] + energy * 0.96)
    wear.total = Math.min(100, wear.total + energy * 51 + Math.sqrt(energy) * 6)
    for (const q of zones) {
      const dx = x - q.x,
        dz = (z - q.z) * (bus ? 0.6 : 1)
      const factor = Math.max(0, 1 - (dx * dx + dz * dz) / 2.65)
      q.amount = Math.min(
        1,
        q.amount + factor * (q.side === side ? 1 : 0.34) * (energy + 0.13 * Math.sqrt(energy)),
      )
    }
  }
  // Always evaluate against the uncrashed mesh. The centre cell, roof,
  // and axle locations stay intact even if one corner is hit repeatedly.
  function shape(array, rest) {
    const active = zones.filter((q) => q.amount > 0.001)
    if (!active.length) {
      array.set(rest)
      return
    }
    for (let i = 0; i < rest.length; i += 3) {
      const x = rest[i],
        y = rest[i + 1],
        z = rest[i + 2]
      const belt = clamp((bus ? 2.2 : 1.39) - y, 0, 0.56) / 0.56
      let end = 0,
        side = 0
      for (const q of active) {
        const dx = (x - q.x) / (q.side ? 0.8 : 1.26),
          dz = (z - q.z) / (q.side ? (bus ? 2.74 : 1.36) : 1.44)
        const d = Math.max(0, 1 - dx * dx - dz * dz)
        const push = q.amount * d * d * belt
        if (q.side) side = Math.max(side, push)
        else end = Math.max(end, push)
      }
      const axle = Math.abs(Math.abs(z) - (bus ? 3 : (spec.axle ?? 1.42))) < 0.41 && y < 0.72
      array[i] = x - Math.sign(x) * side * (axle ? 0.07 : 0.21)
      array[i + 1] =
        y + (end + 0.45 * side) * (0.11 + 0.059 * Math.sin(14 * z + 4 * x) + 0.022 * Math.sin(19 * x))
      array[i + 2] = z - Math.sign(z) * end * (axle ? 0.18 : 0.44)
    }
  }
  return { wear, strike, shape }
}
export function suspension(P) {
  P.lean = P.dive = P.brakeDelay = P.rpm = 0
  P.gear = 1
  P.stopping = false
}
export function drivetrain(P, keys, spec, wear, dt, slide, wet, sand, raining) {
  const s = Math.sin(P.angle),
    c = Math.cos(P.angle)
  let fwd = P.vx * s - P.vz * c,
    side = P.vx * c + P.vz * s
  const speed = Math.abs(fwd),
    gas = +!!keys.w - !!keys.s,
    hand = !!keys.brake
  const pavement = wet ? 0.48 : sand ? 0.71 : raining ? 0.82 : 1
  const grip = spec.grip * pavement * (1 - 0.23 * Math.max(wear.left, wear.right))
  const steer = +!!keys.d - !!keys.a
  const ease = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k))
  const braking = gas * fwd < -0.04 || (keys.w && keys.s)
  if (!gas) P.brakeDelay = 0
  if (braking && speed > 0.4) P.brakeDelay = gas < 0 ? 0.36 : 0.14
  else P.brakeDelay = Math.max(0, P.brakeDelay - dt)
  const hold = braking || P.brakeDelay > 0 || hand
  const engine = (1 - 0.42 * wear.front - 0.0015 * wear.total) * spec.power
  const power = gas < 0 ? 8.6 : keys.boost ? 20.2 : 12.1
  const throttle = hold || P.bag > 1.45 ? 0 : gas * power * engine * (0.78 + 0.22 * pavement)
  P.stopping = braking || hand || P.brakeDelay > 0
  const last = fwd
  if (hold) {
    const slow = (hand ? 10.2 : 16.8) * pavement * (spec.bus ? 0.77 : 1)
    fwd = Math.sign(fwd) * Math.max(0, speed - dt * slow)
  } else {
    fwd += throttle * dt
    if (speed > 0.18 || gas) fwd -= 9.81 * Math.sin(P.pitch) * dt
    if (!gas) fwd = Math.sign(fwd) * Math.max(0, Math.abs(fwd) - dt * 1.23)
  }
  fwd *= Math.exp(-dt * ((gas ? 0.043 : 0.13) + speed * 0.00375 + (wet ? 1.22 : sand ? 0.36 : 0)))
  fwd = Math.max(-13, fwd)
  P.steer = ease(P.steer, steer, steer ? 7.2 : 10.6)
  const rate = Math.min(speed * 0.31, 2.11 / (1 + speed * 0.032))
  const yaw = spec.steer * P.steer * Math.sign(fwd) * rate * (hand ? 1.72 : 1) * (0.73 + 0.27 * grip)
  P.yaw = ease(P.yaw, yaw, slide ? 3.6 : hand ? 4.6 : 8.4)
  side *= Math.exp(-dt * grip * (hand ? 1.47 : slide ? 2.38 : 10.3))
  P.vx = s * fwd + c * side
  P.vz = -c * fwd + s * side
  P.angle += P.yaw * dt
  P.skid = Math.max(0, Math.abs(side) - 3.25, hand ? speed * 0.48 : 0)
  P.dive = ease(P.dive, clamp(((fwd - last) / dt) * 0.0021, -0.04, 0.031), 9)
  P.lean = ease(P.lean, clamp(P.yaw * fwd * 0.002, -0.062, 0.062), 7)
  const tier = clamp(Math.floor(speed / 10), 0, 5)
  P.gear = fwd < -0.15 ? 'R' : tier + 1
  P.rpm = ease(P.rpm, clamp(0.115 + (speed - tier * 10) * 0.066 + (throttle ? 0.18 : 0), 0.1, 1), 10)
}
