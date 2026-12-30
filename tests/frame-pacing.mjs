import assert from 'node:assert/strict'
import { framePacer } from '../src/framePacing.js'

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
