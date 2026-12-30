import * as T from 'three'
import { mobile, safe } from './device.js'
import { data, rooflines } from './streets.js'
import { relief } from './grade.js'
import { cube } from './art.js'

// One cheap silhouette per distant roof in the panoramic view. Use the
// longest edge as the local axis, retaining the mapped block orientation.
// The ground and full street detail still stream normally underneath.
export function panorama(scene, X, Z) {
  const root = new T.Group()
  const near = safe ? 275 : mobile ? 325 : 543,
    far = safe ? 652 : mobile ? 885 : 1940
  const batches = new Map(),
    col = new T.Color()
  const temp = new T.Object3D()
  for (let i = 0; i < data.buildings.length; i++) {
    const row = data.buildings[i]
    if (!row || !row[2]?.length) continue
    const p = row[2],
      [x, z] = p[0]
    const range = Math.hypot(x - X, z - Z)
    if (range > far || range < near) continue
    let l = 0,
      a = 0
    for (let j = 0; j < p.length; j++) {
      const [u, v] = p[j],
        [b, c] = p[(j + 1) % p.length]
      const L = (b - u) ** 2 + (c - v) ** 2
      if (L > l) {
        a = Math.atan2(c - v, b - u)
        l = L
      }
    }
    if (l < (safe ? 49 : 21)) continue
    const c = Math.cos(a),
      s = Math.sin(a)
    let u = Infinity,
      v = Infinity,
      U = -Infinity,
      V = -Infinity
    for (const [x, z] of p) {
      const q = c * x + s * z,
        r = -s * x + c * z
      u = Math.min(q, u)
      v = Math.min(r, v)
      U = Math.max(q, U)
      V = Math.max(r, V)
    }
    const width = U - u,
      depth = V - v
    if (width * depth < 23 || width > 210 || depth > 180) continue
    const x0 = (c * (u + U) - s * (v + V)) * 0.5,
      z0 = (s * (u + U) + c * (v + V)) * 0.5
    const h = (rooflines[i] & 2047) * 0.1 || Math.min(18, Math.max(6, Math.sqrt(width * depth) * 0.786))
    const key = Math.floor(x / 340) * 10000 + Math.floor(z / 340)
    if (!batches.has(key)) batches.set(key, [])
    batches
      .get(key)
      .push([x0, relief(x0, z0) - 2.23 + h * 0.5, z0, -a, width * 0.92, h + 3.6, depth * 0.937, i])
  }
  const palette = [
    0xbaada3, 0xd9caae, 0xece1d0, 0xa38074, 0xa79d92, 0xb8a48d, 0xb3997e, 0x989797, 0xc8baac, 0xeaeadc,
  ]
  const material = new T.MeshLambertMaterial()
  for (const rows of batches.values()) {
    const mesh = new T.InstancedMesh(cube, material, rows.length)
    let j = 0
    for (const [x, y, z, a, w, h, d, i] of rows) {
      temp.position.set(x, y, z)
      temp.rotation.y = a
      temp.scale.set(w, h, d)
      temp.updateMatrix()
      mesh.setMatrixAt(j, temp.matrix)
      mesh.setColorAt(j++, col.set(palette[i % palette.length]))
    }
    mesh.computeBoundingSphere()
    root.add(mesh)
  }
  const n = mobile ? 66 : 151
  const land = new T.PlaneGeometry(far * 2, far * 2, n, n).rotateX(-Math.PI / 2)
  const vertices = land.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const x = X + vertices.getX(i),
      z = Z + vertices.getZ(i)
    vertices.setXYZ(i, x, relief(x, z) - 0.7, z)
  }
  land.computeVertexNormals()
  root.add(new T.Mesh(land, new T.MeshLambertMaterial({ color: 0x7d906c })))
  scene.add(root)
  return {
    root,
    far,
    dispose() {
      scene.remove(root)
      for (const mesh of root.children) {
        if (mesh.isInstancedMesh) mesh.dispose()
        else {
          mesh.geometry.dispose()
          mesh.material.dispose()
        }
      }
      material.dispose()
    },
  }
}
