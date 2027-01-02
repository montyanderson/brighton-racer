import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { mason } from '../src/royal/mason.js'
import { eastLawn } from '../src/royal/east.js'
import { court } from '../src/royal/west.js'
import { lilyBed } from '../src/royal/lilies.js'
import {
  gardenPoint,
  localPoint,
  gatePlot,
  palacePlot,
  palaceWalls,
  arrival,
  southGate,
  estatePlace,
  gardenLimit,
  pavilionRoof,
  gardenFloor,
  foot,
  coping,
  waterY,
  pondRim,
  frontRow,
  east,
  radial,
} from '../src/royal/plan.js'
import { rim } from '../src/royal/rim.js'
import { regions, sheet } from '../src/royal/panes.js'
const json = (file) => JSON.parse(readFileSync(new URL('../src/' + file + '.json', import.meta.url)))
const city = json('brighton')
const walls = [],
  roofs = {
    add(id, pts, h) {
      assert.ok(id >= 0 && pts.length === 4 && pts.flat().every(Number.isFinite) && h > 0)
    },
  }
for (const gate of [true, false]) {
  const anchors = city.buildings.filter(([, , pts]) => (gate ? gatePlot : palacePlot)(pts[0]))
  assert.equal(anchors.length, 1)
  palaceWalls(gate, {
    base: 0.1425,
    roofs,
    index: city.buildings.indexOf(anchors[0]),
    fixedWall: (a, b, lo, hi) => {
      assert.ok([...a, ...b, lo, hi].every(Number.isFinite) && hi > lo)
      assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.01)
      if (lo < 1.75) walls.push([localPoint(...a), localPoint(...b)])
      return {}
    },
  })
}
function gap(x, z) {
  let r = Infinity
  for (const [[u, v], [a, b]] of walls) {
    const du = a - u,
      dv = b - v
    const t = Math.min(1, Math.max(0, ((x - u) * du + (z - v) * dv) / (du * du + dv * dv)))
    r = Math.min(r, Math.hypot(x - u - t * du, z - v - t * dv))
  }
  return r
}
for (const [centre, v] of [southGate, arrival]) {
  for (let j = -7; j < 7; j += 0.19) assert.ok(gap(centre + j, v) > 1.694, 'A wall crosses the driveway')
  const ground = () => 0.1425
  assert.ok(pavilionRoof(...gardenPoint(centre, v), 1, ground) > 4)
  assert.equal(pavilionRoof(...gardenPoint(centre, v), 13, ground), undefined)
  assert.equal(pavilionRoof(...gardenPoint(centre - 9, v), 1, ground), undefined)
}
assert.equal(estatePlace(...gardenPoint(...southGate)), 'India Gate')
assert.equal(estatePlace(...gardenPoint(...arrival)), 'Royal Pavilion entrance')
let last = 4.61
for (let u = -23; u < 15; u += 0.1) {
  const eye = gardenPoint(u - 10.8, arrival[1])
  const limit = gardenLimit(...gardenPoint(u, arrival[1]), 0.12, { x: eye[0], z: eye[1] }, () => 0.1425)
  const y = Math.min(4.61, (limit ?? 50) - 0.94)
  assert(Math.abs(y - last) < 0.058, 'Camera jumps entering the carriageway')
  last = y
}
for (const row of [radial, ...east.map(frontRow)]) {
  for (const [u, v] of row) assert(gap(u, v) < 0.01)
  for (let i = 1; i < row.length; i++) {
    const [u, v] = row[i].map((a, k) => (a + row[i - 1][k]) * 0.5)
    assert(gap(u, v) > 0.55)
    assert.equal(gardenFloor(...gardenPoint(u, v), 0), foot)
  }
}
assert.equal(rim.length, 79)
assert.equal(gardenFloor(...gardenPoint(-5.6, 53.17), 0), waterY)
assert(Math.abs(coping - 0.155 - 0.2) < 0.05)
const border = json('gardens').filter(([k, ...p]) => k === 'wall' && pondRim(...p))
assert.equal(border.length, 11)
for (const [, , , x, z] of border) assert(border.some(([, u, v]) => x === u && z === v))
for (const [x, y, w, h] of Object.values(regions))
  assert.ok(x >= 0 && y >= 0 && x + w <= sheet[0] && y + h <= sheet[1])
for (const compact of [true, false]) {
  const m = mason(compact)
  eastLawn(m)
  court(m)
  lilyBed(m)
  const parts = m.bake()
  let triangles = 0,
    bytes = 0
  assert.equal(parts.length, 3)
  for (const item of parts) {
    const count = item.position.length / 3
    triangles += item.index.length / 3
    bytes += Object.values(item).reduce((s, a) => s + (a.byteLength || 0), 0)
    assert.ok(item.position.every(Number.isFinite))
    assert.ok(item.uv.every(Number.isFinite))
    assert.ok(item.index.every((i) => i < count))
    assert.equal(item.colors.length, count * 3)
    assert.equal(item.normals.length, count * 3)
    assert.equal(item.lights.length, count)
    assert.equal(item.uv.length, count * 2)
    for (let j = 0; j < item.normals.length; j += 3) {
      const n = item.normals
      assert(Math.abs(Math.hypot(n[j], n[j + 1], n[j + 2]) - 127) < 1)
    }
  }
  console.log(
    compact ? 'Compact' : 'Desktop',
    triangles,
    'triangles in',
    parts.length,
    'batches,',
    bytes,
    'bytes',
  )
  assert(triangles < (compact ? 36500 : 125000))
  assert(bytes < (compact ? 2240000 : 8500000))
}
console.log('Royal Pavilion, India Gate, porch clearance, roof contacts and model budgets passed')
