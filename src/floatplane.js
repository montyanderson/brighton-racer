// The two floats ride the same animated water as boats. y is the waterline
// between them. The altimeter returns a flat -8.91 m over clear sea.
export const mooring = { x: -216, y: -9.16, z: 881 }
export const boarding = [-215, 800, Math.PI]
export const launchBearing = -1.468
export const rotationSpeed = 25
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const follow = (v, to, k, dt) => v + (to - v) * (1 - Math.exp(-k * dt))
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const unit = (v) => clamp(v, 0, 1)
const clear = (height) => height <= -8.9
const level = () => mooring.y

// Distance to the flare on a straight power-off approach over open
// water. One metre of height buys about 3.6 m of glide at idle speed.
// High speed takes extra water to bleed off on a shallow approach.
export function approachDistance(p) {
  const h = Math.max(0, p.y - mooring.y + p.vy * 0.25)
  return 18 + 3.63 * h + 0.69 * (p.speed - 23) + Math.max(0, p.speed * 0.79 - 1.4 * h - 5)
}

export function floatplane(angle = launchBearing) {
  return {
    ...mooring,
    angle,
    plane: true,
    speed: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    yaw: 0,
    pitch: 0,
    bank: 0,
    spin: 0,
    rotor: 0.12,
    collective: 0,
    rolling: false,
    started: false,
    landed: true,
    afloat: true,
    climbOut: false,
    ground: mooring.y,
    radar: 0,
    guard: false,
    limit: false,
    touchdown: 0,
    landingSpeed: 0,
    waterTime: 0,
    roll: 0,
    rollTime: 0,
    rollDir: 0,
    lift: 0,
    steering: 0,
  }
}

export function snapRoll(p, keys) {
  if (p.landed || p.radar < 24 || p.speed < 32 || p.rollDir || p.guard) return false
  p.rollDir = keys.a || (!keys.d && p.bank > 0.16) ? 1 : -1
  p.rollTime = 0
  return true
}

