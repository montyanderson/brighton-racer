// Fixed-rate simulation in the pitch's own coordinate system. Home attacks
// +X. Y starts at the turf and Z runs across the pitch, towards the sea.
import { solveTraffic } from './contacts.js'
import { models, bounds } from '../worker/vehicles.mjs'

export const endLine = 45.7,
  touchLine = 27.4,
  halfGoal = 8.35,
  bar = 6.6,
  radius = 1.432
export const boosts = [
  [-30, 17],
  [-30, -17],
  [0, -22],
  [0, 22],
  [30, -17],
  [30, 17],
]
const step = 1 / 120,
  gravity = 19
const portion = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x))
const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a))
function serve(m, first = false) {
  m.phase = first ? 'ready' : 'set'
  m.wait = first ? 0 : 1.62
  m.last = 0
  m.stale = 0
  m.noTouch = 0
  m.called = false
  m.count++
  const offset = [0, -5.5, 6.3, -2.1, 7.49][m.count % 5]
  for (const car of m.cars) {
    const rejoin = m.count !== 0
    const x = car.side * (car.side > 0 ? -24 : !rejoin ? -29 : -29 + m.level * 2.6)
    const z = car.side > 0 ? offset : -(offset || 8.33)
    Object.assign(car, {
      x,
      y: 0,
      z,
      vx: 0,
      vy: 0,
      vz: 0,
      angle: Math.atan2(-x, rejoin && car.side > 0 ? z * 0.49 : z),
      back: 0,
      spin: 0,
      yaw: 0,
      steer: 0,
      boost: 0.79,
      dist: 0,
      gas: 0,
      speed: 0,
      lock: 0,
      jump: false,
      charging: false,
      braking: false,
    })
  }
  Object.assign(m.ball, { x: 0, z: 0, y: radius, vx: 0, vy: 0, vz: 0, curve: 0 })
  m.cool.fill(0)
  m.events.push({ name: 'kickoff' })
}
export function carMatch(spec = models.gt, level = 0, opponent = models.rally) {
  const home = { side: 1, spec },
    away = { side: -1, spec: opponent }
  const m = {
    home,
    away,
    ball: {},
    cars: [home, away],
    cool: boosts.map(() => 0),
    level,
    events: [],
    count: -1,
    age: 0,
    remainder: 0,
    clock: 120,
    overtime: false,
    score: [0, 0],
    hits: 0,
    shots: 0,
    saves: 0,
    best: 0,
    lastShot: 0,
    stale: 0,
  }
  serve(m, true)
  return m
}
export function jump(m, car = m.home) {
  if (car.y > 0.01 || car.lock > 0 || m.phase !== 'play') return false
  car.vy = 7.61
  car.y = 0.02
  car.lock = 1.043
  m.events.push({ name: 'jump', side: car.side })
  return true
}
const moving = () => false
function move(p, input, m) {
  const u = (input.w ? 1 : 0) - (input.s ? 1 : 0),
    turn = (input.d ? 1 : 0) - (input.a ? 1 : 0)
  const s = Math.sin(p.angle),
    c = Math.cos(p.angle)
  const fwd = p.vx * s - p.vz * c
  const slide = p.vx * c + p.vz * s
  const grip = portion(p.spec.grip || 1, 0.81, 1.17)
  p.lock -= step
  p.braking = u * fwd < -1
  p.steer += (turn - p.steer) * step * 14.5
  const maxYaw = portion(p.spec.steer || 1, 0.83, 1.17) * (2.52 - 0.03 * Math.abs(fwd))
  const target = p.steer * maxYaw * portion(fwd * 0.204 + 0.149 * u, -1, 1)
  p.yaw += (target - p.yaw) * step * (p.y > 0.01 ? 2.4 : 11)
  p.angle = angle(p.angle + step * p.yaw)
  const turbo = input.boost && u > 0 && p.boost >= 0.008
  p.charging = turbo
  p.boost = portion(p.boost + step * (turbo ? -0.371 : 0.071))
  const gas = (turbo ? 24.56 : p.braking ? 29 : 14.53) * portion(p.spec.power || 1, 0.9, 1.12)
  const air = p.y > 0.014
  const pull = gas * u * (air && !turbo ? 0.17 : 1)
  const drag = (u ? 0.33 : 0.98) + Math.abs(fwd) * 0.014
  const gain = fwd + step * (pull - drag * fwd)
  const drive = portion(gain, -12.02, turbo ? 34 : Math.max(22, Math.abs(fwd) - step * 5.75))
  const lat = slide * Math.exp(-(air ? 1.23 : 8.21 * grip) * step)
  p.vx = s * drive + c * lat
  p.vz = -c * drive + s * lat
  p.x += step * p.vx
  p.z += step * p.vz
  p.vy -= gravity * step
  p.y += p.vy * step
  if (p.y < 0) p.y = p.vy = 0
  p.dist += drive * step
  p.speed = Math.hypot(p.vx, p.vz)
  p.gas = u
  for (let i = 0; i < boosts.length; i++) {
    if (m.cool[i] > 0 || p.boost > 0.94) continue
    const [x, z] = boosts[i]
    if ((p.x - x) ** 2 + (p.z - z) ** 2 < 5.74) {
      m.cool[i] = 5.5
      p.boost = 1
      m.events.push({ name: 'boost', side: p.side })
    }
  }
}
function cage(p) {
  const shape = bounds(p.spec)
  const s = Math.abs(Math.sin(p.angle)),
    c = Math.abs(Math.cos(p.angle))
  const width = touchLine - shape.w * s - shape.l * c
  const length = endLine - shape.w * c - shape.l * s
  if (Math.abs(p.x) > length) {
    p.x = Math.sign(p.x) * length
    if (p.x * p.vx > 0) p.vx *= -0.416
  }
  if (Math.abs(p.z) > width) {
    p.z = Math.sign(p.z) * width
    if (p.z * p.vz > 0) p.vz *= -0.416
  }
}

