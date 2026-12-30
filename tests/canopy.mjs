import { readTrees } from '../src/canopyData.js'
import assert from 'node:assert/strict'
import rows from '../src/canopy.json' with { type: 'json' }
const sources = [0, 0, 0],
  types = new Array(8).fill(0)
const keys = new Set()
let total = 0,
  max = 0
for (const [i, j, text] of rows) {
  const key = i * 1000 + j
  assert(!keys.has(key))
  keys.add(key)
  assert.equal(atob(text).length % 5, 0)
  let count = 0
  readTrees(i, j, text, (x, z, h, w, shape, trunk, source) => {
    assert.equal(Math.floor(x / 192), i)
    assert.equal(Math.floor(z / 192), j)
    assert(h >= 1.7 && h <= 32 && w > 0.4 && w <= 18 && trunk >= 0.099 && trunk < 0.82)
    assert(source >= 0 && source <= 2 && shape >= 0 && shape <= 7)
    assert(!(Math.abs(x - 3652) < 69 && Math.abs(z + 3935) < 69), 'trees inside stadium')
    assert(!(x >= -128 && x <= -28 && z >= 768 && z <= 1323), 'trunk on Palace Pier')
    sources[source]++
    types[shape]++
    total++
    count++
  })
  max = Math.max(max, count)
}
console.log('Tree cells', rows.length, { total, sources, types, max })
assert(rows.length > 2500 && total > 118000 && total < 210000)
assert(sources[0] > 20500 && sources[1] > 23000)
assert(types.every((v) => v > 0))
