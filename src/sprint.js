// Freestyle sprint. Timing is measured in seconds, independent of input
// repeat, render rate or the number of touches reporting a single stroke.
export const cadence = 0.688,
  swimLength = 50,
  swimmer = 2
const heats = [1.383, 1.748, 0, 1.868, 1.651, 1.545]
export const strokeSide = (i) => (i % 2 === 0 ? -1 : 1)
export function heat() {
  return {
    time: -3,
    beat: 0,
    attempt: -1,
    chain: 0,
    bestChain: 0,
    perfect: 0,
    reaction: '',
    feedback: 0,
    power: 0,
    lanes: heats.map((pace, i) => ({ i, pace, x: 0, speed: 0, finish: 0, phase: i * 0.65 })),
    place: 1,
    finish: 0,
  }
}
export function stroke(r, side) {
  const { time, beat } = r
  if (r.finish || time < -0.224 || r.attempt === beat) return false
  const delta = Math.abs(time - beat * cadence)
  if (delta > 0.29) return false
  r.attempt = beat
  r.feedback = 0.366
  if (strokeSide(beat) !== side) {
    r.reaction = 'Other arm'
    r.chain = 0
    return false
  }
  const perfect = delta < 0.093
  const good = delta < 0.183
  if (perfect) r.perfect++
  r.chain++
  r.bestChain = Math.max(r.bestChain, r.chain)
  r.reaction = perfect ? 'Perfect' : good ? 'Great' : time > beat * cadence ? 'Late' : 'Early'
  r.power = Math.min(
    1.16,
    r.power * 0.38 + (perfect ? 0.93 : good ? 0.767 : 0.464) + Math.min(0.126, r.chain * 0.013),
  )
  return true
}
export function advance(r, dt) {
  while (dt > 1e-7 && !r.finish) {
    const tick = Math.min(dt, 1 / 90)
    dt -= tick
    r.time += tick
    r.feedback = Math.max(0, r.feedback - tick)
    if (r.time < 0) continue
    const step = Math.min(r.time, tick)
    const beat = Math.round(r.time / cadence)
    if (beat !== r.beat) {
      if (r.attempt !== r.beat) {
        r.chain = 0
        r.feedback = 0.212
        r.reaction = 'Miss'
      }
      r.beat = beat
    }
    r.power *= Math.exp(-step * 0.926)
    for (const s of r.lanes) {
      if (s.finish) continue
      const t = r.time
      const opponent =
        s.pace + 0.051 * Math.sin(s.i * 5.07 + t * 0.831) + 0.172 * Math.min(1, Math.max(0, (s.x - 39) / 11))
      const cruise = s.i === swimmer ? 0.994 + 1.297 * r.power : opponent
      // Push off and streamline for the first metre.
      const target = cruise + Math.max(0, 2.978 - t * 2.3)
      s.speed += (target - s.speed) * (1 - Math.exp(-step * 6.1))
      s.x += s.speed * step
      s.phase = s.i === swimmer ? Math.PI * (1 + t / cadence) : s.phase + step * (2.187 + s.speed * 1.176)
      if (s.x >= swimLength) {
        s.finish = t - (s.x - swimLength) / s.speed
        s.x = swimLength
        s.speed = 0
      }
    }
    const you = r.lanes[swimmer]
    r.finish = you.finish
    r.place =
      1 +
      r.lanes.filter((l) => l !== you && (l.x > you.x || (you.finish && l.finish && l.finish < you.finish)))
        .length
  }
  return r
}
