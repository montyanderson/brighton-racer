import assert from 'node:assert/strict'
import { framePacer, drivingClock } from '../src/framePacing.js'

function sample(rate, jitter = 0) {
  const ready = framePacer()
  const gaps = []
  let last = null
  for (let i = 0; i <= Math.round(10 * rate); i++) {
    const t = (i * 1000) / rate + Math.sin(i * 1.4) * jitter
    if (!ready(t, last)) continue
    if (last !== null) gaps.push(t - last)
    last = t
  }
  return gaps
}
for (const hz of [30, 32, 33, 34, 40, 47.952, 48, 50, 59.94, 60, 75, 90, 100, 120, 144, 165, 240]) {
  const gaps = sample(hz)
  assert.ok(Math.abs(gaps.length - 300) <= 1, hz + ' Hz produced ' + gaps.length + ' frames in 10 s')
  assert.ok(Math.max(...gaps) <= (1000 / hz) * Math.ceil(hz / 30) + 0.001)
  assert.ok(Math.min(...gaps) >= 19.99)
}
for (const hz of [30, 60, 120]) {
  const gaps = sample(hz, 1.7)
  assert.equal(gaps.length, 300)
  assert.ok(Math.min(...gaps) > 29.8 && Math.max(...gaps) < 36.8)
}
const ready = framePacer()
assert(ready(0, null))
assert(!ready(16.666, 0))
assert(ready(1041, 0)) // stalled tab
assert(!ready(1050, 1041))
assert(ready(1074, 1041))
assert(ready(1078, null)) // resume or change rendering profile
assert(!ready(1094, 1078))
console.log('Power saver frame pacing passed for 17 refresh rates, jitter, stalls and resume')

function drive(hz, limited) {
  const clock = drivingClock()
  const P = { x: -5, z: 32, speed: 0, vx: 0, vz: 0 }
  const state = { P, keys: {}, peers: new Map(), epoch: 1 }
  let last = null,
    time = 0,
    total = 0,
    frames = 0
  function sample(looking = false) {
    const now = (++frames * 1000) / hz
    const dt = clock.step(now, last, state, limited, looking)
    if (dt !== null) {
      total += dt
      last = now
    }
    time = now
    return dt
  }
  function rate(seconds) {
    const n = Math.round(seconds * hz)
    let shown = 0
    for (let i = 0; i < n; i++) if (sample() !== null) shown++
    return shown / seconds
  }
  return { state, sample, rate, clock, elapsed: () => time / 1000 - total }
}
for (const hz of [30, 60, 75, 90, 120, 144, 165, 240]) {
  for (const limited of [true, false]) {
    const d = drive(hz, limited)
    const active = limited ? 30 : hz
    assert.equal(d.rate(7), active)
    d.rate(2)
    assert.ok(Math.abs(d.rate(4) - (limited ? 15 : 20)) < 0.3, hz + ' Hz parked')
    assert.ok(Math.abs(d.elapsed()) < 0.1, 'Keep street time moving')
    d.state.keys.w = true
    const wake = d.sample()
    assert.ok(wake > 0 && wake <= 1 / 30, 'Respond to the very next frame')
    assert.equal(d.rate(10), active, 'Held throttle')
    d.state.keys.w = false
    assert.equal(d.rate(7), active)
    d.rate(2)
    d.clock.wake()
    assert.ok(d.sample() > 0, 'Wake on a tap that ended between two frames')
    assert.equal(d.rate(3), active)
  }
}
for (const interrupt of [
  ({ P }) => (P.speed = 20),
  ({ P }) => (P.heat = 1),
  ({ P }) => (P.shake = 0.2),
  ({ P }) => (P.vx = 4),
  ({ P }) => (P.air = 0.5),
  ({ P }) => (P.walk = true),
  (s) => (s.ride = {}),
  (s) => (s.job = {}),
  (s) => (s.drift = {}),
  (s) => (s.work = {}),
  (s) => (s.trial = {}),
  (s) => (s.live = { busy: true }),
  (s) => s.epoch++,
  (s) => s.peers.set(1, { x: 10, z: 18, y: 0, target: { x: 12, z: 18, y: 0 } }),
]) {
  const d = drive(60, true)
  d.state.peers.set(2, { x: 350, z: 170, y: 0, target: { x: 360, z: 170, y: 0 } })
  d.state.peers.set(3, { x: 12, z: 16, y: 0, target: { x: 12, z: 16, y: 0 } })
  d.rate(9)
  assert.equal(d.rate(2), 15)
  interrupt(d.state)
  assert.ok(d.sample() > 0)
  assert.equal(d.rate(3), 30)
}
const turn = drive(120, false)
turn.rate(9)
assert.equal(turn.rate(2), 20)
assert.ok(turn.sample(true) > 0)
assert.equal(turn.rate(2), 120)
console.log('Parked clocks, immediate wake, freeplay activity and nearby multiplayer motion passed')
