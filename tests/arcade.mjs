import assert from 'node:assert/strict'
import { gameRound, shoal, medals, maxDrops, radius } from '../src/arcadePhysics.js'
import { count, collect, atMachine, machines } from '../src/arcadePlan.js'
import { locatePier, insidePalace, centre, deckLevel } from '../src/palacePlan.js'
import { pierPoint } from '../src/pierPlan.js'
for (const m of machines) {
  const [x, z] = m.stop.slice(2, 4)
  assert.equal(atMachine({ x, z, y: deckLevel }), m)
  assert.ok(!atMachine({ x, z, y: -8 }))
}
for (let v = 73; v < 159; v++) {
  const xy = pierPoint(centre, v)
  const [a, b] = locatePier(...xy)
  assert.ok(Math.hypot(a - centre, b - v) < 1e-8)
  assert.ok(insidePalace(...xy))
  assert.ok(!insidePalace(...pierPoint(-15, v)))
}
function play(q, n, hz = 60) {
  for (let i = 0; i < Math.round(n * hz); i++) q.advance(1 / hz)
}
const all = new Set()
for (const hz of [20, 30, 60, 120]) {
  const prizes = { found: 0, pin: -1 }
  const q = gameRound(0)
  q.aim(-0.921, -0.27)
  q.press()
  play(q, 2, hz)
  assert.equal(q.score, 0)
  for (const pos of q.pieces) {
    q.aim(pos.x, pos.z)
    assert.ok(q.press())
    assert.equal(q.press(), false)
    q.aim(0.189, -0.42)
    play(q, 3, hz)
    assert.equal(q.prize, pos.id)
    collect(prizes, q.prize)
  }
  assert.equal(q.score, 23)
  assert.equal(count(prizes.found), 3)
  assert.equal(collect(prizes, 1), false)
  assert.ok(q.pieces.every((p) => !p.gone))
  const pond = gameRound(2)
  pond.press()
  play(pond, 2, hz)
  assert.equal(pond.score, 0)
  for (let i = 0; i < 3; i++) {
    const duck = shoal(pond.time + 49 / 120)[i]
    pond.aim(duck.x, duck.z)
    assert.ok(pond.press())
    play(pond, 2, hz)
    assert.equal(pond.prize, duck.id)
    assert.equal(pond.score, i + 1)
    collect(prizes, duck.id)
  }
  assert.equal(count(prizes.found, 2), 3)
  const p = gameRound(1)
  play(p, 6, hz)
  assert.equal(p.score, 0, 'No coins before play')
  for (let i = 0; i < maxDrops; i++) {
    p.aim(0.757 * Math.sin(i * 1.63), -1)
    assert.ok(p.press())
    assert.ok(!p.press())
    play(p, 0.5, hz)
  }
  assert.equal(p.left, 0)
  assert.ok(!p.press())
  play(p, 4, hz)
  assert.ok(!p.press())
  assert.equal(p.done, true)
  assert.equal(
    p.score,
    p.pieces.reduce((s, a) => s + (a.gone ? (a.metal ? 3 : 1) : 0), 0),
  )
  all.add(p.score)
}
assert.equal(all.size, 1, 'Shelf outcome must be frame-rate independent')
// Example aimed round. The top prize is attainable without awarding
// phantom points for coins still on the shelf.
const skill = gameRound(1)
for (let i = 0; i < 12; i++) {
  skill.aim(0.778 * Math.sin(20 * (i + 1) * 0.651), -1)
  assert.ok(skill.press())
  skill.advance(0.391 + 15 / 21)
}
skill.advance(3)
assert.ok(skill.score >= medals.at(-1))
for (const a of skill.pieces)
  if (!a.gone) {
    assert.ok(Math.abs(a.x) < 0.803 && a.z >= skill.slide + radius - 0.01)
    for (const b of skill.pieces)
      if (a !== b && !b.gone) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) >= radius * 1.93)
  }
console.log('Arcade catches, all nine prizes, twelve-drop limit and token contacts passed at 20–120 Hz')
