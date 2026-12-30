import { borePlan, lineBores } from './marinaTunnels.js'
import * as T from 'three'
import { scenery, pole, label } from './art.js'
import { fixedWall, nearest } from './streets.js'
import { mobile, safe } from './device.js'
import { lantern } from './illumination.js'
import { relief } from './grade.js'
import { bridges } from './viaductPlan.js'

const right = (n, v) => [n.x + n.nx * v, n.z + n.nz * v]
const elevated = (n) => n.y - n.base
const harbour = (p) => p.id < 20 || p.name === 'Marina Way'
const shade = new T.MeshBasicMaterial({
  color: 0x101629,
  transparent: true,
  opacity: 0.31,
  depthWrite: false,
  side: T.DoubleSide,
  polygonOffset: true,
  polygonOffsetFactor: -1,
})

// A barrier follows the curving outside edge. Leave the merge clear where
// two decks diverge, including the high branch into the marina car park.
function gap(path, r, sign) {
  const d = r.a.d
  if (path.id === 330673951 && d < 26) return true
  if (path.id === 14) return sign === 1 ? d < 3.43 : d < 23
  if (d < 8 || r.b.d > path.length - 8) return true
  if (path.id === 330673951 && r.a.z > 1388 && r.a.z < 1408 && sign === 1) return true
  if (path.id === 11 && sign === -1 && r.a.x > 2146 && r.a.x < 2169) return true
  if (path.id === 11 && sign === 1 && r.a.x < 1947) return true
  if (path.id === 13 && d > path.length - 21) return true
  if (path.id === 12 && (d < 19 || r.a.x < 1949)) return true
  if (path.id === 5051843 && sign === 1 && d < 104) return true
  if (path.id === 26549711 && sign === -1 && r.a.x > -1549 && r.a.x < -1448) return true
  const [x, z] = right(r.a, sign * path.half)
  const road = nearest(x, z, true)
  if (road.distance < road.width * 0.5 + 0.72 && road.name !== path.name && elevated(r.a) < 1.3) return true
  return false
}

function plan(path) {
  let nextLamp = 10,
    nextPier = 15
  const coast = harbour(path)
  path.centre = path.nodes[Math.floor(path.nodes.length / 2)]
  path.range = Math.max(...path.nodes.map((n) => Math.hypot(n.x - path.centre.x, n.z - path.centre.z)))
  for (const r of path.segments) {
    const { a, b } = r
    const d = a.d,
      h = elevated(a)
    r.edges = []
    if (h < 0.29 && elevated(b) < 0.29) continue
    for (const side of [-1, 1]) {
      if (gap(path, r, side)) continue
      r.edges.push(side)
      fixedWall(
        right(a, side * (path.half + 0.14)),
        right(b, side * (path.half + 0.14)),
        Math.min(a.y, b.y) - 1.05,
        Math.max(a.y, b.y) + 1.05,
      )
    }
    if (
      r.edges.length &&
      d >= nextLamp &&
      path.id !== 14 &&
      !(path.id === 12 && d < 34) &&
      !(path.id === 330673949 && d > path.length - 22)
    ) {
      const side = r.edges.includes(1) ? 1 : -1
      r.lamp = side
      const [x, z] = right(a, side * (path.half - 1.12))
      lantern(x, z, a.y, 6.48)
      nextLamp = d + (coast ? 29 : 36)
    }
    if (h > 3 && d > nextPier && path.id !== 11 && path.id !== 12 && path.id !== 13) {
      // Keep the road under the span and the railway clear. Carry the
      // long marina beams on pairs of narrow, flared concrete columns.
      const width = path.half * 0.58
      let clear = coast
      if (!coast) clear = path.name === 'Brighton & Hove Bypass' && h < 4.15
      for (const side of [-1, 1]) {
        const [x, z] = right(a, side * width)
        const road = nearest(x, z, true)
        if (road.name !== path.name && road.distance < road.width * 0.5 + 1.49) clear = false
      }
      if (clear) {
        r.pier = width
        for (const side of [-1, 1]) {
          const [x, z] = right(a, side * width)
          fixedWall(
            [x - r.c * 0.42, z - r.s * 0.42],
            [x + r.c * 0.42, z + r.s * 0.42],
            relief(x, z) - 0.6,
            a.y - 1.05,
          )
          fixedWall(
            [x - r.s * 0.44, z + r.c * 0.44],
            [x + r.s * 0.44, z - r.c * 0.44],
            relief(x, z) - 0.6,
            a.y - 1.05,
          )
        }
        nextPier = d + (coast ? 22.4 : 35)
      }
    }
  }
}

