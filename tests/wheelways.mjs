import assert from 'node:assert/strict'
import { wheelways } from '../src/wheelways.js'

const main = { x: -90, z: 0, X: 90, Z: 0, c: 1, s: 0, length: 180, width: 6.4 }
const cross = { ...main, x: 0, X: 0, z: -90, Z: 90, c: 0, s: 1 }
for (const edge of [108, 144, 288]) {
  const span = 72
  const pixels = new Uint8Array(edge * edge * 2)
  const sample = (x, z, layer = 0) => {
    const i = Math.floor((x / span + 0.5) * edge)
    const j = Math.floor((z / span + 0.5) * edge)
    return pixels[(i + j * edge) * 2 + layer]
  }
  wheelways(pixels, edge, span, 0, 0, [main])
  for (const z of [-2.38, -0.82, 0.82, 2.38]) assert.ok(sample(0, z) > 82)
  // The coarsest grid straddles the very edges of the two inner bands.
  assert.ok(sample(0, 0) < 40)
  assert.equal(sample(0, 0, 1), 255)
  assert.equal(sample(0, 5.4, 1), 0)
  assert.ok(sample(0, 3.2, 1) < 160)
  wheelways(pixels, edge, span, 0, 0, [main, cross])
  assert.equal(sample(0, 3.2, 1), 255)
  const original = pixels.slice()
  wheelways(pixels, edge, span, 0, 0, [cross, main])
  assert.deepEqual(pixels, original)
  wheelways(pixels, edge, span, 12, -12, [main, cross])
  const shift = edge / 6
  for (let j = shift; j < edge; j++) {
    const len = (edge - shift) * 2
    const a = ((j - shift) * edge + shift) * 2
    const b = j * edge * 2
    assert.deepEqual(pixels.subarray(b, b + len), original.subarray(a, a + len))
  }
  wheelways(pixels, edge, span, 0, -80, [main])
  assert.ok(!pixels.some(Boolean))
}
console.log('Four tyre bands, cross streets and stable road-grid origins passed')
