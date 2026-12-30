import assert from 'node:assert/strict'
import { advanceFlight, startFlight, seaplane } from '../src/flightPlan.js'
import { airMail, dropMail, cargoPosition, aimMail } from '../src/airMail.js'
import { ports, boardingPort, selectPort } from '../src/seaports.js'
import { mailCommand, coastCommand } from './piloting.mjs'

const water = () => -8.91
const times = []
for (const hz of [15, 20, 30, 60, 120]) {
  const run = startFlight(airMail)
  const dt = 1 / hz
  assert.equal(dropMail(run), false)
  assert.equal(run.elapsed, 0)
  let releases = 0
  for (let i = 0; i < hz * 180 && !run.won; i++) {
    const k = mailCommand(run)
    if (k.release) {
      const q = run.current
      assert.ok(dropMail(run))
      assert.equal(dropMail(run), false)
      const { drop } = run
      const predicted = cargoPosition({ ...drop, age: drop.time }, {})
      assert.equal(predicted.y, q.y)
      assert.ok(Math.abs(Math.hypot(q.x - predicted.x, q.z - predicted.z) - drop.error) < 1e-7)
      assert.ok(drop.error <= 12 && drop.time > 1)
      for (const age of [0.1, 0.63, 0.64, 1, drop.time - 0.1])
        assert.ok(cargoPosition({ ...drop, age }, {}).y > q.y)
      releases++
    }
    advanceFlight(run, k, dt, water)
  }
  assert.equal(releases, 3)
  assert.equal(run.precision.length, 3)
  assert.ok(run.won && run.p.landed && run.time > 125 && run.time < 149)
  assert.ok(run.reach <= airMail.landing.r)
  times.push(run.time)
}
assert.ok(Math.max(...times) - Math.min(...times) < 0.4)
const check = startFlight(airMail)
const q = check.current
Object.assign(check.p, { landed: false, radar: 40, y: 117, x: q.x, z: q.z })
check.reach = 0
assert.equal(aimMail(check), 'high')
assert.equal(dropMail(check), false)
Object.assign(check.p, { y: 10, radar: 6 })
assert.equal(aimMail(check), 'low')
Object.assign(check.p, { x: q.x + 250, radar: 19, vx: 56 })
assert.equal(aimMail(check), 'miss')
assert.equal(dropMail(check), false)

let legs = 0
for (const a of ports) {
  assert.equal(boardingPort(a, true), a)
  assert.ok(!boardingPort(a, false))
  assert.equal(boardingPort({ x: a.boarding[0], z: a.boarding[1] }, false), a)
  for (const b of ports) {
    if (a === b) continue
    const run = startFlight(seaplane, a)
    assert.equal(run.ashore, a)
    for (let j = 0; j < ports.length && run.current !== b; j++) selectPort(run)
    assert.equal(run.current, b)
    let airborne = false
    for (let i = 0; i < 30 * 220 && run.ashore !== b; i++) {
      advanceFlight(run, coastCommand(run), 1 / 30, water)
      if (!run.p.landed) airborne = true
    }
    assert.ok(airborne && run.p.landed)
    assert.equal(run.ashore, b)
    assert.equal(run.current, undefined)
    assert.ok(!run.won && !run.elapsed)
    legs++
  }
}
console.log('Three parachute drops and a splashdown at five frame rates plus', legs, 'coastal routes passed')