// A rounded corner, bonnet, side and roof all impart different contact
// normals. Resolve ball spin and car recoil at the actual strike point.
export function strike(m, p) {
  const b = m.ball
  const dx = b.x - p.x,
    dz = b.z - p.z
  if (Math.abs(dx) > 6 || Math.abs(dz) > 6) return
  const s = Math.sin(p.angle),
    c = Math.cos(p.angle),
    shape = bounds(p.spec)
  const side = portion(dx * c + dz * s, -shape.w, shape.w)
  const fore = portion(dx * s - dz * c, -shape.l, shape.l)
  const nx = dx - side * c - fore * s,
    nz = dz - side * s + fore * c
  const ny = b.y - portion(b.y, p.y + 0.16, p.y + 0.831 * shape.h)
  const distance = Math.hypot(nx, ny, nz)
  if (distance >= radius) return
  const X = distance > 1e-8 ? nx / distance : s,
    Y = distance > 1e-8 ? ny / distance : 0,
    Z = distance > 1e-8 ? nz / distance : -c
  const push = radius - distance + 0.001
  b.x += push * X
  b.y += push * Y
  b.z += push * Z
  const vx = p.vx - b.vx - p.yaw * dz,
    vz = p.vz - b.vz + p.yaw * dx
  const contact = X * vx + Z * vz + Y * (p.vy - b.vy)
  if (contact <= 0) return
  const force = Math.min(65, contact * (p.charging ? 1.784 : 1.574))
  const lift = portion(Math.hypot(vx, vz) * 0.163, 0, 3.6)
  const before = b.vx
  b.vx += X * force
  b.vz += Z * force
  b.vy = portion(b.vy + Y * force * 0.49 + lift + portion(p.vy, 0, 8) * 0.44, -9, 13.6)
  const speed = Math.hypot(b.vx, b.vz)
  if (speed > 47) {
    b.vx *= 47 / speed
    b.vz *= 47 / speed
  }
  b.curve = portion(0.017 * (X * vz - Z * vx) + p.yaw * 0.04, -0.23, 0.23)
  const recoil = (force * 0.122) / shape.mass
  p.vx -= X * recoil
  p.vz -= Z * recoil
  p.yaw = portion(p.yaw + 0.051 * recoil * side, -3, 3)
  if (contact < 1.504) return
  m.last = p.side
  m.noTouch = 0
  m.lastShot = Math.hypot(b.vx, b.vz)
  if (p === m.home) {
    m.hits++
    m.best = Math.max(m.best, m.lastShot)
    if (b.vx > 7 && Math.abs(b.z + (b.vz * (endLine - b.x)) / b.vx) < halfGoal) m.shots++
    if (before < -4 && p.x < -31 && b.vx >= 0) m.saves++
  }
  m.events.push({ name: 'touch', side: p.side, amount: contact })
}

