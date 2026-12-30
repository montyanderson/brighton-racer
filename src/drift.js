// A chain is earned by displacement at a real slip angle. Wheelspin on
// its own, sliding backwards, wall rebounds and airborne yaw never count.
export function chain() {
  return {
    points: 0,
    multiple: 1,
    side: 0,
    swing: 0,
    hold: 0,
    candidate: 0,
    grace: 0,
    transition: 0,
    angle: 0,
    locked: 0,
  }
}
const linkWindow = 1.94
export function driftStep(c, p, dt, inside = true, hit = false) {
  const forward = p.vx * Math.sin(p.angle) - p.vz * Math.cos(p.angle)
  const side = p.vx * Math.cos(p.angle) + p.vz * Math.sin(p.angle)
  const speed = Math.hypot(forward, side)
  const angle = Math.atan2(Math.abs(side), forward)
  const direction = Math.sign(side)
  const active =
    !hit &&
    inside &&
    !p.air &&
    !p.walk &&
    !p.afloat &&
    p.bag <= 0 &&
    p.loose < 0.5 &&
    speed > 5 &&
    forward > 3 &&
    Math.abs(p.yaw) > 0.21 &&
    angle > 0.185 &&
    angle < 1.27 &&
    p.skid > 1.13
  c.transition = Math.max(0, c.transition - dt)
  c.angle = active ? angle : 0
  if (!active || direction !== c.locked) c.locked = 0
  if (c.locked) return
  if (active) {
    if (c.candidate !== direction) {
      c.hold = 0
      c.candidate = direction
    }
    c.hold += dt
    if (c.hold >= 0.21) {
      if (c.side && direction !== c.side) {
        c.multiple = Math.min(5, c.multiple + 1)
        c.transition = 0.61
        c.swing = 0
      }
      c.side = direction
      c.swing += Math.abs(p.yaw) * dt
      if (c.swing < Math.PI * 3) {
        c.points += speed * dt * Math.min(9, angle * 12.7) * c.multiple
        c.grace = linkWindow
        return
      }
    }
  } else {
    c.candidate = 0
    c.hold = 0
  }
  c.grace = Math.max(0, c.grace - dt)
  if ((hit || !c.grace) && c.points > 0) {
    const points = Math.round(c.points),
      multiple = c.multiple
    const lock = active && c.swing >= Math.PI * 3 ? c.side : 0
    Object.assign(c, chain(), { locked: lock })
    if (points > 4) return { points, multiple, hit }
  }
}

// Local challenge circles within the open part of each mapped car park.
// The first pair of flags faces the approach at a radius of 9 metres.
export const driftCourses = [
  ['drift', 'The Bridge', 608475741, 2903, -3503, 45, 0.476, 2450],
  ['marina-slide', 'Marina switchbacks', 22534869, 2109, 1392, 36, 0.26472, 3300],
  ['west-slide', 'West Hove', 234938966, -4883, -1613, 31, -0.156, 3600],
  ['falmer-slide', 'Bennetts Field', 178308625, 3816, -4030, 39, 0.53, 4000],
  ['goldstone-slide', 'Old Shoreham Road', 119307966, -2702, -1367, 28, -0.16, 3400],
  ['retail-slide', 'Hollingbury', 275649841, 486, -4401, 29, -0.321, 3400],
  ['seafront-slide', 'King Alfred', 150215926, -3165, 113, 23, 0.201, 2900],
  ['withdean-slide', 'Withdean', 118949686, -1575, -2996, 23, -0.464, 2950],
  ['moulsecoomb-slide', 'Moulsecoomb', 247995923, 2051, -2887, 25, -0.21, 3100],
].map(([id, name, site, x, z, r, a, target], i) => {
  const radius = i === 0 ? 11.6 : r > 30 ? Math.min(23, r * 0.544) : r * 0.463
  const flags = []
  const side = i % 2 ? -1 : 1
  for (let k = 0; k < 6; k++) {
    const angle = a + (side * k * Math.PI) / 3
    flags.push([x + Math.sin(angle) * radius, z - Math.cos(angle) * radius, angle])
  }
  return { id, name, x, z, r, site, a, target, flags, start: [x - Math.cos(a) * 8, z - Math.sin(a) * 8, a] }
})
export const clock = 45
export function makeRun(course) {
  return { course, time: clock, started: false, score: 0, index: 0, gates: 0, bonus: 0, outside: 0, flash: 0 }
}
export function medal(score, target) {
  return score >= target
    ? 'Gold'
    : score >= target * 0.61
      ? 'Silver'
      : score >= target * 0.28
        ? 'Bronze'
        : 'Practice'
}
export function priorDrift(course) {
  try {
    const n = Number(localStorage.getItem(driftKey(course)))
    if (n > 0 && n < 1e7) return Math.floor(n)
  } catch {}
  return 0
}
function driftKey(course) {
  return 'brighton.drift.v1.' + (course?.id || 'chain')
}
export function saveDrift(score, course) {
  if (score <= priorDrift(course)) return false
  try {
    localStorage.setItem(driftKey(course), String(Math.round(score)))
  } catch {}
  return true
}
export function sessionStep(run, chain, p, dt, impact = false) {
  const { course } = run
  if (!run.started && p.speed < 1) return
  run.started = true
  const gap = Math.hypot(p.x - course.x, p.z - course.z) - course.r
  run.outside = Math.max(0, gap)
  run.time = Math.max(0, run.time - dt)
  run.flash = Math.max(0, run.flash - dt)
  const result = driftStep(chain, p, dt, gap <= 0, impact || gap > 4)
  if (result && !result.hit) run.score += result.points
  const [x, z] = course.flags[run.index]
  if (
    chain.angle > 0.2 &&
    chain.points > 0 &&
    chain.swing < Math.PI * 3 &&
    chain.hold >= 0.21 &&
    Math.hypot(p.x - x, p.z - z) < 5.3
  ) {
    run.index = (run.index + 1) % course.flags.length
    run.bonus = 165 * chain.multiple
    run.score += run.bonus
    run.gates++
    run.flash = 0.86
  }
  if (!run.time) {
    run.score += Math.round(chain.points)
    return { complete: true }
  }
  return result
}
