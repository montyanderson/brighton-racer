// Lane coordinates in metres, looking from the approach down the lane.
// x is right, y is vertical, z increases towards the pit.
import { Quaternion, Vector3 } from 'three'
export const foulToHead = 18.288
export const radius = 0.1085
export const halfWidth = 0.527
export const centre = 0.152
export const pinProfile = [
  [0.025, 0],
  [0.03, 0.01],
  [0.041, 0.032],
  [0.054, 0.06],
  [0.0604, 0.092],
  [0.0598, 0.115],
  [0.054, 0.149],
  [0.045, 0.179],
  [0.032, 0.214],
  [0.025, 0.24],
  [0.023, 0.268],
  [0.026, 0.29],
  [0.033, 0.31],
  [0.035, 0.334],
  [0.033, 0.351],
  [0.026, 0.369],
  [0.014, 0.378],
  [0.003, 0.381],
]
const fullRack = 1023
export const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))

// A rack can straddle turns on the tenth frame. Keep the rolls as the
// source of truth so strikes can stay pending for up to two more rolls.
export function scorecard(rolls) {
  const frames = []
  let next = 0,
    total = 0,
    complete = false,
    fresh = true,
    left = 10
  for (let f = 0; f < 10 && next < rolls.length; f++) {
    const start = next,
      marks = []
    let need = 2
    for (let ball = 0; ball < need && next < rolls.length; ball++) {
      const n = rolls[next++]
      if (!Number.isInteger(n) || n < 0 || n > left) throw new RangeError('Invalid pin count')
      const strike = fresh && n === 10,
        spare = !strike && n === left
      marks.push(strike ? 'X' : spare ? '/' : n || '–')
      if (f < 9 && strike) need = 1
      if (f === 9 && (strike || spare)) need = 3
      left -= n
      fresh = left === 0 || ball + 1 === need
      if (fresh) left = 10
    }
    complete = marks.length === need
    const bonus = f === 9 ? 0 : need === 1 ? 2 : marks[1] === '/' ? 1 : 0
    const settled = complete && rolls.length >= next + bonus
    if (settled) for (let j = start; j < next + bonus; j++) total += rolls[j]
    frames.push({ marks, total: settled ? total : null })
  }
  if (next !== rolls.length) throw new RangeError('Game already complete')
  const done = complete && frames.length === 10
  const frame = done ? 10 : frames.length + (complete || !frames.length ? 1 : 0)
  const ball = complete || !frames.length ? 1 : frames.at(-1).marks.length + 1
  return { frames, frame, ball, total, fresh, done, left }
}

const dt = 1 / 240,
  gravity = 9.80665
const angle = new Quaternion()
const axis = new Vector3()
// Rounded shoulders and belly, narrow neck, small head. Use the foot
// points for the flat standing base, and larger spheres for impacts.
const sections = [
  [0.026, 0.028],
  [0.059, 0.091],
  [0.053, 0.145],
  [0.038, 0.19],
  [0.024, 0.237],
  [0.025, 0.283],
  [0.034, 0.34],
]
function pin(id, x, z) {
  return {
    id,
    x,
    y: centre,
    z,
    ix: x,
    iz: z,
    vx: 0,
    vy: 0,
    vz: 0,
    wx: 0,
    wy: 0,
    wz: 0,
    q: new Quaternion(),
    m: 1 / 1.57,
    inertia: 1 / 0.017,
    u: 0,
    v: 1,
    w: 0,
    still: true,
    removed: false,
    fall: false,
  }
}
export function rack(mask = fullRack) {
  const pins = []
  for (let row = 0; row < 4; row++) {
    for (let j = 0; j <= row; j++) {
      const id = (row * (row + 1)) / 2 + j
      if (mask & (1 << id))
        pins.push(pin(id, (j - row * 0.5) * 0.3048, foulToHead + row * 0.3048 * Math.sqrt(0.75)))
    }
  }
  return pins
}
function spin(p) {
  // Rotate the symmetry axis into lane space.
  const { x, y, z, w } = p.q
  p.u = 2 * (x * y - z * w)
  p.v = 1 - 2 * (x * x + z * z)
  p.w = 2 * (y * z + x * w)
}

