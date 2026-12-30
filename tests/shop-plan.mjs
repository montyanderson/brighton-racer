import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { placeEntrances } from '../src/entrances.js'
import { fitMarket } from '../src/marketPlan.js'
import { planShops, shopLayout, roomView } from '../src/shopPlan.js'

for (const [i, type] of [
  'pub',
  'pharmacy',
  'music',
  'barber',
  'laundry',
  'books',
  'fast_food',
  'restaurant',
].entries())
  assert.equal(roomView(type, 3), i)
assert.equal(roomView('restaurant', 1), undefined)
assert.equal(roomView('bar', 2), 7)
assert.equal(roomView('unknown', 4), undefined)

const read = (name) => JSON.parse(readFileSync(new URL('../src/' + name + '.json', import.meta.url)))
const source = read('brighton')
const centre = fitMarket({ ...source, shops: placeEntrances(source.shops) })
const outer = read('districts')
const plan = planShops(centre.shops, outer)
const matched = new Map()
let shared = 0,
  total = 0,
  parking = 0
for (const unit of plan.units) {
  const { custom, skip, fixture, shop } = unit
  if (shop[5] === 'motorcycle_parking') {
    assert.ok(fixture)
    if (shop[3]) parking++
  }
  if (skip || custom || fixture || !shop[3]) continue
  const layout = shopLayout(unit)
  const { width, door, windows } = layout
  if (layout.canopy) {
    const eye = 1.57
    const distance = Math.max(3.24, shop[3] * 0.81)
    const top = eye + ((2.572 - eye) * (distance - layout.overhang - 0.04)) / distance
    assert.ok(top > 2.287, shop[4] + ' canopy obscures sign')
  }
  const half = shop[3] / 2
  assert.ok(Math.abs(door) + width / 2 < half)
  assert.equal(windows.length, door === 0 ? 2 : 1)
  for (const { span, center, bays } of windows) {
    assert.ok(span > 0 && width > 0 && bays >= 1 && Number.isInteger(bays))
    assert.ok(Math.abs(center) + span / 2 < half)
    assert.ok(Math.abs(center - door) > (span + width) / 2)
  }
  if (door === 0) {
    assert.equal(windows[0].center, -windows[1].center)
    assert.equal(windows[0].span, windows[1].span)
  }
  total++
}
for (const [, , pts] of centre.buildings.concat(outer.buildings)) {
  for (let j = 0; j < pts.length; j++) {
    const a = pts[j],
      b = pts[(j + 1) % pts.length]
    const L = Math.hypot(b[0] - a[0], b[1] - a[1])
    const cuts = plan.openings(a, b, L)
    if (!cuts) continue
    if (cuts.length > 1) shared++
    let last = 0
    for (const { unit, from, to } of cuts) {
      assert.ok(from >= last && to > from && to <= L, unit.shop[4])
      assert.ok(!(unit.custom || unit.skip || unit.fixture))
      // Some adjacent footprint records carry an identical facade. Both
      // copies must be open for the window to remain visible.
      if (matched.has(unit.id)) assert.deepEqual(matched.get(unit.id), [a, b])
      matched.set(unit.id, [a, b])
      last = to
    }
  }
}
assert.ok(shared > 100)
assert.ok(matched.size > total * 0.97)
console.log({ total, recessed: matched.size, standalone: total - matched.size, shared, parking })
