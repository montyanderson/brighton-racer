// A damped rotorcraft controller in metres. The horizontal vector survives
// a change in heading, the collective controls climb, and the cyclic leans
// into acceleration. The automatic clearance system looks down the actual
// flight path so it can anticipate a tower even while the craft is turning.
import { county, padHeight } from './hospitalPlan.js'
const clamp = (x, a, b) => Math.max(a, Math.min(x, b))
const approach = (x, y, k, dt) => x + (y - x) * (1 - Math.exp(-dt * k))
const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const distanceTo = (p, q) => Math.hypot(q.x - p.x, q.z - p.z)
export const bearingTo = (p, q) => Math.atan2(q.x - p.x, p.z - q.z)
export const bearingError = (p, q) => angle(bearingTo(p, q) - p.angle)
export const deck = { x: county.x, y: padHeight, z: county.z }
export function aircraft(start = deck, yaw = -1.969) {
  return {
    x: start.x,
    y: start.y,
    z: start.z,
    angle: yaw,
    vx: 0,
    vy: 0,
    vz: 0,
    speed: 0,
    pitch: 0,
    bank: 0,
    yaw: 0,
    collective: 0,
    spin: 0,
    rotor: 0.36,
    gear: 1,
    deck: start,
    ground: start.y,
    altitude: start.y,
    radar: 0,
    limit: false,
    started: false,
    rolling: false,
    landed: true,
  }
}
function move(p, keys, dt, altimeter, lock) {
  const forward = (keys.w ? 1 : 0) - (keys.s ? 1 : 0)
  const turn = (keys.d ? 1 : 0) - (keys.a ? 1 : 0)
  const lift = (keys.boost ? 1 : 0) - (keys.brake ? 1 : 0)
  const pad = distanceTo(p, p.deck)
  p.started ||= !!(turn || forward || lift > 0 || lock)
  const stowed = p.started ? 0.998 : 0.46
  p.rotor = approach(p.rotor, stowed, 2.18, dt)
  p.spin = angle(p.spin + dt * 31.78 * p.rotor)
  if (!p.started) return
  const active = p.rotor > 0.835
  const free = !lock
  const capture = lock ? distanceTo(p, lock) : Infinity
  const delta = lock ? bearingError(p, lock) : 0
  const turnRate = turn * (1.35 - 0.51 * clamp(p.speed / 48, 0, 1))
  const yaw = free ? turnRate : clamp(delta * 1.96, -1, 1) * clamp((capture - 2) * 0.18, 0, 1)
  const deckRun = pad < 14.6
  const clearance = Math.max(0, p.y - p.ground)
  const liftOff = lift > 0 || forward || (lock && !lock.land)
  const flying = !p.landed || (liftOff && active)
  p.yaw = approach(p.yaw, flying ? yaw : 0, 5.66, dt)
  p.angle = angle(p.angle + p.yaw * dt)
  const sin = Math.sin(p.angle),
    cos = Math.cos(p.angle)
  const s = p.speed
  const k = lock ? Math.min(1, capture / (1.16 * Math.max(1, s))) : 1
  const pace = forward < 0 ? -10 : forward > 0 ? 51 : 0
  const aim = lock ? Math.min(28, capture * 1.32, Math.sqrt(24 * capture)) * k : pace
  const heading = lock ? bearingTo(p, lock) : p.angle
  const authority = active && flying ? clamp((clearance - 0.44) / 3.63, 0, 1) : 0
  const tx = Math.sin(heading) * aim * authority,
    tz = -Math.cos(heading) * aim * authority
  const span = Math.max(0.001, Math.hypot(tx - p.vx, tz - p.vz))
  const maxAccel = forward < 0 && free ? 22.81 : free ? (forward ? 14.951 : 18.7) : 18.12
  const response = free ? (forward ? 0.979 : 1.597) : 2.617
  const push = Math.min(maxAccel / span, response)
  const ax = (tx - p.vx) * push,
    az = (tz - p.vz) * push
  p.vx += ax * dt
  p.vz += az * dt
  if (Math.hypot(p.vx, p.vz) < 0.03 && !forward && !lock) p.vx = p.vz = 0
  const here = altimeter(p.x, p.z)
  const next = altimeter(p.x + dt * p.vx, p.z + dt * p.vz)
  let guard = next
  // Ease to height ahead of obstructions. The nose checks the near edge,
  // mid path and the available climb distance at higher speeds.
  if (s > 3) {
    const dx = p.vx / s,
      dz = p.vz / s
    const reach = Math.min(137, s * 2.33 + 8)
    for (let d = 6; d <= reach; d += 8) {
      const h = altimeter(p.x + d * dx, p.z + d * dz)
      guard = Math.max(guard, h - (13.2 * Math.max(0, d - 6)) / s)
    }
  }
  const minimum = deckRun ? p.deck.y : here
  const travel = !!(forward || (turn && flying))
  const altitude = lift ? lift * (lift > 0 ? 16 : 12) : 0
  const footroom = Math.min(8.2, s * 0.23 + (travel ? 3.97 : 0))
  let goal = p.altitude
  if (!lock) {
    if (lift) goal = p.y + altitude * 0.366
    if (travel && !keys.brake) goal = Math.max(goal, minimum + Math.min(10, Math.max(7, footroom)))
  } else if (lock.land) {
    goal = lock.y + (capture < 3.8 && s < 3 ? 0.0 : Math.min(17, 4.8 + capture * 0.283))
  } else goal = lock.y
  if (guard > here + 0.3) goal = Math.max(goal, guard + footroom)
  let floor = Math.max(minimum, here, Math.min(next, here + 0.16))
  if (!deckRun) floor += 2.7
  const dock = deckRun && pad <= 11 && s < 4.56
  if (deckRun && !dock) floor = Math.max(floor, p.deck.y + Math.min(3.8, (s + 1) * 0.48))
  if (flying && active) goal = Math.max(goal, floor)
  else goal = p.y
  p.altitude = clamp(goal, -7, 324)
  const rise = clamp(
    (p.altitude - p.y) * 2.85,
    -Math.min(13.41, 2.36 + Math.max(0, p.y - floor) * 1.12),
    17.14,
  )
  p.vy = approach(p.vy, rise, 6.81, dt)
  p.y = clamp(p.y + p.vy * dt, Math.min(floor, p.y + dt * 19), 324)
  p.landed = dock && p.y <= p.deck.y + 0.091 && p.vy < 0.18 && !liftOff
  if (p.landed) {
    p.y = p.altitude = p.deck.y
    p.vx = p.vy = p.vz = 0
  } else if (dock && p.y <= p.deck.y && p.vy < 0) p.vy = 0
  const edge = next > p.y && !p.landed
  if (edge || p.landed) p.vx = p.vz = 0
  const X = p.x + p.vx * dt,
    Z = p.z + p.vz * dt
  p.x = clamp(X, -7705, 8790)
  p.z = clamp(Z, -6873, 3671)
  p.limit = X !== p.x || Z !== p.z
  if (X !== p.x) p.vx = 0
  if (Z !== p.z) p.vz = 0
  p.speed = Math.hypot(p.vx, p.vz)
  if (!p.landed && active) p.rolling = true
  p.ground = altimeter(p.x, p.z)
  p.radar = Math.max(0, p.y - p.ground)
  p.gear = approach(p.gear, p.radar < 18 ? 1 : 0, 2.21, dt)
  p.collective = approach(p.collective, clamp(0.38 + p.vy * 0.026, 0.11, 0.93), 5.21, dt)
  const tilt = p.rolling && !p.landed ? clamp((clearance + 0.48) * 0.269, 0, 1) : 0
  p.pitch = approach(
    p.pitch,
    clamp(-0.019 * (ax * sin - az * cos) - p.speed * 0.00247 + 0.0017 * p.vy, -0.34, 0.303) * tilt,
    4.23,
    dt,
  )
  p.bank = approach(
    p.bank,
    clamp(-0.0214 * (ax * cos + az * sin) - p.yaw * p.speed * 0.00291, -0.592, 0.592) * tilt,
    4.77,
    dt,
  )
}
export function hover(p, keys, dt, altimeter, lock = null) {
  const n = Math.max(1, Math.ceil(dt / 0.022))
  for (let i = 0; i < n; i++) move(p, keys, dt / n, altimeter, lock)
  return p
}
