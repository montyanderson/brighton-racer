import assert from 'node:assert/strict'
import * as T from 'three'
import { districtParts } from '../src/terrainCuts.js'
import districts from '../src/districts.json' with { type: 'json' }
const size = 192
const area = (p) => Math.abs(p.reduce((a, [x, z], i) => a + x * p.at(i - 1)[1] - z * p.at(i - 1)[0], 0)) * 0.5
let pieces = 0,
  triangles = 0
for (const [, points] of districts.land) {
  const indices = T.ShapeUtils.triangulateShape(
    points.map((p) => new T.Vector2(...p)),
    [],
  )
  for (const tri of indices) {
    const pts = tri.map((i) => points[i])
    let sum = 0
    districtParts(pts, size, (i, j, p) => {
      pieces++
      sum += area(p)
      for (const [x, z] of p) {
        assert.ok(Math.abs(x - (i + 0.5) * size) <= size * 0.5 + 1e-6)
        assert.ok(Math.abs(z - (j + 0.5) * size) <= size * 0.5 + 1e-6)
      }
    })
    assert.ok(Math.abs(sum - area(pts)) < 0.000001)
    triangles++
  }
}
console.log('District boundary and area checks passed for', triangles, 'triangles and', pieces, 'pieces')
