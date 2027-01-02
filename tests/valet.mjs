import assert from 'node:assert/strict'
import { Scene } from 'three'
import { tyreMarks } from '../src/rubber.js'
import { models } from '../worker/vehicles.mjs'
import { damageModel, drivetrain, suspension } from '../src/dynamics.js'
import { yards, serviceLane, bayFloor, washCeiling, levelYard } from '../src/valet/plan.js'
import { valetService, residue, driveDirt, washPace, passes, washTime } from '../src/valet/service.js'

const close = (a, b, eps = 1e-8) => assert(Math.abs(a - b) < eps, a + ' versus ' + b)
const dt = 1 / 86
function drive(site, lane, spec, wet = false, offset = site.approach) {
  const [x, z] = site.point(lane, offset)
  const p = {
    x,
    z,
    y: site.ground(offset),
    angle: site.a,
    spec,
    vx: 0,
    vz: 0,
    yaw: 0,
    steer: 0,
    pitch: -0.018,
    speed: 0,
    bag: 0,
    air: 0,
  }
  suspension(p)
  const state = { P: p, keys: { w: true } }
  const rig = { spec, soil: residue(spec), wear: damageModel(!!spec.bus, spec).wear }
  const idle = () => {}
  const service = valetService()
  const step = () => {
    drivetrain(p, state.keys, spec, rig.wear, dt, 0, false, 0, wet, washPace(state, rig))
    p.x += p.vx * dt
    p.z += p.vz * dt
    p.speed = Math.hypot(p.vx, p.vz)
    const v = site.local(p.x, p.z)[1]
    p.y = site.ground(v) + 0.157
    service.step(state, rig, dt, idle)
    return v
  }
  return { step, service, rig, state, p }
}

let approaches = 0
for (const site of yards) {
  for (const lane of site.lanes) {
    for (const v of [0, site.stop, site.depth - 0.01]) {
      const [x, z] = site.point(lane, v)
      const [a, b] = site.local(x, z)
      close(lane, a)
      close(v, b)
      close(levelYard(x, z, 4), site.ground(v))
      if (v === 0) continue
      close(bayFloor(x, z), site.ground(v) + 0.157)
      assert(washCeiling(x, z, site.level) - site.ground(v) > 2.86)
      assert.equal(washCeiling(x, z, site.level + 7), undefined)
    }
    for (const spec of Object.values(models)) {
      if (spec === models.patrol) continue // Only used by the pursuit AI.
      for (const wet of [false, true]) {
        const { p, state, rig, step, service } = drive(site, lane, spec, wet)
        if (
          spec.boat ||
          spec.bus ||
          spec.bike ||
          spec.forks ||
          spec.height > site.clearance - 0.267 ||
          (spec.halfLength ?? 2.31) >= site.depth - site.stop - 0.718
        ) {
          assert.equal(washPace(state, rig), undefined)
          continue
        }
        assert.ok(washPace(state, rig) > 0, spec.name)
        approaches++
        for (let i = 0; i < 7 / dt; i++) step()
        assert.ok(service.cycle?.elapsed > 0, site.name + ' ' + spec.name)
        const q = serviceLane(p)
        close(q.remaining, 0, 0.173)
        close(q.off, 0)
        close(p.speed, 0, 0.001)
        close(rig.wear.total, 0)
      }
    }
    const { rig, state, step, service, p } = drive(site, lane, models.gt)
    rig.soil.film.x = 0.87
    rig.soil.film.y = 0.63
    rig.wear.total = 29
    for (let i = 0; i < 16 / dt; i++) step()
    assert.equal(service.cycle.finished, true)
    assert.equal(rig.soil.film.x + rig.soil.film.y, 0)
    assert.equal(rig.wear.total, 29)
    assert.equal(rig.soil.film.w, 1)
    assert.equal(rig.soil.sweep.w, 0)
    state.keys = { s: true }
    for (let i = 0; i < 2.17 / dt; i++) step()
    assert.equal(service.cycle, null)
    assert.ok(site.local(p.x, p.z)[1] < 0)
    assert.equal(state.serviceHelp, 'All clean · Reverse to leave')
  }
  const { service, p, state, rig } = drive(site, site.lanes[0], models.gt, false, site.stop)
  const tick = () => service.step(state, rig, dt, () => assert.fail('No completion expected'))
  for (const key of ['walk', 'air', 'roof', 'afloat']) {
    p[key] = 1
    assert.equal(washPace(state, rig), undefined)
    tick()
    assert.equal(service.cycle, null)
    p[key] = 0
  }
  for (const key of ['work', 'trial', 'shop', 'drift', 'ride']) {
    state[key] = {}
    assert.equal(washPace(state, rig), undefined)
    tick()
    assert.equal(service.cycle, null)
    state[key] = null
  }
  p.angle += Math.PI
  assert.equal(washPace(state, rig), undefined)
  p.angle -= Math.PI
  p.y += 5
  assert.equal(serviceLane(p), undefined)
  p.y -= 5
  state.keys.boost = true
  assert.equal(washPace(state, rig), undefined)
  state.keys = {}
  rig.hood = { raised: false, progress: 0 }
  tick()
  assert(rig.hood.raised)
  assert.equal(service.cycle, null)
  rig.hood.progress = 1
  rig.soil.film.x = 1
  for (let i = 0; i < 4 / dt; i++) tick()
  assert(service.cycle.foam)
  state.keys.s = true
  tick()
  assert(!rig.hood.raised)
  assert.equal(service.cycle, null)
  assert.equal(rig.soil.sweep.y, 0)
  assert.equal(rig.soil.film.x, 1)
  state.keys.s = false
  for (let i = 0; i < 7 / dt; i++) tick()
  p.vx = 1.7
  tick()
  assert.equal(service.cycle, null)
  assert(rig.soil.film.x > 0 && rig.soil.film.x < 1)
}
for (const [t, q] of [
  [0, 1],
  [0.187, 0],
  [0.48, 1],
  [0.547, 1],
  [0.903, 0],
  [1, 0],
])
  close(passes(washTime * t).z, q)
