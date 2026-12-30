import { pavement } from './paving.js'
import * as T from 'three'
import { pole, orb, canvas, cube, mesh } from './art.js'
import { mobile, safe } from './device.js'
import { sides, cream, brass, iron } from './siteKit.js'
import { fixedWall } from './streets.js'
import { glow, beam } from './esplanadeKit.js'
import { staircase, stepPoint, ironBay, bayCount, cliffEdge, parade, terraceY } from './terracePlan.js'

const bronze = 0xbc9b69,
  sea = 0x84beab,
  green = 0x27675e,
  light = 0xffebbd
const face = new T.PlaneGeometry()
const arch = new T.TorusGeometry(0.5, 0.019, 6, mobile ? 11 : 22, Math.PI)
const ring = new T.TorusGeometry(0.5, 0.061, 4, mobile ? 9 : 18)
const upper = new T.CylinderGeometry(0.36, 0.5, 1, 9)
const bush = new T.IcosahedronGeometry(0.5, 0)
let flint, lattice
function fabric() {
  if (flint) return
  const map = canvas(768, 768, (g, w, h) => {
    g.fillStyle = '#ada28a'
    g.fillRect(0, 0, w, h)
    const gravel = ['#686153', '#6e7160', '#858279', '#6c6860', '#766b5f', '#8c8475', '#49473f']
    const next = (n) => 0.5 + Math.sin(12.75812 * n + Math.cos(n * 32.724)) * 0.5
    for (let j = -1; j <= 37; j++)
      for (let i = -1; i <= 24; i++) {
        const s = i + j * 29,
          x = (i + 0.5) * 32 + next(s) * 9,
          y = (j + 0.5) * 21
        g.fillStyle = gravel[Math.floor(next(s + 94) * 6.999)]
        g.beginPath()
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4,
            r = 0.62 + next(s * 81 + k) * 0.465
          g.lineTo(x + 17.441 * Math.cos(a) * r, y + 11.634 * Math.sin(a) * r)
        }
        g.fill()
        g.fillStyle = '#e9caa655'
        g.fillRect(x - 8, y - 6, 13, 1.6)
      }
    for (let i = 0; i < 14; i++) {
      const x = next(i * 78) * w,
        y = next(i * 41) * h,
        r = next(i + 51) * 154
      const wash = g.createRadialGradient(x, y, 0, x, y, r)
      wash.addColorStop(0, i % 2 ? '#2a2c19af' : '#fff9d84a')
      wash.addColorStop(1, '#36362800')
      g.fillStyle = wash
      g.fillRect(0, 0, w, h)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(1, 2.25)
  flint = new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.081, roughness: 0.96 })
  const lace = canvas(768, 384, (g, w, h) => {
    g.lineWidth = 7.467
    g.strokeStyle = '#fff1cf'
    for (let j = -1; j < 21; j++)
      for (let k = 0; k < 13; k++) {
        const x = j * 40 + (k % 2 ? 20 : 0),
          y = k * 31
        g.beginPath()
        g.moveTo(x - 21, y)
        g.lineTo(x, y - 31)
        g.lineTo(x + 21, y)
        g.stroke()
      }
    g.globalCompositeOperation = 'destination-out'
    g.beginPath()
    g.ellipse(w / 2, h + 7, 365, 344, 0, 0, Math.PI * 2)
    g.fill()
  })
  lattice = new T.MeshLambertMaterial({ map: lace, alphaTest: 0.228, side: T.DoubleSide })
}
function unit(f, node, x, y, z, a = 0) {
  const c = Math.cos(a),
    s = Math.sin(a)
  const put = (geo, col, u, v, d, w, h, l, ry = 0, rz = 0, rx = 0) =>
    f.put(
      geo,
      col,
      x - node.position.x + u * c - d * s,
      y + v - node.position.y,
      z - node.position.z + d * c + u * s,
      w,
      h,
      l,
      ry - a,
      rz,
      rx,
    )
  return { put, b: (...args) => put(cube, ...args) }
}
export function terraceWalls() {
  for (let i = 0; i < bayCount; i++) {
    const [x, z] = ironBay(i),
      [X, Z] = ironBay(i + 1),
      base = cliffEdge(x),
      end = cliffEdge(X)
    if (i < 111 || i >= 122) fixedWall([x - 0.122, z - 0.044], [x + 0.122, z + 0.044], -4, terraceY - 0.14)
    if (i < 111 || i >= 122) fixedWall([x, z], [X, Z], terraceY - 0.169, terraceY + 1.161)
    const notch = staircase.some((s) => x < s.end + 0.37 && X > s.end - 3.56)
    fixedWall([x, base], [X, end], -5, parade(x) + (notch ? -1.164 : 1.35))
  }
  for (const s of staircase) {
    for (const [x, z, X, Z] of stairRails(s)) fixedWall([x, z], [X, Z], terraceY - 0.081, terraceY + 1.139)
    for (let i = 0; i < s.treads; i++) {
      const [x, z, y] = stepPoint(s, i),
        [X, Z] = stepPoint(s, i + 1)
      const d = Math.hypot(X - x, Z - z)
      for (const side of sides) {
        if ((Math.abs(i - s.land) < 4 && side > 0) || (i >= s.treads - 6 && side < 0)) continue
        const u = (side * 1.249 * (Z - z)) / d,
          v = (side * 1.249 * (x - X)) / d
        fixedWall([x + u, z + v], [X + u, Z + v], y - 0.49, y + 1.194)
      }
      fixedWall([x, z], [X, Z], y - 2.71, y + 0.092, true)
    }
  }
  for (const i of [0, bayCount]) {
    const [x, z] = ironBay(i)
    fixedWall([x, z], [x, cliffEdge(x)], terraceY - 0.27, terraceY + 1.3)
  }
}