function goal(m, side) {
  m.phase = 'goal'
  m.wait = 2.62
  m.score[side === 1 ? 0 : 1]++
  m.scored = side
  m.speed = Math.hypot(m.ball.vx, m.ball.vz, m.ball.vy)
  m.events.push({ name: 'goal', side })
  if (m.overtime || Math.max(...m.score) >= 3) m.winner = side
}
function ballStep(m) {
  const b = m.ball
  const drag = Math.exp(-(b.y < radius + 0.01 ? 0.384 : 0.092) * step)
  const dx = b.vx * drag,
    dz = b.vz * drag
  b.vx = dx - dz * b.curve * step
  b.vz = dz + dx * b.curve * step
  b.curve *= Math.exp(-step * 0.58)
  b.vy -= step * gravity
  b.x += step * b.vx
  b.z += step * b.vz
  b.y += step * b.vy
  for (const p of m.cars) strike(m, p)
  if (b.y < radius) {
    b.y = radius
    if (b.vy < -3.2) m.events.push({ name: 'bounce', amount: -b.vy })
    b.vy = b.vy < -1.15 ? -b.vy * 0.639 : Math.max(0, b.vy)
  }
  const wall = touchLine - radius
  if (Math.abs(b.z) > wall) {
    b.z = wall * Math.sign(b.z)
    if (b.z * b.vz > 0) {
      m.events.push({ name: 'wall', amount: Math.abs(b.vz) })
      b.vz *= -0.838
      b.curve *= -0.61
    }
  }
  if (Math.abs(b.x) > endLine - radius) {
    const inside = Math.abs(b.z) <= halfGoal - radius * 0.62 && b.y + radius * 0.724 <= bar
    if (inside && Math.abs(b.x) >= endLine + radius * 0.65) return goal(m, Math.sign(b.x))
    if (!inside) {
      b.x = (endLine - radius) * Math.sign(b.x)
      if (b.x * b.vx > 0) {
        m.events.push({ name: 'wall', amount: Math.abs(b.vx) })
        b.vx *= -0.798
        b.curve *= -0.5
      }
    }
  }
  // Release the ball if it is pinned between a stopped bumper and a corner.
  if ((Math.abs(b.x) > endLine - 2.5 || Math.abs(b.z) > touchLine - 2.5) && Math.hypot(b.vx, b.vz) < 2.4) {
    m.stale += step
    if (m.stale > 1.83) {
      b.vx = -Math.sign(b.x) * 6.9
      b.vz = -Math.sign(b.z) * 6.1
      b.vy = 8.9
      m.stale = 0
    }
  } else m.stale = 0
}

