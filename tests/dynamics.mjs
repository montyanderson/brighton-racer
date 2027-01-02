import assert from 'node:assert/strict'
import { BoxGeometry } from 'three'
import { dentNormals } from '../src/bodyGeometry.js'
import { damageModel, drivetrain, suspension } from '../src/dynamics.js'
const spec = { power: 1.08, steer: 1.04, grip: 1.08 }
function spawn(mps = 0) {
  const p = { angle: 0, vx: 0, vz: -mps, pitch: 0, steer: 0, yaw: 0, bag: 0 }
  suspension(p)
  return p
}
const intact = damageModel().wear
const step = (p, keys, wear = intact, rain = false, hz = 60) =>
  drivetrain(p, keys, spec, wear, 1 / hz, 0, false, false, rain)
const drive = (p, keys, seconds, wear = intact, hz = 60) => {
  for (let i = 0; i < seconds * hz; i++) step(p, keys, wear, false, hz)
  return p
}
function stopTest(rain, hz = 60) {
  const p = spawn(27)
  let metres = 0
  for (let i = 0; i < 4 * hz; i++) {
    const old = -p.vz
    step(p, { s: true }, intact, rain, hz)
    assert(p.stopping && p.vz <= 0 && -p.vz <= old)
    metres += (old - p.vz) / 2 / hz
    if (!p.vz) {
      drive(p, { s: true }, 0.2, intact, hz)
      assert.equal(Math.abs(p.vz), 0)
      drive(p, { s: true }, 0.33, intact, hz)
      assert(p.vz > 0 && p.gear === 'R')
      return metres
    }
  }
  assert.fail('never reached a stop')
}
const dry = stopTest(false),
  rain = stopTest(true)
assert(rain > dry && dry > 12 && dry < 24)
assert(Math.abs(stopTest(false, 30) - stopTest(false, 120)) < 0.5)
assert(drive(spawn(), { s: true }, 3).vz <= 13)
assert(Math.abs(drive(spawn(23), { brake: true }, 4).vz) === 0)
assert(drive(spawn(23), { brake: true, d: true }, 0.25).skid > 4)
for (const bus of [false, true]) {
  const model = damageModel(bus),
    z = bus ? -4.6 : -2.24
  const base = new Float32Array([0, 0.51, z, 0.8, 0.6, z, -0.9, 0.46, 0, 0, 2.5, z, 0, 0.4, 0, 0, 0.53, -z])
  const buf = base.slice()
  model.strike(0, z, 4.49)
  assert.equal(model.wear.total, 0)
  model.strike(0, z, 22)
  assert(model.wear.front > 0 && model.wear.rear === 0)
  model.shape(buf, base)
  assert(buf[2] > base[2])
  assert.deepEqual(buf.slice(6), base.slice(6))
  const first = buf.slice()
  model.shape(buf, base)
  assert.deepEqual(buf, first)
  const fresh = drive(spawn(), { w: true }, 2)
  const damaged = drive(spawn(), { w: true }, 2, model.wear)
  assert(-damaged.vz < -fresh.vz)
  for (let i = 0; i < 300; i++) {
    model.strike(0, z, 38)
    model.strike(-1, 0, 34)
    model.shape(buf, base)
  }
  assert(model.wear.total === 100 && model.wear.left === 1 && model.wear.right === 0)
  assert(Math.abs(base[2] - buf[2]) < 0.45)
  assert(Math.abs(base[6] - buf[6]) < 0.22)
  const slide = spawn(),
    normal = spawn()
  slide.vx = normal.vx = 6
  step(slide, {}, model.wear)
  step(normal, {})
  assert(slide.vx > normal.vx)
  model.strike(0, 0, 0)
  model.shape(buf, base)
  assert.deepEqual(buf, base)
  assert.deepEqual(model.wear, intact)
}
// The impact path must preserve the original finish of straight panels
// and match the full Three.js normal calculation on damaged panels.
{
  const model = damageModel()
  const body = new BoxGeometry(2, 1.3, 4.48, 17, 7, 34).translate(0, 0.8, 0)
  const { position, normal } = body.attributes
  const rest = position.array.slice(),
    factory = normal.array.slice()
  const rear = new Float32Array([0.8, 0.56, 2.2])
  for (const [x, z, speed] of [
    [0.3, -2.24, 21],
    [-0.94, 0.29, 14],
    [0.6, 2.24, 28],
  ]) {
    model.strike(x, z, speed)
    if (z < 0) assert.equal(model.shape(rear.slice(), rear), false)
    assert.equal(model.shape(position.array, rest), true)
    const reference = body.clone()
    reference.computeVertexNormals()
    const expected = reference.attributes.normal.array
    for (let i = 0; i < expected.length; i += 3) {
      const dx = Math.abs(position.array[i] - rest[i])
      const dz = Math.abs(position.array[i + 2] - rest[i + 2])
      const blend = Math.min(1, 7 * (dx + dz))
      for (let j = i; j < i + 3; j++) expected[j] = factory[j] + (expected[j] - factory[j]) * blend
    }
    dentNormals(body, rest, factory)
    assert.deepEqual(normal.array, expected)
  }
}
console.log(
  '60 mph stopping distance',
  dry.toFixed(2),
  'm dry,',
  rain.toFixed(2),
  'm wet. Repeated collisions, grip, engine and repair passed.',
)

import { models, networkBody, trafficInfo, roadVehicle, roadSlot } from '../worker/vehicles.mjs'
import { driveProfile } from '../src/drives.js'
const vehicles = Object.entries(models).filter(([id]) => id !== 'patrol')
assert.equal(vehicles.length, 138)
for (const [name, spec] of vehicles) {
  const { electric, fade, pitch } = driveProfile(spec)
  assert.ok(pitch > 0.5 && pitch < 2)
  if (spec.slot != null) {
    assert.ok(roadVehicle(spec.slot))
    assert.equal(trafficInfo(spec.slot).spec, spec)
    assert.equal(roadSlot(spec.slot), spec.slot)
    const { l, w, mass } = networkBody(spec.slot)
    assert.equal(l, spec.halfLength)
    assert.equal(w, spec.halfWidth)
    assert.equal(mass, spec.mass)
  }
  for (const hz of [30, 60, 120]) {
    const p = spawn()
    const run = (keys, amount, sand = false) => {
      for (let n = 0; n < amount * hz; n++) drivetrain(p, keys, spec, intact, 1 / hz, 0, false, sand, false)
    }
    run({ w: true }, 8)
    assert.ok(-p.vz > 9 && -p.vz <= fade && p.rpm >= 0 && p.rpm <= 1, name)
    assert.equal(p.gear === 'D', electric)
    run({ w: true, d: true }, 0.5, true)
    assert.ok(p.angle > 0 && Number.isFinite(p.vx + p.vz + p.skid), name)
    run({ brake: true }, 13)
    assert.ok(Math.hypot(p.vx, p.vz) < 0.01, name)
    run({ s: true }, 1)
    assert.equal(p.gear, 'R')
  }
}
assert.equal(roadSlot(40), 0)
assert.equal(roadSlot(120), 120)
assert.equal(roadSlot(160), 0)
assert.equal(networkBody(41).w, 0.625)
assert.equal(networkBody(42).l, 3.626)
console.log(
  vehicles.length,
  'vehicles checked at 30, 60 and 120 Hz for acceleration, cornering, braking and reverse',
)
