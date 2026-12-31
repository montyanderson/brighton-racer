import assert from 'node:assert/strict'
import * as T from 'three'
import { trimCoast } from '../src/cliffPlan.js'
import { terrainDetail, triHeight, refineTile, refinedHeight } from '../src/terrainDetail.js'
import { storage } from '../src/centre/plan.js'
import { level, portal, rise, storageCeiling, lip, streetEnd, bay, exit } from '../src/freshfield/plan.js'
import cutting from '../src/freshfield/cutting.json' with { type: 'json' }
import track from '../src/racecourse.json' with { type: 'json' }
import terrain from '../src/terrain.json' with { type: 'json' }
import {
  staircase,
  stepPoint,
  stairFloor,
  terraceFloor,
  terraceY,
  parade,
  cliffEdge,
  esplanade,
  liftAt,
  terraceStops,
  liftFloors,
  ironBay,
  bayCount,
} from '../src/terracePlan.js'
const { xs, zs, values: h } = terrain
trimCoast(xs, zs, h)
const patches = terrainDetail(xs, zs, h)
const close = (a, b, tol = 0.00012) => assert.ok(Math.abs(a - b) < tol, a + ' vs ' + b)
const yardPatches = [...patches.values()].filter(
  (p) => p.u[0] >= cutting.left && p.u[0] < cutting.right && p.v[0] >= cutting.top && p.v[0] < cutting.bottom,
)
assert(yardPatches.length > 70)
for (const p of yardPatches) for (const a of [p.u, p.v]) assert(a.every((v, i) => v === a[0] + i * 2))
function ground([x, z]) {
  const i = xs.findLastIndex((X) => X <= x),
    j = zs.findLastIndex((Z) => Z <= z)
  const p = patches.get(i + j * xs.length)
  assert(p)
  return refinedHeight(p, (x - xs[i]) / (xs[i + 1] - xs[i]), (z - zs[j]) / (zs[j + 1] - zs[j]))
}
for (const u of [exit, bay]) {
  for (let v = -38; v <= 8; v += 0.5) {
    const pt = storage.point(u, v)
    close(ground(pt), level)
    if (v <= 6) assert(storageCeiling(...pt, level + 0.18) > level + 3.6)
    else assert.equal(storageCeiling(...pt, level + 0.18), undefined)
    assert.equal(storageCeiling(...pt, level + storage.h), undefined)
  }
}
close(rise(...portal.point(-14, lip)), 0.18)
close(rise(...portal.point(-14, streetEnd)), 0.008)
assert(ground(portal.point(0, -11)) - ground(portal.point(0, 3)) > 18)
const coastalCount = patches.size - track.cells.length - yardPatches.length
assert.ok(coastalCount > 2060 && coastalCount < 4750)
assert.ok(track.cells.length > 1000 && track.cells.length < 1100)
for (const [k, samples] of track.cells) {
  const p = patches.get(k)
  assert.equal(p.data.length, samples.length)
  assert.ok(p.u.every((x, i) => x === p.u[0] + 4 * i) && p.v.every((z, i) => z === p.v[0] + 4 * i))
  for (let i = 0; i < samples.length; i++) {
    const cm = track.heights[samples[i]]
    if (cm) close(p.data[i], cm / 100)
  }
}
const samples = [0.051, 0.379, 0.547, 0.921]
for (const [k, p] of patches) {
  const right = patches.get(k + 1),
    below = patches.get(k + xs.length)
  for (const t of samples) {
    close(refinedHeight(p, 1, t), right ? refinedHeight(right, 0, t) : triHeight(h, xs.length, k, 1, t))
    close(refinedHeight(p, t, 1), below ? refinedHeight(below, t, 0) : triHeight(h, xs.length, k, t, 1))
    if (!patches.has(k - 1)) close(refinedHeight(p, 0, t), triHeight(h, xs.length, k, 0, t))
    if (!patches.has(k - xs.length)) close(refinedHeight(p, t, 0), triHeight(h, xs.length, k, t, 0))
  }
}
// Check an interior point of every triangle against the heights used
// by the simulation, including cells next to unedited terrain.
const prev = new Map()
const examined = new Map()
let triangles = 0,
  seams = 0