// Roll into a coordinated turn. On the step the water rudders steer
// instead. Releasing the throttle in flight holds cruise, never hover.
function step(p, keys, dt, height, swell) {
  const accelerate = !!keys.w && !keys.s
  const pitch = Number(!!keys.boost) - Number(!!keys.brake)
  const rudder = Number(!!keys.d) - Number(!!keys.a)
  const land = keys.s || (keys.brake && !accelerate)
  p.started ||= accelerate
  p.touchdown = Math.max(0, p.touchdown - dt)
  p.waterTime = p.landed ? p.waterTime + dt : 0
  const throttle = accelerate ? 1 : keys.s ? 0 : p.landed ? 0 : 0.55
  p.collective = follow(p.collective, throttle, 5.9, dt)
  p.rotor = follow(p.rotor, 0.16 + 0.82 * p.collective + Math.min(0.1, p.speed * 0.002), 6, dt)
  p.spin = wrap(p.spin + dt * 109.7 * p.rotor)

  // A soft return turn at the edge avoids leaving the simulated sea.
  const dx = clamp(p.x, -7520, 8605) - p.x
  const dz = clamp(p.z, -6690, 3485) - p.z
  p.limit = !!(dx || dz)
  const edge = p.limit ? wrap(Math.atan2(dx, -dz) - p.angle) : 0
  const steer = Math.abs(edge) > 0.78 ? Math.sign(edge) : rudder
  const turn = p.rollDir ? 0 : steer
  const flap = unit((p.speed - 3) / 21)
  const air = unit((p.radar - 1) / 9)
  const inclination = p.landed ? 0.051 * flap : 0.12 + 0.99 * air
  p.steering = follow(p.steering, turn, 7, dt)
  p.bank = follow(p.bank, -turn * inclination, 4.3, dt)
  const yaw = p.landed
    ? turn * (1.46 - 0.87 * flap) * (0.69 + 0.31 * unit(p.speed / 2.3))
    : (-Math.tan(p.bank) * 23.4) / Math.max(35, p.speed) + turn * (0.13 + (1 - air) * 0.3)
  p.yaw = follow(p.yaw, yaw, 8.6, dt)
  p.angle = wrap(p.angle + p.yaw * dt)

  if (p.rollDir) {
    p.rollTime += dt
    const f = unit(p.rollTime / 1.24)
    p.roll = p.rollDir * Math.PI * 2 * f * f * (3 - 2 * f)
    if (f === 1) p.roll = p.rollDir = 0
  }
  const s = Math.sin(p.angle),
    c = Math.cos(p.angle)
  const target = p.landed ? (accelerate ? 42 : 0) : keys.s ? 23 : accelerate ? 76 : 47
  const power = p.landed ? 9.45 : 10.6 - 0.18 * p.vy - 2.04 * p.bank ** 2
  const drag = p.landed ? (keys.s ? 15 : 7.9) : keys.s ? 14 : 6.5
  const accel = clamp((target - p.speed) * (p.landed ? 1.64 : 0.83), -drag, power)
  p.speed = clamp(p.speed + accel * dt, 0, 80)
  if (p.speed < 0.08 && !accelerate) p.speed = 0
  const x = p.x + s * p.speed * dt,
    z = p.z - c * p.speed * dt
  const h = height(x, z)
  const sea = clear(h)
  const y = sea ? swell(x, z) : h
  const wet = p.landed
  if (wet && p.speed >= rotationSpeed && accelerate && pitch >= 0 && p.waterTime > 0.32) {
    p.landed = false
    p.climbOut = true
    p.rolling = true
    p.vy = 2.62
  }
  p.guard = false
  if (p.landed) {
    // Avoid beaching the floats. Allow the rudder to turn away even
    // after coming to rest against a breakwater or a pier piling.
    const nose = height(x + 5 * s, z - 5 * c)
    if (!sea || !clear(nose)) {
      p.guard = true
      p.speed = 0
    }
    const u = p.guard ? p.x : x,
      v = p.guard ? p.z : z
    const water = swell(u, v)
    const slope = (swell(u + s * 2, v - c * 2) - swell(u - s * 2, v + c * 2)) * 0.25
    const heel = (swell(u + c * 1.33, v + s * 1.33) - swell(u - c * 1.33, v - s * 1.33)) * 0.376
    p.y = water + flap * 0.16
    p.pitch = follow(p.pitch, slope * (0.57 - 0.3 * flap) + flap * 0.105, 6.3, dt)
    p.bank += (heel * 0.47 - p.bank) * (1 - Math.exp(-2.2 * dt))
    p.vy = 0
    p.ground = water
    p.radar = 0
  } else {
    if (p.y > 19 || pitch < 0 || keys.s) p.climbOut = false
    // Propwash and speed build lift after rotation. The airframe trims
    // level when the stick is released and sinks below approach speed.
    const lift = unit((p.speed - 17) / 18)
    const trim = p.climbOut ? 0.28 : 0
    const input = pitch > 0 ? 0.49 : pitch < 0 ? -0.5 : keys.s ? -0.255 : trim
    p.lift = follow(p.lift, input, 4.1, dt)
    let climb = Math.sin(p.lift) * p.speed * lift - (1 - lift) * 6.6 - 1.46 * p.bank ** 2
    const clearance = p.y - y
    if (sea && !p.climbOut && clearance < 12 && climb < 0)
      climb = Math.max(climb, -1.43 - Math.max(0, clearance) * 0.87)
    // Use the filled roof and tree index from the helicopter. Look ahead
    // along the turn, leaving enough room to climb past tall buildings.
    let guard = sea ? -Infinity : h + 9
    const reach = Math.min(139, 15 + p.speed * 2.09)
    for (let d = 5; d < reach; d += 8) {
      const a = p.angle + (p.yaw * d * 0.39) / Math.max(p.speed, 1)
      const roof = height(x + d * Math.sin(a), z - d * Math.cos(a))
      if (!clear(roof)) guard = Math.max(guard, roof + 9 - Math.max(0, d - 7) * 0.36)
    }
    if (guard > p.y - 1.5 && climb < (guard - p.y) * 2.8) {
      p.guard = true
      climb = Math.max(climb, Math.min(37, (guard - p.y) * 2.8))
    }
    p.vy = follow(p.vy, climb, sea && clearance < 7 ? 8 : 5.9, dt)
    if (p.y > 306 && p.vy > 0) p.vy = Math.min(p.vy, (324 - p.y) * 1.4)
    p.y = Math.min(324, p.y + p.vy * dt)
    if (!sea && p.y < h + 3.6) {
      // Only needed for abrupt tall obstacles that cannot be overflown
      // in the available distance. Keep control of bank and heading.
      p.guard = true
      p.speed = Math.max(0, p.speed - 96 * dt)
    }
    const flare = sea && land ? unit(1 - clearance / 7) : 0
    const attitude = Math.atan2(p.vy, Math.max(24, p.speed)) + 0.032 + flare * 0.125
    p.pitch = follow(p.pitch, clamp(attitude, -0.52, 0.58), 6, dt)
    if (sea && p.y <= y + 0.14 && p.vy < 0) {
      p.landed = true
      p.touchdown = 1
      p.landingSpeed = p.speed
      p.y = y + 0.14
      p.vy = p.lift = 0
      p.speed *= 0.85
      p.climbOut = false
    }
    p.ground = y
    p.radar = p.landed ? 0 : Math.max(0, p.y - y)
  }
  const blocked = (wet && p.landed && p.guard) || (!p.landed && !sea && p.y < h + 3.6)
  const px = p.x,
    pz = p.z
  if (!blocked) {
    p.x = clamp(x, -7705, 8790)
    p.z = clamp(z, -6873, 3671)
  }
  p.vx = (p.x - px) / dt
  p.vz = (p.z - pz) / dt
  p.afloat = p.landed
}

export function fly(p, keys, dt, height, swell = level) {
  if (!(dt > 0)) return p
  const count = Math.ceil(dt * 90)
  for (let i = 0; i < count; i++) step(p, keys, dt / count, height, swell)
  return p
}
