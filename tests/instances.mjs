import assert from 'node:assert/strict'
import { BoxGeometry, MeshLambertMaterial, InstancedMesh, Object3D, Color, DirectionalLight, Group, Scene } from 'three'
import { SceneryBatch, streetDetails, streetShadows, placementBox } from '../src/instances.js'

const geometry = new BoxGeometry()
const material = new MeshLambertMaterial()
const object = new Object3D()
const color = new Color()
for (const count of [1, 4, 5, 7, 16, 33, 257, 2048, 5921]) {
  const cast = count % 2 === 0
  const batch = new SceneryBatch(geometry, material, cast, 3, -5)
  const reference = new InstancedMesh(geometry, material, count)
  for (let i = 0; i < count; i++) {
    object.position.set(417.7 - i * 0.37, 7.3 + (i % 11), 6.2 - (i % 199))
    object.scale.set(0.125 + (i % 4), 1.927, 3.028)
    object.rotation.set(i * 0.008, -i * 0.72, i * 0.023, 'YXZ')
    object.updateMatrix()
    color.setRGB(i / count, 3.25, i % 3)
    reference.setMatrixAt(i, object.matrix)
    reference.setColorAt(i, color)
    batch.add(object.matrix, color)
  }
  const mesh = batch.mesh()
  assert.equal(mesh.count, count)
  assert.equal(mesh.geometry, geometry)
  assert.equal(mesh.material, material)
  assert.equal(mesh.castShadow, cast)
  assert.equal(mesh.receiveShadow, true)
  for (const key of ['instanceMatrix', 'instanceColor']) {
    assert.equal(mesh[key].count, count)
    assert.equal(mesh[key].itemSize, reference[key].itemSize)
    assert.deepEqual(mesh[key].array, reference[key].array)
  }
  reference.computeBoundingBox()
  const bounds = placementBox(mesh)
  assert(bounds.min.distanceTo(reference.boundingBox.min) < 1e-7)
  assert(bounds.max.distanceTo(reference.boundingBox.max) < 1e-7)
  reference.computeBoundingSphere()
  mesh.computeBoundingSphere()
  assert.ok(mesh.boundingSphere.equals(reference.boundingSphere))
}
console.log('Scenery buffers match Three.js transforms, colours and bounds up to 5,921 placements')

// A long row that misses the shadow map, despite intersecting its sphere.
const scene = new Scene()
const light = new DirectionalLight()
scene.add(light, light.target)
function row(x) {
  const line = new InstancedMesh(geometry, material, 50)
  line.castShadow = true
  line.matrixAutoUpdate = false
  for (let j = 0; j < 50; j++) {
    object.matrix.makeTranslation(x, 0, j - 25)
    line.setMatrixAt(j, object.matrix)
  }
  line.computeBoundingBox()
  line.computeBoundingSphere()
  return line
}
const initial = row(11)
scene.add(initial)
const clip = streetShadows(scene)
const block = new Group()
block.matrixAutoUpdate = false
const near = row(0), far = row(11), moving = row(11), disabled = row(0)
moving.matrixAutoUpdate = true
disabled.castShadow = false
block.add(near, far, moving, disabled)
scene.add(block)
light.position.set(0, 40, 5)
clip(light)
assert(light.shadow.getFrustum().intersectsObject(far))
assert(near.castShadow && moving.castShadow && !disabled.castShadow)
assert(!initial.castShadow && !far.castShadow)
light.position.x = light.target.position.x = 11
clip(light)
assert(!near.castShadow && far.castShadow && initial.castShadow)
scene.remove(block)
assert(near.castShadow)
light.position.x = light.target.position.x = 0
clip(light)
assert(!initial.castShadow && far.castShadow)
scene.add(block)
clip(light)
assert(!far.castShadow)
console.log('Static street shadow bounds, moving light, unload and return passed')

// Grouping permanent scenery must not change what a driver or a pilot
// sees. Include a moving object, an interior and the pier boundaries.
for (const mobile of [false, true]) {
  const town = new Scene()
  town.matrixAutoUpdate = false
  const details = []
  function place(o, x, z, r) {
    o.userData.viewRange = { x, z, r }
    details.push(o)
    town.add(o)
    return o
  }
  const hall = place(new Group(), 112, -183, 226)
  const moving = place(new InstancedMesh(geometry, material, 1), -79, 1030, 49)
  const fixed = (x, z, r) => {
    const o = place(new InstancedMesh(geometry, material, 1), x, z, r)
    o.matrixAutoUpdate = false
  }
  for (let i = 0; i < 1800; i++) fixed((i * 179) % 3900 - 1950, (i * 317) % 2701 - 1300, 102 + i % 118)
  for (const x of [-226, -225, -16, -15]) for (const z of [765, 766, 1164]) fixed(x, z, 100)
  const show = streetDetails(town, mobile)
  assert.equal(hall.parent, town)
  assert.equal(moving.parent, town)
  assert(town.children.length < details.length / 3)
  for (let i = 0; i < 90; i++) {
    const x = i % 3 ? (i * 151) % 2900 - 1450 : -86
    const z = i % 3 ? (i * 167) % 2510 - 1212 : i * 19
    const flying = i % 2 === 1
    show({ x, z, flying })
    town.updateMatrixWorld()
    const visible = new Set()
    town.traverseVisible((o) => visible.add(o))
    for (const o of details) {
      const p = o.userData.viewRange
      const r = flying && p.x >= -225 && p.x < -15 && p.z > 765 ? p.r + (mobile ? 341 : 860) : p.r
      assert.equal(visible.has(o), (x - p.x) ** 2 + (z - p.z) ** 2 < r * r)
    }
  }
}
console.log('Street furniture visibility matches direct checks on foot, by car and in flight')
