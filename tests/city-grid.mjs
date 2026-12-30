import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildingGrid, districtSize, nearbyFootprints } from '../src/cityGrid.js'
const buildings = ['brighton', 'districts'].flatMap(
  (name) => JSON.parse(readFileSync('src/' + name + '.json', 'utf8')).buildings,
)
const grid = buildingGrid(buildings, [])
let total = 0
for (const { i, j, houses } of grid.values()) {
  for (const [index, b] of houses) {
    const [x, z] = b[2][0]
    assert.equal(buildings[index], b)
    assert.ok(Math.floor(x / districtSize) === i)
    assert.ok(Math.floor(z / districtSize) === j)
    total++
  }
}
assert.equal(total, buildings.length)
for (const [x, z, r] of [
  [8, 581, 469],
  [-409, -234, 469],
  [-2421, -978, 469],
  [-192, 192, 192],
  [2761, 1462, 1125],
  [0, 0, 2971],
  [3627, 1535, 321],
  [-6700, -1400, 600],
]) {
  const expected = new Set()
  for (const [, , pts] of buildings) {
    if (Math.abs(pts[0][0] - x) <= r && Math.abs(pts[0][1] - z) <= r) expected.add(pts)
  }
  for (const pts of nearbyFootprints(grid, x, z, r)) assert.ok(expected.delete(pts))
  assert.equal(expected.size, 0)
}
// A packed outer block may share a grid square with eager centre buildings.
// A faraway block must stay packed, even if its payload is invalid.
const centre = [3, 1, [[-2, 44]]],
  edge = [4, 1, [[-10, 68]]]
const phone = buildingGrid(
  [centre],
  [
    [-1, 0, JSON.stringify([[0, edge]])],
    [10, 18, 'unavailable'],
  ],
)
assert.deepEqual([...nearbyFootprints(phone, -60, 64, 89)], [centre[2], edge[2]])
assert.equal(phone.size, 2)
console.log('Verified', total, 'building indices, radar footprints and lazy phone lookups')
