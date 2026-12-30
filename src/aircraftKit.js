import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { mesh, pole } from './art.js'
import { mobile, safe } from './device.js'

const sides = [1, -1],
  pi = Math.PI
const signPower = (a, p) => Math.sign(a) * Math.pow(Math.abs(a), p)
export function loft(parent, rows, colour) {
  const n = safe ? 12 : mobile ? 19 : 32
  for (const side of sides) {
    const pos = [],
      uv = [],
      idx = []
    for (let j = 0; j < rows.length; j++) {
      const [z, w, low, high, shape] = rows[j]
      for (let i = 0; i <= n; i++) {
        const a = pi * (i / n - 0.5)
        const x = side * w * signPower(Math.cos(a), shape),
          y = (low + high + (high - low) * signPower(Math.sin(a), shape)) * 0.5
        const k = pos.length / 3
        pos.push(x, y, z)
        uv.push((z + 4.6) / 13.8, y / 4.6)
        if (i < n && j < rows.length - 1) {
          const u = k + n + 1
          if (side > 0) idx.push(k, k + 1, u, k + 1, u + 1, u)
          else idx.push(k, u, k + 1, k + 1, u, u + 1)
        }
      }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    mesh(parent, geo, typeof colour === 'function' ? colour(side) : colour, 0, 0, 0)
  }
}
export function beam(p, m, x, y, z, X, Y, Z, width = 0.06, profile = pole) {
  const v = new T.Vector3(X - x, Y - y, Z - z)
  const b = mesh(p, profile, m, (x + X) * 0.5, (y + Y) * 0.5, (z + Z) * 0.5, width, v.length(), width)
  b.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())
  return b
}
export function strake(parent, colour, coords, thickness, dir = 0) {
  const face = new T.Shape()
  for (let i = 0; i < coords.length; i++) {
    const [x, y] = coords[i]
    if (i === 0) face.moveTo(x, y)
    else face.lineTo(x, y)
  }
  const geo = new T.ExtrudeGeometry(face, {
    depth: thickness,
    bevelThickness: 0.013,
    bevelSize: 0.014,
    bevelSegments: safe ? 1 : 3,
  })
  geo.translate(0, 0, -thickness / 2)
  // Map the outline onto the vertical or horizontal plane of the craft.
  if (dir === 1) geo.rotateY(-pi / 2)
  if (dir === 2) geo.rotateX(pi / 2)
  return mesh(parent, geo, colour, 0, 0, 0)
}
const finish = new T.MeshStandardMaterial({
  vertexColors: true,
  metalness: 0.117,
  roughness: 0.417,
  side: T.DoubleSide,
})
export function batch(rig) {
  const parts = []
  rig.updateMatrixWorld(true)
  rig.traverse((o) => {
    if (!o.isMesh || o.material.map || o.material.userData.separate) return
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    g.applyMatrix4(o.matrixWorld)
    g.deleteAttribute('uv')
    const n = g.attributes.position.count
    const colours = new Float32Array(n * 3)
    for (let j = 0; j < n; j++) o.material.color.toArray(colours, j * 3)
    g.setAttribute('color', new T.BufferAttribute(colours, 3))
    parts.push(g)
  })
  const keep = []
  rig.traverse((o) => {
    if (o.isMesh && (o.material.map || o.material.userData.separate)) keep.push(o)
  })
  rig.clear()
  for (const o of keep) rig.add(o)
  const baked = mergeGeometries(parts)
  for (const geo of parts) geo.dispose()
  return mesh(rig, baked, finish, 0, 0, 0)
}
