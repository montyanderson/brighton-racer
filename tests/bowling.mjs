import assert from 'node:assert/strict'
import { bowl, scorecard, rack } from '../src/tenpin.js'
const equalGame = (rolls, score) => {
  const card = scorecard(rolls)
  assert.equal(card.total, score)
  assert.equal(card.frame, 10)
  assert.ok(card.done)
}
equalGame(Array(12).fill(10), 300)
equalGame(Array(21).fill(5), 150)
equalGame(Array(10).fill([9, 0]).flat(), 90)
equalGame(Array(20).fill(0), 0)
equalGame([10, 7, 3, 9, 0, 10, 0, 8, 8, 2, 0, 6, 10, 10, 10, 8, 1], 167)
const ninth = Array(18).fill(0)
equalGame([...ninth, 10, 10, 4], 24)
equalGame([...ninth, 10, 7, 3], 20)
equalGame([...ninth, 0, 10, 10], 20)
assert.deepEqual(scorecard([...ninth, 0, 10, 10]).frames[9].marks, ['–', '/', 'X'])
assert.deepEqual(scorecard([...ninth, 10, 0, 10]).frames[9].marks, ['X', '–', '/'])
assert.equal(scorecard([10, 10, 4]).frames[0].total, 24)
assert.equal(scorecard([10, 10, 4]).frames[1].total, null)
assert.equal(scorecard([10, 7, 3]).frames[0].total, 20)
assert.deepEqual(scorecard([10, 7, 3]).frames[1].marks, [7, '/'])
assert.equal(scorecard([...ninth, 10, 8]).left, 2)
assert.equal(scorecard([...ninth, 10, 8]).fresh, false)
assert.equal(scorecard([...ninth, 8, 2]).fresh, true)
assert.throws(() => scorecard([6, 5]))
assert.throws(() => scorecard([...ninth, 10, 5, 6]))
assert.throws(() => scorecard(Array(13).fill(10)))
assert.throws(() => scorecard([3.5]))
assert.equal(rack().length, 10)
assert.equal(rack(1022).length, 9)
const results = new Set()
for (const power of [0, 0.4, 0.75, 1]) {
  for (const aim of [-0.85, -0.405, -0.105, 0, 0.048, 0.069, 0.41, 0.85]) {
    for (const hook of [0, -0.52, 0.47]) {
      const a = bowl({ aim, power, hook }),
        b = bowl({ aim, power, hook })
      a.step(8)
      for (let i = 0; i < 540 && !b.finished; i++) b.step(i % 3 === 1 ? 0.036 : 0.013)
      assert.ok(a.finished && b.finished)
      assert.equal(a.remaining, b.remaining)
      results.add(a.down)
      assert.equal(a.down + rack(a.remaining).length, 10)
      for (const p of a.pins)
        assert.ok(Number.isFinite(p.x + p.y + p.z) && Math.abs(p.q.length() - 1) < 0.0001)
      if (Math.abs(aim) > 0.79 && hook === 0) assert.ok(a.ball.gutter && a.down === 0)
      const cleanup = bowl({ mask: a.remaining })
      cleanup.step(8)
      assert.ok(cleanup.down + a.down <= 10)
    }
  }
}
assert.ok(results.has(0) && results.has(10) && results.size >= 9)
console.log('Bowling passed ten-frame scoring, 96 fixed-step deliveries and second balls')