function impulse(a, b, nx, ny, nz, x, y, z, depth, bounce) {
  const ax = x - a.x,
    ay = y - a.y,
    az = z - a.z,
    bx = x - b.x,
    by = y - b.y,
    bz = z - b.z
  const ux = ay * nz - az * ny,
    uy = az * nx - ax * nz,
    uz = ax * ny - ay * nx
  const vx = by * nz - bz * ny,
    vy = bz * nx - bx * nz,
    vz = bx * ny - by * nx
  const v =
    (b.vx - a.vx) * nx +
    (b.vy - a.vy) * ny +
    (b.vz - a.vz) * nz +
    b.wx * vx +
    b.wy * vy +
    b.wz * vz -
    a.wx * ux -
    a.wy * uy -
    a.wz * uz
  const mass = a.m + b.m
  const correction = (Math.max(0, depth - 0.00036) * 0.71) / mass
  a.x -= correction * nx * a.m
  a.y -= correction * ny * a.m
  a.z -= correction * nz * a.m
  b.x += correction * nx * b.m
  b.y += correction * ny * b.m
  b.z += correction * nz * b.m
  if (v >= 0) return 0
  const j =
    (-(1 + (v < -0.31 ? bounce : 0)) * v) /
    (mass + a.inertia * (ux * ux + uy * uy + uz * uz) + b.inertia * (vx * vx + vy * vy + vz * vz))
  a.vx -= j * nx * a.m
  a.vy -= j * ny * a.m
  a.vz -= j * nz * a.m
  b.vx += j * nx * b.m
  b.vy += j * ny * b.m
  b.vz += j * nz * b.m
  a.wx -= j * ux * a.inertia
  a.wy -= j * uy * a.inertia
  a.wz -= j * uz * a.inertia
  b.wx += j * vx * b.inertia
  b.wy += j * vy * b.inertia
  b.wz += j * vz * b.inertia
  if (j > 0.02) a.still = b.still = false
  return j
}
const orb = [[radius, 0]]
function contact(a, b) {
  if (a.removed || b.removed || (a.still && b.still)) return 0
  if (Math.abs(a.z - b.z) > 0.49 || Math.abs(a.x - b.x) > 0.49 || Math.abs(a.y - b.y) > 0.49) return 0
  let overlap = 0,
    nx,
    ny,
    nz,
    x,
    y,
    z
  const p = a.ball ? orb : sections
  for (let i = 0; i < p.length; i++) {
    const da = p[i][1] - centre
    const ax = a.x + a.u * da,
      ay = a.y + a.v * da,
      az = a.z + a.w * da
    for (let j = 0; j < sections.length; j++) {
      const s = sections[j],
        db = s[1] - centre
      const dx = b.x + b.u * db - ax,
        dy = b.y + b.v * db - ay,
        dz = b.z + b.w * db - az
      const distance = dx * dx + dy * dy + dz * dz
      const sum = p[i][0] + s[0]
      if (distance >= (sum - overlap) ** 2 || distance < 1e-11) continue
      const d = Math.sqrt(distance)
      overlap = sum - d
      nx = dx / d
      ny = dy / d
      nz = dz / d
      const r = p[i][0] - 0.5 * overlap
      x = ax + nx * r
      y = ay + ny * r
      z = az + nz * r
    }
  }
  return overlap ? impulse(a, b, nx, ny, nz, x, y, z, overlap, a.ball ? 0.55 : 0.429) : 0
}

