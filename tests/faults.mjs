import assert from 'node:assert/strict'
import { bumperTrim } from '../src/bumperTrim.js'
import { combinePanels } from '../src/bodyGeometry.js'
import { Mesh, PlaneGeometry, MeshBasicMaterial, Texture, Scene, Group, Vector3, Vector4 } from 'three'
import { models, failureStep, lampStep, lampCodes } from '../worker/vehicles.mjs'
import { fragments, bits, shards, tumble } from '../src/fragments.js'
import { damageModel } from '../src/dynamics.js'
import { cooling, faultLabel } from '../src/impactPlan.js'
import { roadLamps } from '../src/roadLamps.js'
import { sockets } from '../src/optics.js'
import { evening } from '../src/daylight.js'
import { newWork } from '../src/workPlan.js'
import { beginRescue, garageRuns, bringHome } from '../src/garageRuns.js'
import { atBay } from '../src/workshopPlan.js'

// Thin badges only move at the impacted end. A bowed cover can project
// further at the middle of a plate than at either of its screw holes.
for (const side of [-1, 1]) {
  const badge = new Mesh(new PlaneGeometry(0.48, 0.11), new MeshBasicMaterial({ map: new Texture() }))
  badge.position.z = side * 2.21
  const cover = new Mesh(new PlaneGeometry(1.2, 0.5, 2, 1), new MeshBasicMaterial())
  cover.position.z = side * 2.2
  const panels = combinePanels([badge, cover], true, undefined, true).map(([, g]) => [
    g,
    g.attributes.position.array.slice(),
  ])
  const fit = bumperTrim(panels, 2.2)
  const stamp = panels[0][0].attributes.position,
    metal = panels[1][0].attributes.position
  for (let i = 0; i < 4; i++) stamp.setZ(i, 2 * side)
  for (let i = 0; i < 6; i++) metal.setZ(i, side * (i % 3 === 1 ? 2.12 : 1.92))
  fit(-side * 2.2)
  assert.equal(stamp.getZ(0) * side, 2)
  fit(side * 2.2)
  for (let i = 0; i < 4; i++) assert(Math.abs(stamp.getZ(i) * side - 2.127) < 0.001)
}
let count = 0
for (const [id, spec] of Object.entries(models)) {
  if (id === 'patrol') continue
  count++
  const l = spec.bus ? 4.6 : (spec.halfLength ?? 2.24),
    w = spec.bus ? 1.18 : (spec.halfWidth ?? 1)
  const { strike, wear } = damageModel(spec.bus, spec)
  const factory = structuredClone(wear)
  for (let i = 0; i < 6; i++) strike(0.68 * w, -l, 6.25)
  assert.equal(wear.faults, null)
  strike(0, 0, 0)
  if (spec.bumper) {
    strike(0.6 * w, -l, 19)
    assert.equal(wear.faults, null)
    continue
  }
  for (let k = 0; k < 4; k++) {
    const x = k % 2 ? 0.65 : -0.65
    const z = k > 1 ? 1 : -1
    strike(x * w, z * l, 25)
    const f = wear.faults
    const mask = spec.bike ? (k < 2 ? 3 : 12) : 1 << k
    assert.equal(f.out, mask, id)
    assert.equal(!!f.leak, !spec.bike && !spec.bus && z < 0, id)
    if (!spec.bike) {
      const hit = f.panes[+(z > 0)]
      const r = hit.radius
      assert.equal(Math.sign(hit.x), Math.sign(x))
      strike(x * w, z * l, 27)
      assert.equal(f.panes[+(z > 0)], hit)
      assert(hit.radius > r && hit.radius <= 1)
    }
    strike(0, 0, 0)
    assert.deepEqual(wear, factory)
  }
  if (!spec.bike) {
    strike(-w, 0.09 * l, 19)
    assert.equal(wear.faults.out, 0)
    assert.equal(wear.faults.leak, 0)
    assert.deepEqual(wear.faults.panes.map(Boolean), [false, false, true, false])
  }
}
assert.equal(count, 138)
const { strike, wear } = damageModel()
strike(-0.72, -2.24, 12)
assert.equal(wear.faults.out, 0)
strike(-0.72, -2.24, 12.6)
assert.equal(wear.faults.out, 1)
assert.match(faultLabel(wear.faults), /Left/)
strike(0, 0, 0)
strike(0, -2.24, 28)
assert.equal(wear.faults.out, 3)
assert.ok(wear.faults.leak)
for (const rate of [30, 60, 120]) {
  const f = structuredClone(wear.faults)
  for (let i = 0; i < rate * 5; i++) cooling(f, 1 / rate, 1, true, 10, false)
  assert(f.hot)
  assert(cooling(f, 0.01, 1, false, 7, false) < 0.79)
  assert.match(faultLabel(f), /Overheating/)
  for (let i = 0; i < rate * 5; i++) cooling(f, 1 / rate, 0, false, 10, false)
  assert(!f.hot)
  assert.equal(cooling(f, 0.01, 1, false, 7, false), 1)
}
assert(Number.isSafeInteger(lampCodes * lampStep))
assert.equal(failureStep * 16, lampCodes)

