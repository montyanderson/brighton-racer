import { parkPoint } from '../src/deckPlan.js'
import { quays, pavement } from '../src/quayPlan.js'
import { bankY, rampStart, rampFloor, rampEnd } from '../src/bankPlan.js'
import assert from 'node:assert/strict'
import { vessel } from '../src/shipwright.js'
import {
  arms,
  at,
  deckHeight,
  deckLevel,
  dredge,
  gangways,
  moorings,
  pontoonLevel,
  quay,
  seaWalls,
  shelter,
  clubPoint,
} from '../src/harbourPlan.js'
import map from '../src/terrain.json' with { type: 'json' }

const { xs, zs, values } = map
dredge(xs, zs, values)
function level(x, z) {
  const i = xs.findIndex((t) => t > x) - 1,
    j = zs.findIndex((t) => t > z) - 1,
    k = j * xs.length + i
  const a = values[k],
    b = values[k + 1],
    c = values[k + xs.length],
    d = values[k + xs.length + 1]
  const u = (x - xs[i]) / (xs[i + 1] - xs[i]),
    v = (z - zs[j]) / (zs[j + 1] - zs[j])
  return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v)
}
assert.equal(arms.length, 2)
for (const e of seaWalls) {
  for (let i = 0; i < e.length; i += 0.5) {
    for (const v of [-2, 0, 2]) {
      const p = at(e, i, v)
      assert.equal(deckHeight(...p), deckLevel)
    }
  }
}
assert.equal(deckHeight(...clubPoint(0, 0)), pontoonLevel)
assert.equal(deckHeight(0, 0), undefined)
assert.equal(shelter(2400, 1730), 1)
assert.equal(shelter(-100, 972), 0)
for (const e of gangways) {
  let previous = quay
  for (let u = 0; u <= e.length; u += 0.25) {
    const h = deckHeight(...at(e, u, 0))
    assert.ok(Number.isFinite(h) && h <= previous + 0.01)
    assert.ok(Math.abs(h - previous) < 0.16)
    previous = h
  }
  assert.ok(Math.abs(previous - pontoonLevel) < 0.01)
}
const yachts = moorings(level)
assert.ok(yachts.length > 550)
assert.equal(new Set(yachts.map((b) => b.type)).size, 4)
for (const b of yachts) {
  assert.equal(deckHeight(b.x, b.z), undefined)
  assert.ok(level(b.x, b.z) < -9.15)
  for (const q of yachts) {
    if (q === b) continue
    assert.ok(Math.hypot(q.x - b.x, q.z - b.z) > (q.width + b.width) * 0.5 + 0.5)
  }
}
let triangles = 0
for (const t of [0, 1, 2, 3])
  for (const v of [0, 1]) {
    let low = 0
    for (const fine of [false, true]) {
      const g = vessel(t, v, fine),
        a = g.attributes
      for (const name of ['position', 'normal', 'color']) assert.ok(a[name].array.every(Number.isFinite))
      assert.equal(a.position.count, a.normal.count)
      assert.equal(a.position.count, a.color.count)
      const n = a.position.count / 3
      if (!fine) low = n
      else assert.ok(n > low * 4)
      triangles += n
      g.dispose()
    }
  }
console.log(
  seaWalls.length,
  'sea wall sections,',
  yachts.length,
  'occupied berths and',
  triangles,
  'shared boat triangles',
)

// Tyres and deck vertices must use the same elevations. Sample the full
// width of each slope and the joins on both sides of the west basin.
const atHeight = (u, v, y) =>
  assert.ok(Math.abs(deckHeight(...parkPoint(u, v)) - y) < 0.00001, [u, v, y].join(','))
for (const [u, x, v, z, low, high] of quays)
  for (let i = 1; i < 40; i++) {
    const k = i / 40
    for (const a of [u + 0.02, (u + x) / 2, x - 0.02]) atHeight(a, v + (z - v) * k, low + (high - low) * k)
  }
for (let j = 1; j < 25; j++)
  atHeight(73.48, rampStart + ((rampEnd - rampStart) * j) / 25, rampFloor + ((bankY - rampFloor) * j) / 25)
atHeight(73.48, 246, bankY)
atHeight(254, 201, pavement)
atHeight(293, 119, pavement)
assert.equal(deckHeight(...parkPoint(97, 255)), undefined)
