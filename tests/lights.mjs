import assert from 'node:assert/strict'
import { beamScreen } from '../src/beamScreen.js'
import { switches, blink } from '../src/switchgear.js'
import { BoxGeometry, Mesh, MeshBasicMaterial } from 'three'
import { fitLights, sockets, dentLamps } from '../src/optics.js'
import { models, mainBeam, backingUp, brakesOn } from '../worker/vehicles.mjs'

const n = 125,
  offset = n * n * 4
const data = new Uint8Array(n * (n + 1) * 4)
const at = (i) => data[offset + 4 * (Math.floor(n / 2) + i)]
const walls = []
const chart = beamScreen(n, data, () => walls)
const cast = (x = 0, z = -1) => chart.clear({ x: 1, z: 3, w: 1 }, { x, z }, 5, true)
cast()
assert.equal(at(0), 255)
walls.push({ x: -7, z: -18, X: 8, Z: -18, min: -Infinity, h: 4 })
cast()
assert.equal(at(0), 63)
assert.equal(at(50), 255)
walls.push({ x: -1, z: -9, X: 2, Z: -9, min: -Infinity, h: 3 })
cast()
assert.equal(at(0), 36)
assert.equal(at(-11), 63)
chart.block(1, 5, -6, 0, { l: 2, w: 1, h: 1.55 })
assert.equal(at(0), 21)
cast()
chart.block(1, 14, -6, 0, { l: 2, w: 1, h: 1.55 })
assert.equal(at(0), 36)
cast(0, 1)
assert.equal(at(0), 255)
walls.push({ x: 17, z: -2, X: 17, Z: 13, min: -Infinity, h: 3 })
cast(1, 0)
assert.equal(at(0), 48)
walls[2].cameraOnly = true
cast(1, 0)
assert.equal(at(0), 255)
walls[2].cameraOnly = false
walls[2].fixed = true
cast(1, 0)
assert.equal(at(0), 255)

const p = { angle: 3.13, speed: 8, steer: 0, gear: 1 }
const state = { time: 0, P: p }
const panel = switches(state)
panel.key('KeyI')
panel.key('Period')
assert.equal(state.lights, mainBeam + 2)
assert.ok(blink(0.071, 0) && !blink(0.5, 0) && blink(0.71, 0))
p.angle = -3.13
panel.step()
assert.equal(state.lights, mainBeam + 2)
p.angle = -2.72
p.steer = 0.61
panel.step()
assert.equal(state.lights, mainBeam + 2)
p.steer = 0.03
panel.step()
assert.equal(state.lights, mainBeam)
p.stopping = true
p.gear = 'R'
panel.key('Comma')
assert.equal(state.lights, mainBeam + backingUp + brakesOn + 1)
p.bag = 2.4
panel.step()
assert.equal(state.lights, mainBeam + backingUp + brakesOn + 3)
state.time = 7
p.bag = 0
panel.step()
assert.equal(state.lights, mainBeam + backingUp + brakesOn)
panel.key('KeyU')
state.time = 70
panel.step()
assert.equal(state.lights, mainBeam + backingUp + brakesOn + 3)
p.walk = true
panel.step()
assert.equal(state.lights, 0)
assert.equal(panel.key('KeyI'), false)
console.log('Beam intersections, deck separation and automatic cancellation passed')

{
  const spec = models.pelican
  const lens = new BoxGeometry(0.177, 0.105, 0.031)
  const white = new MeshBasicMaterial(),
    red = new MeshBasicMaterial()
  const high = new Mesh(lens, white),
    rear = new Mesh(lens, red)
  high.position.set(0.534, 1.902, -0.53)
  rear.position.set(0.504, 0.778, 1.265)
  fitLights([high, rear], spec, white, red, true)
  const rig = sockets(spec)
  assert.ok(rig.front.measured && rig.rear.measured)
  assert.ok(Math.abs(rig.front.y - 1.902) < 0.001)
  assert.ok(rig.front.z > -0.577 && rig.front.z < -0.541)
  const group = lens.clone().translate(0.534, 1.902, -0.53)
  const lamps = dentLamps([[white, group]], spec, white, red)
  lamps.set(2)
  assert.ok(group.attributes.color.getX(0) < 0.03)
  lamps.set(0)
  assert.equal(group.attributes.color.getX(0), 1)
  lamps.dispose()
}
