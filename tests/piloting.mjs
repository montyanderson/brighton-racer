// Repeatable closed-loop pilot for tests. Read the next objective, then
// use the ordinary player inputs. Never move the craft or set its score.
export function command(run) {
  const { p, current: q, stage, assisted } = run
  if (!q || assisted) return {}
  const gap = Math.hypot(q.x - p.x, q.z - p.z)
  if (stage !== 'gates' && gap < 104) return { assist: true }
  const delta = Math.atan2(q.x - p.x, p.z - q.z) - p.angle
  const error = Math.atan2(Math.sin(delta), Math.cos(delta)) - p.yaw * 0.18
  const diff = (stage === 'gates' ? q.y : stage === 'return' ? 134 : 96) - p.y - p.vy * 0.214
  return {
    w: Math.abs(error) < 0.684,
    d: error > 0.024,
    a: error < -0.024,
    boost: diff > 3,
    brake: diff < -3 && gap < 220 && p.radar > 8,
  }
}

// Account for turn inertia and level out before reaching each ring.
// Approach the buoys on reduced power so the floats settle inside them.
export function seaplaneCommand(run) {
  const { p, current: q, stage } = run
  if (!q) return {}
  const gap = Math.hypot(q.x - p.x, q.z - p.z)
  const delta = Math.atan2(q.x - p.x, p.z - q.z) - p.angle
  const error = Math.atan2(Math.sin(delta), Math.cos(delta)) - p.yaw * 0.38
  const diff = q.y - p.y - p.vy * 0.41
  const landing = stage === 'landing'
  return {
    w: landing ? p.landed || gap > 248 : Math.abs(error) < 0.32,
    a: error < -0.021,
    d: error > 0.021,
    boost: !landing && diff > 3.5,
    brake: !landing && diff < -3.5 && gap < 230,
    s: landing && !p.landed && gap <= 248,
  }
}

// Fly a steady low pass, wait for the projected release to approach the
// middle of the circle, then use F once. Start the next turn after splash.
export function mailCommand(run) {
  const { p, current: q } = run
  if (!q) return {}
  const gap = Math.hypot(p.x - q.x, p.z - q.z)
  const a = Math.atan2(q.x - p.x, p.z - q.z) - p.angle
  const error = Math.atan2(Math.sin(a), Math.cos(a)) - p.yaw * 0.38
  const level = 22 - p.y - p.vy * 0.4
  const land = run.stage === 'landing' && gap < 240
  return {
    w: !land && (Math.abs(error) < 0.33 || !!run.drop),
    d: error > 0.018 && !run.drop,
    a: error < -0.018 && !run.drop,
    boost: !land && level > 3,
    brake: !land && level < -3,
    s: land,
    release: run.window === 'ready' && run.aim.error <= 12,
  }
}

export function coastCommand(run) {
  const { p, current: q } = run
  if (!q) return {}
  const delta = Math.atan2(q.x - p.x, p.z - q.z) - p.angle
  const error = Math.atan2(Math.sin(delta), Math.cos(delta)) - p.yaw * (p.landed ? 0.106 : 0.38)
  const level = 23 - p.y - p.vy * 0.4
  const d = Math.hypot(p.x - q.x, p.z - q.z)
  const s = !p.landed && d < 197 && Math.abs(error) < 0.61
  return {
    w: !s && (p.landed ? Math.abs(error) < 0.11 : Math.abs(error) < 0.5),
    a: error < -0.018,
    d: error > 0.018,
    s,
    boost: !s && level > 3,
    brake: !s && level < -3,
  }
}
