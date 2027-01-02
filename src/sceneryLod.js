import { BufferGeometry } from 'three'

// Re-index the original vertices instead of rebuilding transformed objects.
// All variants share positions, normals, UVs and colours. The original
// bounds enclose every level and the collision shape never changes.
const cached = new WeakMap()
const row = (n, target) => {
  const m = Math.max(1, Math.min(n, target))
  return Array.from({ length: m + 1 }, (_, i) => Math.round((i * n) / m))
}
export function coarse(source, far) {
  if (!source.index || source.userData.local) return source
  const p = source.parameters
  const indices = []
  const pos = source.attributes.position
  if (!p || !pos) return source
  if (source.type === 'SphereGeometry') {
    const w = Math.max(3, Math.floor(p.widthSegments)),
      h = Math.max(2, Math.floor(p.heightSegments))
    if (pos.count !== (w + 1) * (h + 1)) return source
    const u = row(w, far ? 5 : 8),
      v = row(h, far ? 3 : 5)
    for (let i = 1; i < v.length; i++)
      for (let j = 1; j < u.length; j++) {
        const a = v[i - 1] * (w + 1) + u[j],
          b = v[i - 1] * (w + 1) + u[j - 1]
        const c = v[i] * (w + 1) + u[j - 1],
          d = v[i] * (w + 1) + u[j]
        if (i > 1 || p.thetaStart > 0) indices.push(a, b, d)
        if (i + 1 < v.length || p.thetaStart + p.thetaLength < Math.PI) indices.push(b, c, d)
      }
  } else if (source.type === 'TorusGeometry') {
    const w = p.tubularSegments,
      h = p.radialSegments
    if (pos.count !== (w + 1) * (h + 1)) return source
    const u = row(w, Math.max(4, Math.ceil(p.arc * (far ? 1.71 : 3.43)))),
      v = row(h, far ? 4 : 5)
    for (let i = 1; i < v.length; i++)
      for (let j = 1; j < u.length; j++) {
        const a = v[i] * (w + 1) + u[j - 1],
          b = v[i - 1] * (w + 1) + u[j - 1]
        const c = v[i - 1] * (w + 1) + u[j],
          d = v[i] * (w + 1) + u[j]
        indices.push(a, b, d, b, c, d)
      }
  } else if (source.type === 'CylinderGeometry') {
    const w = p.radialSegments,
      h = p.heightSegments
    if (w < 7 || h !== 1 || p.thetaLength < 6.28) return source
    const u = row(w, far ? 5 : 7)
    for (let i = 1; i < u.length; i++) {
      const a = u[i - 1],
        d = u[i],
        b = a + w + 1,
        c = d + w + 1
      if (p.radiusTop > 0) indices.push(a, b, d)
      if (p.radiusBottom > 0) indices.push(b, c, d)
    }
    let k = 2 * (w + 1)
    if (!p.openEnded)
      for (const top of [true, false]) {
        if ((top ? p.radiusTop : p.radiusBottom) <= 0) continue
        for (let i = 1; i < u.length; i++) {
          const a = k + w + u[i - 1],
            b = k + w + u[i]
          if (top) indices.push(a, b, k + u[i - 1])
          else indices.push(b, a, k + u[i - 1])
        }
        k += 2 * w + 1
      }
    if (pos.count !== k) return source
  } else return source
  if (indices.length >= source.index.count * 0.88 || !indices.length) return source
  const geo = new BufferGeometry()
  geo.setIndex(indices)
  for (const [key, attribute] of Object.entries(source.attributes)) geo.setAttribute(key, attribute)
  geo.boundingSphere = source.boundingSphere
  geo.boundingBox = source.boundingBox
  return geo
}

function levels(g) {
  if (cached.has(g)) return cached.get(g)
  const low = coarse(g, true)
  const options = low === g ? null : [g, coarse(g, false), low]
  cached.set(g, options)
  return options
}

function width(mesh) {
  const m = mesh.instanceMatrix.array
  const g = mesh.geometry
  const cylinder = g.type === 'CylinderGeometry'
  let max = 0
  for (let i = 0; i < m.length; i += 16) {
    const a = m[i] * m[i] + m[i + 1] * m[i + 1] + m[i + 2] * m[i + 2]
    const b = cylinder ? 0 : m[i + 4] * m[i + 4] + m[i + 5] * m[i + 5] + m[i + 6] * m[i + 6]
    const c = m[i + 8] * m[i + 8] + m[i + 9] * m[i + 9] + m[i + 10] * m[i + 10]
    max = Math.max(max, a, b, c)
  }
  const p = g.parameters
  const diameter = cylinder ? 2 * Math.max(p.radiusTop, p.radiusBottom) : 2 * (p.radius + (p.tube || 0))
  return Math.max(0.04, Math.sqrt(max) * diameter)
}

// A single decision per instanced batch, only when entering a new cell.
// Conservative distance to the closest edge keeps each silhouette smooth
// up close, even for attractions over a hundred metres long.
export function sceneryLod(root, compact = false) {
  const targets = []
  root.traverse((o) => {
    if (!o.isInstancedMesh || Array.isArray(o.material)) return
    const models = levels(o.geometry)
    if (!models) return
    const scale = width(o) * (compact ? 0.75 : 1)
    targets.push({ o, models, mid: Math.max(12, 36 * scale), far: Math.max(28, 97 * scale) })
  })
  if (!targets.length) return
  let last = Infinity
  return (distance) => {
    if (Math.abs(distance - last) < 5) return
    last = distance
    for (const t of targets) {
      t.o.geometry = t.models[distance > t.far ? 2 : distance > t.mid ? 1 : 0]
    }
  }
}
