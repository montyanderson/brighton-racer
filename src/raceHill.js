import * as T from 'three'
import { canvas, pole, cube, orb } from './art.js'
import { relief, drape } from './grade.js'
import { wall } from './streets.js'
import { beam, board, white } from './esplanadeKit.js'
import { panel } from './curtainWall.js'
import { railLine, crossing, openRail } from './turfPlan.js'
import { safe, mobile } from './device.js'
import { sides } from './siteKit.js'

const green = 0x235943,
  navy = 0x122b3c
let strip
function sward() {
  if (strip) return strip
  let seed = 9192
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const map = canvas(1024, 1024, (g, w, h) => {
    g.fillStyle = '#779447'
    g.fillRect(0, 0, w, h)
    for (let j = 0; j < 8; j++) {
      g.fillStyle = j % 2 ? '#c4c5772d' : '#364e3917'
      g.fillRect((j * w) / 8, 0, w / 8, h)
      for (let i = 0; i < 2; i++) {
        let x = ((j + (i ? 0.904 : 0.098)) * w) / 8
        g.fillStyle = '#26392a10'
        g.fillRect(x, 0, 6, h)
        g.fillStyle = '#f8eaa417'
        g.fillRect(x - 1, 0, 2, h)
      }
    }
    const haze = g.createLinearGradient(0, 0, w, 0)
    haze.addColorStop(0, '#172b29a5')
    haze.addColorStop(0.062, '#263f2700')
    haze.addColorStop(0.928, '#263f2700')
    haze.addColorStop(1, '#172b29b2')
    g.fillStyle = haze
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < (safe ? 220 : 615); i++) {
      const x = random() * w,
        y = random() * h,
        r = 6 + random() * 74
      const stain = g.createRadialGradient(x, y, 0, x, y, r)
      stain.addColorStop(0, random() > 0.5 ? '#d3bc7349' : '#16391f37')
      stain.addColorStop(1, '#a09c4100')
      g.fillStyle = stain
      g.fillRect(x - r, y - r, r * 2, r * 2)
    }
    const straws = ['#a6954b78', '#e9da823f', '#253b2480', '#e1f1945a', '#33502b99']
    for (const tint of straws) {
      g.fillStyle = tint
      for (let i = 0; i < (mobile ? 7204 : 42332); i++) {
        const x = random() * w,
          y = random() * h
        const d = 0.85 + random() * 2.7
        g.fillRect(x, y, d * 0.48, d)
      }
    }
    // Shallow divots, with the darker torn edge at the back.
    for (let j = 0; j < 375; j++) {
      const x = 42 + random() * (w - 84),
        y = random() * h
      g.fillStyle = '#523c2278'
      g.fillRect(x, y, 2 + random() * 5, 2 + random() * 2)
      g.fillStyle = '#aa9e5bba'
      g.fillRect(x - 1, y + 2, 4, 2)
    }
  })
  map.wrapT = T.RepeatWrapping
  strip = new T.MeshLambertMaterial({ map })
  return strip
}

