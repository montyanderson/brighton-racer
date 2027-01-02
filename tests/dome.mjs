import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  theatreViews,
  theatreDoors,
  entrance,
  stalls,
  domePlot,
  churchPoint,
  onChurch,
  domeFloor,
  domePlace,
  domeCeiling,
  drum,
  porch,
  columns,
  copper,
} from '../src/dome/plan.js'
import { buildEstate } from '../src/dome/model.js'
import { sheet, regions } from '../src/dome/cells.js'
import { domeWalls, ashlars } from '../src/dome/structure.js'
import { roofField, roofHeight } from '../src/roofDrive.js'
import { placeEntrances } from '../src/entrances.js'
const raw = JSON.parse(readFileSync('src/brighton.json'))
const roofs = roofField(),
  district = roofs.district()
const walls = [],
  hits = []
const base = 3.051,
  grade = () => base
for (const [index, [, , pts]] of raw.buildings.entries()) {
  const part = domePlot(pts[0])
  if (!part) continue
  hits.push(part)
  domeWalls(part, {
    base,
    index,
    roofs: district,
    fixedWall(a, b, lo, h) {
      assert([...a, ...b, lo, h].every(Number.isFinite) && h > lo)
      assert(Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.03)
      if (lo < base + 0.757) walls.push([onChurch(...a), onChurch(...b)])
      return {}
    },
  })
}
assert.deepEqual(hits.sort(), ['exchange', 'hall', 'lobby', 'museum', 'studio'])
const venues = placeEntrances(raw.shops)
for (const [name, x, z, a, w] of theatreDoors) {
  const found = venues.filter((shop) => shop[4] === name)
  assert.equal(found.length, 1)
  assert.deepEqual(found[0].slice(0, 4), [x, z, a, w])
}
function clearance(u, v) {
  let best = 100
  for (const [[x, z], [X, Z]] of walls) {
    const dx = X - x,
      dz = Z - z
    const t = Math.min(1, Math.max(0, ((u - x) * dx + (v - z) * dz) / (dx * dx + dz * dz)))
    best = Math.min(best, Math.hypot(x + t * dx - u, z + t * dz - v))
  }
  return best
}
for (const [id, , x, z, a] of theatreViews) {
  const [u, v] = onChurch(x, z)
  assert(Math.hypot(...churchPoint(u, v).map((k, i) => k - [x, z][i])) < 0.001)
  assert(Number.isFinite(a) && clearance(u, v) > 1.24, id)
}
for (const [u, v, X, Z] of [
  [entrance, 0.121, entrance, -22.381],
  [entrance, -22.381, drum.x, -22.381],
  [drum.x, -22.381, drum.x, -52.94],
]) {
  for (let i = 0; i <= 101; i++) {
    const x = u + ((X - u) * i) / 101,
      z = v + ((Z - v) * i) / 101
    const ground = domeFloor(...churchPoint(x, z), grade)
    assert(ground > base + 0.318 && ground <= base + stalls)
    assert(clearance(x, z) > 1.96)
    const ceiling = domeCeiling(...churchPoint(x, z), ground, grade)
    assert(ceiling > ground + 4.26)
    assert.equal(domeCeiling(...churchPoint(x, z), ceiling + 1, grade), undefined)
  }
}
assert.equal(domePlace(...churchPoint(drum.x, drum.z)), 'Dome Concert Hall')
assert(clearance(drum.x, -56.531) < 0.01)
assert(clearance(-2, -17.217) < 0.01)
for (const z of columns) assert(clearance(-52.737, z) < 0.001)
assert(clearance(-50.792, -50.27) > 1.84)
assert.equal(domeCeiling(...churchPoint(-50.792, -50.27), base, grade), base + 3.928)
assert.equal(domeFloor(...churchPoint(8, 2), grade), undefined)
function height(u, v) {
  const p = churchPoint(u, v),
    r = roofs.at(...p)
  assert(r, 'Missing deck at ' + [u, v])
  return roofHeight(r, ...p) - base
}
const close = (a, b) => assert(Math.abs(a - b) < 0.004, String([a, b]))
for (const j of [-1, 1])
  for (const r of [3.352, 7.032, 9.38, 11.88]) close(height(drum.x + j * r, drum.z), ashlars(r))
for (const x of copper) close(height(x, -5.002), 18.3)
close(height(-50.79, -50.36), porch[4])
assert(height(22.581, -22) > 12.6)
assert(height(42.31, -40.61) > 11.728)
assert.equal(roofs.at(...churchPoint(entrance, -7), base + stalls), null)
assert.equal(roofs.support({ x: churchPoint(entrance, -7)[0], z: churchPoint(entrance, -7)[1], y: 42 }), null)
assert.equal(roofs.size, 5)
district.release()
assert.equal(roofs.cells, 0)
assert.equal(roofs.size, 0)
for (const compact of [true, false]) {
  const t = performance.now()
  const bits = buildEstate(compact)
  assert.equal(bits.length, 7)
  let bytes = 0,
    faces = 0
  for (const group of bits) {
    const n = group.position.length / 3
    for (const arr of Object.values(group).filter(ArrayBuffer.isView)) {
      assert(arr.every(Number.isFinite))
      bytes += arr.byteLength
    }
    assert(group.index.every((j) => j >= 0 && j < n))
    assert.equal(group.uv.length, n * 2)
    assert.equal(group.colors.length, group.position.length)
    assert.equal(group.lights.length, n)
    if (group.name.includes('Pierced')) assert(group.uv.every((t) => t > 0 && t < 1))
    faces += group.index.length / 3
  }
  console.log({ compact, bytes, faces, ms: Math.round(performance.now() - t) })
  assert(bytes < (compact ? 3 : 8.7) * 1e6)
  assert(faces < (compact ? 50000 : 150000))
}
for (const [id, [x, y, w, h]] of Object.entries(regions)) assert(x + w <= sheet[0] && y + h <= sheet[1], id)
console.log('Five footprints, street and garden doors, hall, gallery and roof profiles passed')
