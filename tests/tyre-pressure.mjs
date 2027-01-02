import assert from 'node:assert/strict'
import { models } from '../worker/vehicles.mjs'
import { damageModel, drivetrain, suspension } from '../src/dynamics.js'
import { cutTyre, deflate, patchTyre, tyreStatus } from '../src/tyrePressure.js'

function drive(wear, speed, hz, action, n) {
  const p = { angle: 0, yaw: 0, pitch: 0, steer: 0, bag: 0, vx: 0, vz: -speed }
  suspension(p)
  let distance = 0
  for (let i = 0; i < n * hz; i++) {
    const v = Math.hypot(p.vx, p.vz)
    if (wear.tyres) deflate(wear.tyres, 1 / hz, v)
    drivetrain(p, action, models.gt, wear, 1 / hz, 0, false, false, false)
    distance += Math.hypot(p.vx, p.vz) / hz
  }
  return { angle: p.angle, speed: Math.hypot(p.vx, p.vz), distance }
}
function flat(...indices) {
  const { wear } = damageModel()
  for (const i of indices) cutTyre(wear, i, 1)
  deflate(wear.tyres, 2, 0)
  return wear
}
let count = 0
for (const spec of [...Object.values(models).filter((s) => s.power), { boat: true }]) {
  const bus = !!spec.bus,
    track = bus ? 1.098 : (spec.track ?? 0.921),
    axle = bus ? 2.58 : (spec.axle ?? 1.431)
  const { wear, strike } = damageModel(bus, spec)
  for (const side of [-1, 1])
    for (const end of [-1, 1]) {
      const i = (side > 0 ? 2 : 0) + (end > 0 ? 1 : 0)
      const x = side * track,
        z = end * axle
      strike(0, z, 58)
      strike(x, 0, 58)
      strike(x, z, 12.75)
      assert.equal(wear.tyres, null, spec.name)
      strike(x, z, 32)
      if (!spec.bike && !spec.boat) {
        assert.equal(wear.tyres.worst, i, spec.name)
        assert.equal(wear.tyres.count, 1)
        strike(x, z, 18)
        deflate(wear.tyres, 2, 23)
        assert.equal(wear.tyres.count, 1)
        assert.equal(wear.tyres.flat[i], 1)
        const other = i ^ 1
        assert.equal(patchTyre(wear, other), false)
        strike(x, -z, 32)
        assert.equal(wear.tyres.count, 2)
        assert.equal(tyreStatus(wear.tyres), '2 punctures')
        const total = wear.total
        assert.ok(patchTyre(wear, i))
        assert.equal(wear.tyres.count, 1)
        assert.equal(wear.tyres.worst, other)
        assert.ok(patchTyre(wear, other))
        assert.equal(wear.tyres, null)
        assert.equal(wear.total, total)
        strike(x, z, 28)
        count++
      } else assert.equal(wear.tyres, null)
      strike(0, 0, 0)
      assert.deepEqual(wear, damageModel().wear)
    }
}
{
  const wear = flat(1)
  deflate(wear.tyres, 20, 40, false)
  deflate(wear.tyres, 20, 0, true)
  assert.equal(wear.tyres.abrasion[1], 0)
  deflate(wear.tyres, 1, 27, true)
  assert.ok(wear.tyres.abrasion[1] < 1)
  deflate(wear.tyres, 0.5, 27, true)
  assert.equal(wear.tyres.abrasion[1], 1)
}
for (const hz of [23, 30, 60, 75, 120, 144]) {
  const left = drive(flat(0), 19, hz, { w: true }, 2)
  const right = drive(flat(2), 19, hz, { w: true }, 2)
  const rear = drive(flat(1), 19, hz, { w: true }, 2)
  assert.equal(left.angle, -right.angle)
  assert.equal(left.distance, right.distance)
  assert.ok(left.angle < -0.245 && left.angle > -0.31)
  assert.ok(rear.angle > left.angle && rear.angle < -0.11)
  assert.ok(drive(flat(0), -7, hz, { s: true }, 2).angle > 0)
  assert.deepEqual(drive(flat(0, 3), 0, hz, {}, 2), { speed: 0, distance: 0, angle: 0 })
  const all = drive(flat(0, 1, 2, 3), 0, hz, { w: true }, 4)
  assert.ok(all.speed > 6 && all.speed < 20 && all.angle === 0)
  const control = drive(damageModel().wear, 19, hz, { w: true }, 2)
  const both = drive(flat(0, 2), 19, hz, { w: true }, 2)
  assert.ok(control.speed > left.speed && left.speed > both.speed && both.angle === 0)
  const rolling = damageModel(),
    parked = damageModel()
  for (const m of [rolling, parked]) m.strike(-0.95, -1.4, 14)
  const run = drive(rolling.wear, 17, hz, { w: true }, 3)
  const still = drive(parked.wear, 0, hz, {}, 3)
  assert.equal(still.distance, 0)
  assert.ok(rolling.wear.tyres.flat[0] > parked.wear.tyres.flat[0])
  assert.ok(rolling.wear.tyres.flat[0] < 0.35)
  assert.ok(Math.abs(run.angle) < 0.14)
  const brake = drive(flat(0), 21, hz, { s: true }, 1)
  const straight = drive(damageModel().wear, 21, hz, { s: true }, 1)
  assert.ok(brake.distance > straight.distance)
  assert.ok(brake.angle < 0)
}
console.log(
  count +
    ' wheel strikes, mirrored steering, slow leaks, pressure loss under load, braking and repairs passed',
)
