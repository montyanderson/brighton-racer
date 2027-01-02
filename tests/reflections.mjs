import assert from 'node:assert/strict'
import * as T from 'three'
import { streetReflections } from '../src/reflections.js'

// Check scheduling, the six camera directions and renderer restoration
// without relying on timings or a graphics device in CI.
const scene = new T.Scene()
const camera = new T.PerspectiveCamera()
const mirror = new T.Object3D()
mirror.isReflector = true
scene.add(camera, mirror)
const windows = { visible: true, uniforms: { ready: { value: 0 }, skyMap: { value: null } } }
const vehicle = () => ({ root: new T.Group(), paint: {}, glass: {} })
let car = vehicle()
const previous = {}
let target = previous,
  side = 3,
  mip = 1,
  fail = false
const views = []
const renderer = {
  coordinateSystem: T.WebGLCoordinateSystem,
  shadowMap: { autoUpdate: true },
  getRenderTarget: () => target,
  getActiveCubeFace: () => side,
  getActiveMipmapLevel: () => mip,
  setRenderTarget(rt, s = 0, m = 0) {
    target = rt
    side = s
    mip = m
  },
  render(world, lens) {
    assert.equal(world, scene)
    assert.equal(mirror.visible || camera.visible || windows.visible || car.root.visible, false)
    assert.equal(this.shadowMap.autoUpdate, false)
    assert.equal(mip, 0)
    assert.ok(target.isWebGLCubeRenderTarget)
    assert.notEqual(target.texture, windows.uniforms.skyMap.value)
    assert.equal(target.texture.generateMipmaps, side === 5)
    if (fail) throw new Error('interrupted')
    const direction = lens
      .getWorldDirection(new T.Vector3())
      .toArray()
      .map((v) => Math.round(v) || 0)
    views.push([side, lens.getWorldPosition(new T.Vector3()).x, direction])
  },
}
const probe = streetReflections(renderer, scene, camera, windows)
const cycle = { transitioning: false, reflectionTime: 'day' }
const check = () => {
  assert.equal(target, previous)
  assert.equal(side, 3)
  assert.equal(mip, 1)
  assert.ok(
    mirror.visible && camera.visible && windows.visible && car.root.visible && renderer.shadowMap.autoUpdate,
  )
}
function step(x, rain = false) {
  const start = views.length
  probe.update(car, { x, y: 0, z: 0 }, 1.6, rain, cycle, false)
  assert.ok(views.length - start <= 1)
  check()
}
const sky = windows.uniforms.skyMap
for (let i = 0; i < 5; i++) {
  step(i)
  assert.equal(sky.value, null)
}
step(5)
assert.deepEqual(
  views,
  [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ].map((d, i) => [i, 0, d]),
)
const initial = sky.value
assert.ok(initial && windows.uniforms.ready.value)
assert.equal(car.paint.envMap, initial)
assert.equal(car.glass.envMap, initial)
step(42)
assert.equal(views.length, 6)
step(49)
step(50)
assert.equal(sky.value, initial)
// A teleport while drawing the second cube must invalidate partial faces.
for (let i = 0; i < 6; i++) step(470 + i)
assert.notEqual(sky.value, initial)
assert.deepEqual(
  views.slice(-6).map(([i, x]) => [i, x]),
  Array.from({ length: 6 }, (_, i) => [i, 470]),
)
for (let i = 0; i < 6; i++) step(477, true)
assert.equal(sky.value, initial)
car = vehicle()
fail = true
assert.throws(() => step(477, true), /interrupted/)
check()
fail = false
for (let i = 0; i < 6; i++) step(477, true)
assert.equal(car.paint.envMap, sky.value)
probe.reset()
assert.equal(car.paint.envMap, null)
assert.equal(car.glass.envMap, null)
assert.equal(sky.value, null)
assert.equal(windows.uniforms.ready.value, 0)
for (let i = 0; i < 6; i++) step(477, true)
assert.equal(windows.uniforms.ready.value, 1)
// A parked car needs a new sky when solar time advances. Keep the last
// complete reflection through transitions and the first five new faces.
const parked = sky.value
cycle.transitioning = true
cycle.reflectionTime = 'dawn'
const before = views.length
step(477, true)
assert.equal(views.length, before)
cycle.transitioning = false
for (let i = 0; i < 5; i++) step(477, true)
assert.equal(sky.value, parked)
step(477, true)
assert.notEqual(sky.value, parked)
cycle.reflectionTime = 12
for (let i = 0; i < 18; i++) step(477, true)
assert.equal(views.length, before + 12)
cycle.reflectionTime = 13
for (let i = 0; i < 6; i++) step(477, true)
assert.equal(views.length, before + 18)
console.log('One face per frame, complete reflections, travel, weather and recovery passed')
