import assert from 'node:assert/strict'
import { floatplane, fly, mooring, rotationSpeed, snapRoll } from '../src/floatplane.js'
import { advanceFlight, seaplane, splashdown, startFlight } from '../src/flightPlan.js'
import { seaplaneCommand } from './piloting.mjs'

const water = () => -8.91
const completions = []
for (const hz of [15, 20, 30, 60, 120]) {
  const run = startFlight(splashdown)
  const { p } = run
  const dt = 1 / hz
  for (let i = 0; i < 2 * hz; i++) advanceFlight(run, {}, dt, water)
  assert.equal(run.elapsed, 0)
  assert.equal(p.speed, 0)
  assert.equal(p.y, mooring.y)
  let airborne = false,
    final = false
  for (let i = 0; i < 125 * hz && !run.won; i++) {
    const landed = p.landed
    const input = seaplaneCommand(run)
    advanceFlight(run, input, dt, water)
    if (landed && !p.landed) {
      assert.ok(p.speed >= rotationSpeed)
      assert.ok(Math.hypot(p.x - mooring.x, p.z - mooring.z) > 30)
      airborne = true
    }
    if (run.stage === 'landing') {
      assert.equal(run.won, false)
      final = true
    }
    assert.ok(Number.isFinite(p.x + p.y + p.z + p.pitch + p.bank + p.yaw + p.speed))
    assert.ok(p.landed || p.speed > 20)
    assert.ok(p.radar >= 0 && p.y >= mooring.y && p.y <= 324)
  }
  assert.ok(airborne && final && run.won && p.landed)
  assert.equal(run.index, splashdown.route.length)
  assert.ok(run.time > 64 && run.time < 69)
  assert.ok(Math.hypot(p.x - splashdown.landing.x, p.z - splashdown.landing.z) <= splashdown.landing.r)
  completions.push(run.time)
}
assert.ok(Math.max(...completions) - Math.min(...completions) < 0.15)
const q = startFlight(seaplane)
const p = q.p
const move = (t, keys, h = water, swell) => {
  for (let i = 0; i < Math.round(t * 60); i++) advanceFlight(q, keys, 1 / 60, h, swell)
}
move(3, { boost: true })
assert.ok(p.landed && p.speed === 0)
assert.equal(snapRoll(p, {}), false)
move(7, { w: true })
assert.ok(!p.landed && p.y > 19 && p.speed > 54)
move(3, {})
assert.ok(p.speed > 45 && p.speed < 50)
const straight = p.angle
move(0.85, { d: true })
assert.ok(p.angle > straight + 0.16 && p.bank < -0.75)
move(1, { boost: true })
assert.ok(p.vy > 12)
assert.ok(snapRoll(p, { a: true }))
assert.equal(snapRoll(p, {}), false)
move(0.63, {})
assert.ok(p.roll > 2.99 && p.roll < 3.5)
move(0.69, {})
assert.equal(p.roll, 0)
move(3, { brake: true })
assert.ok(p.y < 2)
move(6, { s: true })
assert.ok(p.landed && p.speed === 0 && p.rolling)
const waves = (x, z) => -9.16 + 0.21 * Math.cos(0.3 * x + z)
move(3, { s: true }, water, waves)
assert.equal(p.y, waves(p.x, p.z))
move(7, { w: true, boost: true }, water, waves)
assert.ok(p.y > 35 && !p.landed)
move(23, { boost: true })
assert.ok(p.y <= 324 && p.y > 323.9)
move(12, { s: true }, () => 108)
assert.ok(p.y > 108 && !p.landed)
const b = floatplane(0)
const cliff = (_, z) => (z < mooring.z - 23 ? 60 : -8.91)
for (let j = 0; j < 500; j++) fly(b, { w: true }, 0.02, cliff)
assert.ok(b.guard && b.landed && b.z > mooring.z - 23)
for (let j = 0; j < 120; j++) fly(b, { d: true }, 0.02, cliff)
for (let j = 0; j < 320; j++) fly(b, { w: true }, 0.02, cliff)
assert.ok(!b.landed && !b.guard && b.z > mooring.z)
const edge = floatplane(Math.PI / 2)
edge.x = 8543
for (let j = 0; j < 1600; j++) {
  fly(edge, { w: true }, 0.02, water)
  assert.ok(edge.x < 8790 && edge.z < 3671)
}
assert.ok(edge.x < 8500)
console.log(
  'Seaplane taxi, lift, bank, roll, flare, relaunch, obstacle guard, turnback and 14-gate landings at five frame rates passed',
)
