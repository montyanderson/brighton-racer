import assert from 'node:assert/strict'
import { models, bounds } from '../worker/vehicles.mjs'
import {
  carMatch,
  playBall,
  strike,
  jump,
  endLine,
  touchLine,
  halfGoal,
  bar,
  radius,
  cpu,
  boosts,
} from '../src/carball.js'
const dt = 1 / 120
const rest = {}
function active() {
  const m = carMatch()
  m.phase = 'play'
  return m
}
function step(m, input = rest, n = 1) {
  while (n-- > 0) playBall(m, input, dt, rest)
}
const equal = (a, b, eps = 1e-7) => assert(Math.abs(a - b) < eps, a + ' vs ' + b)
{
  const m = carMatch()
  step(m, rest, 3 / dt)
  assert.equal(m.phase, 'ready')
  assert.equal(m.clock, 120)
  assert.equal(jump(m), false)
  step(m, { w: true }, 96)
  assert.equal(m.phase, 'set')
  step(m, { w: true }, 6)
  assert.equal(m.phase, 'play')
  assert(jump(m))
  assert(!jump(m))
  step(m, rest, 42)
  assert(m.home.y > 1.4)
  step(m, rest, 104)
  assert.equal(m.home.y, 0)
  assert(jump(m))
}
{
  const m = active()
  Object.assign(m.home, { x: boosts[0][0], z: boosts[0][1], boost: 0.07 })
  step(m)
  equal(m.home.boost, 1)
  assert(m.cool[0] > 5)
  step(m, { w: true, boost: true }, 102)
  assert(m.home.boost < 0.8)
  assert(m.home.vx > 10)
}
for (const sign of [-1, 1])
  for (const [y, z, valid] of [
    [radius, 0, true],
    [radius, halfGoal + 0.27, false],
    [bar, 0, false],
  ]) {
    const m = active()
    const b = m.ball
    Object.assign(b, { x: sign * (endLine - 3.8), vx: sign * 36, y, z })
    step(m, rest, 24)
    if (!valid) {
      assert.deepEqual(m.score, [0, 0])
      assert(b.vx * sign < 0)
    } else {
      assert.equal(m.phase, 'goal')
      assert.deepEqual(m.score, sign === 1 ? [1, 0] : [0, 1])
      step(m, rest, 444)
      assert.equal(m.phase, 'set')
      assert.equal(m.ball.x, 0)
    }
  }
{
  const m = active()
  m.clock = 0.008
  step(m)
  assert(m.overtime)
  assert.equal(m.phase, 'play')
  Object.assign(m.ball, { x: endLine - 2, vx: 39 })
  step(m, rest, 333)
  assert.equal(m.winner, 1)
  assert.equal(m.phase, 'done')
  const age = m.age
  step(m, { w: true }, 4)
  assert.equal(m.age, age)
}
{
  const m = active(),
    p = m.home
  const { l, w } = bounds(p.spec)
  Object.assign(m.ball, { x: p.x + l + 1.26, z: w * 0.6 })
  p.vx = 19
  strike(m, p)
  assert(m.ball.vx > 25 && m.ball.vy > 2)
  assert(p.vx < 19 && m.hits === 1 && m.shots === 1)
  Object.assign(m.ball, { x: p.x, z: w + 0.72, vx: 0, vy: 0, vz: 0 })
  p.vz = 9
  strike(m, p)
  assert(m.ball.vz > 9)
  Object.assign(m.ball, { x: p.x, z: p.z, y: 1.7, vy: -7 })
  strike(m, p)
  assert(m.ball.vy > -7 && m.ball.y > 2)
}
{
  // Head-on impacts must also work on turf, with both cars separating.
  const m = active()
  Object.assign(m.home, { x: -3, z: 10, vx: 17 })
  Object.assign(m.away, { x: 3, z: 10, vx: -17, angle: -Math.PI / 2 })
  step(m, rest, 9)
  assert(m.away.x - m.home.x >= 4.62)
  assert(m.home.vx < 0 && m.away.vx > 0)
  assert(m.events.some((e) => e.name === 'crash'))
}
let replay
for (const hz of [24, 30, 60, 90, 120]) {
  const match = carMatch()
  for (let k = 0; k < 4 * hz; k++) playBall(match, { w: true, boost: true }, 1 / hz)
  assert.equal(match.phase, 'goal')
  assert.deepEqual(match.score, [1, 0])
  const result = [match.age, match.ball.x, match.ball.z, match.best]
  if (replay) assert.deepEqual(result, replay)
  replay = result
}
let games = 0
for (const level of [0, 1, 2]) {
  for (const spec of [models.gt, models.muscle, models.rocket, models.suv]) {
    const m = carMatch(spec, level, [models.rally, models.track, models.sport][level])
    for (let t = 0; t < 260 / dt && m.phase !== 'done'; t++) {
      playBall(m, cpu(m, m.home), dt)
      const { x, y, z } = m.ball
      assert(y >= radius && y < 25 && Math.abs(z) < touchLine && Math.abs(x) < endLine + 1.6)
      for (const p of m.cars) {
        assert(Math.abs(p.x) <= endLine && Math.abs(p.z) <= touchLine && p.y >= 0)
        assert(p.boost >= 0 && p.boost <= 1)
      }
      m.events.length = 0
    }
    assert.equal(m.phase, 'done')
    assert.equal(m.winner, Math.sign(m.score[0] - m.score[1]))
    assert(m.hits > 0)
    games++
  }
}
console.log(
  games,
  'matches, 5 replay rates, boost pads, side and roof touches, jumps, goals, saves at the wall and golden goal passed',
)
