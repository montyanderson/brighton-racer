import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  buildingGrid,
  districtSize,
  districtDistance,
  remoteBounds,
  nearbyFootprints,
  mapLayer,
} from '../src/cityGrid.js'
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
for (const b of grid.values()) {
  const phoneBox = remoteBounds(b.i, b.j, b.houses)
  assert.deepEqual(b.extent, phoneBox)
  for (const [, row] of b.houses)
    for (const p of row[2]) {
      assert(districtDistance(b, { x: p[0], z: p[1] }) <= 168.001, 'distant corner of a loaded building')
    }
}
const quay = grid.get(-30 * 1000 - 2)
const approach = { x: -5340, z: -125 }
assert(districtDistance({ ...quay, extent: null }, approach) > 330)
assert(districtDistance(quay, approach) < 330)
const compressed = buildingGrid([], [[quay.i, quay.j, 'packed', quay.extent]])
assert.equal(districtDistance(compressed.get(-30002), approach), districtDistance(quay, approach))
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

const centreData = JSON.parse(readFileSync('src/brighton.json', 'utf8'))
const suburbs = JSON.parse(readFileSync('src/districts.json', 'utf8'))
const boxes = (points) => {
  let a = Infinity,
    b = a,
    c = -a,
    d = c
  for (const [x, z] of points) {
    a = Math.min(a, x)
    b = Math.min(b, z)
    c = Math.max(c, x)
    d = Math.max(d, z)
  }
  return [a, b, c, d]
}
let matches = 0
for (const [rows, slot] of [
  [centreData.roads.concat(suburbs.roads), 2],
  [centreData.land.concat(suburbs.land), 1],
]) {
  const view = mapLayer(rows, (row) => boxes(row[slot]))
  const all = rows.map((row) => boxes(row[slot]))
  for (const [x, z, w, h] of [
    [0, 0, 330, 330],
    [-384, -384, 384, 384],
    [2771, 1612, 311, 167],
    [11, 585, 3000, 3000],
    [-700, 80, 10000, 10000],
    [32000, 32000, 66, 107],
    ...Array.from({ length: 37 }, (_, i) => [i * 380 - 6300, i * 72 - 1430, 330, 330]),
  ]) {
    const expected = rows.filter((row, i) => {
      const [a, b, c, d] = all[i]
      return a < x + w && b < z + h && c > x - w && d > z - h
    })
    const actual = view(x, z, w, h)
    assert.equal(actual.length, expected.length)
    for (let i = 0; i < expected.length; i++) assert.equal(actual[i], expected[i])
    matches += expected.length
  }
}
console.log(
  'Verified',
  matches,
  'road and land features in survey order across local and whole-city map views',
)
