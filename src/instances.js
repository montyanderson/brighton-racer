import { Group, InstancedMesh, InstancedBufferAttribute, Matrix4, Box3, Vector3 } from 'three'

function grow(array) {
  const expanded = new Float32Array(array.length * 2)
  expanded.set(array)
  return expanded
}

// Copy each placement directly into the two flat arrays the GPU uses.
// This avoids keeping a cloned Matrix4, its backing array and a Color
// alive for every sash, kerb and shop fitting in a streaming district.
export class SceneryBatch {
  count = 0
  matrices = new Float32Array(4 * 16)
  colors = new Float32Array(4 * 3)
  constructor(geo, m, cast, i, j) {
    this.geo = geo
    this.m = m
    this.cast = cast
    this.i = i
    this.j = j
  }
  add(matrix, color) {
    const i = this.count++
    if (i * 16 === this.matrices.length) {
      this.matrices = grow(this.matrices)
      this.colors = grow(this.colors)
    }
    this.matrices.set(matrix.elements, i * 16)
    color.toArray(this.colors, i * 3)
  }
  mesh() {
    const b = new InstancedMesh(this.geo, this.m, this.count)
    b.instanceMatrix.array.set(this.matrices.subarray(0, this.count * 16))
    b.instanceColor = new InstancedBufferAttribute(this.colors.slice(0, this.count * 3), 3)
    b.castShadow = this.cast
    b.receiveShadow = true
    return b
  }
}

// Transform the local centre and half-extents with each affine matrix.
// A large street can contain thousands of windows. Avoid transforming all
// eight corners a second time when it streams into view.
export function placementBox(mesh) {
  const { geometry, instanceMatrix, count } = mesh
  if (!geometry.boundingBox) geometry.computeBoundingBox()
  const center = geometry.boundingBox.getCenter(new Vector3())
  const half = geometry.boundingBox.getSize(new Vector3()).multiplyScalar(0.5)
  const box = new Box3()
  const a = instanceMatrix.array
  for (let i = 0; i < 3; i++) {
    let min = Infinity, max = -Infinity
    for (let k = i; k < count * 16; k += 16) {
      const c = a[k] * center.x + a[k + 4] * center.y + a[k + 8] * center.z + a[k + 12]
      const r = Math.abs(a[k]) * half.x + Math.abs(a[k + 4]) * half.y + Math.abs(a[k + 8]) * half.z
      min = Math.min(min, c - r)
      max = Math.max(max, c + r)
    }
    box.min.setComponent(i, min)
    box.max.setComponent(i, max)
  }
  return box
}

// Fixed districts and range cells are expressed in world metres. Resolve
// their transforms once, before they can be rendered or reflected.
function updateFixed(force) {
  if (force || this.matrixWorldNeedsUpdate) Group.prototype.updateMatrixWorld.call(this, force)
}
export function fixedScenery(group) {
  group.updateMatrixWorld(true)
  group.traverse((o) => {
    o.matrixAutoUpdate = false
  })
  group.updateMatrixWorld = updateFixed
}

// The city's small details are permanently resident. Keep distant streets
// out of the renderer, shadow pass and matrix walk as whole neighbourhoods.
// The cell radius encloses every individual visibility circle, including
// the extra view of the pier from a plane. Near cells retain exact ranges.
export function streetDetails(scene, mobile) {
  const cells = new Map(), singles = []
  const identity = new Matrix4()
  const boost = mobile ? 341 : 860
  const pier = (x, z) => x >= -225 && x < -15 && z > 765
  const span = 192
  for (const mesh of scene.children.slice()) {
    const range = mesh.userData.viewRange
    if (!range) continue
    if (!mesh.isInstancedMesh || mesh.matrixAutoUpdate || !mesh.matrix.equals(identity)) {
      singles.push(mesh)
      continue
    }
    const { x, z, r } = range
    const i = Math.round(x / span), j = Math.round(z / span)
    const key = i + ',' + j
    let cell = cells.get(key)
    if (!cell) {
      const group = new Group()
      group.name = 'Street furniture'
      scene.add(group)
      cell = { group, x: i * span, z: j * span, radius: 0, air: 0 }
      cells.set(key, cell)
    }
    const radius = Math.hypot(x - cell.x, z - cell.z) + r
    cell.radius = Math.max(cell.radius, radius)
    cell.air = Math.max(cell.air, radius + (pier(x, z) ? boost : 0))
    cell.group.add(mesh)
  }
  for (const { group } of cells.values()) fixedScenery(group)
  function select(meshes, focus) {
    for (const o of meshes) {
      const { x, z, r } = o.userData.viewRange
      const radius = focus.flying && pier(x, z) ? r + boost : r
      o.visible = (focus.x - x) ** 2 + (focus.z - z) ** 2 < radius * radius
    }
  }
  return (focus) => {
    select(singles, focus)
    for (const cell of cells.values()) {
      const radius = focus.flying ? cell.air : cell.radius
      cell.group.visible = (focus.x - cell.x) ** 2 + (focus.z - cell.z) ** 2 < radius * radius
      if (cell.group.visible) select(cell.group.children, focus)
    }
  }
}

// A sphere around a long terrace can enter the sun's view while the whole
// street lies outside it. Cull those large batches by their tighter boxes.
// Only fixed, identity-transformed roots have bounds in world coordinates.
export function streetShadows(scene) {
  const identity = new Matrix4()
  const groups = new Map()
  const fixed = (o) => !o.matrixAutoUpdate && o.matrix.equals(identity)
  const caster = (o) => o.isInstancedMesh && o.boundingBox && o.castShadow && fixed(o)
  function add(root) {
    if (!fixed(root)) return
    if (caster(root)) groups.set(root, [root])
    else if (root.isGroup) {
      const meshes = root.children.filter(caster)
      if (meshes.length) groups.set(root, meshes)
    }
  }
  for (const root of scene.children) add(root)
  scene.addEventListener('childadded', ({ child }) => add(child))
  scene.addEventListener('childremoved', ({ child }) => {
    const meshes = groups.get(child)
    if (!meshes) return
    for (const o of meshes) o.castShadow = true
    groups.delete(child)
  })
  return (sun) => {
    sun.updateMatrixWorld()
    sun.target.updateMatrixWorld()
    sun.shadow.updateMatrices(sun)
    const view = sun.shadow.getFrustum()
    for (const [root, meshes] of groups) {
      if (!root.visible) continue
      for (const o of meshes) if (o.visible) o.castShadow = view.intersectsBox(o.boundingBox)
    }
  }
}
