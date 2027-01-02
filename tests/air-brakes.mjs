import assert from 'node:assert/strict'
import { models, hasWing, hasHood } from '../worker/vehicles.mjs'
import { driveProfile } from '../src/drives.js'
import { drivetrain, damageModel, suspension } from '../src/dynamics.js'
import { actuate, downforce } from '../src/activeWing.js'
import readings from '../src/roadTests.json' with { type: 'json' }

const wings = Object.entries(models).filter(([, s]) => s.aero)
assert.equal(wings.length, 4)
for (const s of Object.values(models)) {
  assert.equal(!!s.aero, hasWing(s.slot))
  assert.ok(!s.aero || !hasHood(s.slot))
}
assert.equal(Object.values(models).filter((s) => s.popups).length, 4)
assert(hasHood(models.fenn.slot))
const step = (spec, hz, speed, wing, side = 0, bend = 0) => {
  const car = { vx: side, vz: -speed * 0.44704, angle: 0, yaw: 0, pitch: 0, steer: 0, bag: 0 }
  const wear = damageModel().wear
  wear.rear = bend
  const strength = spec.aero
  // Keep the same object, so the engine and tyre tuning are identical.
  const profile = driveProfile(spec)
  try {
    if (!wing) spec.aero = 0
    suspension(car)
    if (wing && speed >= 64) car.wing = car.wingRise = 1
    const dt = 1 / hz
    let distance = 0,
      peak = 0
    for (let i = 0; i < hz * 5; i++) {
      const v = -car.vz
      drivetrain(car, { s: !side, w: !!side }, spec, wear, dt, 0, false, 0, false)
      if (side) return car.vx
      peak = Math.max(peak, car.airBrake)
      distance += 0.5 * (v - car.vz) * dt
      if (!car.vz) break
    }
    assert.equal(driveProfile(spec), profile)
    assert.equal(Math.abs(car.vz), 0)
    assert.equal(peak, wing && speed >= 60 ? 1 : 0)
    return distance
  } finally {
    spec.aero = strength
  }
}
for (const [id, s] of wings) {
  for (const hz of [30, 60, 120]) {
    const live = step(s, hz, 100, true),
      fixed = step(s, hz, 100, false)
    const bent = step(s, hz, 100, true, 0, 1)
    assert(live + 3 < fixed && live < bent && bent < fixed)
    assert(Math.abs(live - readings[id].stop100) < 0.35)
    assert.equal(step(s, hz, 20, true), step(s, hz, 20, false))
    assert(step(s, hz, 110, true, 5) < step(s, hz, 110, false, 5))
    const p = {}
    assert.equal(downforce(p, s.aero, 24, false, 1), 0)
    assert(downforce(p, s.aero, 31, false, 1) > 0)
    assert(downforce(p, s.aero, 24, false, 1) > 0)
    assert.equal(p.wing, 1)
    assert(downforce(p, s.aero, 18, true, 1) > 0)
    assert.equal(p.wing, 2)
    const peer = {}
    actuate(peer, 2, 0.041)
    assert(peer.wingRise > 0 && peer.airBrake === 0)
    assert.equal(downforce(p, s.aero, -40, true, 1), 0)
    actuate(p, 0, 1)
    assert.equal(p.wingRise + p.airBrake, 0)
    suspension(p)
    assert.equal(p.wingRise + p.airBrake + p.wing, 0)
    if (hz === 120)
      console.log(s.name, '100–0 mph, stowed', fixed.toFixed(1), 'm, active', live.toFixed(1), 'm')
  }
}
