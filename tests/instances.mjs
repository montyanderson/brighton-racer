import assert from 'node:assert/strict'
import { BoxGeometry, MeshLambertMaterial, InstancedMesh, Object3D, Color } from 'three'
import { SceneryBatch } from '../src/instances.js'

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
  reference.computeBoundingSphere()
  mesh.computeBoundingSphere()
  assert.ok(mesh.boundingSphere.equals(reference.boundingSphere))
}
console.log('Scenery buffers match Three.js transforms, colours and bounds up to 5,921 placements')
