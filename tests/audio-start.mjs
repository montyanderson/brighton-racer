import assert from 'node:assert/strict'

// No system audio in this test. Check both orders of input and idle work
// plus a browser which refuses to construct a context outside a gesture.
let calls = 0, gestureRequired = false
globalThis.AudioContext = class {
  state = 'running'
  constructor() {
    if (gestureRequired) throw Error('Needs input')
    calls++
  }
  async suspend() {
    this.state = 'suspended'
  }
  async resume() {
    this.state = 'running'
  }
}
const desktop = await import('../src/audioOutput.js?desktop')
desktop.prepareOutput()
desktop.prepareOutput()
assert.equal(calls, 1)
assert.equal(desktop.startOutput().state, 'running')
assert.equal(calls, 1)
const early = await import('../src/audioOutput.js?early')
assert.equal(early.startOutput().state, 'running')
early.prepareOutput()
assert.equal(calls, 2)
const locked = await import('../src/audioOutput.js?locked')
gestureRequired = true
locked.prepareOutput()
gestureRequired = false
assert.equal(locked.startOutput().state, 'running')
assert.equal(calls, 3)
console.log('Audio context reuse, immediate input and gesture fallback passed')