export function runningWalls() {
  for (let i = 0; i < railLine.length - 1; i++) {
    const p = railLine[i],
      q = railLine[i + 1]
    for (const side of sides) {
      if (openRail(p.distance, side)) continue
      const edge = side > 0 ? 'right' : 'left'
      wall(p[edge], q[edge], 1.31)
    }
  }
}
function railPost(f, p, side, node, post) {
  const [x, z] = side > 0 ? p.right : p.left
  const X = x - node.position.x,
    Z = z - node.position.z,
    y = relief(x, z) - node.position.y + 0.15
  if (post) {
    const c = p.c * side,
      s = p.s * side
    f.put(pole, white, X + c * 0.17, y + 0.44, Z + s * 0.17, 0.088, 1.11, 0.088)
    beam(f, white, X + c * 0.17, y + 0.89, Z + s * 0.17, X, y + 1.14, Z, 0.079)
    if (!mobile)
      beam(f, 0xd3dbce, X + c * 0.17, y + 0.71, Z + s * 0.17, X + c * 0.69, y - 0.049, Z + s * 0.69, 0.053)
  }
  return [X, y + 1.158, Z]
}
function monument(f, p, node) {
  const win = p.distance === 0
  const remaining = Math.round(-p.distance / 201.168)
  if (!win && (remaining <= 0 || remaining > 12 || Math.abs(remaining * 201.168 + p.distance) > 2)) return
  for (const side of sides) {
    const reach = (p.w + 0.578) * side
    const x = p.x + p.c * reach,
      z = p.z + p.s * reach
    const u = x - node.position.x,
      v = z - node.position.z,
      h = relief(x, z) - node.position.y + 0.14
    const angle = -p.a
    f.put(pole, white, u, h + 1.99, v, 0.153, 4.22, 0.153)
    for (let k = 0; k < 3; k++)
      f.put(pole, win ? green : 0xb93928, u, h + 1.07 + k * 0.779, v, 0.17, 0.375, 0.17)
    if (win) {
      f.b(navy, u, h + 2.62, v, 0.435, 4.15, 0.258, angle)
      for (const s of sides)
        f.b(white, u + s * p.c * 0.189, h + 2.6, v + s * p.s * 0.189, 0.091, 4.2, 0.299, angle)
      f.put(orb, white, u, h + 5.04, v, 1.15, 1.15, 0.295, angle)
      f.put(orb, 0xc73326, u, h + 5.04, v, 0.797, 0.797, 0.34, angle)
      f.put(pole, navy, u, h + 6.2, v, 0.064, 1.68, 0.064)
      f.b(green, u + p.c * 0.67 * side, h + 6.6, v + p.s * 0.67 * side, 1.343, 0.681, 0.042, angle)
      f.b(white, u + p.c * 0.67 * side, h + 6.6, v + p.s * 0.67 * side, 1.346, 0.077, 0.046, angle)
      const u1 = u + p.c * side * 1.38,
        v1 = v + p.s * side * 1.38
      f.b(navy, u1, h + 2.234, v1, 2.28, 0.955, 0.145, angle)
      panel(
        f,
        board('FINISH', '#122b3c', '#f6eddc', 'bold 80px Arial', 368),
        u1 - p.s * 0.08,
        h + 2.234,
        v1 + p.c * 0.08,
        2.18,
        0.736,
        angle,
      )
    } else {
      f.b(white, u, h + 3.533, v, 1.046, 1.34, 0.125, angle)
      panel(
        f,
        board(String(remaining), '#fcf8e7', '#1a3042', 'bold 107px Arial', 111),
        u - p.s * 0.07,
        h + 3.533,
        v + p.c * 0.07,
        0.97,
        1.292,
        angle,
      )
    }
  }
}
// Clip each convex panel at every surveyed terrain diagonal. Interpolating
// across both local tangents keeps the mowing lines joined through bends.
export function runningRail(f, node, { first, last }) {
  const pos = [],
    uv = [],
    indices = []
  const { x: X, y: Y, z: Z } = node.position
  for (let i = first; i < last; i++) {
    const p = railLine[i],
      q = railLine[i + 1]
    if (crossing(p.distance)) continue
    for (const part of drape([p.left, p.right, q.right, q.left])) {
      if (!part || part.length < 3) continue
      const base = pos.length / 3
      for (const [x, z] of part) {
        const u = x - p.x,
          v = z - p.z
        const a = u * p.s - v * p.c,
          b = (x - q.x) * q.s - (z - q.z) * q.c
        const t = a / (a - b)
        const s0 = (u * p.c + v * p.s) / p.w,
          s1 = ((x - q.x) * q.c + (z - q.z) * q.s) / q.w
        pos.push(x - X, relief(x, z) + 0.153 - Y, z - Z)
        uv.push(0.5 + 0.5 * (s0 + (s1 - s0) * t), (i + t) / 5)
      }
      for (let k = 1; k < part.length - 1; k++) indices.push(base, base + k, base + k + 1)
    }
    for (const side of sides) {
      if (openRail(p.distance, side)) continue
      const a = railPost(f, p, side, node, true),
        b = railPost(f, q, side, node, openRail(q.distance, side) || i === railLine.length - 2)
      beam(f, white, ...a, ...b, 0.122, safe ? cube : pole)
      if (!safe) beam(f, 0xe8e5d6, a[0], a[1] - 0.273, a[2], b[0], b[1] - 0.273, b[2], 0.071, cube)
    }
    monument(f, p, node)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  geo.userData.local = true
  const grass = new T.Mesh(geo, sward())
  grass.receiveShadow = true
  node.add(grass)
}
