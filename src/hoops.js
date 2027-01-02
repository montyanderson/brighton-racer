import { boardZ, rimY, rimZ } from './beachCourt.js'

// Distances in metres. Local negative Z points at the east basket.
// The wind acceleration is sideways relative to the shooter. It remains
// steady during each attempt, including the rebound off the glass.
export const spots = [
  [0, -8.06, 0],
  [-3.58, -8.31, 0.16],
  [3.94, -8.47, -0.26],
  [0, -6.53, 0.279],
  [-5.29, -7.672, -0.345],
  [5.29, -7.672, 0.398],
  [-6.995, -9.708, 0.566],
  [6.995, -9.708, -0.55],
  [-2.694, -5.516, -0.72],
  [0, -3.627, 0.846],
]
export const radius = 0.119,
  ringRadius = 0.233,
  tick = 1 / 360
const drag = 0.115,
  g = 9.81,
  glass = 0.773
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
const decay = Math.exp(-drag * tick),
  travel = (1 - decay) / drag,
  acceleration = (tick - travel) / drag

export function roundOfHoops() {
  const m = {
    index: 0,
    score: 0,
    made: 0,
    streak: 0,
    bestRun: 0,
    swishes: 0,
    banks: 0,
    record: [],
    age: 0,
    contact: 0,
  }
  return prepare(m)
}

function prepare(m) {
  const [x, z, wind] = spots[m.index]
  const d = Math.hypot(x, z + rimZ),
    s = -x / d,
    c = (rimZ + z) / d
  Object.assign(m, {
    x,
    z,
    s,
    c,
    wind,
    distance: d,
    value: d > 6.75 ? 3 : 2,
    phase: 'ready',
    aim: 0,
    pressed: false,
    held: 0,
    age: 0,
    clock: 0,
    power: 0,
    bank: false,
    scored: false,
    toast: '',
    detail: '',
    elapsed: 0,
    ball: null,
  })
  chooseShot(m, false)
  return m
}

export function chooseShot(m, bank) {
  if (m.phase !== 'ready') return
  m.bank = bank
  m.target = clamp(0.343 + m.distance * 0.0435 + (bank ? 0.036 : 0), 0.42, 0.812)
  // A bank from the wing needs a shallower approach to stay below the
  // top of the board. The direct release still uses its normal arc.
  const t = (m.flight = 1.04 + m.distance * 0.052 + (bank ? (m.c < 0.5 ? -0.182 : 0.032) : 0))
  // Exact distance travelled by a unit launch under linear drag. Lift
  // the virtual basket slightly when allowing for the glass impulse.
  const a = (1 - Math.exp(-drag * t)) / drag
  const accel = (t - a) / drag
  m.windShift = m.wind * accel
  const depth = m.bank ? (boardZ - radius - rimZ) * (1 + 1 / glass) : 0
  m.origin = { x: m.x + m.s * 0.413, y: 2.113, z: m.z - m.c * 0.413 }
  m.vx = -m.origin.x / a
  m.vy = (rimY - m.origin.y + g * accel + (bank ? 0.014 : 0)) / a
  m.vz = (-rimZ - depth - m.origin.z) / a
  m.factor = 1 / a
}

export function hold(m, dt) {
  if (m.phase !== 'ready') return
  m.pressed = true
  m.held += dt
  // The needle returns without a sudden reset if the player holds on.
  const t = (m.held / 1.36) % 2
  m.power = t < 1 ? t : 2 - t
}

export function startShot(m, power = m.power, aim = m.aim) {
  if (m.phase !== 'ready') return
  const dp = clamp(power, 0, 1) - m.target
  const speed = 1 + dp * (0.282 + 0.52 * Math.abs(dp))
  const shift = clamp(aim, -1.4, 1.4) * m.factor
  m.ball = {
    ...m.origin,
    vx: (m.vx + m.c * shift) * speed,
    vy: m.vy * speed,
    vz: (m.vz + m.s * shift) * speed,
    ax: m.c * m.wind,
    az: m.s * m.wind,
    spin: 11,
    angle: 0,
    rim: 0,
    board: 0,
    bounces: 0,
    scored: false,
    age: 0,
    impact: 0,
    last: '',
  }
  m.pressure = dp
  m.aimError = aim + m.windShift
  m.phase = 'air'
  m.age = 0
  m.pressed = false
  m.clock = 0
  m.elapsed = 0
  return m.ball
}

