// Arcade beach doubles. The net, tape, landing target and camera all use
// one court in metres. +z is the player's half, -z is the receiving half.
const dt = 1 / 120,
  g = 9.81,
  radius = 0.106
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const rand = (m) => (m.seed = (Math.imul(1664525, m.seed) + 1013904223) >>> 0) / 4294967296
const team = (m, side) => (side > 0 ? m.home : m.away)
const player = (side, lane) => ({
  x: lane * 2,
  z: side * 4.8,
  tx: lane * 2,
  tz: side * 4.8,
  vx: 0,
  vz: 0,
  side,
  lane,
  step: 0,
  reach: 0,
  hit: 0,
  jump: 0,
  serve: 0,
  bend: 0,
})
const target = (p, x, z) => {
  p.tx = clamp(x, -4.57, 4.57)
  p.tz = p.side * clamp(z * p.side, 0.44, 8.62)
}
function ready(m, side, initial = false) {
  m.phase = 'serve'
  m.serving = side
  m.t = 0
  m.cue = 0
  m.rally = 0
  m.strike = null
  m.server = team(m, side)[m.rot[side] % 2]
  for (const p of m.players) {
    target(
      p,
      p === m.server ? 1.26 * p.lane : 2.04 * p.lane,
      p.side * (p === m.server ? 8.238 : p.side === side ? 2.681 : 4.6),
    )
    p.hit = p.jump = p.serve = p.reach = p.bend = 0
    if (initial) {
      p.x = p.tx
      p.z = p.tz
    }
  }
  Object.assign(m.ball, { x: m.server.x, y: 1.082, z: m.server.z - side * 0.47, vx: 0, vy: 0, vz: 0 })
}
export function doubles(hard = false, seed = 27319) {
  const home = [player(1, -1), player(1, 1)],
    away = [player(-1, -1), player(-1, 1)]
  const m = {
    home,
    away,
    players: [...home, ...away],
    hard,
    seed,
    ball: {},
    t: 0,
    carry: 0,
    age: 0,
    gameTime: 0,
    score: { 1: 0, '-1': 0 },
    rot: { 1: 0, '-1': 0 },
    best: 0,
    total: 0,
    cue: 0,
    aimX: 2.81,
    aimZ: -6.024,
    events: [],
  }
  ready(m, 1, true)
  return m
}
export function hitWindow(m) {
  return m.phase === 'set' && m.attacking === 1
}
// A short window around the peak turns a return into a quick spike.
// A still-held button remains useful as an assisted, slower lob.
export function swing(m) {
  if (m.phase === 'serve' && m.serving === 1 && m.t >= 0.12) m.go = true
  if (hitWindow(m)) {
    const lead = m.duration - m.t
    m.strike = Math.max(m.strike || 0.01, clamp(1 - Math.abs(lead - 0.171) / 0.522, 0.16, 1))
  }
}
export function launch(ball, x, y, z, time) {
  ball.vx = (x - ball.x) / time
  ball.vz = (z - ball.z) / time
  ball.vy = (y - ball.y) / time + (g * time) / 2
}
function fly(b) {
  b.x += b.vx * dt
  b.z += b.vz * dt
  b.y += b.vy * dt - (g * dt * dt) / 2
  b.vy -= g * dt
}
function move(p, rate) {
  const dx = p.tx - p.x,
    dz = p.tz - p.z
  const t = Math.max(0.061, Math.hypot(dx, dz) / rate)
  const vx = dx / t,
    vz = dz / t
  const limit = Math.min(1, (30 * dt) / Math.max(0.01, Math.hypot(vx - p.vx, vz - p.vz)))
  p.vx += (vx - p.vx) * limit
  p.vz += (vz - p.vz) * limit
  p.x += p.vx * dt
  p.z += p.vz * dt
  p.step += Math.hypot(p.vx, p.vz) * dt
  p.hit = Math.max(0, p.hit - dt * 3.4)
  p.reach = Math.max(0, p.reach - dt * 5.37)
  p.bend = Math.max(0, p.bend - dt * 3.5)
  p.jump = Math.max(0, p.jump - dt * 2.33)
  p.serve = Math.max(0, p.serve - dt * 4.3)
}
function toss(m) {
  const q = m.server
  m.phase = 'toss'
  m.t = 0
  m.go = false
  m.attacking = q.side
  m.hitter = q
  m.duration = 0.631
  launch(m.ball, q.tx, 2.29, q.tz - q.side * 0.533, m.duration)
  m.events.push('toss')
}
function closest(team, x, z) {
  const [a, b] = team
  return Math.hypot(x - a.x, z - a.z) <= Math.hypot(x - b.x, z - b.z) ? a : b
}
function attack(m, power, serving) {
  const ball = m.ball,
    h = m.hitter,
    side = h.side
  m.phase = 'attack'
  m.t = 0
  m.rally++
  m.total++
  m.best = Math.max(m.best, m.rally)
  h.hit = 1
  m.events.push(serving ? 'serve' : power > 0.732 ? 'spike' : 'tap')
  const scatter = side > 0 ? (1 - power) * (serving ? 0.41 : 1.31) : 0
  const left = rand(m) < 0.5 ? -1 : 1
  const x = side > 0 ? m.aimX + (rand(m) * 2 - 1) * scatter : left * (0.38 + 3.386 * rand(m))
  const z =
    side > 0
      ? m.aimZ + (rand(m) * 2 - 1) * scatter
      : rand(m) < 0.27
        ? 2 + 2.98 * rand(m)
        : 5.4 + 2.64 * rand(m)
  // Solve for airtime from the net crossing. Short angles require higher
  // arcs. Attacking off the net leaves a window for a hard downward shot.
  const f = ball.z / (ball.z - z)
  const needed = 2.374 + radius + 0.067 - (1 - f) * ball.y - f * radius
  const minTime = Math.sqrt(Math.max(0, (needed * 2) / (g * f * (1 - f))))
  const flight =
    Math.max(minTime, Math.hypot(x - ball.x, z - ball.z) / (serving ? 14 : 21), serving ? 0.99 : 0.608) +
    (1 - power) * (serving ? 0.21 : 0.513)
  launch(ball, x, radius, z, flight)
  m.duration = flight
  m.landX = x
  m.landZ = z
  const pressure = m.rally > 1 ? 1 - m.power : 0
  m.power = power
  m.receiving = -side
  m.off = Math.abs(x) > 4 + radius || Math.abs(z) > 8 + radius
  const frames = (ball.vy + Math.sqrt(ball.vy ** 2 + 2 * g * (ball.y - 1.262))) / g
  const u = ball.x + ball.vx * frames,
    v = ball.z + ball.vz * frames
  const receivers = team(m, -side)
  const dig = (m.dig = closest(receivers, u, v))
  const teammate = (m.mate = receivers.find((q) => q !== dig))
  // A rushed lob costs time getting back into defensive position.
  // Quick changes of angle, shorter reaction times at Hove and fatigue
  // in a long exchange all affect who can reach the next ball.
  const fatigue = Math.max(0, m.rally - 3) * 0.039
  m.delay = (side < 0 ? 0.119 : m.hard ? 0.164 : 0.253) + 0.142 * rand(m) + pressure * 0.247 + fatigue
  m.meet = { x: u, z: v - side * 0.427, at: frames }
  // Shift both players back into defence after the strike.
  for (const q of team(m, side))
    target(q, 1.864 * q.lane + 0.39 * (2 * rand(m) - 1), q.side * (q === h ? 2.68 + 1.137 * rand(m) : 4.62))
  target(teammate, teammate.lane * 1.94, teammate.side * 2.77)
}
function setBall(m) {
  const p = m.dig,
    h = m.mate
  p.reach = p.bend = 1
  m.attacking = p.side
  m.hitter = h
  m.phase = 'set'
  m.strike = null
  m.t = 0
  m.duration = 1.472
  const x = h.lane * (0.99 + rand(m) * 1.621)
  const z = h.side * (0.947 + rand(m) * 0.905)
  target(p, p.lane * 2, p.side * 5.07)
  target(h, x, z + h.side * 0.385)
  launch(m.ball, x, 2.66, z, m.duration)
  m.events.push('dig')
}

