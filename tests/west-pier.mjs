import assert from 'node:assert/strict'
import * as T from 'three'
import { channelCircuit, ironwork, westHead, westPoint } from '../src/westPierPlan.js'
import { basin, harbourMirror } from '../src/harbourMirror.js'

// Collision posts must be identical on every setting. In particular,
// decorative cross-braces must never advance the structural random stream.
function survey(detail) {
  const piles = [],
    levels = [0, 0, 0]
  ironwork(
    (a, b, w, col, lod, d) => {
      assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 0.01)
      assert.ok(w > 0 && d > 0 && Number.isInteger(col) && lod <= detail)
      levels[lod]++
    },
    (x, z, y, w, lean) => {
      assert.ok(y > 1 && w > 0 && Math.abs(lean) < 4)
      piles.push([...westPoint(x, z), y, w, lean])
    },
    detail,
  )
  return { piles, levels }
}
const { piles, levels } = survey(2)
assert.equal(piles.length, 94)
assert.ok(levels[0] > 500 && levels[0] < 900 && levels[2] > 3000)
for (const detail of [0, 1]) {
  const variant = survey(detail)
  assert.deepEqual(variant.piles, piles)
  assert.deepEqual(
    variant.levels,
    levels.map((n, i) => (i <= detail ? n : 0)),
  )
}
assert.equal(channelCircuit.length, 12)
let length = 0,
  min = Infinity
for (let i = 1; i < channelCircuit.length; i++) {
  const [a, b] = channelCircuit[i - 1],
    u = channelCircuit[i][0] - a,
    v = channelCircuit[i][1] - b
  length += Math.hypot(u, v)
  for (const [x, z] of piles) {
    const t = T.MathUtils.clamp(((x - a) * u + (z - b) * v) / (u * u + v * v), 0, 1)
    min = Math.min(min, Math.hypot(x - a - t * u, z - b - t * v))
  }
}
assert.equal(Math.round(length), 2196)
assert.ok(min > 6)

// The extra pass must avoid hidden props, avoid drawing or allocating
// inland, and restore the renderer even if a reflection is interrupted.
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(60, 1.6, 0.1, 1350)
const ruins = new T.Group(),
  deck = new T.Group(),
  plane = new T.Group()
scene.add(ruins, deck, plane)
const original = {},
  oldTint = new T.Color(0x788693),
  tint = oldTint.clone()
let drawnTarget,
  target = original,
  opacity = 0.73,
  calls = 0,
  fail = false,
  expected,
  reflected,
  disposals = 0
const renderer = {
  getRenderTarget() {
    return target
  },
  setRenderTarget(o) {
    target = o
  },
  getClearAlpha() {
    return opacity
  },
  getClearColor(o) {
    return o.copy(tint)
  },
  setClearColor(c, a) {
    opacity = a
    tint.set(c)
  },
  shadowMap: { autoUpdate: true },
  clear() {},
  render(world, cam) {
    drawnTarget = target
    calls++
    assert.notEqual(target, original)
    assert.ok(!this.shadowMap.autoUpdate)
    assert.equal(opacity, 0)
    assert.ok(world.overrideMaterial.isShaderMaterial)
    assert.ok(Math.abs(cam.position.y + camera.position.y + 18.32) < 1e-8)
    if (expected === scene) assert.equal(world, scene)
    else {
      reflected = world
      assert.deepEqual(world.children, expected)
      for (const obj of expected) assert.equal(obj.parent, scene)
      assert.equal(cam.layers.mask, 1)
    }
    if (fail) throw new Error('test interruption')
  },
}
const mirror = harbourMirror(renderer, scene, camera, ruins, [deck])
function look(x, y, z, X, Z) {
  camera.position.set(x, y, z)
  camera.lookAt(X, -9, Z)
}
function check() {
  assert.equal(target, original)
  assert.ok(renderer.shadowMap.autoUpdate)
  assert.ok(tint.equals(oldTint))
  assert.equal(opacity, 0.73)
  assert.equal(scene.overrideMaterial, null)
  assert.deepEqual(scene.children, [ruins, deck, plane])
  if (reflected) assert.equal(reflected.children.length, 0)
}
function draw(q = 'high', hull = null, moored = null) {
  mirror(camera.position, q, hull, moored)
  check()
}
const { x, z } = westHead
look(x, 1, z - 291, x, z - 800)
draw()
assert.equal(basin.dockImage.value, null)
look(x, 1, z - 291, x, z)
draw('balanced')
draw('eco')
assert.equal(calls, 0)
expected = [ruins]
draw()
assert.equal(basin.reflectDocks.value, 2)
assert.equal(calls, 1)
const image = basin.dockImage.value
drawnTarget.addEventListener('dispose', () => disposals++)
look(x, 1, z - 291, x, z - 800)
draw()
assert.equal(basin.reflectDocks.value, 0)
assert.equal(basin.dockImage.value, image)
assert.equal(calls, 1)
look(-105, 1, 744, -115, 1000)
expected = [deck]
draw('ultra')
assert.equal(calls, 2)
plane.position.set(992, -9, 1278)
look(992, 3, 950, 992, 1300)
draw('high', null, plane)
assert.equal(disposals, 1)
look(992, 3, 1199, 992, 1000)
draw('high', null, plane)
assert.equal(calls, 2)
look(992, 3, 1199, 992, 1320)
expected = [plane]
draw('high', null, plane)
assert.equal(calls, 3)
look(992, -6, 1271, 992, 1278)
fail = true
assert.throws(() => draw('high', plane), /test interruption/)
check()
fail = false
look(2400, 4, 1710, 2420, 1750)
expected = scene
draw('balanced')
assert.equal(basin.reflectDocks.value, 1)
draw('eco')
assert.equal(basin.dockImage.value, null)
assert.equal(basin.reflectDocks.value, 0)
console.log(
  'West Pier, all detail levels, circuit clearance',
  min.toFixed(2),
  'm, coast and marina reflections OK',
)
