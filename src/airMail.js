import { mooring } from './floatplane.js'

// A bundle leaves the aft hatch at the aircraft's velocity. First it
// falls freely, then the canopy opens and drag slows it to terminal speed.
// Use the same trajectory for the release cue, animation and scoring.
const unfurl = 0.64
const drag = 1.75
const sink = 8.5
const gravity = 9.81
const rail = 3.24
const travel = (t) => -Math.expm1(-drag * Math.max(0, t - unfurl)) / drag
const offset = (t) => Math.min(t, unfurl) + travel(t)
function elevation(y, vy, t) {
  const free = Math.min(t, unfurl)
  return y + free * (vy - 0.5 * gravity * free) + (vy - gravity * free + sink) * travel(t) - sink * (t - free)
}

export const airMail = {
  id: 'air-mail',
  name: 'Air Mail',
  info: 'Seaplane · Three parachute drops and a landing',
  mode: 'mail',
  plane: true,
  landing: { x: 451, z: 1425, y: mooring.y, r: 133 },
  route: [
    ['Hove Lawns', -2248, 770, 119],
    ['West Pier', -1162, 1164, 102],
    ['Brighton Marina', 2158, 2227, 87],
  ].map(([title, x, z, r]) => ({ title, x, z, y: mooring.y, r })),
}

function impact(y, vy) {
  // Bracket the instant the bundle reaches the waterline. At the 90 m
  // ceiling even a steep climb only takes 14 s to come back down.
  let a = 0,
    b = 16
  for (let i = 0; i < 14; i++) {
    const t = (a + b) / 2
    if (elevation(y, vy, t) > mooring.y) a = t
    else b = t
  }
  return b
}

export function aimMail(run) {
  const { p, current: q } = run
  if (run.drop) return 'falling'
  if (p.landed || p.radar < 10) return 'low'
  if (p.y - mooring.y > 90) return 'high'
  if (p.ground > -7 || run.reach > 400) return 'approach'
  const y = p.y + 0.63
  const vy = Math.max(-12, Math.min(12, p.vy))
  const time = impact(y, vy)
  const x = p.x - Math.sin(p.angle) * rail
  const z = p.z + Math.cos(p.angle) * rail
  const dx = x + p.vx * offset(time) - q.x
  const dz = z + p.vz * offset(time) - q.z
  const error = Math.hypot(dx, dz)
  const aim = run.aim || (run.aim = {})
  Object.assign(aim, {
    x,
    y,
    z,
    hitX: q.x + dx,
    hitZ: q.z + dz,
    vx: p.vx,
    vz: p.vz,
    vy,
    angle: p.angle,
    time,
    error,
  })
  if (error <= q.r) return 'ready'
  return dx * p.vx + dz * p.vz >= 0 ? 'miss' : 'approach'
}

export function dropMail(run) {
  if (run.stage !== 'mail' || run.drop) return false
  if (aimMail(run) !== 'ready') {
    run.cue = 1.65
    return false
  }
  run.drop = { ...run.aim, age: 0 }
  run.cue = 0
  run.flash = 0
  run.window = 'falling'
  return true
}

export function cargoPosition(drop, out) {
  const { x, y, z, vx, vy, vz, age } = drop
  out.x = x + vx * offset(age)
  out.z = z + vz * offset(age)
  out.y = Math.max(mooring.y, elevation(y, vy, age))
  return out
}

export function advanceMail(run, dt) {
  run.cue = Math.max(0, (run.cue || 0) - dt)
  if (run.drop) {
    run.drop.age += dt
    if (run.drop.age < run.drop.time) return
    run.precision.push(run.drop.error)
    run.drop = null
    run.flash = 3.5
    run.index++
    if (run.index === run.plan.route.length) {
      run.stage = 'landing'
      run.current = run.plan.landing
    } else run.current = run.plan.route[run.index]
    run.reach = Math.hypot(run.p.x - run.current.x, run.p.z - run.current.z)
  }
  run.window = run.stage === 'mail' ? aimMail(run) : ''
}
