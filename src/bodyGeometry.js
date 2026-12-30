import * as T from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

// Many vehicle parts use the same rounded primitive. Weld it once while
// preserving hard edges, UV seams and the original order of the triangles.
const shapes = new WeakMap()
function indexed(geometry) {
  if (geometry.index) return geometry
  let result = shapes.get(geometry)
  if (!result) {
    result = mergeVertices(geometry, 1e-6)
    shapes.set(geometry, result)
  }
  return result
}

// Write the whole material group straight into its final buffers. The
// editable car needs full normals for damage and repair. A rigid traffic
// body can store its unit vectors in three normalized bytes per vertex.
function build(parts, material, editable) {
  let count = 0,
    length = 0
  const sources = parts.map((part) => {
    part.updateMatrix()
    const geometry = indexed(part.geometry)
    count += geometry.attributes.position.count
    length += geometry.index.count
    return geometry
  })
  const index = count > 65535 ? new Uint32Array(length) : new Uint16Array(length)
  const pos = new T.Float32BufferAttribute(count * 3, 3)
  const normal = editable
    ? new T.Float32BufferAttribute(count * 3, 3)
    : new T.Int8BufferAttribute(count * 3, 3, true)
  const tex = material.map ? new T.Float32BufferAttribute(count * 2, 2) : null
  let vertex = 0,
    face = 0
  const n = new T.Matrix3(),
    v = new T.Vector3()
  for (let i = 0; i < sources.length; i++) {
    const { attributes: a, index: idx } = sources[i]
    const matrix = parts[i].matrix
    n.getNormalMatrix(matrix)
    for (let j = 0; j < idx.count; j++) index[face++] = vertex + idx.array[j]
    for (let j = 0; j < a.position.count; j++, vertex++) {
      v.fromBufferAttribute(a.position, j).applyMatrix4(matrix)
      pos.setXYZ(vertex, v.x, v.y, v.z)
      v.fromBufferAttribute(a.normal, j).applyNormalMatrix(n)
      normal.setXYZ(vertex, v.x, v.y, v.z)
      if (tex) tex.setXY(vertex, a.uv.getX(j), a.uv.getY(j))
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', pos)
  geometry.setAttribute('normal', normal)
  if (tex) geometry.setAttribute('uv', tex)
  geometry.setIndex(new T.BufferAttribute(index, 1))
  return geometry
}

export function combinePanels(parts, editable) {
  const groups = new Map()
  for (const part of parts) {
    const material = part.material
    if (!groups.has(material)) groups.set(material, [])
    groups.get(material).push(part)
  }
  return Array.from(groups, ([material, group]) => [material, build(group, material, editable)])
}
