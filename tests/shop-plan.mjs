import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { placeEntrances } from '../src/entrances.js'
import { fitMarket } from '../src/marketPlan.js'
import { fittings, hangingBoard, shopJoinery, streetNumber, suspendedSign } from '../src/shopFittings.js'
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
// Number the retail unit only where the map supplies a door number.
assert.equal(streetNumber('79 – 81'), '79-81')
assert.equal(streetNumber('Unit 36a'), '36A')
assert.equal(streetNumber('37/37B'), '37/37B')
for (const raw of [null, undefined, '', 'Kiosk', 'Unit', '0123456789', '57 High Street'])
  assert.equal(streetNumber(raw), '')

function box(color, x, y, z, w, h, d, yaw = 0, roll = 0, tilt = 0) {
  assert.ok([color, x, y, z, w, h, d, yaw, roll, tilt].every(Number.isFinite))
  assert.ok(w > 0 && h > 0 && d > 0)
}

for (const [blade, badge] of [
  [{ width: 1.12, height: 0.235 }, false],
  [{ width: 0.53, height: 0.61 }, true],
  [null, true],
  [null, false],
]) {
  const board = hangingBoard(5, blade, badge)
  const collect = (near) => {
    const faces = []
    suspendedSign(board, box, (...face) => faces.push(face), near)
    assert.equal(faces.length, 2)
    const [[left, start, end, base, height], [right, from, to]] = faces
    assert.ok(left < board.u - 0.034 && right > board.u + 0.034)
    assert.ok(base > 3.25 && base + height < board.rail)
    assert.ok(end > start && start > 0.415)
    assert.equal(start, to)
    assert.equal(end, from)
    return faces
  }
  const low = collect(false),
    detail = collect(true)
  for (const [i, face] of detail.entries()) {
    assert.deepEqual(face.slice(1), low[i].slice(1))
    assert.ok(Math.abs(face[0] - low[i][0]) < 0.004)
  }
}

let numbered = 0,
  traditional = 0,
  fanlights = 0,
  barberPoles = 0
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
  const trim = fittings(unit, layout)
  if (streetNumber(shop[7])) numbered++
  if (trim.dress) traditional++
  if (trim.lead) {
    assert.ok(!layout.canopy && trim.dress)
    fanlights++
  }
  if (trim.barber) barberPoles++
  for (const simple of [true, false])
    shopJoinery(box, unit, layout, trim, unit.style?.paint ?? 0x393837, 0xe2b675, simple)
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
assert.ok(numbered > 2700 && traditional > 500 && fanlights > 100 && barberPoles > 10)
console.log({ numbered, traditional, fanlights, barberPoles })
assert.ok(shared > 100)
assert.ok(matched.size > total * 0.97)
console.log({ total, recessed: matched.size, standalone: total - matched.size, shared, parking })