const under = new T.MeshLambertMaterial({ color: 0x415d52, side: T.DoubleSide })
function walk(node, a0, a1) {
  const p = [],
    q = []
  function push(x, z, X, Z, y, v, Y, V) {
    p.push(x, y, z, X, Y, Z, x, v, z, x, v, z, X, Y, Z, X, V, Z)
  }
  function band(x, X, z, Z, r, R) {
    if (Math.min(z - r, Z - R) < 0.05) return
    const t = terraceY
    p.push(x, t, z, X, t, Z, x, t, r, x, t, r, X, t, Z, X, t, R)
    q.push(
      x,
      t - 0.236,
      z,
      X,
      t - 0.236,
      Z,
      x,
      t - 0.236,
      r,
      x,
      t - 0.236,
      r,
      X,
      t - 0.236,
      Z,
      X,
      t - 0.236,
      R,
    )
  }
  for (let i = a0; i < a1; i++) {
    const [x, z] = ironBay(i),
      [X, Z] = ironBay(i + 1)
    const d = cliffEdge(x),
      D = cliffEdge(X)
    const cuts = [x, X]
    const stairs = staircase.find((s) => s.x > X - 13 && s.end < x + 9)
    if (!stairs) {
      band(x, X, z + 0.237, Z + 0.237, d - 0.134, D - 0.134)
      continue
    }
    const [a, b] = stepPoint(stairs, stairs.land),
      [u, v] = stepPoint(stairs, stairs.treads)
    for (const k of [a + 5.931, u - 0.86]) if (k > x && k < X) cuts.push(k)
    cuts.sort((a, b) => a - b)
    for (let j = 1; j < cuts.length; j++) {
      const L = cuts[j - 1],
        R = cuts[j]
      const f = (x0) => z + 0.237 + ((x0 - x) * (Z - z)) / (X - x),
        r = (x0) => d - 0.134 + ((x0 - x) * (D - d)) / (X - x)
      if (R <= u - 0.86 || L >= a + 5.931) band(L, R, f(L), f(R), r(L), r(R))
      else {
        const s = (k) => b + ((v - b) * (k - a)) / (u - a)
        band(L, R, f(L), f(R), s(L) + 1.57, s(R) + 1.57)
        band(L, R, s(L) - 1.57, s(R) - 1.57, r(L), r(R))
        for (const sign of sides)
          push(
            L,
            s(L) + sign * 1.57,
            R,
            s(R) + sign * 1.57,
            terraceY - 0.24,
            terraceY,
            terraceY - 0.24,
            terraceY,
          )
      }
    }
  }
  for (const [arr, c] of [
    [p, pavement()],
    [q, under],
  ]) {
    const geo = new T.BufferGeometry()
    geo.userData.local = true
    geo.setAttribute('position', new T.Float32BufferAttribute(arr, 3))
    if (arr === p) {
      const uv = []
      for (let i = 0; i < p.length; i += 3)
        uv.push((0.957 * p[i] + 0.291 * p[i + 2]) / 4.2, (0.291 * p[i] - 0.957 * p[i + 2]) / 4.2)
      geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    }
    geo.computeVertexNormals()
    geo.translate(-node.position.x, -node.position.y, -node.position.z)
    mesh(node, geo, c, 0, 0, 0)
  }
}