// The broken side must disappear from the beam, visible glow, and field.
// Lighting is local to the affected car, including during a peer update.
const camera = { position: new Vector3(0, 1, -9) }
const source = new Vector4(),
  style = new Vector4()
const glows = [],
  casts = []
const field = {
  start() {},
  end() {},
  car: () => true,
  block() {},
  cast(...args) {
    casts.push(args)
  },
}
const headlights = roadLamps(
  field,
  (...args) => glows.push(args),
  source,
  new Vector3(),
  new Vector3(),
  new Vector3(),
  style,
)
const P = { steer: 0, angle: 0, speed: 0 }
const car = { spec: models.gt, lamps: sockets(models.gt), root: new Group(), body: new Group(), wear }
const state = { P, focus: P, epoch: 0, time: 1, lights: 4, traffic: [], patrol: [], peers: new Map() }
evening.lamps.value = 1
function read(out) {
  glows.length = casts.length = 0
  wear.faults.out = out
  headlights(state, camera, car, false)
  return glows.map((v) => Math.sign(v[0]))
}
assert.deepEqual(read(0), [-1, 1])
const pair = style.y
assert.deepEqual(read(1), [1])
assert.ok(source.x > 0 && style.y < pair)
assert.deepEqual(read(2), [-1])
assert.ok(source.x < 0 && style.y < pair)
assert.deepEqual(read(3), [])
assert.equal(source.w, 0)
camera.position.z = 9
assert.deepEqual(read(4), [1])
assert.deepEqual(read(8), [-1])
assert.deepEqual(read(12), [])
assert.equal(casts.length, 0)
P.walk = true
state.peers.set('driver', { kind: 40, root: car.root, a: 0, x: 0, y: 0, z: 0, lights: 0, failedLamps: 8 })
assert.deepEqual(read(0), [-1])
evening.lamps.value = 0

// Nothing is allocated per fragment in the scene graph. Travel clears a
// previous impact. A chip still bounces on an elevated, banked deck.
const scene = new Scene()
const batch = fragments(scene, state)
const effect = scene.children[0]
assert.equal(scene.children.length, 1)
assert(!effect.visible)
batch.burst(0, 8, 0, 40, 9, bits, 0.08, 7.5)
batch.burst(0, 8, 0, 10, 4, shards, 0.04, 7.5)
batch.draw(0.016)
assert.equal(effect.count, 50)
assert(effect.visible)
for (let i = 0; i < 220; i++) {
  batch.draw(0.02)
  for (let k = 0; k < effect.count; k++) assert(effect.instanceMatrix.array[k * 16 + 13] >= 7.49)
}
assert(!effect.visible)
batch.burst(0, 8, 0, 800, 8, bits, 0.09, 7.5)
batch.draw(0.016)
assert.equal(effect.count, 144)
state.epoch++
batch.draw(0.016)
assert(!effect.visible)
const piece = {
  x: 0,
  y: 16,
  z: 0,
  life: 4,
  floor: 15,
  vx: 4,
  vy: 0,
  vz: -1,
  spin: 6,
  turn: 2,
  tilt: 0,
  yaw: 0,
  slopeX: 0.13,
  slopeZ: 0.07,
  drag: 0.51,
  bounce: 0.4,
}
for (let i = 0; i < 301; i++) {
  tumble(piece, 0.01)
  assert(piece.y >= piece.floor)
  assert(Math.abs(piece.floor - (15 + piece.x * 0.13 + piece.z * 0.07)) < 1e-5)
}
assert(piece.rest)

for (const route of garageRuns) {
  function deliver(damage, hot) {
    const spec = models[route.vehicle],
      model = damageModel(false, spec),
      rig = { spec, deform: model.strike, wear: model.wear }
    const run = newWork(route)
    const p = { x: route.start[0], z: route.start[1], speed: 0 }
    beginRescue(run, p, rig)
    assert(rig.wear.faults.leak && [1, 2].includes(rig.wear.faults.out))
    assert(!rig.wear.tyres)
    assert.equal(bringHome(run, p, 30, rig), undefined)
    assert.equal(run.elapsed, 0)
    p.speed = 16
    rig.wear.faults.hot = hot
    p.damage += damage
    bringHome(run, p, 12, rig)
    const { site } = route
    const park = (v) => {
      ;[p.x, p.z] = site.bay.toWorld(0, v)
    }
    park(0.41)
    p.speed = 0
    bringHome(run, p, 3, rig)
    assert.equal(run.progress, 0)
    park(-4.35)
    assert.equal(atBay(p.x, p.z).site, site)
    bringHome(run, p, 0.6, rig)
    assert(run.progress > 0.25)
    p.speed = 2
    bringHome(run, p, 0.25, rig)
    assert.equal(run.progress, 0)
    p.speed = 0
    assert(bringHome(run, p, 1.8, rig).done)
    assert.equal(rig.wear.faults, null)
    assert.equal(p.damage, 0)
    return run.total
  }
  const best = deliver(0, false)
  assert(deliver(0, true) < best && deliver(12, false) < best)
}
console.log(
  'Four-corner damage on',
  count,
  'vehicles, cooling, lamp visibility, fragment physics and all three garages passed',
)
