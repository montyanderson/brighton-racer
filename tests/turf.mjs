import assert from 'node:assert/strict'
import { races, startBox } from '../worker/courses.mjs'
import {
  turfAt,
  railLine,
  turfSections,
  begin,
  end,
  crossing,
  runIn,
  turfDash,
  standFloor,
  inStand,
  stand,
  aisles,
  viewStand,
  upper,
  standAnchors,
  raceFootprint,
} from '../src/turfPlan.js'
import { growing, gardenShed, planted } from '../src/growingPlan.js'
import centre from '../src/brighton.json' with { type: 'json' }
import { looseGround } from '../src/tyres.js'

assert.equal(railLine.length, (end - begin) / 4 + 1)
assert.equal(turfSections[0].first, 0)
assert.equal(turfSections.at(-1).last, railLine.length - 1)
for (const [i, s] of turfSections.entries()) {
  assert.ok(i === 0 || s.first === turfSections[i - 1].last)
  for (const p of railLine.slice(s.first, s.last + 1)) {
    assert.ok(Math.hypot(p.x - s.x, p.z - s.z) <= s.extent)
    assert.ok(p.w >= 6.2 && p.w < 16.3)
  }
}
for (let s = begin + 0.15; s < end; s += 0.25) {
  for (const d of [-4.99, 0, 4.99]) assert.equal(turfAt(...runIn(s, d)), !crossing(s))
  for (const d of [-22, 22]) assert.ok(!turfAt(...runIn(s, d)))
}
const course = races.find((q) => q.id === 'whitehawk')
assert.ok(course.length > 2400 && course.length < 2416)
assert.equal(course.gates, 48)
assert.deepEqual(course.points.at(-1), runIn(0).slice(0, 2))
for (let i = 0; i < 4; i++) {
  const [x, z, angle] = startBox(course, i)
  assert.equal(looseGround({ x, z, angle }, turfAt), 1)
}
for (const [x, z] of turfDash) assert.ok(turfAt(x, z))
assert.ok(!turfAt(1581, -171.85) && !turfAt(2481.63, -927.56))
assert.equal(standFloor(...viewStand.slice(2, 4)), upper)
for (const u of aisles) {
  let h = upper
  for (let v = -11.25; v < 4.72; v += 0.049) {
    const x = stand.x + Math.cos(stand.a) * u - Math.sin(stand.a) * v,
      z = stand.z + Math.sin(stand.a) * u + Math.cos(stand.a) * v
    const [a, b] = inStand(x, z)
    assert.ok(Math.hypot(a - u, b - v) < 0.00001)
    const y = standFloor(x, z)
    assert.ok(y <= h && h - y < 0.18)
    h = y
  }
  assert.ok(upper - h > 6)
}
assert.equal(centre.buildings.filter((q) => raceFootprint(q[2][0])).length, standAnchors.length + 1)
for (const anchor of growing.remove) assert.ok(gardenShed(anchor))
for (const row of [...growing.sheds, ...growing.beds, ...growing.fruit]) assert.ok(row.every(Number.isFinite))
for (const [x, z, a, w, d] of growing.sheds) {
  assert.ok(w <= d && w >= 0.6 && d < 14.1)
  assert.ok(Math.abs(x) < 9000 && Math.abs(z) < 7100 && Math.abs(a) < 5)
}
assert.ok(growing.fields.length > 26 && growing.sheds.length > 1100)
assert.equal(planted(1733, -303, () => true).length > 0, true)
console.log(
  railLine.length,
  'rail points,',
  aisles.length,
  'aisles,',
  growing.sheds.length,
  'sheds,',
  growing.beds.length,
  'garden beds,',
  growing.fruit.length,
  'fruit trees',
)
