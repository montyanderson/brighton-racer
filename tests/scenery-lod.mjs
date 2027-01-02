import assert from 'node:assert/strict'
import * as T from 'three'
import { coarse, sceneryLod } from '../src/sceneryLod.js'

const geometry = [
  new T.SphereGeometry(0.5, 12, 8),
  new T.SphereGeometry(0.5, 24, 11, 0.12, Math.PI, 0.04, Math.PI / 2),
  new T.TorusGeometry(1, 0.32, 12, 32),
  new T.TorusGeometry(1, 0.14, 6, 24, Math.PI),
  new T.CylinderGeometry(0.5, 0.5, 1, 12),
  new T.CylinderGeometry(0.5, 0.33, 0.714, 24, 1, true),
  new T.CylinderGeometry(0, 0.46, 0.714, 14),
  new T.CylinderGeometry(0.64, 0, 0.714, 18),
]
const P = new T.Vector3(),
  Q = new T.Vector3(),
  R = new T.Vector3(),
  N = new T.Vector3(),
  B = new T.Vector3()
for (const shape of geometry) {
  shape.rotateX(0.47).translate(1.7, -0.28, 8.357)
  shape.computeBoundingSphere()
  for (const far of [false, true]) {
    const g = coarse(shape, far)
    assert(g.index.count < shape.index.count && g.index.count > 0, shape.type)
    assert.equal(g.boundingSphere, shape.boundingSphere)
    assert.equal(g.attributes.uv, shape.attributes.uv)
    const { position, normal } = g.attributes
    assert.equal(position, shape.attributes.position)
    for (let i = 0; i < g.index.count; i += 3) {
      const [a, b, c] = g.index.array.subarray(i, i + 3)
      assert(Math.max(a, b, c) < position.count)
      P.fromBufferAttribute(position, a)
      Q.fromBufferAttribute(position, b)
      R.fromBufferAttribute(position, c)
      N.fromBufferAttribute(normal, a)
        .add(B.fromBufferAttribute(normal, b))
        .add(B.fromBufferAttribute(normal, c))
      const facing = Q.sub(P).cross(R.sub(P)).dot(N)
      assert(facing > 1e-8, shape.type + ' ' + i + ' ' + facing)
    }
  }
}
const group = new T.Group()
const high = geometry[0],
  mat = new T.MeshLambertMaterial()
const batch = new T.InstancedMesh(high, mat, 2)
const second = new T.InstancedMesh(high, mat, 1)
batch.setMatrixAt(1, new T.Matrix4().makeScale(10, 10, 10))
group.add(batch, second)
const update = sceneryLod(group)
update(0)
assert.equal(batch.geometry, high)
update(180)
assert.equal(batch.geometry, high)
assert.notEqual(second.geometry, high)
update(1300)
assert.equal(batch.geometry, second.geometry)
update(9)
assert.equal(batch.geometry, high)
assert.equal(second.geometry, high)
const handmade = new T.BoxGeometry()
assert.equal(coarse(handmade, true), handmade)
console.log(
  'Scenery levels • reduced indices, winding, UV reuse, batch scale and full detail on approach passed',
)

const { rideBatches } = await import('../src/rideBatches.js')
const ride = new T.Group()
ride.rotation.y = -0.134
ride.position.set(20, 7, 114)
const rotor = new T.Group()
rotor.position.set(29, 4, 172)
ride.add(rotor)
const passengers = []
for (let i = 0; i < 5; i++) {
  const pivot = new T.Group()
  pivot.position.set(i * 5, i * 2, -3)
  pivot.rotation.z = i * 0.5
  const obj = new T.InstancedMesh(high, mat, 3)
  for (let j = 0; j < 3; j++) {
    obj.setMatrixAt(j, new T.Matrix4().makeTranslation(j * 0.21, j * 0.23, i))
    obj.setColorAt(j, new T.Color(0.05 * i, 0.1 * j, 0.4))
  }
  pivot.add(obj)
  rotor.add(pivot)
  passengers.push(obj)
}
const steps = rideBatches(ride)
let made
do {
  made = steps.next()
} while (!made.done)
const animation = made.value
for (let i = 0; i < 6; i++) {
  rotor.rotation.y = i * 0.631
  animation(280, false)
  ride.updateMatrixWorld(true)
  assert.equal(ride.children.length, 2)
  const combined = ride.children[1].children[0]
  assert.equal(combined.count, 15)
  for (let k = 0; k < passengers.length; k++) {
    const obj = passengers[k]
    assert(!obj.visible)
    for (let j = 0; j < 3; j++) {
      const original = new T.Matrix4(),
        low = new T.Matrix4()
      obj.getMatrixAt(j, original)
      combined.getMatrixAt(k * 3 + j, low)
      original.premultiply(obj.matrixWorld)
      low.premultiply(combined.matrixWorld)
      for (let n = 0; n < 16; n++) assert(Math.abs(low.elements[n] - original.elements[n]) < 0.00004)
    }
  }
}
animation(176, false)
assert.equal(ride.children.length, 1)
animation(210, false)
animation(210, true)
assert(passengers.every((o) => o.visible))
assert.equal(ride.children.length, 1)
console.log('Pier • individual poses, moving group transforms, distance changes and boarding passed')