// Contact with a unit normal. Keep the tangential velocity, with a
// small loss at the wall and rolling friction after a floor bounce.
function bounce(b, x, y, z, push, restitution, kind) {
  b.x += x * push
  b.y += y * push
  b.z += z * push
  const normal = x * b.vx + y * b.vy + z * b.vz
  if (normal >= 0) return
  const friction = kind === 'floor' ? 0.886 : kind === 'glass' ? 0.981 : 0.974
  const impulse = (friction + restitution) * normal
  b.vx = b.vx * friction - x * impulse
  b.vy = b.vy * friction - y * impulse
  b.vz = b.vz * friction - z * impulse
  if (normal < -0.3) {
    b.last = kind
    b.impact = -normal
    if (kind === 'rim') b.rim++
    if (kind === 'glass') b.board++
    if (kind === 'floor') b.bounces++
  }
  b.spin *= kind === 'floor' ? 0.56 : 0.781
}
function obstacle(b, dx, dy, dz, r, kind, restitution) {
  const k = dx * dx + dy * dy + dz * dz
  if (k >= r * r || k <= 1e-14) return
  const length = Math.sqrt(k)
  bounce(b, dx / length, dy / length, dz / length, r - length, restitution, kind)
}

// At 360 Hz even a long shot moves less than half a ball radius per
// step. Resolve the torus and finite backboard, including side glances.
export function advanceBall(b) {
  const oldY = b.y
  b.age += tick
  b.angle += b.spin * tick
  b.impact = 0
  b.x += b.vx * travel + b.ax * acceleration
  b.y += b.vy * travel - g * acceleration
  b.z += b.vz * travel + b.az * acceleration
  b.vx = b.vx * decay + b.ax * travel
  b.vy = b.vy * decay - g * travel
  b.vz = b.vz * decay + b.az * travel
  if (b.y < radius + 0.018) {
    bounce(b, 0, 1, 0, radius + 0.018 - b.y, 0.786, 'floor')
    if (Math.abs(b.vy) < 0.129) b.vy = 0
  }
  if (b.y > 2.59 && b.y < 4.18 && Math.abs(b.z + boardZ) < 0.2) {
    obstacle(
      b,
      b.x - clamp(b.x, -0.909, 0.909),
      b.y - clamp(b.y, 2.912, 3.983),
      b.z - clamp(b.z, -boardZ - 0.049, -boardZ),
      radius,
      'glass',
      glass,
    )
  }
  const z = b.z + rimZ
  if (Math.abs(z) > 0.42 || Math.abs(b.x) > 0.42) return
  const r = Math.hypot(b.x, z)
  if (Math.abs(b.y - rimY) < 0.151 && r > 1e-7) {
    const ratio = 1 - ringRadius / r
    obstacle(b, b.x * ratio, b.y - rimY, z * ratio, radius + 0.0095, 'rim', 0.683)
  }
  if (!b.scored && !b.bounces && oldY >= rimY && b.y < rimY && b.vy < 0 && r < ringRadius - radius) {
    b.scored = true
    b.scoreTime = b.age
  }
  if (b.scored && b.y > rimY - 0.46) {
    // The net takes lateral speed out of a made basket.
    b.vx = (b.vx - b.x * 27 * tick) * 0.958
    b.vz = (b.vz - z * 27 * tick) * 0.958
    b.vy *= 0.991
  }
}

function result(m) {
  const b = m.ball
  m.scored = b.scored
  if (m.scored) {
    const bank = b.board > 0
    const clean = !b.rim && !bank
    m.score += m.value
    m.made++
    if (bank) m.banks++
    if (clean) m.swishes++
    m.bestRun = Math.max(m.bestRun, ++m.streak)
    m.toast = bank ? 'Off the glass' : clean ? 'Swish' : 'In off the rim'
    m.detail = '+' + m.value + ' points' + (m.streak > 1 ? ' · ' + m.streak + ' in a row' : '')
  } else {
    m.streak = 0
    m.toast = b.rim
      ? 'Rim out'
      : b.board
        ? 'Off the board'
        : Math.abs(m.pressure) > 0.042
          ? m.pressure < 0
            ? 'Short'
            : 'Long'
          : m.aimError < 0
            ? 'Wide left'
            : 'Wide right'
    m.detail = 'No basket'
  }
  m.record.push(m.scored ? m.value : 0)
  m.phase = 'result'
  m.age = 0
}

export function stepShots(m, dt) {
  if (m.phase === 'over') return
  if (m.phase === 'ready') {
    m.age += dt
    return
  }
  m.clock += dt
  while (m.clock + 1e-10 >= tick) {
    m.clock -= tick
    m.elapsed += tick
    m.age += tick
    const b = m.ball
    advanceBall(b)
    if (b.impact > 0.54) {
      m.hit = b.last
      m.contact++
      m.force = b.impact
    }
    if (m.phase === 'air' && (b.scored || b.bounces || b.age > 3.32)) result(m)
    if (m.phase === 'result' && m.age > 1.185) {
      if (m.index + 1 >= spots.length) m.phase = 'over'
      else {
        m.index++
        prepare(m)
      }
      break
    }
  }
}