const film = (p, rain, grass = false, steps = 2400) => {
  const soil = residue(models.gt)
  for (let i = 0; i < steps; i++) driveDirt(soil, { speed: 16, loose: 0, ...p }, rain, grass, 20 / steps)
  return soil.film
}
const normal = film({}, false)
assert(normal.x > 0.01 && normal.x < 0.07 && normal.y === 0)
assert.deepEqual(film({ air: 0.08 }, false), { x: 0, y: 0, z: 0, w: 0 })
assert.equal(film({ speed: 0, loose: 1 }, false).y, 0)
const beach = film({ loose: 1 }, false)
assert(beach.y > 0.7 && beach.x > 0.32)
const mud = film({ loose: 0.8 }, true, true)
assert(mud.x > 0.85 && mud.z > 0.8 && mud.y === 0)
assert(film({ afloat: true }, false).y > 0.94)
assert(film({ loose: 1 }, true).y < beach.y)
close(film({ loose: 1 }, false, false, 600).y, beach.y, 0.002)
// Pickup stays with the tyres for a finite run. A travel or car change
// must leave a break even when it moves less than one segment.
{
  const soil = residue(models.gt),
    { tread } = soil
  const car = { x: 0, z: 0, angle: 0, speed: 15, loose: 0.9, skid: 0, spec: models.gt }
  for (let i = 0; i < 50; i++) driveDirt(soil, car, false, true, 0.01)
  assert.equal(tread.kind, 2)
  assert.equal(tread.load, 1)
  const scene = new Scene()
  const track = tyreMarks(scene, () => 2.7)
  const mesh = scene.getObjectByName('Tyre imprints')
  const { tone, position } = mesh.geometry.attributes
  car.loose = 0
  track(car, false, 0, 1, false, tread)
  car.z = -0.44
  track(car, false, 0.02, 2, false, tread)
  assert.equal(mesh.visible, false)
  car.z = -0.88
  track(car, false, 0.04, 2, false, tread)
  assert(mesh.visible)
  assert(tone.getW(0) > 0.37)
  close(position.getY(4), 2.732, 0.0001)
  for (let i = 0; i < 200; i++) driveDirt(soil, car, false, false, 0.01)
  assert.equal(tread.load, 0)
  track(car, false, 15, 2, false, tread)
  assert.equal(mesh.visible, false)
  car.loose = 1
  driveDirt(soil, car, false, false, 0.01)
  assert.equal(tread.kind, 1)
  driveDirt(soil, { ...car, afloat: true }, false, false, 0.01)
  assert.equal(tread.kind, 0)
  assert.equal(tread.load, 1)
}
console.log(
  approaches +
    ' dry and wet approaches, five bays, reversing, roof clearance, residue, partial rinses and damage retention passed',
)