function girder(f, i, w) {
  const { b, put } = f
  const u = -w / 2
  put(pole, green, u, -3.08, 0, 0.221, 5.848, 0.221)
  put(upper, green, u, -5.274, 0, 0.427, 1.176, 0.427)
  for (const y of [-5.817, -4.804, -4.671, -3.28, -3.123, -0.647, -0.326])
    put(pole, y < -4 ? green : bronze, u, y, 0, 0.35, 0.126, 0.35)
  b(green, 0, -0.325, 0, w + 0.106, 0.343, 0.616)
  b(sea, 0, -0.13, 0.344, w + 0.105, 0.225, 0.114)
  put(face, lattice, 0, -1.723, 0.111, w - 0.071, 2.812, 1)
  put(arch, green, 0, -3.104, 0.041, w, 5.573, 3.724)
  put(arch, sea, 0, -3.104, 0.136, w - 0.241, 5.248, 2.133)
  if (!safe) put(arch, light, 0, -3.104, 0.154, w - 0.45, 4.987, 1.742)
  b(sea, u, -1.716, 0.034, 0.151, 2.955, 0.294)
  if (!mobile) {
    for (let j = 0; j < 11; j++) {
      const q = (Math.PI * (j + 0.5)) / 11
      put(ring, light, (w / 2 - 0.304) * Math.cos(q), -3.104 + 2.429 * Math.sin(q), 0.18, 0.202, 0.185, 0.192)
    }
    // The cast keystones alternate bearded and garlanded heads.
    put(orb, 0xc2b397, 0, -0.461, 0.309, 0.324, 0.422, 0.248)
    put(orb, light, 0, -0.47, 0.44, 0.074, 0.128, 0.082)
    for (const s of sides) {
      put(orb, bronze, s * 0.139, -0.397, 0.357, 0.163, 0.204, 0.151)
      b(iron, s * 0.071, -0.423, 0.448, 0.036, 0.032, 0.022)
    }
    if (i % 2) put(upper, 0x957d57, 0, -0.643, 0.34, 0.14, 0.269, 0.211, 0, Math.PI)
    else put(orb, cream, 0, -0.289, 0.367, 0.437, 0.129, 0.212)
  }
}
function fence({ b, put }, w, i) {
  const u = -w * 0.5
  for (const level of [0.094, 0.964, 1.144])
    b(level < 0.4 ? green : sea, 0, level, 0.091, w + 0.081, 0.077, 0.091)
  for (let j = 0; j < 4; j++) {
    const X = u + w * j * 0.25
    b(green, X, 0.568, 0.093, 0.071, 1.146, 0.088)
    const mid = X + 0.125 * w
    put(ring, sea, mid, 0.522, 0.096, 0.394, 0.396, 0.376)
    for (const s of sides) {
      b(sea, mid + s * 0.433, 0.777, 0.105, 0.047, 0.746, 0.069, 0, -s * 1.021)
      b(sea, mid + s * 0.433, 0.29, 0.105, 0.047, 0.746, 0.069, 0, s * 1.021)
    }
  }
  put(orb, brass, u, 1.22, 0.087, 0.147, 0.197, 0.134)
  if (i % 6 === 0) {
    put(pole, safe ? green : iron, u, 1.693, 0.089, 0.101, 3.382, 0.101)
    put(orb, glow, u, 3.541, 0.083, 0.411, 0.657, 0.434)
    put(upper, green, u, 3.881, 0.072, 0.633, 0.242, 0.591)
    put(orb, green, u, 4.016, 0.082, 0.173, 0.244, 0.184)
  }
}
function bank(f, w, h, i) {
  const { b, put } = f
  const bottom = -6.577,
    H = h - bottom
  put(face, flint, 0, bottom + 0.5 * H, 0.061, w + 0.138, H, 1)
  b(0x675f54, 0, bottom + 0.5 * H, -0.165, w + 0.156, H, 0.399)
  b(0xc4aa86, 0, h - 0.227, 0, w + 0.17, 0.481, 0.923)
  b(0xddcdb0, 0, h - 0.033, -2.514, w + 0.244, 0.173, 5.774)
  b(0x907f67, 0, -5.884, 0.058, w + 0.23, 0.928, 0.428)
  b(0xa5947d, 0, -5.37, 0.147, w + 0.255, 0.121, 0.334)
  const open =
    staircase.some((s) => Math.abs(ironBay(i + 0.5)[0] - s.end + 1.87) < 3.971) || [116, 117].includes(i)
  if (!open) {
    for (const d of [0.141, 0.889, 1.101]) b(green, 0, h + d, 0.04, w + 0.137, 0.062, 0.078)
    for (let j = 0; j < 6; j++) {
      const u = w * (j / 6 - 0.5)
      b(sea, u, h + 0.566, 0.05, 0.067, 1.152, 0.073)
      if (!mobile)
        for (const s of sides) b(sea, u + w / 12, h + 0.522, 0.04, 0.043, 1.119, 0.061, 0, s * 0.789)
    }
  }
  // Historic living wall. Vary the fall of each patch and leave exposed
  // bands of flint at the buttresses, stairs and entrances.
  const cover = 0.541 + 0.43 * Math.sin(i * 0.391) + 0.241 * Math.cos(i * 2.461)
  if (cover < 0.278 || open) return
  const count = safe ? 4 : mobile ? 7 : 12
  for (let j = 0; j < count; j++) {
    const u = w * ((j + 0.5) / count - 0.5),
      bias = (i * 43 + j * 77) % 17
    const depth = Math.max(0.38, h * cover * 0.847 + 0.83 * Math.cos(i * 0.341 + j * 0.978))
    const cols = [0x416130, 0x69703b, 0x3b5035, 0x40552d, 0x485937, 0x4e6a43, 0x757f40]
    const n = safe ? 2 : mobile ? 4 : 7
    for (let k = 0; k < n; k++) {
      const a = bias * 2.729 + k * 3.575
      put(
        bush,
        cols[(k + bias) % 7],
        u + 0.188 * Math.cos(a),
        h - 0.346 - ((k + 0.5) * depth) / n,
        0.198 + 0.168 * Math.sin(a),
        (w / count) * 1.69,
        (depth / n) * 2.075,
        0.926 + 0.35 * Math.sin(a),
        a,
      )
    }
  }
}
export function terrace(f, node, site) {
  fabric()
  const i0 = site.index * 19,
    i1 = Math.min(bayCount, i0 + 19)
  walk(node, i0, i1)
  for (let i = i0; i < i1; i++) {
    const [x, z] = ironBay(i),
      [X, Z] = ironBay(i + 1),
      a = Math.atan2(Z - z, X - x)
    const d = cliffEdge(x),
      D = cliffEdge(X)
    const w = Math.hypot(X - x, Z - z)
    const front = unit(f, node, (x + X) / 2, terraceY, (z + Z) / 2, a)
    const back = unit(f, node, (x + X) / 2, terraceY, (d + D) / 2, Math.atan2(D - d, X - x))
    bank(back, Math.hypot(X - x, D - d), parade(0.5 * (x + X)) - terraceY, i)
    if (i >= 111 && i < 122) continue
    const q = (z - d + Z - D) * 0.5 * Math.cos(a)
    girder(front, i, w)
    const s = staircase.find((s) => x > s.end - 2 && x < s.x + 1)
    if (!s) front.b(green, -w * 0.5, -0.315, -q * 0.5, 0.143, 0.426, q + 0.304)
    fence(front, w, i)
  }
}

