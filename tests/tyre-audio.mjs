// Track the output graph with no sound device or network access.
import assert from 'node:assert/strict'
import * as audio from '../src/audio.js'
const buffers = [],
  sources = []
function control() {
  return {
    value: 0,
    setTargetAtTime(value) {
      this.value = value
    },
  }
}
const node = {
  connect(destination) {
    this.output = destination
    return destination
  },
}
globalThis.AudioContext = class {
  currentTime = 0
  sampleRate = 44100
  destination = {}
  createGain() {
    return { ...node, gain: control() }
  }
  createBuffer(channels, length) {
    assert.equal(channels, 1)
    const data = new Float32Array(length)
    buffers.push(data)
    return {
      getChannelData() {
        return data
      },
    }
  }
  createBufferSource() {
    return {
      ...node,
      playbackRate: control(),
      start() {
        sources.push(this)
      },
      stop() {
        this.done = true
      },
    }
  }
}
globalThis.fetch = async () => ({ ok: false })
globalThis.document = { hidden: false }
audio.start()
const wear = { worst: 0, flat: [1, 0, 0, 0], abrasion: [0, 0, 0, 0] },
  P = { speed: 16 },
  state = { P }
const pulse = () => audio.rollingTyre(state, wear, 0.354)
assert.equal(buffers.length, 0)
audio.tyreBurst()
assert.equal(sources.length, 1)
assert.equal(sources[0].loop, false)
pulse()
const loop = sources.at(-1),
  rate = loop.playbackRate.value
assert.ok(loop.loop && rate > 0)
P.speed *= 2
pulse()
assert.equal(sources.length, 2)
assert.equal(rate * 2, loop.playbackRate.value)
P.walk = true
pulse()
assert.ok(loop.done)
state.job = { tyre: true, approach: 0.6, elapsed: 1.9, duration: 4 }
pulse()
pulse()
assert.equal(sources.length, 3)
assert.equal(buffers.length, 3)
P.walk = false
state.job = null
pulse()
audio.update(0, 0, 0, true)
assert.ok(sources.at(-1).done)
pulse()
audio.rollingTyre(state, null, 0.354)
assert.ok(sources.at(-1).done)
pulse()
assert.ok(!sources.at(-1).done)
const count = sources.length
audio.mute()
pulse()
audio.tyreBurst()
assert.ok(sources.at(-1).done)
assert.equal(sources.length, count)
for (const a of buffers) {
  const peak = a.reduce((v, x) => Math.max(v, Math.abs(x)), 0)
  assert.ok(peak > 0.07 && peak < 1.5)
}
assert.ok(sources.every((s) => s.output.output.gain.value === 0))
console.log('Wheel effects follow speed, master mute, pause, walk and repair without opening an audio device')
