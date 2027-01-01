import assert from 'node:assert/strict'
import { radarTile } from '../src/radarTile.js'

let created = 0, time = 0, steps = 0, shown
const tile = radarTile(
  () => ({ id: ++created }),
  function* (canvas, x, z, span) {
    canvas.complete = false
    for (let i = 0; i < 6; i++) {
      time++
      steps++
      yield
    }
    Object.assign(canvas, { x, z, span, complete: true })
  },
  () => time,
)
function draw(x, z = 0, span = 762) {
  tile({
    drawImage(canvas, left, top, w, h) {
      assert(canvas.complete)
      assert.deepEqual([w, h, canvas.span], [span, span, span])
      assert.equal(left, canvas.x - span / 2)
      assert.equal(top, canvas.z - span / 2)
      assert(Math.hypot(x - canvas.x, z - canvas.z) <= 0.14 * span)
      shown = canvas
    },
  }, x, z, span)
}

draw(0)
assert.equal(steps, 6)
assert.equal(shown.id, 1)
draw(70)
assert.equal(steps, 6)
for (let i = 0; i < 6; i++) {
  draw(80 + i)
  assert.equal(steps, 7 + i)
  assert.equal(shown.id, 1)
}
draw(88)
assert.equal(shown.id, 2)
assert.equal(shown.x, 80)
draw(160)
draw(191) // finish at the edge of the previous tile
assert.equal(shown.x, 160)
draw(240)
draw(-2150, 973) // jump with a tile in progress
assert.equal(shown.x, -2150)
draw(-2050, 973)
draw(-2050, 973, 1940)
draw(-1840, 973, 1940)
draw(-1840, 973, 5632)
draw(-1840, 973)
for (let i = 0; i < 250; i++) draw(-1840 + i * 3, 973 - i * 6)
assert.equal(created, 2)
console.log('Rotating map coverage, partial redraws, fast travel and zoom changes passed')