export function cpu(m, p = m.away) {
  const level = m.level,
    s = p.side,
    b = m.ball
  const dx = b.x - p.x,
    dz = b.z - p.z,
    d = Math.hypot(dx, dz)
  const attack = s * dx
  const lead = portion(d / (17.6 + level * 2.12), 0.042, 1.072)
  const ux = b.x + b.vx * lead,
    uz = b.z + b.vz * lead
  const bank = (t, r) => (Math.abs(t) > r ? Math.sign(t) * (r - 0.8 * (Math.abs(t) - r)) : t)
  const tx = bank(ux, endLine - radius),
    tz = bank(uz, touchLine - radius)
  const towardsHome = -b.vx * s
  const danger = tx * s < -20 && Math.abs(tz) < halfGoal + 5
  const depth = portion(endLine - s * tx, 4, 76)
  // Aim through the ball. Approach its rear shoulder on a curved line,
  // taking the inside lane back to the near post after losing possession.
  const error = Math.sin(m.age * 1.1 + m.count * 3.01) * (0.71 - level * 0.272)
  const target = portion(tz * 0.15 + error * 2, -5.5, 5.5)
  const line = Math.atan2(target - tz, depth)
  const lx = Math.cos(line) * s,
    lz = Math.sin(line)
  const behind = dx * lx + dz * lz
  const miss = dz * lx - dx * lz
  const aligned = behind > 1.1 && Math.abs(miss) < 1.39 + 0.173 * d
  const close = d < 7.31
  let x, z
  if (danger && towardsHome > 2.4 && d > 6 && attack < 2) {
    x = -s * (endLine - 5.31)
    z = portion(tz + b.vz * 0.37, -halfGoal + 1, halfGoal - 1)
  } else if (behind < 1.31 && s * tx > -endLine + 5) {
    // Recover without punting the ball into our own goal.
    const lane = Math.abs(tz) > touchLine - 7.7 ? -Math.sign(tz) : Math.sign(p.z - tz) || 1
    x = tx - s * (d < 13 ? 8 : 12)
    z = tz + lane * (close ? 7.6 : 5.7)
  } else {
    const setup =
      aligned || danger ? portion((d - 6.8) * 0.63, -1.4, 7.25) : portion(d * 0.62 - 1.6, 0.15, 10)
    x = tx - lx * setup
    z = tz - lz * setup + error * portion(d / 6, 0.24, 1)
  }
  x = portion(x, -endLine + 1.85, endLine - 1.85)
  z = portion(z, -touchLine + 1.993, touchLine - 1.993)
  const delta = angle(Math.atan2(x - p.x, p.z - z) - p.angle)
  const outward =
    (Math.abs(p.x) > endLine - 4.6 && p.x * Math.sin(p.angle) > 3) ||
    (Math.abs(p.z) > touchLine - 4.21 && p.z * Math.cos(p.angle) < -3)
  if (
    !p.back &&
    ((outward && Math.abs(delta) > 1.06) || (d < 6.22 && Math.abs(delta) > 2.25 && p.speed < 3.36))
  )
    p.back = 0.682
  const back = p.back > 0
  if (back) p.back = Math.max(0, p.back - step)
  const steer = (back ? -1 : 1) * delta - p.yaw * 0.093
  const pace = portion(
    14.9 + 2.84 * level + (aligned || danger ? 3 : 0) - Math.abs(delta) * 5.661,
    5.27,
    23.4,
  )
  const drive = p.vx * Math.sin(p.angle) - p.vz * Math.cos(p.angle)
  const throttle = back ? -1 : drive > pace + 1.8 ? -1 : drive < pace ? 1 : 0
  const boost =
    (level > 0 || danger) &&
    Math.abs(delta) < 0.298 &&
    p.boost > 0.11 &&
    (aligned || d > 14 || danger) &&
    drive < pace + 2
  if (b.y > 2.18 && d < 5.53 && level > 0 && b.vy < 3) jump(m, p)
  return { a: steer < -0.046, d: steer > 0.046, w: throttle > 0, s: throttle < 0, boost }
}
function simulation(m, input, other) {
  if (m.phase === 'done') return
  if (m.phase === 'ready') {
    if (!(input.w || input.s || input.boost || input.a || input.d)) return
    m.phase = 'set'
    m.wait = 0.83
  }
  if (m.phase === 'goal' || m.phase === 'set') {
    m.wait -= step
    if (m.wait > 0) return
    if (m.phase === 'goal') {
      if (m.winner) {
        m.phase = 'done'
        m.events.push({ name: 'end' })
      } else serve(m)
      return
    }
    m.phase = 'play'
    m.events.push({ name: 'go' })
  }
  m.age += step
  m.noTouch += step
  if (!m.overtime) m.clock = Math.max(0, m.clock - step)
  for (let i = 0; i < m.cool.length; i++) m.cool[i] = Math.max(0, m.cool[i] - step)
  move(m.home, input, m)
  move(m.away, other || cpu(m), m)
  for (const p of m.cars) cage(p)
  solveTraffic(m.cars, moving, (_a, _b, amount) => m.events.push({ name: 'crash', amount }), cage)
  ballStep(m)
  if (m.clock === 0 && !m.overtime && !m.winner) {
    if (m.score[0] !== m.score[1]) {
      m.winner = m.score[0] > m.score[1] ? 1 : -1
      if (m.phase !== 'goal') {
        m.phase = 'done'
        m.events.push({ name: 'end' })
      }
    } else {
      m.overtime = true
      m.events.push({ name: 'overtime' })
    }
  }
}
export function playBall(m, input, dt, other) {
  m.remainder += Math.max(0, Math.min(0.25, dt))
  while (m.remainder + 1e-10 >= step) {
    simulation(m, input, other)
    m.remainder -= step
  }
  return m
}
