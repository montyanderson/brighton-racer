import { InstancedMesh, InstancedBufferAttribute } from 'three'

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
