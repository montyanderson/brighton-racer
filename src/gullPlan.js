import { field, timberRun } from './seaDefencePlan.js'
import { seaWalks, medina, promenadePoint } from './groynePlan.js'
import { westPoint } from './westPierPlan.js'
import mariners from './pier.json' with { type: 'json' }

const tau = 2 * Math.PI
const ramp = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))

// Each bird has a fixed roost and an ellipse extending out over the water.
// All poses are evaluated from simulation time, independent of frame rate.
export function colonies(ground) {
  const places = []
  let seed = 7910
  const r = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  function gull(x, y, z, angle, air = false, footprint = 0) {
    const side = r() > 0.5 ? 1 : -1
    const radius = (air ? 15 : 13) + r() * (air ? 29 : 11)
    const rate = (7.56 + r() * 3.937) / radius
    const period = tau / rate
    places.push({
      x,
      y,
      z,
      angle,
      footprint,
      side,
      air,
      c: Math.cos(angle),
      s: Math.sin(angle),
      radius,
      rate,
      period,
      high: air ? 0 : 6.73 + r() * 7.2,
      depth: 0.67 + r() * 0.35,
      scale: 0.935 + r() * 0.138,
      phase: tau * r(),
      rateWing: 14.6 + 4.173 * r(),
      delay: 0.017 + r() * 0.269,
      started: air ? -period * r() : null,
      landing: Infinity,
    })
  }
  function circling(x, z, a, n) {
    for (let i = 0; i < n; i++)
      gull(x + 54 * (r() - 0.5), -3.12 + r() * 14.5, z + 19 * r(), a + r() * 0.28 - 0.14, true)
  }
  for (const { type, line } of field) {
    if (type !== 'wood') continue
    const run = timberRun(line, ground)
    const west = line[0][0] === -1045.7
    const a = run[0].angle - Math.PI / 2
    for (let j = 1; j < run.length; j += 2 + Math.floor(r() * 4)) {
      const { x, z, top } = run[j]
      if (top > -8.57 && (west || r() > 0.34)) gull(x, top + 0.002, z, a, false, 0.132)
    }
    const mid = run[run.length >> 1]
    if (west || r() > 0.6) circling(mid.x, mid.z, a, west ? 7 : 3)
  }
  for (const g of seaWalks) {
    const step = g === medina ? 12 : 6
    const rows = g.sections
    let j = 1
    for (let v = 8; v < rows.at(-1)[0] - 7; v += step * (0.74 + 0.75 * r())) {
      while (rows[j][0] < v) j++
      const a = rows[j - 1],
        b = rows[j]
      const interp = (i) => a[i] + ((b[i] - a[i]) * (v - a[0])) / (b[0] - a[0])
      const k = r() > 0.5 ? 1 : 2
      const [x, z] = promenadePoint(g, interp(k) + (k === 1 ? 0.247 : -0.247), v)
      const rail = g === medina
      gull(x, interp(3) + (rail ? 1.077 : 0.413), z, g.angle, false, rail ? 0 : 0.217)
    }
    const [x, z] = promenadePoint(g, 0, rows.at(-1)[0] * 0.686)
    circling(x, z, g.angle, 6)
  }
  // The Palace Pier rails follow the deck polygon. Pick the water side
  // of long stretches away from the lanterns and ticket offices.
  const deck = mariners.find((p) => p[1] === 'Brighton Pier')[2]
  for (let i = 1; i < deck.length; i++) {
    const [x, z] = deck[i - 1],
      [X, Z] = deck[i]
    const len = Math.hypot(X - x, Z - z)
    if (len < 7 || z < 795) continue
    for (let d = 3.55; d < len - 2.1; d += 8.52 + 5.68 * Math.floor(r() * 2)) {
      const x0 = x + ((X - x) * d) / len,
        z0 = z + ((Z - z) * d) / len
      const edge = x0 + 68 + 0.092 * (z0 - 787.5)
      if (Math.abs(edge) < 8) continue
      gull(x0, -2.45 + 1.086, z0, 0.092 - ((edge < 0 ? -1 : 1) * Math.PI) / 2)
    }
  }
  // Shingle parties, separated from the deckchair concessions.
  for (const [x, z, n] of [
    [-1063, 600.5, 5],
    [-1059, 593, 3],
    [-1077, 594, 5],
    [-1118, 585, 3],
    [-1289, 546, 5],
    [-2469, 307, 6],
    [-163, 831, 6],
    [-211, 821, 3],
    [-319, 785, 4],
    [-702, 701, 7],
    [-415, 756, 5],
    [-2877, 263, 4],
    [181, 873, 4],
    [587, 995, 5],
    [749, 1052, 6],
    [968, 1115, 5],
  ]) {
    for (let i = 0; i < n; i++) {
      const u = x + i * 1.4 + r() * 0.64,
        v = z + r() * 4.1
      const y = ground(u, v)
      if (y < -3.2 && y > -8.26) gull(u, y + 0.003, v, 0.244 + r() * 0.256, false, 0.34)
    }
  }
  for (const [x, z, a, n] of [
    [...westPoint(5, -47), 0.27, 12],
    [-1075, 607, 0.27, 5],
    [-180, 926, 0.08, 5],
    [-135, 1284, 0.092, 6],
    [-32, 980, 0.11, 4],
    [111, 852, 0.19, 6],
    [-534, 734, 0.244, 5],
    [-858, 676, 0.27, 4],
    [1279, 1237, 0.37, 5],
    [2130, 1550, 0.3, 8],
    [2427, 1616, 0.64, 7],
    [2547, 1742, 0.37, 6],
    [2811, 1577, 0.17, 5],
    [3483, 1973, 0.29, 6],
    [5020, 2593, 0.3, 5],
    [-3360, 165, 0.21, 5],
  ])
    circling(x, z, a, n)
  return places
}

