import * as T from 'three'
import { shadow, blob } from './art.js'
import { readPart, trafficShell } from './trafficShells.js'

// Collapse vertices on the already baked traffic model. Adjacent faces use
// the same cluster centroid, keeping the outlines of the real body, cabin,
// wheels and bumpers. Keep body paint separate so one mesh serves every
// colour of that model. Both levels use the original rigid body.
const templates = new Map()
const trim = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.482,
  metalness: 0.164,
  side: T.DoubleSide,
})
const shells = new T.MeshStandardMaterial({
  color: 0x7e8993,
  roughness: 0.38,
  metalness: 0.31,
  side: T.DoubleSide,
})
// Traffic is rigid. Calculate normals in floating point, then use the same
// normalized layout as the corresponding full-size car for storage and draw.
function shellNormals(geometry) {
  geometry.computeVertexNormals()
  const source = geometry.attributes.normal.array
  const out = new Int8Array(source.length)
  for (let i = 0; i < source.length; i++) out[i] = Math.round(source[i] * 127)
  geometry.setAttribute('normal', new T.BufferAttribute(out, 3, true))
}

export function buildShell(root) {
  const grid = new Map(),
    x = [],
    y = [],
    z = [],
    n = []
  const paint = { v: [], faces: [] },
    other = { v: [], faces: [], colors: [] }
  const tmp = new T.Vector3()
  const col = new T.Color()
  let w, d
  root.updateMatrixWorld(true)
  const local = root.matrixWorld.clone().invert(),
    part = new T.Matrix4()
  root.traverse((m) => {
    if (!m.isMesh || m.userData.rider || root.flash?.includes(m.parent)) return
    if (m.material === blob) {
      w = m.scale.x
      d = m.scale.z
      return
    }
    if (m.material.opacity < 0.29) return
    const shell = m.userData.coat === 'body'
    const data = shell ? paint : other
    const {
      attributes: { position, trimIndex },
      index,
    } = m.geometry
    part.multiplyMatrices(local, m.matrixWorld)
    const keys = new Map(),
      faces = new Set()
    const count = index ? index.count : position.count
    col.copy(m.material.color)
    if (m.material.map) col.set(0xced2bc)
    if (m.material.userData.coat === 'glass') col.set(0x24333d)
    function add(j) {
      const idx = index ? index.getX(j) : j
      tmp.fromBufferAttribute(position, idx).applyMatrix4(part)
      const k = (Math.round(tmp.x * 7) * 1024 + Math.round(tmp.y * 7)) * 1024 + Math.round(tmp.z * 7)
      let id = grid.get(k)
      if (id == null) {
        id = x.length
        grid.set(k, id)
        x.push(0)
        y.push(0)
        z.push(0)
        n.push(0)
      }
      x[id] += tmp.x
      y[id] += tmp.y
      z[id] += tmp.z
      n[id]++
      return id
    }
    function keep(key) {
      if (!keys.has(key)) {
        keys.set(key, data.v.length)
        data.v.push(key)
        data.colors?.push(Math.round(col.r * 255), Math.round(col.g * 255), Math.round(col.b * 255))
      }
      data.faces.push(keys.get(key))
    }
    // A shared trim mesh still has separate original colours. Do not
    // weld across a change of finish in the distant representation.
    let previous = -1
    for (let j = 0; j < count; j += 3) {
      if (trimIndex) {
        const slot = trimIndex.getX(index.getX(j))
        if (slot !== previous) {
          col.copy(m.material.trim[slot].color)
          keys.clear()
          faces.clear()
          previous = slot
        }
      }
      const a = add(j),
        b = add(j + 1),
        c = add(j + 2)
      if (a === b || a === c || b === c) continue
      const i = Math.min(a, b, c),
        k = Math.max(a, b, c)
      const key = (i * 16384 + (a + b + c - i - k)) * 16384 + k
      if (faces.has(key)) continue
      faces.add(key)
      keep(a)
      keep(b)
      keep(c)
    }
  })
  function finish(data) {
    if (!data.faces.length) return null
    const points = new Float32Array(data.v.length * 3)
    for (let i = 0; i < data.v.length; i++) {
      const id = data.v[i]
      points[i * 3] = x[id] / n[id]
      points[i * 3 + 1] = y[id] / n[id]
      points[i * 3 + 2] = z[id] / n[id]
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(points, 3))
    if (data.colors) g.setAttribute('color', new T.Uint8BufferAttribute(data.colors, 3, true))
    g.setIndex(data.faces)
    shellNormals(g)
    g.computeBoundingSphere()
    return g
  }
  return { paint: finish(paint), trim: finish(other), w, d }
}
function readGeometry(data, coloured) {
  const { position, color, index } = readPart(data, coloured)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(position, 3))
  if (color) g.setAttribute('color', new T.BufferAttribute(color, 3, true))
  g.setIndex(new T.BufferAttribute(index, 1))
  shellNormals(g)
  g.computeBoundingSphere()
  return g
}

export function preparedCar(info, material) {
  const { type } = info
  if (!templates.has(type)) {
    const packed = trafficShell(type)
    if (!packed) return
    try {
      const [w, d, paint, trim] = packed
      if (!(w > 0 && w <= 10 && d > 0 && d <= 25)) return
      templates.set(type, { w, d, paint: readGeometry(paint, false), trim: readGeometry(trim, true) })
    } catch {
      // A stale or incomplete pack should use the same live builder as an offline tab.
      return
    }
  }
  return assemble(info, material)
}

export function distantCar(prototype) {
  const { type } = prototype.userData
  if (!templates.has(type)) templates.set(type, buildShell(prototype))
  let material
  prototype.traverse((o) => {
    if (o.userData.coat === 'body') material = o.userData.factory || o.material
  })
  return assemble(prototype.userData, material)
}

function assemble(info, material) {
  const root = new T.Group()
  root.userData = { ...info, distant: true }
  const t = templates.get(info.type)
  if (t.paint) {
    const shell = new T.Mesh(t.paint, material || shells)
    shell.userData.coat = 'body'
    root.add(shell)
  }
  if (t.trim) root.add(new T.Mesh(t.trim, trim))
  if (t.w) shadow(root, t.w, t.d)
  return root
}
