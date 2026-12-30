import assert from 'node:assert/strict'
import {
  newTrack,
  capture,
  encodeTrack,
  decodeTrack,
  playback,
  ghostKey,
  storeTrack,
  loadTrack,
} from '../src/ghostTrack.js'

const course = {
  id: 'coast',
  length: 836,
  start: [0, 3, 0],
  points: [
    [0, 3],
    [101, 0],
    [202, 3],
  ],
}
function record(time = 62, kind = 40) {
  const at = (t) => ({
    x: t * 1.27,
    y: 10 + t * 0.017,
    z: 434 - 0.38 * t,
    angle: 3.12 + t * 0.003,
    pitch: 0.03,
    bank: -0.12,
  })
  const tape = newTrack(course, kind, at(0))
  for (let i = 1; i <= time * 30; i++) capture(tape, i / 30, at(i / 30))
  tape.splits.push(time / 2, time)
  return tape
}
for (const t of [18, 94, 255, 256, 293, 637, 1556, 3599]) {
  const data = encodeTrack(record(t))
  assert.ok(data.length <= 66000)
  const track = decodeTrack(course, data)
  assert.ok(track && track.time === t && track.kind === 40)
  assert.ok(!playback(track, t + 0.003))
  assert.ok(!playback(track, -1))
  for (const at of [0, 3.4, 7.19, 7.201, t * 0.78]) {
    const q = playback(track, at)
    assert.ok(Math.abs(q.x - at * 1.27) < 0.006 && Math.abs(q.z - 434 + 0.38 * at) < 0.006)
    assert.ok(Math.abs(q.y - 10 - at * 0.017) < 0.008)
    assert.ok(Math.abs(Math.sin(q.angle) - Math.sin(3.12 + at * 0.003)) < 0.0002)
  }
}
const source = encodeTrack(record())
const valid = JSON.parse(source)
for (const bad of [null, {}, 'x', source + '{', 'z'.repeat(91000)])
  assert.equal(decodeTrack(course, bad), null)
for (const change of [
  { time: 0 },
  { time: 1 },
  { period: 0 },
  { period: 9 },
  { kind: '2' },
  { kind: 42 },
  { kind: 10862 },
  { stamp: 0 },
  { splits: [0, 62] },
  { splits: [63, 62] },
  { splits: [] },
  { samples: 'bad' },
  { samples: valid.samples.slice(4) },
])
  assert.equal(decodeTrack(course, JSON.stringify({ ...valid, ...change })), null)
assert.equal(decodeTrack({ ...course, length: 901 }, source), null)
assert.equal(decodeTrack({ ...course, boat: 42 }, source), null)
assert.equal(decodeTrack({ ...course, boat: 42 }, encodeTrack(record(62, 42))).kind, 42)
const storage = new Map()
globalThis.localStorage = { getItem: (key) => storage.get(key), setItem: (k, v) => storage.set(k, v) }
assert.ok(storeTrack(course, record()))
assert.equal(storeTrack(course, record(72)), false)
assert.equal(loadTrack(course).time, 62)
assert.ok(storeTrack(course, record(34, -1)))
assert.equal(loadTrack(course).time, 34)
assert.equal(storage.size, 1)
assert.ok(storage.has(ghostKey(course)))
globalThis.localStorage = {
  setItem: () => {
    throw Error('full')
  },
  getItem: () => {
    throw Error('disabled')
  },
}
assert.equal(loadTrack(course), null)
assert.equal(storeTrack(course, record()), false)
delete globalThis.localStorage
console.log(
  'Ghost replay, yaw wrapping, compact long runs, boat and road models, stale and unavailable storage passed',
)

import { targets, standing } from '../src/trialMedals.js'

assert.equal(Object.keys(targets).length, 15)
for (const [id, [gold, silver, bronze]] of Object.entries(targets)) {
  assert.ok(0 < gold && gold < silver && silver < bronze)
  const tier = (time) => standing({ id }, time)
  assert.deepEqual(tier(0), { medal: '', next: 'Bronze', target: bronze })
  assert.equal(tier(bronze + 0.012).medal, '')
  assert.deepEqual(tier(bronze), { medal: 'Bronze', next: 'Silver', target: silver })
  assert.deepEqual(tier(silver), { medal: 'Silver', next: 'Gold', target: gold })
  assert.equal(tier(gold + 0.008).medal, 'Gold')
  assert.equal(tier(gold + 0.015).medal, 'Silver')
  assert.deepEqual(tier(gold - 1), { medal: 'Gold', next: 'Best', target: gold - 1 })
}
console.log('All 15 medal ladders, clock rounding and personal best targets passed')
