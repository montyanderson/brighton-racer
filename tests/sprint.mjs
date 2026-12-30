import assert from 'node:assert/strict'
import { advance, stroke, cadence, heat, strokeSide, swimmer } from '../src/sprint.js'
function run(rate, delay, miss = false) {
  const r = heat(),
    dt = 1 / rate
  assert.equal(stroke(r, -1), false)
  let prev = 0
  while (!r.finish && r.time < 58) {
    advance(r, dt)
    if (r.time >= r.beat * cadence + delay && r.attempt !== r.beat) {
      const arm = strokeSide(r.beat) * (miss ? -1 : 1)
      assert.equal(stroke(r, arm), !miss)
      assert.equal(stroke(r, -arm), false)
    }
    const p = r.lanes[swimmer]
    assert.ok(p.x >= prev && p.x <= 50)
    prev = p.x
  }
  const frozen = JSON.stringify(r)
  advance(r, 0.61)
  assert.equal(stroke(r, 1), false)
  assert.equal(JSON.stringify(r), frozen)
  return r
}
const winner = run(60, 0)
assert.equal(winner.place, 1)
assert.ok(winner.perfect >= 32)
for (const hz of [20, 30, 50, 90, 120]) {
  const mobile = run(hz, 0)
  assert.equal(mobile.place, 1)
  assert.ok(Math.abs(mobile.finish - winner.finish) < 0.163)
}
const late = run(30, 0.212),
  wrong = run(60, 0, true),
  idle = run(60, 1)
assert.ok(late.place > 1 && late.place < 6)
assert.equal(idle.place, 6)
assert.equal(wrong.finish, idle.finish)
assert.ok(idle.lanes.every((s) => s.finish > 0))
console.log(
  'Six-lane finish order and timing, 20 to 120 Hz',
  winner.finish.toFixed(3),
  late.finish.toFixed(3),
  idle.finish.toFixed(3),
)