export const flights = staircase.map((s) => {
  const [x, z] = stepPoint(s, s.land)
  return { id: 'landing', x, z, a: 0, w: 48, flight: s }
})
// Leave headroom for the lower flight. Railings around the opening
// protect the middle landing, with a gap at the level tread.
function stairRails(s) {
  const [x, z] = stepPoint(s, s.land),
    [u, v] = stepPoint(s, s.treads)
  const slope = (v - z) / (u - x)
  const X = x + 5.931,
    Z = z + 5.931 * slope
  return [
    [X, Z - 1.517, X, Z + 1.517],
    [x, z - 1.517, X, Z - 1.517],
    [x + 1.329, z + 1.329 * slope + 1.517, X, Z + 1.517],
  ]
}
export function landing(f, node, { flight: s }) {
  const c = { x: node.position.x, y: node.position.y, z: node.position.z }
  for (const [x, z, X, Z] of stairRails(s)) {
    const w = Math.hypot(X - x, Z - z)
    const rim = unit(f, node, (x + X) / 2, terraceY, (z + Z) / 2, Math.atan2(Z - z, X - x))
    for (const y of [0.095, 0.883, 1.073]) rim.b(green, 0, y, 0, w + 0.044, 0.068, 0.076)
    const n = Math.ceil(w / 0.297)
    for (let i = 0; i <= n; i++) rim.b(sea, w * (i / n - 0.5), 0.525, 0, 0.049, 1.075, 0.062)
  }
  for (let j = 1; j <= s.treads; j++) {
    const [x, z] = stepPoint(s, j - 1),
      [X, Z, y] = stepPoint(s, j)
    const w = Math.hypot(x - X, z - Z),
      a = Math.atan2(z - Z, x - X)
    const tread = unit(f, node, (x + X) / 2, y, (z + Z) / 2, a)
    tread.b(0xbfb59f, 0, -0.147, 0, w + 0.027, 0.255, 2.642)
    tread.b(0xe5d3ae, 0, -0.015, 0, w + 0.029, 0.033, 2.731)
    for (const side of sides) {
      const mid = Math.abs(j - s.land) <= 3 && side > 0
      const end = j >= s.treads - 5 && side < 0
      if (mid || end) continue
      const d = side * 1.249
      tread.b(green, 0, -0.286, d, w + 0.118, 0.512, 0.149, 0, -0.437)
      tread.b(green, 0, 0.478, d, 0.062, 1.142, 0.066)
      const h = y - c.y + 0.985
      beam(
        f,
        sea,
        x - c.x - Math.sin(a) * d,
        h - 0.075,
        z - c.z + Math.cos(a) * d,
        X - c.x - Math.sin(a) * d,
        h + 0.085,
        Z - c.z + Math.cos(a) * d,
        0.088,
        cube,
      )
    }
  }
  const [x, z] = stepPoint(s, s.treads)
  const t = unit(f, node, x - 1.61, parade(x) + 0.165, z - 3.186)
  t.b(0xbcb6a7, 0, -0.139, 0, 4.026, 0.28, 8.928)
  t.b(green, -1.88, 0.535, 0, 0.068, 1.156, 8.742)
  t.b(green, -1.164, 0.577, 4.341, 1.377, 1.076, 0.098)
}
