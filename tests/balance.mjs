import assert from 'node:assert/strict'
import { balance, resetBalance, bikeStarts } from '../src/balance.js'
import { damageModel, drivetrain, suspension } from '../src/dynamics.js'
import { models, trafficInfo, networkBody } from '../worker/vehicles.mjs'

assert.equal(new Set(bikeStarts.map((r) => r[6])).size, 4)
const wear = damageModel().wear
const road = Array.from({ length: 40 }, (_, i) => trafficInfo(i))
assert.equal(new Set(road.map((m) => m.type)).size, 40)
for (const { i, spec } of road) {
  assert.equal(networkBody(i).w, spec.halfWidth ?? 1.037)
  assert.equal(networkBody(i).mass, spec.mass ?? 1)
}
for (const row of bikeStarts) {
  const spec = models[row[6]],
    scores = []
  assert.equal(trafficInfo(spec.slot).spec, spec)
  for (const rate of [30, 60, 144]) {
    const dt = 1 / rate
    const p = {
      spec,
      x: 0,
      z: 0,
      vx: 0,
      vz: 0,
      angle: 0,
      yaw: 0,
      steer: 0,
      speed: 0,
      pitch: 0,
      bank: 0,
      bag: 0,
    }
    suspension(p)
    resetBalance(p)
    const done = []
    const tick = (keys, n) => {
      for (let i = 0; i < Math.round(rate * n); i++) {
        drivetrain(p, keys, spec, wear, dt, 0, false, false, false)
        balance(p, keys, dt, (m) => done.push(m))
        const rear = p.nose + spec.radius * Math.cos(p.tip) - spec.axle * Math.sin(p.tip)
        assert(Math.abs(spec.radius - rear) < 0.00001)
        assert(p.wheelie >= 0 && p.wheelie <= spec.rise)
      }
    }
    tick({ w: true, boost: true }, 1.3)
    assert(p.wheelie > spec.rise * 0.86 && p.stunt > 5, [p.stunt, p.wheelie, spec.name])
    tick({ w: true }, 1)
    assert(p.wheelie < 0.001)
    assert.equal(done.length, 1)
    scores.push(done[0])
    tick({ w: true, d: true }, 0.91)
    assert(p.balance < -0.35)
    tick({ w: true, a: true }, 1.23)
    assert(p.balance > 0.35)
    tick({ brake: true }, 4)
    assert(Math.hypot(p.vx, p.vz) < 0.001 && Math.abs(p.balance) < 0.01)
    for (const key of ['afloat', 'walk', 'air']) {
      p[key] = 1
      tick({ w: true, boost: true }, 2)
      assert.equal(p.stunt, 0)
      p[key] = 0
    }
    assert.equal(done.length, 1)
  }
  const min = Math.min(...scores),
    max = Math.max(...scores)
  assert(max / min < 1.114, [min, max])
  console.log(
    spec.name,
    'rear contact, lean, lift and wheelies',
    scores.map((e) => e.toFixed(1)),
  )
}
