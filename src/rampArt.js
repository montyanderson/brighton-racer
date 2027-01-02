import * as T from 'three'
import { canvas } from './art.js'
import { jumps, profile, width, run } from './jumps.js'

// Both the mesh and suspension use the same ramp profile. Keep the paint
// in one shared texture and a separate bounding sphere for each location.
let steel
function material() {
  if (steel) return steel
  const map = canvas(512, 1024, (g, w, h) => {
    g.fillStyle = '#354252'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < h; i += 8) {
      g.fillStyle = i % 128 ? '#52606c' : '#14212a'
      g.fillRect(0, i, w, i % 128 ? 2 : 6)
      g.fillStyle = '#1c2d36'
      g.fillRect(0, i + 2, w, 2)
    }
    for (let d of [-1, 1]) {
      g.save()
      if (d < 0) {
        g.translate(w, 0)
        g.scale(-1, 1)
      }
      g.fillStyle = '#171f25'
      g.fillRect(0, 0, 81, h)
      for (let i = -128; i < h; i += 128) {
        g.fillStyle = '#f4ac20'
        g.beginPath()
        g.moveTo(0, i + 54)
        g.lineTo(81, i)
        g.lineTo(81, i + 64)
        g.lineTo(0, i + 118)
        g.fill()
      }
      g.fillStyle = '#f6eac7'
      g.fillRect(81, 0, 6, h)
      for (let y = 13; y < h; y += 64) {
        g.fillStyle = '#142431'
        g.fillRect(92, y, 7, 7)
        g.fillStyle = '#d7e1df'
        g.fillRect(93, y, 5, 4)
      }
      g.restore()
    }
    for (let i = 0; i < 4; i++) {
      g.strokeStyle = i ? '#fff4d0' : '#ffb82c'
      g.lineWidth = 51
      g.beginPath()
      g.moveTo(126, i * 227 + 183)
      g.lineTo(w / 2, i * 227 + 80)
      g.lineTo(w - 126, i * 227 + 183)
      g.stroke()
    }
    g.fillStyle = '#ffce49'
    g.fillRect(0, 0, w, 10)
    g.fillRect(0, h - 15, w, 15)
  })
  return (steel = new T.MeshStandardMaterial({ map, metalness: 0.34, roughness: 0.54 }))
}

// Street jumps own a mesh. Roof jumps share the district's batches and
// are discarded with the building. Both use exactly the same tyre surface.
function meshRamp(j, grade, p, uv, idx, tint) {
  const point = (u, v) => {
    const x = j.x + j.c * u + j.s * v,
      z = j.z + j.s * u - j.c * v
    return [x, grade(x, z) + profile(j, u, v) + 0.017, z]
  }
  const offset = p.length / 3
  for (let v = -run; v <= run; v += 0.5) {
    for (const u of [-width, -1.65, 1.65, width]) {
      const n = p.length / 3
      p.push(...point(u, v))
      uv.push(u / (2 * width) + 0.5, 1 - Math.abs(v) / run)
      if (tint) tint.push(1, 1, 1)
      if (n >= offset + 4 && (n - offset) % 4) idx.push(n - 5, n - 4, n, n - 5, n, n - 1)
    }
  }
  return point
}

export function roofRamp(surf, j, level) {
  const { pos, uv, indices, tint } = surf.batch(material(), j.x, j.z)
  meshRamp(j, () => level, pos, uv, indices, tint)
}

export function buildJumps(scene, grade) {
  const mat = material()
  const studs = new T.MeshBasicMaterial({ color: 0xffca45 })
  const lamp = new T.BoxGeometry(0.086, 0.059, 0.39)
  for (const j of jumps) {
    const p = [],
      uv = [],
      idx = []
    const point = meshRamp(j, grade, p, uv, idx)
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    const m = new T.Mesh(geo, mat)
    m.name = j.name + ' jump'
    m.receiveShadow = m.castShadow = true
    scene.add(m)
    const lights = new T.InstancedMesh(lamp, studs, 20)
    const tmp = new T.Object3D()
    let i = 0
    for (const u of [-1.62, 1.62])
      for (let v = -9; v <= 9; v += 2) {
        tmp.position.set(...point(u, v))
        tmp.rotation.set(Math.atan((point(u, v + 0.2)[1] - point(u, v - 0.2)[1]) / 0.4), -j.angle, 0, 'YXZ')
        tmp.updateMatrix()
        lights.setMatrixAt(i++, tmp.matrix)
      }
    // The first uncoloured instance batch can arrive at speed. Prime
    // one set of studs for this shader shared by every ramp.
    if (j === jumps[0]) lights.userData.drivingEffect = true
    scene.add(lights)
  }
}
