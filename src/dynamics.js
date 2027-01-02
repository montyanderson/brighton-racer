import { downforce } from './activeWing.js'
import { forkYaw } from './freight/steering.js'
import { driveProfile } from './drives.js'
import { tyreHit } from './tyrePressure.js'
import { breakParts, cooling } from './impactPlan.js'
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
  const wear = { front: 0, rear: 0, left: 0, right: 0, total: 0, tyres: null, faults: null }
  let active = []
  function strike(x, z, speed) {
    if (!speed) {
      active = []
      for (const q of zones) q.amount = 0
      wear.front = wear.rear = wear.left = wear.right = wear.total = 0
      wear.tyres = wear.faults = null
      return
    }
    if (speed < 4.6) return
    const energy = clamp((speed * speed - 20) / (bus ? 1150 : 710), 0, 1)
    const side = Math.abs(z) / length < 0.78 && Math.abs(x) > 0.63 * width
    const key = side ? (x < 0 ? 'left' : 'right') : z < 0 ? 'front' : 'rear'
    tyreHit(wear, spec, bus, x, z, speed)
    wear[key] = Math.min(1, wear[key] + energy * 0.96)
    wear.total = Math.min(100, wear.total + energy * 51 + Math.sqrt(energy) * 6)
    breakParts(wear, spec, length, width, x, z, speed, side)
    for (const q of zones) {
      const dx = x - q.x,
        dz = (z - q.z) * (bus ? 0.6 : 1)
      const factor = Math.max(0, 1 - (dx * dx + dz * dz) / 2.65)
      const previous = q.amount
      q.amount = Math.min(
        1,
        q.amount + factor * (q.side === side ? 1 : 0.34) * (energy + 0.13 * Math.sqrt(energy)),
      )
      q.changed = q.amount !== previous
    }
    active = zones.filter((q) => q.amount > 0.001)
  }
  // Always evaluate against the uncrashed mesh. The centre cell, roof,
  // and axle locations stay intact even if one corner is hit repeatedly.
  // The source meshes are disjoint even after batching. An unchanged
  // section keeps its previous deformation, including its vertex normals.
  function affected(span) {
    if (span.low >= (bus ? 2.2 : 1.39)) return false
    for (const q of active) {
      if (!q.changed) continue
      const dx = Math.max(0, span.left - q.x, q.x - span.right) / (q.side ? 0.8 : 1.26)
      const dz = Math.max(0, span.front - q.z, q.z - span.back) / (q.side ? (bus ? 2.74 : 1.36) : 1.44)
      if (dx * dx + dz * dz <= 1.00001) return true
    }
    return false
  }
  function shape(array, rest, span) {
    if (span) {
      if (!affected(span)) return false
    } else array.set(rest)
    if (!active.length) return false
    let bent = false
    const endIndex = span?.end ?? rest.length
    for (let i = span?.start ?? 0; i < endIndex; i += 3) {
      const x = rest[i],
        y = rest[i + 1],
        z = rest[i + 2]
      const belt = clamp((bus ? 2.2 : 1.39) - y, 0, 0.56) / 0.56
      if (!belt) continue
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
      if (!end && !side) continue
      bent = true
      const axle = Math.abs(Math.abs(z) - (bus ? 3 : (spec.axle ?? 1.42))) < 0.41 && y < 0.72
      array[i] = x - Math.sign(x) * side * (axle ? 0.07 : 0.21)
      array[i + 1] =
        y + (end + 0.45 * side) * (0.11 + 0.059 * Math.sin(14 * z + 4 * x) + 0.022 * Math.sin(19 * x))
      array[i + 2] = z - Math.sign(z) * end * (axle ? 0.18 : 0.44)
    }
    return bent
  }
  return { wear, strike, shape }
}
export function suspension(P) {
  P.powerSlide = P.wheelspin = P.spinDist = P.slip = 0
  P.lean = P.dive = P.brakeDelay = P.rpm = 0
  P.wing = P.wingRise = P.airBrake = 0
  P.gear = 1
  P.stopping = false
}
export function drivetrain(P, keys, spec, wear, dt, slide, wet, sand, raining, pace) {
  const s = Math.sin(P.angle),
    c = Math.cos(P.angle)
  let fwd = P.vx * s - P.vz * c,
    side = P.vx * c + P.vz * s
  const speed = Math.abs(fwd),
    gas = +!!keys.w - !!keys.s,
    hand = !!keys.brake
  const {
    spacing,
    loose: ground,
    fade,
    electric,
    brakes = spec.bus ? 12.936 : 16.8,
    drag = 0.00375,
    launch = 1,
  } = driveProfile(spec)
  const loose = (Number(sand) || 0) * ground
  const pavement = wet ? 0.48 : (raining ? 0.82 : 1) * (1 - 0.29 * loose)
  const tyre = wear.tyres
  const steer = +!!keys.d - !!keys.a
  const ease = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k))
  const braking = gas * fwd < -0.04 || (keys.w && keys.s)
  if (!gas) P.brakeDelay = 0
  if (braking && speed > 0.4) P.brakeDelay = gas < 0 ? 0.36 : 0.14
  else P.brakeDelay = Math.max(0, P.brakeDelay - dt)
  // Squeeze throttle against the handbrake with a steering input to
  // break rear traction. The front tyres stay in contact. Let the back
  // step through centre as the driver changes direction or lifts off.
  const canSlide =
    hand && gas > 0 && !wet && !spec.forks && !spec.bus && !braking && !P.brakeDelay && P.bag < 0.1
  const powerSlide = !!(canSlide && (steer || (P.powerSlide > 0.6 && Math.abs(side) > 1.83)))
  const spinning = canSlide && (powerSlide || speed < 1)
  P.powerSlide = ease(P.powerSlide || 0, powerSlide ? 1 : 0, powerSlide ? 9 : 5.7)
  P.wheelspin = ease(P.wheelspin || 0, spinning ? (keys.boost ? 28 : 16) : 0, spinning ? 12 : 8)
  P.spinDist = ((P.spinDist || 0) + P.wheelspin * dt) % (2000 * Math.PI)
  const assist = pace != null && fwd >= pace
  const hold = assist || braking || P.brakeDelay > 0 || (hand && !powerSlide)
  // Air load increases the normal force at the tyres. The pressure drag
  // of the upright brake flap remains effective on a slippery road.
  const load = spec.aero ? downforce(P, spec.aero * (1 - 0.68 * wear.rear), fwd, hold, dt) : 0
  const traction = load ? 1 + load * (0.169 + 0.087 * P.airBrake) : 1
  const grip =
    spec.grip * pavement * (1 - 0.23 * Math.max(wear.left, wear.right)) * (tyre?.grip ?? 1) * traction
  const limit = cooling(wear.faults, dt, hold || P.bag > 1.45 ? 0 : gas, keys.boost, speed, raining || wet)
  const payload = spec.forks ? (P.payload ?? 0) / spec.mass : 0
  const engine = ((1 - 0.42 * wear.front - 0.0015 * wear.total) * spec.power * limit) / (1 + payload)
  const power = gas < 0 ? 8.6 : powerSlide ? (keys.boost ? 15.64 : 11.42) : keys.boost ? 20.2 : 12.1
  const torque = gas > 0 ? clamp((fade * (keys.boost ? 1.28 : 1) - speed) / 4.8, 0, 1) : 1
  const pickup = gas > 0 && !powerSlide ? 1 + (launch - 1) * Math.max(0, 1 - speed / 32) ** 2 : 1
  const throttle =
    hold || P.bag > 1.45 ? 0 : gas * power * engine * (0.78 + 0.22 * pavement) * torque * pickup
  P.stopping = hold
  const last = fwd
  if (hold) {
    // A descent lengthens a stop and a damaged front axle loses braking
    // authority. Clamp at zero so the same control still holds a hill.
    const stop = ((hand ? brakes * 0.617 : brakes) * traction) / (1 + payload)
    const slow = Math.max(
      0.55,
      stop *
        pavement *
        (tyre?.stop ?? 1) *
        (1 - 0.152 * wear.front - 0.092 * Math.max(wear.left, wear.right)) +
        Math.sign(fwd) * 9.81 * Math.sin(P.pitch),
    )
    fwd = Math.sign(fwd) * Math.max(0, speed - dt * slow)
  } else {
    fwd += throttle * dt
    if (speed > 0.18 || gas) fwd -= 9.81 * Math.sin(P.pitch) * dt
    if (!gas) fwd = Math.sign(fwd) * Math.max(0, Math.abs(fwd) - dt * 1.23)
  }
  if (load) fwd = Math.max(0, fwd - dt * load * (0.253 + 4.61 * P.airBrake))
  if (pace != null && last < pace) fwd = Math.min(fwd, pace)
  fwd *= Math.exp(
    -dt * ((gas ? 0.043 : 0.13) + speed * drag + (tyre?.drag ?? 0) + (wet ? 1.22 : 0.36 * loose)),
  )
  fwd = Math.max(spec.forks ? -fade * 0.803 : -13, fwd)
  P.steer = ease(P.steer, steer, steer ? 7.2 : 10.6)
  const rate = Math.min(speed * 0.31, 2.11 / (1 + speed * 0.032))
  let yaw =
    spec.steer *
    (spec.bike ? 1 - (P.wheelie || 0) * 0.645 : 1) *
    P.steer *
    Math.sign(fwd) *
    rate *
    (powerSlide ? 0.979 : hand ? 1.72 : 1) *
    (0.73 + 0.27 * grip)
  if (spec.forks) yaw = forkYaw(spec, P.steer, fwd, grip, payload, P.hoist ?? 0)
  if (tyre) {
    const pull = tyre.pull * Math.sign(fwd) * Math.min(1, Math.abs(fwd) / 9)
    yaw = yaw * tyre.steer + pull * (braking ? 1.48 : 1)
  }
  P.yaw = ease(P.yaw, yaw, slide ? 3.6 : powerSlide ? 6.6 : hand ? 4.6 : 8.4)
  const rear = powerSlide ? 2.14 : hand ? 1.47 : slide ? 2.38 : 10.3 - 8.16 * P.powerSlide
  if (spec.forks) {
    // Keep the front contact patches fixed laterally, so the tail
    // swings out even in a tight, low-speed manoeuvre.
    side = ease(side, -spec.axle * P.yaw, 22 * grip)
  } else side *= Math.exp(-dt * grip * rear)
  // At walking pace the longitudinal slip model has no restoring force
  // across the wheel. Static friction holds a braked vehicle at rest.
  if (hold && Math.abs(fwd) < 0.05) side = Math.sign(side) * Math.max(0, Math.abs(side) - dt * 7.4 * grip)
  P.slip = Math.atan2(side, Math.max(1.5, Math.abs(fwd)))
  P.vx = s * fwd + c * side
  P.vz = -c * fwd + s * side
  P.angle += P.yaw * dt
  P.skid = Math.max(0, P.wheelspin * 0.39, Math.abs(side) - 3.25, hand ? speed * 0.48 : 0)
  P.dive = ease(P.dive, clamp(((fwd - last) / dt) * 0.0021, -0.04, 0.031), 9)
  P.lean = ease(P.lean, clamp(P.yaw * fwd * 0.002, -0.062, 0.062), 7)
  const tier = electric || spacing > 30 ? 0 : clamp(Math.floor(speed / spacing), 0, 5)
  P.gear = fwd < -0.15 ? 'R' : electric ? 'D' : tier + 1
  P.rpm = ease(
    P.rpm,
    electric
      ? clamp((speed + P.wheelspin * 0.46) / spacing, 0, 1)
      : clamp(0.115 + (speed / spacing - tier) * 0.66 + P.wheelspin * 0.029 + (throttle ? 0.18 : 0), 0.1, 1),
    10,
  )
}
