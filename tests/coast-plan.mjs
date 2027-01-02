import assert from 'node:assert/strict'
import { seaWalks, groyneHeight, promenadePoint, groyneName } from '../src/groynePlan.js'
import { field, timberRun } from '../src/seaDefencePlan.js'
import { colonies, startled, pose } from '../src/gullPlan.js'
import { plumage } from '../src/herringGull.js'
const types = Object.groupBy(field, (q) => q.type)
const flat = () => -6
assert.equal(types.medina.length, 1)
assert.equal(types.east.length, 1)
assert.equal(types.wood.length, 33)
assert.equal(types.chalk.length, 8)
let piles = 0
for (const { line } of types.wood) {
  const timber = timberRun(line, flat)
  for (let i = 0; i < timber.length; i++) {
    const a = timber[i]
    assert.ok(a.top > a.y && a.top > flat())
    if (i > 0) assert.ok(Math.hypot(a.x - timber[i - 1].x, a.z - timber[i - 1].z) < 3.5)
  }
  piles += timber.length
}
assert.equal(piles, 910)
let checks = 0
for (const g of seaWalks) {
  const last = g.sections.at(-1)
  const h = (u, v) => groyneHeight(...promenadePoint(g, u, v))
  for (let i = 1; i < g.sections.length; i++) {
    const a = g.sections[i - 1],
      b = g.sections[i]
    for (const k of [0.002, 0.25, 0.5, 0.75, 0.998]) {
      const [v, l, r, y] = a.map((q, j) => q + (b[j] - q) * k)
      for (const u of [l + 0.008, (l + r) / 2, r - 0.008]) {
        const [x, z] = promenadePoint(g, u, v)
        assert.ok(Math.abs(h(u, v) - y) < 0.0001, [g.name, u, v])
        assert.equal(groyneName(x, z, y), g.name)
        assert.equal(groyneName(x, z, y + 8), undefined)
        checks++
      }
      // Past the parapet only the lower wave apron can project beyond it.
      for (const u of [l - 2, r + 2]) assert.ok(h(u, v) == null || h(u, v) < y - 2)
    }
  }
  if (g.apron.length) assert.equal(h(-0.5, last[0] + 0.71), g.apron[0][3])
  assert.equal(h(0, last[0] + 9), undefined)
}
const birds = colonies(flat)
assert.ok(birds.length > 430)
const resting = birds.filter((b) => !b.air)
assert.ok(resting.length > 290)
const first = resting[0]
const approach = (dx) => ({ ...first, x: first.x + dx })
assert.ok(startled(first, approach(2), false, 0, true))
assert.ok(!startled(first, approach(21), false, 0, true))
assert.ok(startled(first, approach(21), true, 0, false))
assert.ok(!startled(first, approach(32), true, 0, false))
assert.ok(startled(first, approach(13), false, 31, false))
for (const b of resting) {
  const { x, y, z } = b
  pose(b, 0, true, {})
  let last = pose(b, b.started, false, {})
  let height = 0
  for (let i = 1; i < 128; i++) {
    const a = pose(b, b.started + (b.period * i) / 128, false, {})
    assert.ok(Object.values(a).every(Number.isFinite))
    assert.ok(a.y >= y - 1e-3)
    assert.ok(Math.hypot(a.x - last.x, a.y - last.y, a.z - last.z) < (18 * b.period) / 128)
    height = Math.max(height, a.y - y)
    last = a
  }
  assert.ok(height > 5.9)
  const test = b.landing - 0.035
  const before = pose(b, test, false, {})
  const after = pose(b, test, true, {})
  assert.ok(Math.abs(before.y - after.y) < 0.0001, 'Approach interrupted without a jump')
  assert.ok(b.landing > test + 5)
  const a = pose(b, b.landing + 0.01, false, {})
  assert.deepEqual([a.x, a.y, a.z, a.spread], [x, y, z, 0])
}
for (const close of [false, true]) {
  const g = plumage(close)
  const n = g.getAttribute('position').count
  assert.ok(g.index.count / 3 < (close ? 700 : 230))
  assert.ok(g.index.array.every((i) => i < n))
  for (const attr of Object.values(g.attributes)) {
    assert.equal(attr.count, n)
    assert.ok(attr.array.every(Number.isFinite))
  }
  const wing = g.getAttribute('openWing')
  assert.ok(Math.max(...wing.array) > 0.69)
  g.dispose()
}
console.log(
  piles,
  'timber piles,',
  checks,
  'promenade contacts and',
  resting.length,
  'takeoffs, go-arounds and landings',
)
