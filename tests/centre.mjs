import assert from 'node:assert/strict'
import raw from '../src/brighton.json' with { type: 'json' }
import { placeEntrances } from '../src/entrances.js'
import {
  bookDoor,
  centreShop,
  centreStops,
  chocolate,
  doorway,
  engraving,
  halls,
  libraryRows,
  mainShop,
  openDoors,
  northTenants,
  portal,
  readingColumns,
  storage,
  west,
} from '../src/centre/plan.js'
const close = (a, b, epsilon = 0.001) => assert(Math.abs(a - b) < epsilon, [a, b].join(' vs '))
const buildings = new Map()
for (const [, , pts] of raw.buildings) {
  const site = mainShop(pts[0])
  if (site) {
    assert(!buildings.has(site.id))
    buildings.set(site.id, pts)
  }
}
assert.deepEqual([...buildings.keys()].sort(), Object.keys(halls).sort())
const shops = placeEntrances(raw.shops)
assert.deepEqual(placeEntrances(shops), shops)
const catalog = shops.filter(centreShop)
for (const shop of catalog) {
  const plan = centreShop(shop)
  const [u, v] = plan.local(shop[0], shop[1])
  close(u, plan.door)
  close(v, plan.offset || 0)
  assert(shop[3] > 0)
}
for (const { unit, shop } of northTenants) {
  assert.equal(catalog.filter((s) => s[4] === shop[4] && s[6] === shop[6]).length, 1)
  assert.equal(centreShop(shop), unit)
}
close(
  northTenants.reduce((s, t) => s + t.unit.width, 0),
  halls.maxx.width,
)
assert.equal(catalog.find((t) => t[4] === 'Mobile Tech')[6], 'West Street')
assert.equal(catalog.find((t) => t[4] === 'PizzaExpress')[6], 'Jubilee Street')
assert.equal(readingColumns.length, 8)
assert.equal(new Set(readingColumns.map((p) => p[0])).size, 2)
for (const [, z] of readingColumns) for (const v of libraryRows) assert(Math.abs(z - v) > 1.48)
const doors = [
  halls.presuming,
  storage,
  halls.library,
  halls.pizzeria,
  halls.books,
  { ...west, door: bookDoor, gap: 2.09, h: halls.books.h },
  ...northTenants.map((t) => t.unit),
  chocolate,
  engraving,
  halls['market-inn'],
]
const interactive = catalog.flatMap(openDoors)
assert.equal(interactive.length, doors.length)
for (const door of doors)
  assert(
    interactive.some((p) => p.point(p.door).every((n, i) => Math.abs(n - door.point(door.door)[i]) < 0.001)),
  )
for (const p of doors) {
  const [l, r] = doorway(p)
  assert(l > 0.1 && r < p.width - 0.1 && r - l >= 1)
  const walls = []
  portal(p, (a, b, h, _, low, vehicles) =>
    walls.push([p.local(...a)[0], p.local(...b)[0], h, low || 0, !!vehicles]),
  )
  assert.equal(walls.length, 4)
  close(walls[0][1], l)
  close(walls[1][0], r)
  close(walls[2][0], l)
  close(walls[2][1], r)
  assert.equal(walls[3][4], true)
  assert(walls[2][3] > 2.1)
  close(walls[2][3], walls[3][2])
}
for (const [id, , x, z, a] of centreStops) {
  assert(Number.isFinite(x + z + a))
  for (const [road, width, points] of raw.roads) {
    for (let i = 1; i < points.length; i++) {
      const [u, v] = points[i - 1],
        dx = points[i][0] - u,
        dz = points[i][1] - v
      const t = Math.min(1, Math.max(0, ((x - u) * dx + (z - v) * dz) / (dx * dx + dz * dz || 1)))
      const clearance = Math.hypot(x - u - t * dx, z - v - t * dz) - width / 2
      assert(clearance > 0.1, id + ' obstructs ' + road)
    }
  }
}
console.log(
  'Centre',
  catalog.length,
  'addresses',
  doors.length,
  'walk-in doors',
  centreStops.length,
  'arrivals',
)