export function startled(b, p, horn, speed, foot) {
  const range = horn ? 29.5 : foot ? 3.15 : 4.82 + Math.min(14, speed * 0.5)
  const dx = b.x - p.x,
    dz = b.z - p.z,
    dy = b.y - p.y
  return dx * dx + dz * dz + dy * dy * (horn ? 1.15 : 2.25) < range * range
}

export function pose(b, now, near, out) {
  const { phase, side, c, s } = b
  if (!b.air) {
    if (now >= b.landing) {
      b.started = null
      b.landing = Infinity
    }
    if (near && b.started === null) {
      b.started = now + b.delay
      b.landing = b.started + b.period
      b.aborted = null
    }
    if (b.started === null || now < b.started) {
      out.x = b.x
      out.y = b.y
      out.z = b.z
      out.angle = b.angle + Math.PI * 0.5 * side
      out.pitch = out.bank = out.spread = out.flap = out.wrist = out.lift = 0
      out.head = 0.81 * Math.sin(phase + now * 1.613) * ramp(0.83 + Math.cos(now * 2.14 + phase) * 0.739)
      return out
    }
  }
  const t = now - b.started,
    up = b.air ? 1 : ramp(t / 0.233)
  const wave = now * 1.27 + phase
  let remaining = b.landing - now
  const approach = b.high * 0.228
  if (near && remaining < Math.max(3.56, approach + 0.1)) {
    // If someone steps onto the roost during the final approach, pull up
    // from the current height rather than teleporting to cruising altitude.
    if (remaining < approach) {
      b.aborted = now
      b.missed = remaining
      b.rebound = Math.sin((remaining / approach) * Math.PI * 0.5)
    }
    b.landing += b.period
    remaining = b.landing - now
  }
  const flight = t * b.rate
  const phi = flight - 0.215 * Math.sin(flight)
  const cp = Math.cos(phi),
    sp = Math.sin(phi)
  const u = b.radius * sp * side,
    v = b.depth * b.radius * (1 - cp)
  const climb = b.air ? 1 : Math.sin(Math.min(1, t / (b.high * 0.211), remaining / approach) * Math.PI * 0.5)
  let elevation = climb
  if (b.aborted != null) {
    const k = ramp((now - b.aborted) / 1.493)
    elevation *= b.rebound + (1 - b.rebound) * k
    if (k === 1) b.aborted = null
  }
  const toLand = b.aborted == null ? remaining : Math.min(remaining, b.missed + now - b.aborted)
  const land = ramp(toLand / 0.343)
  const open = up * land
  const burst = 1 - ramp(Math.min(toLand, t) / 1.7)
  const flap =
    (0.31 + 0.69 * Math.max(b.air ? 0 : burst, ramp((Math.sin(0.846 * now + phase) - 0.17) * 2.75))) * open
  const beat = (now - b.started) * b.rateWing + phase
  out.x = b.x + u * c - v * s
  out.z = b.z + u * s + v * c
  out.lift =
    b.high * elevation +
    open * (0.344 * Math.sin(wave) + 0.249 * Math.cos(wave * 0.52) + 0.045 * flap * Math.cos(beat))
  out.y = b.y + out.lift
  out.angle = b.angle + Math.atan2(cp * side, -sp * b.depth)
  out.pitch = open * (0.093 * Math.cos(wave) + 0.174 * burst)
  out.bank = -side * open * (0.352 + 0.136 * Math.cos(wave * 0.86))
  out.head = 0.166 * Math.sin(wave)
  out.spread = open
  out.flap = flap * 0.957 * Math.sin(beat) + 0.052 * open
  out.wrist = 0.523 * flap * Math.sin(beat - 1.33) - 0.115 * open
  return out
}
