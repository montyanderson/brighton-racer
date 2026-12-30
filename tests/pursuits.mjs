import assert from 'node:assert/strict'
import { dispatch, dispatches, strike, intercept } from '../src/interceptPlan.js'
import { newWork, shifts } from '../src/workPlan.js'
import { signal } from '../src/beacons.js'
import { models, hasBeacons, fleet, lightFlag } from '../worker/vehicles.mjs'

assert.equal(dispatches.length, 6)
assert.equal(new Set([...shifts, ...dispatches].map((r) => r.id)).size, shifts.length + dispatches.length)
assert.equal(lightFlag, 16777217 * 240)
for (const i of fleet.keys()) assert.equal(!!models[fleet[i]]?.blues, hasBeacons(i))
const root = { flash: [{}, {}] }
for (const [t, left, right] of [
  [0, true, false],
  [0.1, false, false],
  [0.5, false, true],
  [0.923, false, false],
]) {
  signal(root, true, t)
  assert.deepEqual(
    root.flash.map((f) => f.visible),
    [left, right],
  )
}
signal(root, false, 0)
assert.ok(root.flash.every((f) => !f.visible))

for (const route of dispatches) {
  assert.equal(fleet[route.slot], route.model)
  assert.ok(hasBeacons(models[route.vehicle].slot))
  assert.ok(route.start.every(Number.isFinite))
  assert.ok(route.length > 1500)
  const job = newWork(route)
  const c = (job.chase = dispatch(route)),
    t = c.car
  assert.equal(c.cars[0], t)
  assert.equal(c.cars.length, 1)
  t.y = 0
  const P = { x: t.x + 7, y: 0, z: t.z, speed: 0, damage: 0 }
  const step = (seen = true) => intercept(job, P, 0.01, { w: true }, seen)
  intercept(job, P, 0.25, {}, true)
  assert.equal(job.rolling, false)
  assert.equal(t.desired, 0)
  strike(job, t, 10)
  assert.equal(c.hits, 0)
  step(false)
  assert.equal(job.rolling, true)
  assert.equal(job.progress, 0)
  assert.ok(t.desired > 0)
  P.y = 4
  step()
  assert.equal(job.progress, 0, 'Cars on another deck cannot earn progress')
  P.y = 0
  for (let i = 0; i < 100; i++) step()
  assert.ok(Math.abs(job.progress - 1 / route.hold) < 1e-8)
  const value = job.progress
  strike(job, t, 3)
  strike(job, {}, 8)
  assert.equal(job.progress, value)
  assert.equal(c.faults, 1)
  strike(job, t, 12)
  strike(job, t, 12)
  assert.equal(c.hits, 1)
  assert.ok(job.progress > value)
  const earned = job.progress
  for (let i = 0; i < 240; i++) step(false)
  assert.equal(job.progress, earned)
  for (let i = 0; i < 80; i++) step(false)
  assert.ok(job.progress < earned)
  let result
  for (let i = 0; i < 1100 && !result; i++) result = step()
  assert.equal(result, 'stop')
  assert.equal(job.progress, 1)
  assert.equal(t.desired, 0)
  assert.ok(job.total > 0)
  strike(job, t, 22)
  assert.equal(c.hits, 1)
  for (let i = 0; i < 180 && result !== 'caught'; i++) result = step()
  assert.equal(result, 'caught')
  const retry = newWork(route)
  retry.chase = dispatch(route)
  assert.notEqual(retry.chase.car, t)
  assert.equal(retry.progress, 0)
  const test = () => intercept(retry, P, 0.1, { w: true }, false)
  P.x = t.x + 180
  for (let i = 0; i < 67; i++) assert.equal(test(), undefined)
  assert.equal(test(), 'lost')
  P.x = t.x + 10
  retry.chase.car.finish = 10
  assert.equal(test(), 'lost')
}
console.log(
  'Six dispatch routes, lights, start, visibility, repeated contacts, clean stop, escape and retry passed',
)
