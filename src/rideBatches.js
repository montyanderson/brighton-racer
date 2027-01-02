import * as T from 'three'
import { coarse } from './sceneryLod.js'

// The fairground has dozens of moving frames. At a distance the boats,
// horses, riders and lamps still need to move, but do not need a separate
// draw per shape per frame. Keep each hinge and seat in its own local
// coordinate system and submit the composed transforms in shared batches.
export function* rideBatches(root) {
  const sets = new Map(),
    nodes = new Map(),
    parents = []
  const view = new T.Group()
  view.name = 'Palace Pier · distant rides'
  const origin = { node: root, matrix: new T.Matrix4(), visible: true }
  function frame(node) {
    if (node === root) return origin
    if (nodes.has(node)) return nodes.get(node)
    const parent = frame(node.parent)
    const f = { node, parent, matrix: new T.Matrix4(), visible: true }
    nodes.set(node, f)
    parents.push(f)
    return f
  }
  root.traverse((o) => {
    if (
      !o.isInstancedMesh ||
      o.parent === root ||
      !o.visible ||
      !o.instanceColor ||
      o.material.transparent ||
      Array.isArray(o.material)
    )
      return
    if (!o.position.equals(zero) || !o.scale.equals(unit) || !o.quaternion.equals(identity)) return
    const k = o.geometry.id + ':' + o.material.id
    let set = sets.get(k)
    if (!set) {
      set = { parts: [], count: 0 }
      sets.set(k, set)
    }
    set.parts.push({ o, transform: frame(o.parent) })
    set.count += o.count
  })
  const groups = []
  for (const { parts, count } of sets.values()) {
    if (parts.length < 3) continue
    const { geometry, material } = parts[0].o
    const mesh = new T.InstancedMesh(coarse(geometry, true), material, count)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(count * 3), 3)
    // The whole ride deck is at pier coordinates +350 to +521. The
    // bounds include the full travel of the moving seats and tower.
    mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 12, 437), 110)
    mesh.receiveShadow = true
    let first = 0
    for (const part of parts) {
      const { o } = part
      o.matrixAutoUpdate = false
      part.first = first
      mesh.instanceColor.array.set(o.instanceColor.array, first * 3)
      first += o.count
    }
    view.add(mesh)
    groups.push({ mesh, parts })
    yield
  }
  const a = new T.Matrix4(),
    b = new T.Matrix4()
  let far = false
  return (distance, aboard) => {
    const use = !aboard && distance > (far ? 177 : 201)
    if (use !== far) {
      far = use
      if (far) root.add(view)
      else root.remove(view)
      for (const { parts } of groups) for (const { o } of parts) o.visible = !far
    }
    if (!far) return
    for (const f of parents) {
      f.visible = f.parent.visible && f.node.visible
      if (!f.visible) continue
      if (f.node.matrixAutoUpdate) f.node.updateMatrix()
      f.matrix.multiplyMatrices(f.parent.matrix, f.node.matrix)
    }
    for (const { mesh, parts } of groups) {
      for (const { o, transform, first } of parts) {
        if (!transform.visible) {
          // Park hidden seats outside the view volume. A zero matrix
          // would give singular normals in the WebGL lighting shader.
          for (let i = 0; i < o.count; i++) mesh.setMatrixAt(first + i, hidden)
          continue
        }
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, a)
          b.multiplyMatrices(transform.matrix, a)
          mesh.setMatrixAt(first + i, b)
        }
      }
      mesh.instanceMatrix.needsUpdate = true
    }
  }
}
const hidden = new T.Matrix4().makeTranslation(0, -20000, 0)
const zero = new T.Vector3(),
  unit = new T.Vector3(1, 1, 1),
  identity = new T.Quaternion()
