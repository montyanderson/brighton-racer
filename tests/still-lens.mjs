import assert from 'node:assert/strict'
import { Euler, PerspectiveCamera, Vector3 } from 'three'
import { focalLength, fieldOfView, railLength, stillRig } from '../src/stillRig.js'
import { photoSpot, photoSpots, composeSubject } from '../src/photoTrail.js'

for (const aspect of [0.392, 0.462, 1, 1.778, 2.38]) {
  const camera = new PerspectiveCamera(55, aspect, 0.07, 710)
  assert(Math.abs(fieldOfView(focalLength(camera), aspect) - 55) < 1e-8)
  camera.rotation.set(-0.193, 0.177, -0.018, 'ZXY')
  camera.position.set(1.2, 2.4, 6.7)
  camera.updateMatrixWorld(true)
  const eye = camera.position.clone()
  const q = camera.quaternion.clone()
  const lens = {}
  const anchor = new Vector3(0, 0.74, 0)
  const rig = stillRig(camera, lens, anchor, null, () => {}, 2.7)
  assert(rig.orbit)
  for (let i = 0; i < 96; i++) {
    rig.aim(0.199, Math.cos(i * 0.15) * 0.135)
    lens.mm = i + 22
    rig.compose()
    const pt = anchor.clone().project(camera)
    assert(Math.hypot(pt.x, pt.y) < 1e-6)
    assert(Math.abs(lens.focus - rig.radius) < 1e-5)
    assert(Math.abs(focalLength(camera) - lens.mm) < 1e-6)
    assert(camera.near < lens.focus)
  }
  rig.switchRig()
  const pos = camera.position.clone()
  rig.aim(0.973, 0.16)
  rig.compose()
  assert(camera.position.equals(pos))
  rig.restore()
  assert(camera.position.equals(eye))
  assert(camera.quaternion.equals(q))
  assert.equal(camera.rotation.order, 'ZXY')
  assert.equal(camera.near, 0.07)
  assert.equal(camera.fov, 55)
  const cockpit = stillRig(camera, lens, anchor, 'driver', () => assert.fail(), 2.7)
  cockpit.aim(3, 3)
  cockpit.compose()
  assert(camera.position.equals(eye))
  const head = new Euler().setFromQuaternion(camera.quaternion, 'YXZ')
  assert(Math.abs(head.y) < 0.68 && Math.abs(head.x) < 0.62)
  cockpit.restore()
}
// At wheel level, the road or the underside of a bridge must meet the
// field of view before the camera clips it. Test each projected corner.
for (const aspect of [0.462, 1.778, 2.38]) {
  const camera = new PerspectiveCamera(67, aspect, 0.07, 710)
  const anchor = new Vector3(0, 0.73, 0)
  camera.position.set(0, 1.45, 7)
  camera.lookAt(anchor)
  const lens = {}
  const cam = stillRig(
    camera,
    lens,
    anchor,
    null,
    (_a, p) => {
      p.y = Math.max(0.207, Math.min(2.33, p.y))
      return { below: p.y, above: 2.6 - p.y }
    },
    2.74,
  )
  for (const roll of [-24, 0, 28])
    for (const mm of [19, 32, 78])
      for (const pitch of [-0.51, -0.26, 0.012, 0.12, 0.61]) {
        cam.pitch = pitch
        cam.roll = roll
        lens.mm = mm
        cam.compose()
        for (const x of [-1, 1])
          for (const y of [-1, 1]) {
            const v = new Vector3(x, y, -1).unproject(camera)
            assert(v.y > 0.01 && v.y < 2.59, 'clip ' + [aspect, pitch, mm, roll, v.y])
          }
      }
  cam.restore()
}
const wall = { x: -6, z: 3, length: 12, c: 1, s: 0, h: 4, min: -Infinity, plot: 123 }
const ray = (h, ignore) => railLength([wall], new Vector3(0, 1, 0), new Vector3(0, h, 6), 0, ignore)
assert(ray(2) < 0.5 && ray(2) > 0.32)
assert.equal(ray(9), 1)
assert.equal(ray(2, 123), 1)
const goals = photoSpots({ find: () => ['test', 'test', 7, -1] })
assert.equal(goals.length, 12)
assert.equal(new Set(goals.map((t) => t.id)).size, 12)
for (const spot of goals) {
  const c = new PerspectiveCamera(60, 1, 0.12, 400)
  c.position.copy(spot.aim)
  c.position.z += 10
  c.updateMatrixWorld(true)
  assert.equal(composeSubject(c, spot), 'ready')
  c.rotation.y = 1.3
  c.updateMatrixWorld(true)
  assert.notEqual(composeSubject(c, spot), 'ready')
  c.position.z -= 20
  c.rotation.set(0, 0, 0)
  c.updateMatrixWorld(true)
  assert.notEqual(composeSubject(c, spot), 'ready')
  assert.equal(photoSpot([spot], new Vector3(7, spot.aim.y, -1)), spot)
  assert.equal(photoSpot([spot], new Vector3(172, spot.aim.y, -1)), null)
}
console.log('Photo lens, driver limits, orbit, wall retraction and 12 framing checks passed')
