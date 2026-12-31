import assert from 'node:assert/strict'
import { roofField, roofHeight, clearsEdge, clearOverhang, roofSight } from '../src/roofDrive.js'
import { followSurface, resetChassis } from '../src/chassis.js'
import { models } from '../worker/vehicles.mjs'

const rect = (x, z, X, Z) => [
  [x, z],
  [X, z],
  [X, Z],
  [x, Z],
]
const near = (a, b, t = 0.0001) => assert.ok(Math.abs(a - b) < t, a + ' ≠ ' + b)
const map = roofField()
const first = map.district()
const second = map.district()
const tall = first.add(0, rect(-70, -10, 0, 10), 13, null, [rect(-51, -6, -44, -3)])
const adjacent = second.add(1, rect(1, -10, 32, 10).reverse(), 9)
const canopy = second.add(2, rect(-47, -10, -33, 10), 18)
const gable = first.add(3, rect(-16, 20, 16, 40), 6, {
  rise: 4,
  slopes: [([x, z]) => (z - 20) * 0.1, ([x, z]) => (40 - z) * 0.1],
})
const ell = second.add(
  4,
  [
    [31, -14],
    [62, -14],
    [62, -11],
    [33, -11],
    [33, -8],
    [31, -8],
  ],
  7,
)
assert.equal(map.size, 5)
assert.equal(map.support({ x: 2, z: 25, y: 7.91, vx: 0, vz: 27, air: 0.5 }, 0.012), gable)
assert.equal(map.support({ x: 2, z: 25, y: 7.1, vx: 0, vz: 27, air: 0.5 }, 0.012), null)
assert.equal(map.at(-48, -4), null, 'hole in a roof')
assert.equal(map.at(-47.1, -6.2), tall)
assert.equal(map.at(-40, 0), canopy)
assert.equal(map.at(-40, 0, 16), tall)
assert.equal(map.at(32, -8.4), ell)
assert.equal(map.at(36, -9), null, 'concave yard')
assert.equal(map.at(-40, 2, 4), null)
assert.equal(map.support({ x: 1.7, z: 4, y: 12 }), null, 'never capture ground traffic')
assert.equal(map.support({ x: -42, z: 2, y: 12, air: 0.3 }), null, 'no landing from underneath')
assert.equal(map.support({ x: -42, z: 2, y: 14, air: 0.3 }), tall)
assert.equal(clearsEdge({ x: 1, z: 0, y: 11, air: 0.3 }, tall, 0, 0), false)
assert.equal(clearsEdge({ x: 1, z: 0, y: 13, air: 0.3 }, tall, 0, 0), true)
assert.equal(clearsEdge({ x: 1, z: 0, y: 12, air: 0.3, departed: tall }, tall, 0, 0), true)
assert.equal(clearsEdge({ x: -16, z: 30, y: 8.7, air: 0.3 }, gable, -16, 30), false)
assert.equal(clearsEdge({ x: -16, z: 20, y: 8.7, air: 0.3 }, gable, -16, 20), true)
assert.equal(clearsEdge({ x: -16, z: 20, y: 7.5, roof: gable }, gable, -16, 28), true)

