import assert from 'node:assert/strict'
import { command } from './piloting.mjs'
import { aircraft, hover, deck, distanceTo } from '../src/rotor.js'
import { flights, startFlight, advanceFlight, assist } from '../src/flightPlan.js'

const h = (x, z) => (distanceTo({ x, z }, deck) < 22 ? deck.y : -8.91)
const helicopters = flights.filter((plan) => !plan.plane)
assert.equal(helicopters.length, 11)
let total = 0,
  hoists = 0,
  marks = 0
for (const { id, route, mode, distance } of helicopters) {
  if (mode === 'gates') marks += route.length
  else if (mode === 'rescue') hoists++
  total += distance
  for (const dt of [1 / 20, 1 / 45, 1 / 120]) {
    const r = startFlight(flights.find((f) => f.id === id))
    for (let j = 0; j < 90; j++) advanceFlight(r, {}, dt, h)
    assert.equal(r.elapsed, 0)
    assert.equal(r.p.y, deck.y)
    if (mode === 'free') continue
    assist(r)
    assert.equal(r.assisted, false)
    for (let j = 0; j < (distance / 21 + 90) / dt && !r.won; j++) {
      const keys = command(r)
      if (keys.assist) assist(r)
      advanceFlight(r, keys, dt, h)
      const { p } = r
      assert.ok(Number.isFinite(p.speed + p.angle + p.y + p.pitch + p.bank) && p.y >= -9 && p.y <= 324)
      assert.ok(Math.abs(p.pitch) < 0.36 && Math.abs(p.bank) < 0.6 && p.gear >= 0 && p.gear <= 1)
    }
    if (!r.won) console.log(id, dt, r.stage, r.index, r.reach, r.p)
    assert.ok(r.won && r.elapsed > distance / 60 && r.time === r.elapsed, id)
    if (mode === 'gates') assert.equal(r.index, route.length)
    else {
      assert.equal(r.progress, 1)
      assert.ok(r.p.landed && distanceTo(r.p, deck) < 7)
    }
  }
}
console.log(hoists, 'rescues and', marks, 'gates over', Math.round(total), 'm at 20, 45 and 120Hz')
const p = aircraft(deck, 0)
const steps = (sec, k, f = h) => {
  for (let n = 0; n < 60 * sec; n++) hover(p, k, 1 / 60, f)
}
steps(6, { w: true })
assert.ok(p.speed > 49 && p.y > deck.y + 5 && p.gear < 0.1)
const ridge = p.z - 140
const hill = (x, z) => (z < ridge ? 178 : 0)
for (let j = 0; j < 420; j++) {
  hover(p, { w: true }, 1 / 60, hill)
  assert.ok(p.y >= hill(p.x, p.z))
}
assert.ok(p.z < ridge && p.y >= 180)
steps(0.7, { w: true, d: true }, hill)
assert.ok(p.bank < -0.1 && p.vx > 0)
steps(6, {})
assert.ok(p.speed < 0.1 && Math.abs(p.bank) < 0.025)
steps(27, { boost: true })
assert.ok(p.y <= 324 && p.y > 323)
steps(35, { brake: true })
assert.ok(p.y > -9 && p.y < -5)
p.x = 8788
p.angle = Math.PI / 2
steps(2, { w: true })
assert.ok(p.limit && p.x === 8790)
console.log('Takeoff, bank, hover, obstacle guard, ceiling, water and boundary passed')
