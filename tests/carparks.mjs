import { aprons, parkingArea, carParkSpaces, separateBays } from '../src/lotPlan.js'
import assert from 'node:assert/strict'
let count = 0,
  rows = 0
for (const site of aprons) {
  rows += site.rows.length
  carParkSpaces(site, (x, z, c, s, seed, w, l) => {
    count++
    assert.ok(Number.isFinite(seed))
    for (const u of [-w / 2, w / 2])
      for (const d of [-l / 2, l / 2])
        assert.ok(parkingArea(x + d * c - u * s, z + d * s + u * c), 'Bay outside site ' + site.id)
  })
}
const spot = { x: 0, z: 0, w: 1.12, l: 2.48, dx: 0, dz: -1 }
const free = (x, z, angle = 0) => separateBays(spot, { x, z, angle, g: { userData: {} } })
assert.equal(free(0.01, 0.01), false)
assert.equal(free(2.58, 0), true)
assert.equal(free(2.58, 0, Math.PI * 0.45), false)
assert.equal(free(3.53, 0, Math.PI / 2), true)
assert.equal(free(0, 3.98), false)
assert.equal(free(0, 5.15), true)
assert.ok(aprons.length > 540 && rows > 1800 && count > 11500)
console.log(
  aprons.length,
  'surface parking areas,',
  rows,
  'rows,',
  count,
  'bays checked at all four corners.',
)
