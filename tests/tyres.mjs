import assert from 'node:assert/strict'
import { shingleIndex, looseGround } from '../src/tyres.js'
import { drivetrain, damageModel, suspension } from '../src/dynamics.js'
import centre from '../src/brighton.json' with { type: 'json' }
import outer from '../src/districts.json' with { type: 'json' }
import { parkPoint } from '../src/deckPlan.js'
const land = centre.land.concat(outer.land)
const beaches = land.filter(([kind]) => kind === 'beach').map(([, p]) => p)
const beach = shingleIndex(land)
function inside(x, z, p) {
  let hit = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[j],
      [c, d] = p[i]
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) hit = !hit
  }
  return hit
}
let sampled = 0,
  wet = 0
for (const p of beaches)
  for (const [x, z] of p) {
    for (let i = -6; i <= 6; i++) {
      const X = x + i * 1.301 + 0.013,
        Z = z - i * 2.053 - 0.037
      const actual = beach(X, Z)
      assert.equal(
        actual,
        beaches.some((q) => inside(X, Z, q)),
      )
      sampled++
      if (actual) wet++
    }
  }
assert.ok(wet > 1000)
for (const spot of [
  [110, 57],
  [236, 93],
  [73, 205],
  [258, 130],
  [95, 149],
  [57, 22],
])
  assert.equal(beach(...parkPoint(...spot)), false)
function vehicle(mps = 0) {
  const p = {
    x: 0,
    z: 0,
    angle: 0,
    vx: 0,
    vz: -mps,
    pitch: 0,
    steer: 0,
    yaw: 0,
    bag: 0,
    spec: { power: 1.08, steer: 1.04, grip: 1.08 },
  }
  suspension(p)
  return p
}
const car = vehicle()
const shore = (x, z) => z > 0.3
for (const height of [-7.63, -2, 0, 110]) {
  car.y = height
  car.z = -2
  assert.equal(looseGround(car, shore), 0)
  car.z = 0.51
  assert.equal(looseGround(car, shore), 0.5)
  car.z = 2
  assert.equal(looseGround(car, shore), 1)
}
car.walk = true
assert.equal(looseGround(car, shore), 0)
car.walk = false
car.z = 1.2
car.angle = Math.PI * 0.25
assert.equal(looseGround(car, shore), 0.75)
car.air = 1
assert.equal(looseGround(car, shore), 0)
const wear = damageModel().wear
function drive(loose, keys, start = 0, seconds = 5, hz = 100) {
  const p = vehicle(start)
  let run = 0
  for (let i = 0; i < seconds * hz; i++) {
    drivetrain(p, keys, p.spec, wear, 1 / hz, 0, false, loose, false)
    run -= p.vz / hz
  }
  return { travel: run, speed: -p.vz }
}
const speeds = [0, 0.25, 0.5, 0.75, 1].map((k) => drive(k, { w: true }).speed)
const braking = [0, 0.25, 0.5, 0.75, 1].map((k) => drive(k, { brake: true }, 21).travel)
for (let i = 1; i < 5; i++) {
  assert(speeds[i] < speeds[i - 1])
  assert(braking[i] < braking[i - 1])
}
for (const hz of [30, 75, 144]) assert(Math.abs(drive(0.5, { w: true }, 0, 5, hz).speed - speeds[2]) < 0.35)
console.log(
  sampled,
  'shingle samples across',
  beaches.length,
  'outlines. Five-second speeds in mph, tarmac to shingle',
  speeds.map((s) => Math.round(s * 2.237)),
)
