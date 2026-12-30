const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
export function fireField({ x, z, c, s, kind }, level = () => 0) {
  const base = level(x, z)
  const spots = [-2.28, 0, 2.28].map((u, i) => {
    const height = kind === 'tyres' ? [1.07, 0.73, 0.91][i] : kind === 'timber' ? [0.72, 1.19, 0.64][i] : 1.12
    const floor = level(x + c * u, z + s * u) - base
    return { u, floor, v: floor + height + 0.28, heat: 1, steam: 0 }
  })
  return { x, z, c, s, base, spots, kind }
}

export function startPump(field) {
  return {
    u: 0,
    v: field.spots[1].v,
    pressure: 1,
    flow: 0,
    pointer: false,
    jet: false,
    spent: 0,
    hit: 0,
    // Keep marks reachable on a steep verge.
    low: Math.min(...field.spots.map((s) => s.v)) - 1.2,
    high: Math.max(...field.spots.map((s) => s.v)) + 2,
    finished: 0,
  }
}
export function aim(pump, u, v) {
  pump.u = clamp(u, -4.34, 4.34)
  pump.v = clamp(v, pump.low, pump.high)
}
// Pressure falls with sustained use. A short pause brings it back.
// Cool each pile independently, retaining progress while moving the nozzle.
export function cool(run, keys, dt) {
  const { spray: p, field } = run
  if (p.finished) {
    p.jet = false
    p.flow = Math.max(0, p.flow - dt * 3)
    p.finished += dt
    return p.finished >= 0.71
  }
  const dx = (keys.d ? 1 : 0) - (keys.a ? 1 : 0),
    dy = (keys.w ? 1 : 0) - (keys.s ? 1 : 0)
  const trigger = keys.brake || p.pointer
  const amount = (trigger ? 3.53 : 5.14) * dt
  if (dx || dy) aim(p, p.u + dx * amount, p.v + dy * amount)
  p.jet = !!trigger
  p.pressure = clamp(p.pressure + dt * (trigger ? -0.151 : 0.68), 0.25, 1)
  p.flow = clamp(p.flow + dt * (trigger ? 7 : -5), 0, 1)
  if (trigger) p.spent += dt
  let sum = 0
  for (const spot of field.spots) {
    const d = Math.hypot(p.u - spot.u, (p.v - spot.v) * 0.75)
    spot.steam = Math.max(0, spot.steam - dt * 1.8)
    if (trigger && spot.heat > 0 && d < 1.303) {
      const accuracy = clamp((1.303 - d) * 2.34, 0, 1)
      const effect = (accuracy * (0.52 + 0.48 * p.pressure) * dt) / (0.967 + run.index * 0.126)
      p.hit += dt * accuracy
      spot.heat = Math.max(0, spot.heat - effect)
      spot.steam = 1
    }
    sum += spot.heat
  }
  run.progress = 1 - sum / field.spots.length
  if (!sum) p.finished = dt
  return false
}
