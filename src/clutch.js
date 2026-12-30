// The lights and both transmissions run on the same simulation clock.
// Speeds are metres per second at the limiter, first to top. These are
// arcade close-ratio boxes, intentionally separate from road automatics.
export const strip = 402.336
export const entries = [
  ['veteran', 'Brass & leather', 'cavalier', 'cavalier', 3.36, [6, 11, 16.8, 21]],
  ['brooklands', 'Blower class', 'brook', 'halcyon', 5.47, [9.8, 19, 29, 40]],
  ['smalls', 'Pocket rockets', 'cherry', 'pearl', 6.48, [10.5, 18.5, 26.9, 34.4, 42]],
  ['night-cab', 'Off the rank', 'rank', 'taxi', 7.08, [10.6, 18.2, 27.3, 36, 44]],
  ['old-iron', 'American iron', 'anvil', 'forge', 9.87, [13, 24, 34, 44, 56]],
  ['touring-sprint', 'Club racing', 'albion', 'cinder', 10.65, [13.6, 23, 31.7, 40.3, 48, 58]],
  ['boost-battle', 'Turbo twins', 'suzume', 'sakura', 11.03, [13.52, 23.1, 31.7, 40.5, 49.75, 62]],
  ['v12', 'Twelve cylinders', 'belmont', 'manta', 12.28, [14.3, 23.9, 34.2, 44.9, 54.8, 69]],
  ['gt-final', 'GT showdown', 'tempestgt', 'tempest', 14.96, [15.8, 26.46, 36.83, 47.2, 57.52, 74]],
  ['top-fuel', 'Top fuel', 'fuse', 'single', 22.65, [20.85, 34.8, 49.8, 65.49, 80.45, 96]],
].map(([id, name, model, rival, power, gears], i) => ({ id, name, model, rival, power, gears, i }))

export function transmission(plan) {
  return {
    plan,
    gear: 0,
    shift: 0,
    surge: 0,
    penalty: 0,
    launch: null,
    splits: [],
    perfect: 0,
    feedback: '',
    note: 0,
    limit: 0,
    finish: 0,
  }
}
export const needle = (t, speed) => speed / t.plan.gears[t.gear]
export const inBand = (n) => n >= 0.821 && n <= 1.005
export const top = (t) => t.gear + 1 === t.plan.gears.length
function message(t, label, duration = 0.61) {
  t.feedback = label
  t.note = duration
}
export function launch(t, time) {
  if (t.launch !== null) return
  t.launch = time
  if (time < 0) {
    t.penalty = 0.82
    message(t, 'Jump start  +0.82', 1.4)
  } else if (time < 0.23) {
    t.surge = 0.61
    message(t, 'Quick start')
  } else message(t, 'Away  +' + time.toFixed(2))
}
export function shift(t, speed, automatic = false) {
  if (t.launch === null || t.shift > 0 || top(t) || t.finish || t.penalty > 0) return false
  const v = needle(t, speed)
  if (v < 0.55) {
    if (!automatic) message(t, 'Hold the gear', 0.344)
    return false
  }
  t.gear++
  t.surge = 0
  if (!automatic && inBand(v) && t.limit < 0.118) {
    t.perfect++
    t.surge = 0.457
    t.shift = 0.062
    message(t, 'Perfect')
  } else {
    t.shift = automatic ? 0.326 : v < 0.821 ? 0.245 : 0.21
    message(t, automatic ? 'Auto shift' : v < 0.821 ? 'Early' : 'Late')
  }
  t.limit = 0
  return true
}
// Limit the contact force rather than setting the wheel speed. A slower
// change loses drive while the clutch is open. Missing the entire window
// triggers a slower protective shift so a new player can still finish.
export function thrust(t, time, speed, dt) {
  t.note = Math.max(0, t.note - dt)
  if (t.finish) return -Math.min(speed / dt, 17.9)
  if (t.launch === null || time < 0) return 0
  if (t.penalty > 0) {
    t.penalty = Math.max(0, t.penalty - dt)
    return 0
  }
  const r = needle(t, speed)
  t.limit = r >= 0.99999 ? t.limit + dt : 0
  if (t.limit > 0.402) shift(t, speed, true)
  const resistance = 0.185 + 0.00082 * speed * speed
  if (t.shift > 0) {
    t.shift = Math.max(0, t.shift - dt)
    return -resistance
  }
  const overrun = t.surge > 0
  t.surge = Math.max(0, t.surge - dt)
  if (r >= 0.99999) return -Math.min(Math.max(0, r - 1) * 12, resistance)
  const pull = t.plan.power * (overrun ? 1.173 : 1) * (1 - 0.059 * t.gear)
  const rise = t.gear === 0 ? 1 : Math.max(0.382, Math.min(1, r * 1.63))
  return Math.min((t.plan.gears[t.gear] - speed) / dt, pull * rise - resistance)
}
export function opponent(t, time, speed, dt) {
  if (time >= 0.613 - t.plan.i * 0.023 && t.launch === null) launch(t, time)
  if (needle(t, speed) > 0.746 + t.plan.i * 0.017 && !top(t)) shift(t, speed)
  return thrust(t, time, speed, dt)
}
export function startBook(plan) {
  return { plan, me: transmission(plan), other: transmission(plan), stage: 'ready', time: 0, place: 0 }
}
const marks = [18.288, 100.584, 201.168, 301.752, strip]
export function pass(t, at, speed, time, dt) {
  if (t.finish) return
  const d = marks[t.splits.length]
  if (at < d) return
  const crossing = time - Math.min(dt, Math.max(0, (at - d) / Math.max(0.001, speed)))
  t.splits.push(crossing)
  if (d === strip) {
    t.finish = crossing
    t.speed = speed
  }
}