// Exercise every changed tile, including partial tiles at the map edge.
const tiles = new Set()
for (const k of patches.keys()) {
  const i = k % xs.length,
    j = Math.floor(k / xs.length)
  tiles.add(i - (i % 32) + (j - (j % 40)) * xs.length)
}
for (const tile of tiles) {
  const i = tile % xs.length,
    j = Math.floor(tile / xs.length)
  const nx = Math.min(32, xs.length - i - 1),
    nz = Math.min(40, zs.length - j - 1)
  const g = new T.PlaneGeometry(1, 1, nx, nz)
  for (let b = 0; b <= nz; b++)
    for (let a = 0; a <= nx; a++) {
      g.attributes.position.setXYZ(b * (nx + 1) + a, xs[i + a], -zs[j + b], h[(j + b) * xs.length + i + a])
    }
  refineTile(g, patches, xs.length, i, j, nx, nz)
  const { position, normal } = g.attributes
  const A = new T.Vector3(),
    B = A.clone(),
    C = A.clone()
  let total = 0
  for (let t = 0; t < g.index.count; t += 3) {
    const ids = [0, 1, 2].map((o) => g.index.getX(t + o))
    for (const [q, m] of [A, B, C].entries()) {
      m.fromBufferAttribute(position, ids[q])
      const n = new T.Vector3().fromBufferAttribute(normal, ids[q])
      close(n.length(), 1)
      if (ids[q] > (nx + 1) * (nz + 1) - 1) {
        const key = m.x + ',' + m.y
        const other = prev.get(key)
        if (other) {
          close(other[0], m.z)
          if (other[2] !== g.id) {
            close(other[1].distanceTo(n), 0)
            seams++
          }
        } else prev.set(key, [m.z, n, g.id])
      }
    }
    const area = ((B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x)) * 0.5
    assert.ok(area > 0, 'No degenerates or reversed faces')
    total += area
    const x = (A.x + 2 * B.x + 3 * C.x) / 6,
      z = -(A.y + 2 * B.y + 3 * C.y) / 6
    const a = xs.findLastIndex((u) => u < x),
      b = zs.findLastIndex((v) => v < z)
    const p = patches.get(b * xs.length + a)
    if (p) {
      const y = refinedHeight(p, (x - p.u[0]) / (p.u.at(-1) - p.u[0]), (z - p.v[0]) / (p.v.at(-1) - p.v[0]))
      close((A.z + 2 * B.z + 3 * C.z) / 6, y)
      examined.set(p, (examined.get(p) || 0) + 1)
    }
    triangles++
  }
  close(total, (xs[i + nx] - xs[i]) * (zs[j + nz] - zs[j]))
  g.dispose()
}
const cells = examined.size
assert.equal(cells, patches.size)
for (const [p, n] of examined) assert.equal(n, 2 * p.w * p.d)
assert.ok(seams > 100)
for (const s of staircase) {
  let prior = stepPoint(s, 0)[2]
  for (const sign of [1, -1]) {
    for (let k = 0; k <= s.treads; k++) {
      const [x, z, y] = stepPoint(s, sign === 1 ? k : s.treads - k)
      const h = stairFloor(x, z, prior)
      close(h, y, 0.255)
      close(terraceFloor(x, z, prior), h)
      assert.ok(Math.abs(h - prior) < 0.365)
      prior = h
    }
  }
}
for (let k = 0; k <= bayCount; k++) {
  const [x] = ironBay(k)
  close(terraceFloor(x, cliffEdge(x) - 1.02, parade(x)), parade(x), 0.251)
  close(terraceFloor(x, esplanade(x) - 0.91, terraceY), terraceY, 0.061)
  assert.equal(terraceFloor(x, esplanade(x) - 0.91, -2), undefined)
}
for (const [i, t] of terraceStops.entries()) {
  assert.equal(liftAt({ x: t[2], z: t[3], y: liftFloors[i] }), t)
  assert.equal(liftAt({ x: t[2], z: t[3], y: liftFloors[(i + 1) % 3] }), undefined)
}
console.log(
  cells,
  'refined cells,',
  triangles,
  'triangles,',
  seams,
  'matching normals across terrain tiles, 2 staircases and 3 lift stops',
)