function body(x, z, y, angle, speed, spec) {
  const p = { x, z, y, angle, spec, vx: Math.sin(angle) * speed, vz: -Math.cos(angle) * speed }
  resetChassis(p)
  p.ground = 0
  p.takeoffX = x
  p.takeoffZ = z
  return p
}
function advance(p, dt, land) {
  p.x += p.vx * dt
  p.z += p.vz * dt
  followSurface(p, false, () => 0, dt, land, map)
}
let samples = 0
for (const step of [30, 45, 60, 80, 100, 120]) {
  const dt = 1 / step
  for (const spec of [models.gt, models.muscle]) {
    for (const speed of [5, 14, 24]) {
      const p = body(-31, 0, 18, Math.PI / 2, speed, spec)
      p.air = 0.01
      p.vy = -3
      let firstTouch = false,
        left = false,
        secondTouch = false,
        landed = false
      const land = (seconds, dist, vy, deck) => {
        assert(seconds > 0.2 && dist > 1 && vy > 2)
        if (!firstTouch) {
          firstTouch = true
          assert.equal(deck, tall)
        } else if (!secondTouch) {
          secondTouch = true
          assert.equal(deck, adjacent)
        } else {
          assert.equal(deck, null)
          landed = true
        }
      }
      for (let k = 0; k < step * 20 && !landed; k++) {
        const prev = p.y
        advance(p, dt, land)
        assert(p.y >= 0 && Number.isFinite(p.bank + p.pitch + p.twist))
        near(p.vx, speed)
        if (firstTouch && p.x < 0) {
          near(p.y, 13)
          assert.equal(p.roof, tall)
          near(p.bank, 0)
          near(p.pitch, 0)
        }
        if (p.x >= 0 && !left) {
          left = true
          assert(p.air > 0 && p.y > 12.9 && p.departed === tall)
        }
        if (p.x > 0 && p.x < 32 && !secondTouch) assert(p.air > 0 && p.y < prev)
        if (secondTouch && p.x < 32) {
          near(p.y, 9)
          assert.equal(p.roof, adjacent)
        }
        samples++
      }
      assert(firstTouch && left && secondTouch && landed)
      near(p.y, 0)
      assert(!p.roof && !p.air && !p.departed)
      resetChassis(p)
      assert(!p.roof && !p.departed)
    }
  }
  // Ascend one slope, go over the ridge slowly, and descend the other.
  const car = body(0, 22, 11, Math.PI, 0, models.gt)
  car.air = 0.01
  for (let k = 0; k < step; k++) advance(car, dt)
  assert.equal(car.roof, gable)
  near(car.y, 6.8)
  near(Math.tan(car.pitch), 0.4)
  car.vz = 6
  for (let k = 0; k < step * 2.5; k++) {
    advance(car, dt)
    assert.equal(car.roof, gable)
    assert(!car.air)
    near(car.y, roofHeight(gable, car.x, car.z), 0.045)
    samples++
  }
  near(Math.tan(car.pitch), -0.4)
  const side = body(0, 24, 9, Math.PI / 2, 0, models.gt)
  side.air = 0.01
  for (let k = 0; k < step; k++) advance(side, dt)
  near(Math.tan(side.bank), 0.4)
}
// Look towards a rising ridge that ends below the camera. Checking
// only the end of this ray would still hide the vehicle.
const view = { x: 0, y: 8, z: 25 }
assert(roofSight(map, view, 0, 10, 1, 2.5).rise > 1.8)
assert.equal(roofSight(map, view, 0, -6, 1, 2.5).rise, 0)
assert(roofSight(map, { x: -32, y: 13, z: 0 }, -8, 0, 1, 2.5).boom < 0.4)
for (const hz of [30, 60, 100, 120]) {
  const p = body(-51.11, -4.5, 13, Math.PI / 2, 0.61, models.gt)
  p.roof = tall
  p.ground = p.y
  const dt = 1 / hz
  let correction = 0
  for (let i = 0; i < hz * 1.6; i++) {
    const x = p.x
    clearOverhang(p, dt)
    correction = Math.max(p.x - x, correction)
    advance(p, dt)
    if (p.eave) {
      assert(clearsEdge(p, tall, -51, -4.5), 'leaving this edge')
      if (p.y < 12.97) assert(!clearsEdge(p, tall, -44, -4.5), 'solid opposite edge')
    }
  }
  assert(correction < 6.2 / hz + 0.2)
  assert(!p.roof && !p.air && !p.departed && !p.eave)
  assert(p.x > -48.8 && p.x < -46.4, 'rear bumper is clear of the inner courtyard wall')
}
first.release()
assert.equal(map.size, 3)
assert.equal(map.at(-49, 0), null)
assert.equal(map.at(-40, 0), canopy)
assert.equal(map.plot(0), undefined)
second.release()
assert(!map.cells && !map.size)
for (let i = 0; i < 300; i++) {
  const d = map.district()
  d.add(i, rect(-1, -1, 1, 1), 6)
  assert.equal(map.cells, 4)
  d.release()
  assert.equal(map.cells, 0)
}
console.log(
  samples,
  'car steps on flat, linked and sloping roofs at six rates, underpasses, courtyards, eaves and district disposal passed',
)