// The approach splits high above the lower outbound route. These signs
// also work in free roam without course gates or an active map route.
let marinaSign, roofSign
function gantry(path, b) {
  const p = path.nodes.find((n) => n.z >= 1372.1)
  const yaw = Math.atan2(p.nz, -p.nx)
  const at = (m, d, y, w, h, depth, t = 0) =>
    b(m, p.x - p.nx * d + p.nz * t, p.y + y, p.z - p.nz * d - p.nx * t, w, h, depth, yaw)
  const steel = 0x65737b
  for (const s of [-1, 1]) {
    at(steel, 3.82 * s, 2.925, 0.146, 5.85, 0.22)
    at(0x454e52, 3.82 * s, 0.72, 0.259, 1.44, 0.318)
  }
  marinaSign ??= label('↖  Marina', '#135980', '#fff', 'bold 82px Arial', 516, 144)
  roofSign ??= label('P  Roof  ↗', '#135980', '#fff', 'bold 82px Arial', 516, 144)
  at(steel, 0, 5.19, 7.82, 0.206, 0.269)
  at(steel, 0, 5.94, 7.82, 0.146, 0.248)
  for (const s of [-1, 1]) {
    at(0xe5ecec, s * 1.853, 5.51, 3.56, 1.076, 0.207, -0.217)
    at(s > 0 ? marinaSign : roofSign, s * 1.853, 5.51, 3.46, 0.975, 0.043, -0.34)
  }
}
function assemble(path, tarmac) {
  const root = new T.Group()
  const { b, put, finish } = scenery(root, true)
  const coast = harbour(path),
    half = path.half
  const metal = coast ? 0x7796a1 : 0x758185
  const concrete = coast ? 0xb7b4a9 : 0x9b9d97
  const pavement = [],
    uv = [],
    faces = [],
    under = [],
    shadows = []
  for (const n of path.nodes) {
    for (const s of [-1, 0, 1]) {
      const [x, z] = right(n, half * s)
      const ground = relief(x, z)
      const top = n.y + Math.max(0, ground + 0.17 - n.y)
      pavement.push(x, top, z)
      uv.push(x / 2110, z / 2110)
      under.push(x, ground + 0.132, z)
    }
  }
  for (const [i, r] of path.segments.entries()) {
    const k = i * 3
    const { a } = r
    const end = r.b
    const low = Math.min(elevated(a), elevated(end))
    const high = Math.max(elevated(a), elevated(end))
    if (high < 0.047) continue
    for (let j = k; j <= k + 1; j++) {
      faces.push(j, j + 1, j + 3, j + 1, j + 4, j + 3)
      if (low > 1.6) shadows.push(j, j + 1, j + 3, j + 1, j + 4, j + 3)
    }
    const yaw = -Math.atan2(r.s, r.c),
      tilt = Math.atan2(end.y - a.y, r.length)
    const midX = (a.x + end.x) * 0.5,
      midZ = (a.z + end.z) * 0.5,
      midY = (a.y + end.y) * 0.5
    const slab = (col, level, h, w) =>
      b(col, midX, midY + level, midZ, r.length / Math.cos(tilt) + 0.061, h, w, yaw, tilt)
    function line(col, offset, y, w, h) {
      const [x, z] = right(a, offset),
        [X, Z] = right(end, offset)
      const L = Math.hypot(X - x, Z - z)
      b(
        col,
        (x + X) / 2,
        midY + y,
        (z + Z) / 2,
        Math.hypot(L, end.y - a.y) + 0.051,
        h,
        w,
        -Math.atan2(Z - z, X - x),
        Math.atan2(end.y - a.y, L),
      )
    }
    if (low > 0.2) {
      slab(0x77776f, -0.29, 0.48, half * 2 + 0.29)
      if (low > 1.55) {
        slab(0x57595a, -0.59, 0.29, half * 1.52)
        if (!safe) for (const s of [-1, 1]) line(concrete, s * (half - 0.43), -0.48, 0.33, 0.52)
      }
    }
    if (high > 0.19) {
      for (const s of r.edges) {
        const side = s * half
        line(concrete, side + s * 0.13, 0.102, 0.36, 0.308)
        line(0x575655, side + s * 0.25, -0.22, 0.13, 0.26)
        line(metal, side + s * 0.13, 1.01, 0.12, 0.128)
        line(0xd5d1bd, side - s * 0.334, 0.016, 0.104, 0.018)
        if (!safe) {
          line(0x8c9590, side + s * 0.13, 0.62, 0.061, 0.074)
          line(0xb4b9ad, side + s * 0.13, 0.79, 0.048, 0.051)
        }
        const count = Math.ceil(r.length / (safe ? 3.25 : 1.86))
        for (let j = 0; j < count; j++) {
          const t = j / count,
            x = a.x + t * (end.x - a.x),
            z = a.z + t * (end.z - a.z)
          const v = side + s * 0.13
          b(
            metal,
            x - r.s * v,
            a.y + t * (end.y - a.y) + 0.61,
            z + r.c * v,
            0.08,
            0.851,
            0.087,
            yaw,
            0,
            0,
            false,
          )
        }
      }
      if ((!path.oneway || half >= 3.63) && Math.floor(end.d / 6) > Math.floor(a.d / 6)) {
        const len = Math.min(1.85, r.length + 0.2)
        b(0xe4dfcd, midX, midY + 0.024, midZ, len, 0.025, 0.122, yaw, tilt)
        if (!safe) b(0xf3ead2, a.x, a.y + 0.036, a.z, 0.125, 0.07, 0.104, yaw, 0, 0, false)
      }
    }
    if (r.lamp) {
      const s = r.lamp
      const [x, z] = right(a, s * (half + 0.15))
      const arm = (col, y, k, w, h, l) => b(col, x + r.s * k * s, a.y + y, z - r.c * k * s, w, h, l, yaw)
      put(pole, 0x58676f, x, a.y + 3.31, z, 0.14, 6.61, 0.14)
      arm(0x343e41, 0.49, 0, 0.22, 1, 0.22)
      arm(metal, 6.6, 0.54, 0.108, 0.098, 1.14)
      arm(0x3a474e, 6.57, 1.28, 0.38, 0.174, 0.74)
      arm(0xfff1bd, 6.47, 1.28, 0.31, 0.062, 0.64)
    }
    if (r.pier) {
      b(concrete, a.x, a.y - 0.95, a.z, 1.14, 0.56, 2 * half - 0.3, yaw)
      for (const s of [-1, 1]) {
        const [x, z] = right(a, r.pier * s)
        const base = relief(x, z) - 0.33,
          height = a.y - base
        b(0x9d9f96, x, base + (height - 1.12) * 0.5, z, 0.98, height - 1.12, 1.19, yaw)
        b(0x817c70, x, base + 0.47, z, 1.43, 0.94, 1.62, yaw)
        b(concrete, x, a.y - 1.33, z, 1.23, 0.41, 1.91, yaw)
      }
    }
  }
  function strip(xyz, ids, mat, top) {
    if (!ids.length) return
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    g.setIndex(ids)
    if (top) {
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      g.computeVertexNormals()
    }
    const mesh = new T.Mesh(g, mat)
    mesh.receiveShadow = mesh.castShadow = top
    root.add(mesh)
  }
  if (path.id === 11) lineBores(b)
  if (path.id === 330673951) gantry(path, b)
  strip(pavement, faces, tarmac, true)
  strip(under, shadows, shade, false)
  finish()
  return root
}

export function flyovers(scene, tarmac) {
  const active = new Map()
  bridges.forEach(plan)
  borePlan()
  let lastX = Infinity,
    lastZ = Infinity
  return (p) => {
    if (Math.abs(lastX - p.x) < 25 && Math.abs(lastZ - p.z) < 25) return
    lastX = p.x
    lastZ = p.z
    for (const path of bridges) {
      const gap = Math.hypot(path.centre.x - p.x, path.centre.z - p.z) - path.range
      const range = mobile ? 345 : 780
      const root = active.get(path)
      if (!root && gap < range) {
        const group = assemble(path, tarmac)
        scene.add(group)
        active.set(path, group)
      } else if (root && gap > range + 85) {
        root.removeFromParent()
        for (const o of root.children) {
          if (o.isInstancedMesh) o.dispose()
          else o.geometry.dispose()
        }
        active.delete(path)
      }
    }
  }
}