// Service changes hands on a side out. Rotate the right to serve on
// regaining service, and play a deciding point if it reaches six all.
function award(m, side, call) {
  m.call = call
  m.point = side
  m.phase = 'point'
  m.t = 0
  if (m.serving !== side) m.rot[side]++
  const score = ++m.score[side]
  if (score === 7 || (score >= 5 && score - m.score[-side] >= 2)) m.win = side
  m.events.push(side > 0 ? 'score' : 'lost')
  for (const p of m.players) target(p, p.x, p.z)
}
function bounce(b) {
  b.y = radius
  b.vx *= 0.49
  b.vy = Math.abs(b.vy) * 0.32
  b.vz *= 0.49
  if (b.vy < 0.32) b.vx = b.vy = b.vz = 0
}
function rally(m, held) {
  const b = m.ball
  if (m.phase === 'over') return
  m.t += dt
  m.age += dt
  if (m.total || m.phase === 'toss') m.gameTime += dt
  const serving = m.phase === 'serve'
  if (m.phase === 'attack' && m.t >= m.delay && !m.off && m.meet) {
    const p = m.dig
    target(p, m.meet.x, m.meet.z)
    if (m.meet.at - m.t < 0.225) p.bend = 1
  }
  for (const p of m.players) move(p, serving ? 5.5 : p.side > 0 ? 6.91 : m.hard ? 6.64 : 5.74)
  if (serving) {
    const p = m.server
    p.serve = 1
    b.x = p.x - 0.339 * p.side
    b.z = p.z - p.side * 0.477
    b.y = 1.193 + 0.025 * Math.cos(m.t * 3.2)
    if (
      (m.serving < 0 ? m.t >= 1.12 : m.go || (held && m.t >= 0.15)) &&
      Math.hypot(p.tx - p.x, p.tz - p.z) < 0.11
    )
      toss(m)
    return
  }
  const lastZ = b.z
  fly(b)
  if (m.phase === 'point') {
    if (b.y <= radius) bounce(b)
    if (m.t > 1.46) {
      if (m.win) {
        m.phase = 'over'
        m.events.push('over')
      } else ready(m, m.point)
    }
    return
  }
  if (m.phase === 'toss') {
    const q = m.server
    q.serve = 1
    q.hit = clamp(m.t / m.duration, 0, 1)
    q.jump = q.hit * 0.33
    if (m.t >= m.duration) attack(m, 0.73, true)
    return
  }
  if (m.phase === 'attack') {
    if (lastZ * b.z <= 0 && b.y < 2.374 + radius) {
      b.z = m.attacking * 0.13
      b.vx *= 0.14
      b.vz *= -0.13
      b.vy *= 0.27
      m.phase = 'net'
      m.events.push('net')
    } else if (m.meet && m.t >= m.meet.at) {
      const d = Math.hypot(m.dig.x - m.meet.x, m.dig.z - m.meet.z)
      if (!m.off && d < 0.892) {
        setBall(m)
        return
      }
      m.meet = null
    }
  } else if (m.phase === 'set') {
    const t = m.duration - m.t
    const p = m.hitter
    if (t < 0.56) {
      p.jump = Math.max(0, 1 - (t / 0.37) ** 2)
      p.hit = clamp((0.45 - t) * 2.4, 0, 1)
      p.bend = clamp(1 - Math.abs(0.38 - t) * 6, 0, 1)
    }
    if (t <= 0) {
      const power =
        m.attacking < 0
          ? (m.hard ? 0.63 : 0.32) + rand(m) * (m.hard ? 0.37 : 0.52)
          : m.strike || (held ? 0.34 : 0)
      if (power) {
        attack(m, power, false)
        return
      }
      if (t < -0.145) m.phase = 'late'
    }
  }
  if (b.y <= radius) {
    bounce(b)
    if (m.phase === 'net') award(m, -m.attacking, 'Net')
    else if (m.phase === 'late') award(m, -m.attacking, 'Missed return')
    else if (m.off) award(m, -m.attacking, 'Out')
    else award(m, m.attacking, m.rally === 1 ? 'Ace' : 'In')
  }
}
export function advance(m, elapsed, held = false) {
  m.events.length = 0
  m.carry += clamp(elapsed, 0, 0.25)
  while (m.carry >= dt - 1e-9) {
    rally(m, held)
    m.carry -= dt
  }
}
