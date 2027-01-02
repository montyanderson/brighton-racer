import assert from 'node:assert/strict'
import readings from '../src/roadTests.json' with { type: 'json' }
import { models } from '../worker/vehicles.mjs'
import { drivetrain, suspension, damageModel } from '../src/dynamics.js'
import { fleetTests, roadTest } from '../ops/road-tests.mjs'

assert.deepEqual(fleetTests(), readings, 'Rebuild the garage readings with npm run garage:stats')
const tolerance = {
  top: 1,
  boost: 1,
  zero20: 0.02,
  zero60: 0.04,
  zero100: 0.06,
  stop100: 0.43,
  stop20: 0.11,
  stop60: 0.21,
  radius: 0.04,
  mass: 0,
  water: 1,
  waterBoost: 1,
}
for (const [name, scores] of Object.entries(readings)) {
  const other = roadTest(models[name], 60)
  for (const [key, n] of Object.entries(scores)) {
    if (n === null) {
      assert.equal(other[key], null)
      assert.ok(
        (['zero60', 'stop60'].includes(key) && scores.top <= 60) ||
          (['zero100', 'stop100'].includes(key) && scores.top <= 100),
        name,
      )
    } else {
      assert.ok(
        n > 0 &&
          Math.abs(n - other[key]) <= (key === 'zero100' && scores.top <= 102 ? n * 0.015 : tolerance[key]),
        name + ' ' + key,
      )
    }
  }
  assert.ok(scores.top < scores.boost && scores.top >= 20)
  assert.equal(scores.stop100 == null, scores.zero100 == null)
  assert.ok(!scores.stop100 || (scores.stop100 > scores.stop60 && scores.zero100 > scores.zero60))
  assert.ok(!scores.stop60 || scores.stop60 > scores.stop20)
}
const { gt, bus, skipper } = readings
assert.ok(skipper.water > 30 && skipper.waterBoost > skipper.water && skipper.waterBoost < skipper.top)
assert.equal(gt.mass, 1)
assert.ok(gt.top > bus.top && gt.mass < bus.mass && gt.radius < bus.radius)
assert.ok(readings.vector.stop60 < readings.belmont.stop60)
function stop(pitch, damage = 0, rain = false) {
  const p = { vz: -24, vx: 0, yaw: 0, angle: 0, pitch, steer: 0, bag: 0 }
  suspension(p)
  const wear = damageModel().wear
  wear.front = damage
  let d = 0
  for (let i = 0; i < 600; i++) {
    drivetrain(p, { s: true }, models.gt, wear, 1 / 120, 0, false, 0, rain)
    if (p.vz === 0) return d
    d -= p.vz / 120
  }
  throw Error('No stop')
}
const dry = stop(0)
assert.ok(stop(-0.15) > dry && stop(0.15) < dry)
assert.ok(stop(0, 1) > dry && stop(0, 0, true) > dry)
console.log('Verified', Object.keys(readings).length, 'dry-road results, inclines, wet and damaged braking')
