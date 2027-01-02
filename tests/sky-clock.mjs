import assert from 'node:assert/strict'
import * as T from 'three'
import sharp from 'sharp'
import { daylight, evening } from '../src/daylight.js'
import { advance, dayLength, displayTime, hourAt, phases, readSky, transmission } from '../src/skyClock.js'

assert.equal(dayLength, 2160000)
for (let n = 0; n < 1440; n++) {
  const ms = n * 1500 + 750
  assert.equal(Math.floor(hourAt('cycle', ms) * 60), n)
  assert.equal(hourAt('cycle', ms), hourAt('cycle', ms + 9999 * dayLength))
}
assert.equal(displayTime(0), '00:00')
assert.equal(displayTime(368), '06:08')
assert.equal(displayTime(1439), '23:59')
assert.deepEqual(phases.map(advance), ['sunset', 'night', 'dawn', 'day', 'day'])
const scene = new T.Scene()
scene.fog = new T.FogExp2()
const direct = new T.DirectionalLight(),
  fill = new T.HemisphereLight()
const panel = { hidden: true }
globalThis.location = { search: '?light=cycle' }
globalThis.document = { getElementById: () => panel }
const sky = daylight(scene, direct, fill)
const previous = new T.Vector3()
let dimmest = 1,
  brightest = 0,
  maxStep = 0
for (let i = 0; i <= 43200; i++) {
  const ms = i * 50
  sky.update(0.05, false, false, 710, 0, false, ms)
  const v = evening.solar.value
  assert(Math.abs(v.length() - 1) < 1e-6 && v.y > 0)
  assert(
    [direct.intensity, fill.intensity, scene.fog.density, scene.environmentIntensity].every((k) => k > 0),
  )
  for (const { value } of [evening.night, evening.dusk, evening.dawn, evening.lamps])
    assert(value >= 0 && value <= 1)
  const sun = evening.sunRay.value
  if (sun.y > 0.15) {
    const brightness = transmission(sun, evening.wind.value)
    dimmest = Math.min(dimmest, brightness)
    brightest = Math.max(brightest, brightness)
  }
  if (i > 0) maxStep = Math.max(maxStep, previous.distanceTo(v))
  previous.copy(v)
}
assert(dimmest < 0.69 && brightest > 0.97)
assert(maxStep < 0.005)
assert.equal(panel.hidden, false)
assert.equal(panel.textContent, '00:00')
for (const a of phases)
  for (const b of phases) {
    sky.select(a, false)
    sky.update(1, false, false, 400, 0, false, 222333)
    sky.select(b, false)
    for (let i = 0; i < 55; i++) {
      sky.update(1 / 60, i > 27, false, 310, 0.6, true, 222333 + i * 17)
      assert(
        Number.isFinite(
          evening.wind.value.x + evening.sidereal.value + evening.solar.value.z + direct.intensity,
        ),
      )
    }
    assert(!sky.transitioning)
    assert.equal(panel.hidden, b !== 'cycle')
  }
assert(readSky(hourAt('dawn'), {}).sunAngle > 0)
assert(readSky(hourAt('sunset'), {}).sunAngle < 0)
const { data, info } = await sharp('src/textures/planetarium.png').raw().toBuffer({ resolveWithObject: true })
assert.deepEqual([info.width, info.height, info.channels], [160, 180, 3])
// The three belt stars, the pole star, Betelgeuse and Sirius. Coordinates
// are rounded so a single resampled texel cannot turn into an exact match.
for (const [x, y] of [
  [1616, 2040],
  [1038, 1108],
  [895, 834],
  [1102, 1021],
  [1092, 1010],
  [1079, 1002],
]) {
  let distance = 1e5
  for (let k = 3 * 160 * 160; k < data.length; k += 6) {
    const a = (data.readUInt16BE(k) / 65535) * 4096,
      b = (data.readUInt16BE(k + 2) / 65535) * 2048
    distance = Math.min(distance, Math.hypot(a - x, b - y))
  }
  assert(distance < 6, [x, y, distance])
}
console.log('Full day, midnight wrap, 25 blends and 1,600 star records', { maxStep, dimmest, brightest })
