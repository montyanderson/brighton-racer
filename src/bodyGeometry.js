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
function build(parts, material, editable, sections) {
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
  const trim = material.trim ? new T.Uint8BufferAttribute(count, 1) : null
  const tex = material.map ? new T.Float32BufferAttribute(count * 2, 2) : null
  const spans = sections ? [] : null
  let vertex = 0,
    face = 0
  const n = new T.Matrix3(),
    v = new T.Vector3()
  for (let i = 0; i < sources.length; i++) {
    const { attributes: a, index: idx } = sources[i]
    const matrix = parts[i].matrix
    if (trim) trim.array.fill(material.trim.indexOf(parts[i].material), vertex, vertex + a.position.count)
    const start = vertex * 3,
      first = face
    let left = Infinity,
      right = -Infinity,
      low = Infinity,
      front = Infinity,
      back = -Infinity
    n.getNormalMatrix(matrix)
    for (let j = 0; j < idx.count; j++) index[face++] = vertex + idx.array[j]
    for (let j = 0; j < a.position.count; j++, vertex++) {
      v.fromBufferAttribute(a.position, j).applyMatrix4(matrix)
      pos.setXYZ(vertex, v.x, v.y, v.z)
      if (sections) {
        // Compare with the same 32-bit values used by the dent solver.
        const x = Math.fround(v.x),
          y = Math.fround(v.y),
          z = Math.fround(v.z)
        left = Math.min(left, x)
        right = Math.max(right, x)
        low = Math.min(low, y)
        front = Math.min(front, z)
        back = Math.max(back, z)
      }
      v.fromBufferAttribute(a.normal, j).applyNormalMatrix(n)
      normal.setXYZ(vertex, v.x, v.y, v.z)
      if (tex) tex.setXY(vertex, a.uv.getX(j), a.uv.getY(j))
    }
    if (sections) spans.push({ start, end: vertex * 3, first, last: face, left, right, low, front, back })
  }
  const geometry = new T.BufferGeometry()
  if (sections) geometry.userData.sections = spans
  geometry.setAttribute('position', pos)
  geometry.setAttribute('normal', normal)
  if (trim) geometry.setAttribute('trimIndex', trim)
  if (tex) geometry.setAttribute('uv', tex)
  geometry.setIndex(new T.BufferAttribute(index, 1))
  return geometry
}

// Dentable panels use tightly packed, indexed positions. Accumulate face
// normals directly into the existing buffer. Only displaced vertices need
// normalising and blending. Leave the factory finish elsewhere untouched.
export function dentNormals(geometry, rest, factory, span) {
  const p = geometry.attributes.position.array
  const n = geometry.attributes.normal.array
  const strain = geometry.attributes.panelStrain?.array
  const faces = geometry.index.array
  const start = span?.start ?? 0,
    end = span?.end ?? p.length,
    last = span?.last ?? faces.length
  n.fill(0, start, end)
  for (let i = span?.first ?? 0; i < last; i += 3) {
    const a = faces[i] * 3,
      b = faces[i + 1] * 3,
      c = faces[i + 2] * 3
    const ux = p[c] - p[b],
      uy = p[c + 1] - p[b + 1],
      uz = p[c + 2] - p[b + 2]
    const vx = p[a] - p[b],
      vy = p[a + 1] - p[b + 1],
      vz = p[a + 2] - p[b + 2]
    const x = uy * vz - uz * vy,
      y = uz * vx - ux * vz,
      z = ux * vy - uy * vx
    for (let j = i; j < i + 3; j++) {
      const k = faces[j] * 3
      n[k] += x
      n[k + 1] += y
      n[k + 2] += z
    }
  }
  for (let i = start; i < end; i += 3) {
    const dx = Math.abs(p[i] - rest[i]),
      dz = Math.abs(p[i + 2] - rest[i + 2])
    const weight = Math.min(1, 7 * (dx + dz))
    if (strain) {
      const k = (i / 3) * 2
      strain[k] = Math.min(255, dx * 1460)
      strain[k + 1] = Math.min(255, dz * 815)
    }
    if (!weight) {
      n[i] = factory[i]
      n[i + 1] = factory[i + 1]
      n[i + 2] = factory[i + 2]
      continue
    }
    const x = n[i],
      y = n[i + 1],
      z = n[i + 2]
    const scale = 1 / (Math.sqrt(x * x + y * y + z * z) || 1)
    for (let j = i; j < i + 3; j++) n[j] = factory[j] + (Math.fround(n[j] * scale) - factory[j]) * weight
  }
}

export function combinePanels(parts, editable, batches, sections = false) {
  const groups = new Map()
  let moving
  for (const part of parts) {
    const material = batches?.get(part.material) ?? part.material
    let group = groups
    const joint = part.userData?.joint
    if (joint) {
      moving ??= new Map()
      if (!moving.has(joint)) moving.set(joint, new Map())
      group = moving.get(joint)
    }
    if (!group.has(material)) group.set(material, [])
    group.get(material).push(part)
  }
  const result = Array.from(groups, ([material, group]) => [
    material,
    build(group, material, editable, sections),
  ])
  if (moving)
    for (const [joint, groups] of moving) {
      for (const [material, group] of groups) {
        const geometry = build(group, material, editable, sections)
        geometry.userData.joint = joint
        result.push([material, geometry])
      }
    }
  return result
}
