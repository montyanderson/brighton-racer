import assert from 'node:assert/strict'
import { pack } from '../ops/pack-traffic.mjs'
import shells from '../src/trafficShells.json' with { type: 'json' }
import { readPart } from '../src/trafficShells.js'
import { fleet, roadVehicle } from '../worker/vehicles.mjs'

const expected = new Set(['bus', ...fleet.filter((_, id) => id !== 40 && roadVehicle(id))])
assert.deepEqual(new Set(Object.keys(shells)), expected)
const body = Object.values(shells)[0][2]
for (const invalid of ['', '!', body.slice(0, -1), body + 'A', '__________']) {
  assert.throws(() => readPart(invalid, false))
}
// Three vertices at the origin, followed by three delta-coded indices.
const triangle = 'GG' + 'A'.repeat(9)
assert.deepEqual([...readPart(triangle + 'ACC', false).index], [0, 1, 2])
for (const invalid of ['BAA', 'ACG', 'GAA'])
  assert.throws(() => readPart(triangle + invalid, false), /vertex index/)
const colours = triangle + 'ACC'
assert.deepEqual([...readPart(colours + 'GCEG', true).color], [1, 2, 3, 1, 2, 3, 1, 2, 3])
for (const invalid of ['AAAA', 'IAAA', 'GBAA', 'CAAAEABB']) {
  assert.throws(() => readPart(colours + invalid, true), /colour/)
}
// Compact stream. Three fresh vertices fit in a pair and a single.
const paired = 'GF' + 'A'.repeat(9)
assert.deepEqual([...readPart(paired + 'AQ', false).index], [0, 1, 2])
for (const invalid of ['AA', 'BR', '!Q', 'BA', 'Q_', 'QW', 'QA!', 'Q_B'])
  assert.throws(() => readPart(paired + invalid, false))
let bytes = 0
for (const [type, [w, d, body, trim]] of Object.entries(shells)) {
  assert(w > 0 && d > 0 && w <= 10 && d <= 25, type)
  for (const [code, coloured] of [
    [body, false],
    [trim, true],
  ]) {
    assert.match(code, /^[\w-]+$/)
    const { position, color, index } = readPart(code, coloured)
    assert(position.length && position.length % 3 === 0, type)
    assert(
      position.every((x) => Math.abs(x) < 15),
      type,
    )
    assert(index.length && index.length % 3 === 0 && index.every((i) => 3 * i < position.length), type)
    if (coloured) assert.equal(color.length, position.length)
    else assert.equal(color, null)
    assert.equal(pack({ position, index, color }), code, type)
    bytes += code.length
  }
}
assert(bytes < 2.25 * 1024 * 1024)
console.log('Checked', expected.size, 'distant traffic models and', bytes, 'bytes of packed geometry')