const floor = { x: 0, y: 0, z: 0, m: 0, inertia: 0, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0 }
function ground(p) {
  let low = Infinity,
    x,
    z
  // A flat base gives small nudges a chance to settle back upright.
  const h = Math.sqrt(p.u * p.u + p.w * p.w)
  if (p.v > 0.02) {
    low = p.y - centre * p.v - 0.025 * h
    const k = h > 1e-6 ? (0.025 * p.v) / h - centre : -centre
    x = p.x + k * p.u
    z = p.z + k * p.w
  }
  for (let i = 0; i < sections.length; i++) {
    const [r, y] = sections[i]
    const d = y - centre
    if (p.y + p.v * d - r >= low) continue
    low = p.y + p.v * d - r
    x = p.x + p.u * d
    z = p.z + p.w * d
  }
  const surface = Math.abs(p.x) > 0.568 ? -0.081 : 0
  if (low >= surface) return
  const j = impulse(floor, p, 0, 1, 0, x, surface, z, surface - low, 0.195)
  const slip = Math.min(1, (0.325 * j * p.m) / (Math.hypot(p.vx, p.vz) + 0.0001))
  p.vx *= 1 - slip
  p.vz *= 1 - slip
  p.wx *= 0.982
  p.wy *= 0.981
  p.wz *= 0.982
  if (
    p.v > 0.992 &&
    Math.abs(p.vy) < 0.07 &&
    Math.hypot(p.wx, p.wz) < 0.35 &&
    Math.hypot(p.vx, p.vz) < 0.06
  ) {
    p.y = centre
    p.q.identity()
    p.vx = p.vy = p.vz = p.wx = p.wy = p.wz = 0
    spin(p)
    p.still = true
  }
}
function advancePin(p) {
  if (p.still || p.removed) return
  p.vy -= gravity * dt
  p.x += dt * p.vx
  p.z += dt * p.vz
  p.y += dt * p.vy
  if (p.z > 19.63 || p.y < -0.39) {
    p.removed = p.fall = true
    return
  }
  if (Math.abs(p.x) > 0.707) {
    p.x = Math.sign(p.x) * 0.707
    p.vx *= -0.334
  }
  axis.set(p.wx, p.wy, p.wz)
  const speed = axis.length()
  if (speed > 0.00001) {
    axis.multiplyScalar(1 / speed)
    p.q.premultiply(angle.setFromAxisAngle(axis, Math.min(79, speed) * dt)).normalize()
    spin(p)
  }
  if (p.v < 0.61) p.fall = true
  ground(p)
}
function advanceBall(a) {
  a.t += dt
  if (a.removed) return
  if (a.z > 19.69) {
    a.removed = true
    return
  }
  if (a.gutter) {
    const centre = Math.sign(a.x) * 0.653
    a.vx += (centre - a.x) * 164 * dt
    a.vx *= 0.944
  } else if (a.z < foulToHead - 0.2) {
    // The oil ends before the pins. The hook grows on the dry boards.
    a.vx += dt * a.hook * 1.18 * clamp((a.z - 7) / 7, 0, 1)
    a.vz -= dt * 0.414
  }
  a.x += dt * a.vx
  a.z += dt * a.vz
  a.vy -= gravity * dt
  a.y += a.vy * dt
  if (Math.abs(a.x) > halfWidth + 0.032) a.gutter = true
  const base = a.gutter ? 0.024 : radius
  if (a.y < base) {
    a.y = base
    a.vy = Math.abs(a.vy) * 0.095
  }
  a.rotation += (a.vz * dt) / radius
}
export function bowl({ aim = 0, hook = 0, power = 0.8, offset = 0, mask = fullRack } = {}) {
  const pins = rack(mask)
  const speed = 5.28 + clamp(power, 0, 1) * 5.69
  const ball = {
    ball: true,
    x: offset,
    y: radius,
    z: 0,
    t: 0,
    hook,
    vx: (speed * (aim - offset)) / foulToHead,
    vy: 0,
    vz: speed,
    wx: 0,
    wy: 0,
    wz: 0,
    m: 1 / 6.8,
    inertia: 0,
    u: 0,
    v: 0,
    w: 0,
    rotation: 0,
    gutter: false,
    removed: false,
  }
  const shot = { pins, ball, mask, down: 0, remaining: mask, sound: 0, finished: false, step }
  let carry = 0,
    hitAt
  function tick() {
    advanceBall(ball)
    if (ball.z < 17.55) return
    for (const p of pins) advancePin(p)
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < pins.length; i++) {
        const p = pins[i]
        if (!ball.gutter) shot.sound = Math.max(shot.sound, contact(ball, p))
        for (let j = i + 1; j < pins.length; j++) shot.sound = Math.max(shot.sound, contact(p, pins[j]))
        if (!p.still && !p.removed) ground(p)
      }
    }
    if (hitAt == null && (shot.sound > 0.03 || ball.removed || ball.gutter)) hitAt = ball.t
    if (ball.t > hitAt + 1.69 || ball.t > 6.4) {
      shot.finished = true
      for (const p of pins) {
        if (p.fall || p.v < 0.934 || p.y < 0.074 || Math.abs(p.x) > 0.548) {
          p.fall = true
          shot.down++
          shot.remaining &= ~(1 << p.id)
        }
      }
    }
  }
  function step(elapsed) {
    shot.sound = 0
    carry += elapsed
    while (carry >= dt && !shot.finished) {
      tick()
      carry -= dt
    }
    return shot
  }
  return shot
}
