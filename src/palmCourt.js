import * as T from 'three'
import { brandLabel, paintMark } from './frontage.js'
import { canvas, tau } from './art.js'
import { mobile } from './device.js'
import { lantern, illuminated } from './illumination.js'
import { deckLevel } from './palacePlan.js'
import { palmOutline as outline, roomCentre as mid } from './palmPlan.js'
import { pierPoint } from './pierPlan.js'
import {
  pierKit,
  gold,
  porcelain,
  light,
  cap,
  lamps,
  ring,
  eight,
  taper,
  windowPane,
  shadow,
  lettering,
  enclose,
  fence,
} from './pierKit.js'

const driftwood = 0xcaa27e,
  chalk = 0xf9f6ec,
  iron = 0x564f4e,
  slate = 0x374451,
  putty = 0xd4cabc
const bronze = 0xb56f48,
  berry = 0x9e4943,
  oak = 0x90634a,
  leaf = 0x356e43
const north = 264.625,
  south = 311.425,
  X = -1.342,
  Z = 286.034
const circle = (j, r) => [
  X + r * Math.cos(((j + 0.5) * Math.PI) / 4),
  Z + r * Math.sin(((j + 0.5) * Math.PI) / 4),
]
const outer = [
  [X - 3.762, Z - 3.762],
  [mid, 279.63],
  [X + 3.762, Z - 3.762],
  [X + 3.762, Z + 3.762],
  [mid, 293.511],
  [X - 3.762, Z + 3.762],
]
const northRidge = [mid, 270.136],
  southRidge = [mid, 305.785]
// A hip runs down to each change of direction, with a pair of
// intersecting ridges around the lantern on OSM 1162255152.
const ridge = [
  outer[0],
  outer[0],
  outer[0],
  outer[1],
  northRidge,
  northRidge,
  northRidge,
  outer[1],
  outer[2],
  outer[2],
  outer[3],
  outer[3],
  outer[4],
  southRidge,
  southRidge,
  southRidge,
  southRidge,
  outer[4],
  outer[5],
  outer[5],
  outer[5],
  outer[0],
]
const height = (p) => (p === northRidge || p === southRidge ? 5.114 : 5.486)
function roofing(kit, fine) {
  const triangles = []
  const add = ([x, z], y) => triangles.push(x - X, y, z - Z)
  const pitch = (a, b, c, d) => {
    add(a, 3.154)
    add(b, 3.154)
    add(c, height(c))
    if (c !== d) {
      add(c, height(c))
      add(d, height(d))
      add(a, 3.154)
    }
  }
  for (let i = 0; i < outline.length - 1; i++) {
    const p = outline[i],
      q = outline[i + 1],
      r = ridge[i],
      s = ridge[i + 1]
    pitch(p, q, s, r)
    const sections = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.454))
    for (let j = 0; j < sections; j++) {
      const t = j / sections
      const A = [p[0] + (q[0] - p[0]) * t, 3.191, p[1] + (q[1] - p[1]) * t]
      const B = [
        r[0] + t * (s[0] - r[0]),
        height(r) * (1 - t) + t * height(s) + 0.041,
        r[1] + t * (s[1] - r[1]),
      ]
      kit.beam(j ? 0x78858f : 0x525d68, A, B, j ? 0.068 : 0.115)
      if (!(j % 2)) fine.beam(chalk, [A[0], A[1] - 0.244, A[2]], [B[0], B[1] - 0.219, B[2]], 0.109)
    }
    if (r !== s) kit.beam(0x829095, [r[0], height(r), r[1]], [s[0], height(s), s[1]], 0.172)
  }
  // An oculus cut clear to the octagonal dome by joining two rings.
  const rim = Array.from({ length: 8 }, (_, i) => circle(i + 4, 4.073))
  const join = (a, b, c) => {
    for (const v of [a, b, c]) add(v, 5.486)
  }
  join(outer[0], rim[0], rim[1])
  join(outer[0], rim[1], outer[1])
  join(outer[1], rim[1], rim[2])
  join(outer[1], rim[2], outer[2])
  join(outer[2], rim[2], rim[3])
  join(outer[2], rim[3], rim[4])
  join(outer[2], rim[4], outer[3])
  join(outer[3], rim[4], rim[5])
  join(outer[3], rim[5], outer[4])
  join(outer[4], rim[5], rim[6])
  join(outer[4], rim[6], outer[5])
  join(outer[5], rim[6], rim[7])
  join(outer[5], rim[7], rim[0])
  join(outer[5], rim[0], outer[0])
  const roof = new T.BufferGeometry()
  roof.setAttribute('position', new T.Float32BufferAttribute(triangles, 3))
  roof.computeVertexNormals()
  for (const offset of [0, -0.148])
    kit.form(
      roof,
      new T.MeshLambertMaterial({ color: offset ? chalk : 0xa2aeb3, side: T.DoubleSide }),
      X,
      offset,
      Z,
    )
  const dome = new T.SphereGeometry(0.5, 8, 11, Math.PI / 8, tau, 0, Math.PI / 2)
  for (const offset of [0, -0.149])
    kit.form(
      dome,
      new T.MeshLambertMaterial({ color: offset ? 0xc8e0e2 : 0x97abac, side: T.DoubleSide }),
      X,
      5.84 + offset,
      Z,
      8.174,
      4.681,
      8.174,
    )
  for (let j = 0; j < 8; j++) {
    const [x, z] = circle(j, 4.076),
      [u, v] = circle(j + 1, 4.076)
    const pt = (n) => [X + (x - X) * Math.cos(n), 5.84 + 2.356 * Math.sin(n), Z + (z - Z) * Math.cos(n)]
    kit.beam(0x607278, [x, 5.617, z], [u, 5.617, v], 0.637, 0.215)
    kit.beam(porcelain, [x, 5.956, z], [u, 5.956, v], 0.096, 0.341)
    for (let k = 0; k < 8; k++) kit.beam(0x596a72, pt((k * tau) / 32), pt(((k + 1) * tau) / 32), 0.082)
    fine.beam(chalk, [x, 5.373, z], [X, 7.847, Z], 0.108)
  }
  kit.form(eight, 0x67737b, X, 8.271, Z, 0.978, 0.251, 0.978)
  kit.post(gold, X, 8.863, Z, 0.116, 1.183)
  kit.globe(gold, X, 9.494, Z, 0.199)
  for (let v = 270.137; v <= 306; v += 5.047) {
    if (Math.abs(v - Z) < 6) continue
    fine.b(chalk, mid, 3.098, v, 10.742, 0.141, 0.183)
    for (const t of [-1, 1]) {
      fine.beam(chalk, [mid, 4.931, v], [mid + 5.26 * t, 3.051, v], 0.145)
      fine.beam(chalk, [mid, 4.864, v], [mid + 3.164 * t, 3.105, v], 0.093)
      fine.b(chalk, mid + t * 2.11, 3.637, v, 0.099, 1.124, 0.13)
    }
    fine.post(slate, mid, 3.987, v, 0.05, 1.876)
  }
}
function floor(kit) {
  const shape = new T.Shape(outline.map(([x, z]) => new T.Vector2(x - X, Z - z)))
  const plane = new T.ShapeGeometry(shape).rotateX(-Math.PI / 2)
  const map = canvas(512, 512, (g) => {
    for (let j = 0; j < 8; j++) {
      const y = j * 64
      g.fillStyle = j % 2 ? '#a98163' : '#b18a6e'
      g.fillRect(0, y, 512, 64)
      g.fillStyle = '#493535'
      g.fillRect(0, y, 512, 2)
      g.fillRect((j * 191) % 512, y, 2, 64)
      g.fillStyle = '#ffffee26'
      for (let i = 0; i < 95; i++)
        g.fillRect((j * 7 + i * 41) % 512, y + 3 + ((i * i * 17 + j) % 61), 51 + (i % 22), 1)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(0.545, 0.545)
  kit.form(plane, illuminated(new T.MeshLambertMaterial({ map })), X, 0.022, Z)
}

function windows(k, fine, [x, z], [u, v]) {
  const a = Math.atan2(v - z, u - x)
  const w = Math.hypot(u - x, v - z)
  const m = k.front((x + u) / 2, (z + v) / 2, a)
  const f = fine.front((x + u) / 2, (z + v) / 2, a)
  const n = Math.max(1, Math.round(w / 1.932)),
    r = w / n
  fence([x, z], [u, v], 3.092)
  m.b(putty, 0, 0.209, 0, w + 0.042, 0.419, 0.134)
  m.b(chalk, 0, 0.46, 0.046, w + 0.133, 0.117, 0.373)
  m.b(windowPane, 0, 1.611, 0.014, w, 2.329, 0.038, 0, 0, 0, false)
  m.b(chalk, 0, 2.834, 0.009, w + 0.149, 0.474, 0.237)
  m.b(putty, 0, 2.987, 0.053, w + 0.146, 0.118, 0.346)
  m.b(chalk, 0, 3.098, 0.093, w + 0.188, 0.108, 0.408)
  m.b(0x68727b, 0, 3.169, 0.168, w + 0.221, 0.083, 0.294)
  for (let j = 0; j < n; j++) {
    const p = (j + 0.5) * r - w / 2
    m.b(chalk, p - r * 0.5, 1.55, 0.021, 0.165, 3.147, 0.243)
    f.b(putty, p, 2.374, 0.034, r, 0.058, 0.123)
    f.b(chalk, p, 1.48, 0.048, 0.043, 1.98, 0.112)
    f.b(0x999b9a, p - r * 0.5, 0.178, 0.036, 0.227, 0.346, 0.277)
    f.b(putty, p - r * 0.5, 2.498, 0.043, 0.229, 0.174, 0.31)
    for (let t = 0; t < 3; t++) {
      f.m(ring, porcelain, p + (t - 1) * r * 0.261, 3.226, 0.107, Math.min(r * 0.259, 0.341), 0.189, 0.749)
      f.bulb(p + (t - 1) * r * 0.261, 3.146, 0.299, 0.072)
    }
  }
}
function portico(kit, fine, side) {
  const z = side < 0 ? north : south
  const a = side < 0 ? Math.PI : 0
  const f = kit.front(mid, z, a)
  const trim = fine.front(mid, z, a)
  for (const t of [-1, 1]) {
    const u = t * 2.898
    const [p, q] = [f.point(t * 5.35, 0), f.point(t * 1.612, 0)]
    windows(kit, fine, ...(t < 0 ? [p, q] : [q, p]))
    f.b(chalk, u, 1.421, 1.525, 0.186, 2.878, 0.227)
    f.b(putty, u, 0.221, 1.526, 0.328, 0.415, 0.317)
    f.b(iron, u, 2.735, 1.524, 0.314, 0.236, 0.331)
    f.b(chalk, u, 2.822, 1.527, 0.37, 0.123, 0.38)
    const [x, v] = f.point(u, 1.524)
    enclose(x, v, 0.262, 0.258, 2.869)
    // The two leaves are propped open toward the forecourt.
    const angle = t * 0.122
    f.b(windowPane, t * 1.712, 1.325, 0.629, 0.058, 2.617, 1.223, angle, 0, 0, false)
    for (const y of [0.188, 1.139, 2.58])
      f.b(chalk, t * 1.712, y, 0.63, 0.132, y < 0.5 ? 0.355 : 0.148, 1.323, angle)
    f.b(chalk, t * 1.638, 1.312, 1.258, 0.138, 2.631, 0.109)
    f.b(bronze, t * 1.564, 1.152, 1.159, 0.123, 0.414, 0.037)
    fence(f.point(t * 1.785, 0), f.point(t * 1.639, 1.248))
  }
  f.b(chalk, 0, 2.934, 0.87, 6.601, 0.162, 1.949)
  f.b(putty, 0, 3.056, 0.87, 6.683, 0.113, 1.957)
  f.b(chalk, 0, 3.119, 1.851, 6.771, 0.133, 0.137)
  for (let j = -19; j <= 19; j++) {
    trim.b(chalk, j * 0.164, 2.76, 1.807, 0.163, 0.309, 0.077)
    trim.m(lamps, chalk, j * 0.164, 2.608, 1.804, 0.167, 0.182, 0.087)
    if (j % 2) trim.bulb(j * 0.164, 2.891, 1.863, 0.063)
  }
  for (const x of [-1.644, 1.644]) f.b(0x90969b, x, 3.766, 1.201, 0.073, 1.314, 0.067)
  for (const y of [3.387, 4.321]) f.b(putty, 0, y, 1.201, 6.14, 0.07, 0.072)
  f.b(0x784324, 0, 3.683, 1.235, 3.762, 0.494, 0.114)
  f.sign(
    lettering(
      side < 0 ? 'R E S T A U R A N T' : 'B A R  &  T E R R A C E',
      '#7d462d',
      '#fff9df',
      796,
      111,
      'bold 79px Arial',
    ),
    0,
    3.682,
    1.306,
    3.71,
    0.481,
  )
  const sign = canvas(1248, 182, (g, w) => {
    g.font = '900 160px Arial'
    g.fillStyle = '#fffcf4'
    g.textBaseline = 'middle'
    g.textAlign = 'center'
    g.fillText(side < 0 ? 'P A L M  C O U R T' : 'V I C T O R I A ’ S', w / 2, 93, w - 28)
  })
  if (side > 0)
    paintMark('Victoria’s Bar', sign.image.getContext('2d'), sign, null, 624, 91, 1248, 182, 6.52 / 0.913)
  f.sign(new T.MeshBasicMaterial({ map: sign, alphaTest: 0.36 }), 0, 4.277, 1.334, 6.52, 0.913)
  const menuTitle = side < 0 ? 'Palm Court' : 'Victoria’s Bar'
  const menuHead = brandLabel(menuTitle, menuTitle.toUpperCase(), '#f9f5ed', '#603a32', 'bold 57px Georgia', 406, 114, 0.745 / 0.216)
  for (const s of [-1, 1]) {
    f.b(slate, 4.43 * s, 1.431, 0.239, 0.871, 1.282, 0.093)
    f.b(chalk, 4.43 * s, 1.439, 0.293, 0.802, 1.195, 0.068)
    f.sign(
      menuHead,
      4.43 * s,
      1.851,
      0.351,
      0.745,
      0.216,
    )
    for (let j = 0; j < 8; j++)
      trim.b(0x785346, 4.43 * s, 1.689 - j * 0.09, 0.339, 0.669 - 0.034 * (j % 4), 0.026, 0.017)
    const [x, v] = f.point(3.796 * s, 1.164)
    plant(fine, x, v, 0.952)
    enclose(x, v, 0.479, 0.479, 1.795)
  }
  lantern(...pierPoint(mid, z + side * 0.813), deckLevel, 2.748, 1)
}

const leafPart = new T.ConeGeometry(0.57, 1, 5)
const chairBack = new T.TorusGeometry(0.5, 0.051, 6, 14, Math.PI)
const seat = new T.CylinderGeometry(0.5, 0.5, 1, mobile ? 12 : 22)
function plant(k, x, z, scale) {
  k.form(taper, slate, x, 0.317 * scale, z, 0.599 * scale, 0.633 * scale, 0.599 * scale, 0, 0, Math.PI)
  k.post(0x463934, x, 0.616 * scale, z, 0.55 * scale, 0.074 * scale)
  k.post(oak, x, 1.01 * scale, z, 0.069 * scale, 0.767 * scale)
  for (let j = 0; j < (mobile ? 7 : 13); j++) {
    const a = j * 2.3961,
      r = 0.232 * scale
    const h = scale * (0.899 + 0.19 * (j % 3))
    k.form(
      leafPart,
      [leaf, 0x5c994a, 0x478360][j % 3],
      x + r * Math.sin(a),
      1.269 * scale,
      z + r * Math.cos(a),
      0.204 * scale,
      h,
      0.09 * scale,
      a - Math.PI / 2,
      -0.53,
    )
  }
}
function lightFitting(k, x, z, y, h) {
  k.post(iron, x, (y + h) / 2, z, 0.017, h - y)
  k.post(bronze, x, y + 0.164, z, 0.084, 0.215)
  k.form(cap, bronze, x, y, z, 0.506, 0.433, 0.506)
  k.post(light, x, y - 0.006, z, 0.474, 0.039)
  k.globe(light, x, y - 0.049, z, 0.128)
}
function dining(k, x, z, j) {
  const { b, post, form, globe } = k
  const hue = j % 3 === 1 ? porcelain : driftwood
  post(iron, x, 0.383, z, 0.131, 0.732)
  post(iron, x, 0.054, z, 0.626, 0.057)
  b(hue, x, 0.773, z, 1.341, 0.095, 0.861)
  b(oak, x, 0.725, z, 1.307, 0.048, 0.854)
  b(shadow, x, 0.03, z, 2.031, 0.006, 2.286, 0, 0, 0, false)
  for (const t of [-1, 1]) {
    for (const s of [-1, 1]) {
      const u = x + t * 0.356,
        v = z + s * 0.702
      form(seat, putty, u, 0.461, v, 0.402, 0.056, 0.413)
      const h = v + s * 0.205
      form(chairBack, oak, u, 0.78, h, 0.428, 0.501, 0.511)
      if (!mobile) form(chairBack, driftwood, u, 0.719, h, 0.316, 0.387, 0.421)
      for (const n of [-1, 1]) {
        b(oak, u + n * 0.158, 0.242, v - s * 0.125, 0.034, 0.437, 0.033, 0, n * 0.061)
        b(oak, u + n * 0.204, 0.411, h, 0.036, 0.827, 0.039)
      }
      if (!mobile) {
        post(chalk, u, 0.832, z + s * 0.216, 0.321, 0.027)
        post(putty, u, 0.848, z + s * 0.216, 0.194, 0.012)
        b(0x999a96, u + 0.208, 0.839, z + s * 0.221, 0.021, 0.013, 0.199)
        b(chalk, u - 0.201, 0.841, z + s * 0.226, 0.076, 0.017, 0.184)
        post(0xb9d5d5, u + 0.171, 0.909, z + s * 0.103, 0.095, 0.164)
      }
    }
  }
  for (const t of [-1, 1]) {
    const u = x + 0.046 * t
    post(t > 0 ? berry : gold, u, 0.942, z, 0.068, 0.237)
    post(porcelain, u, 1.081, z, 0.048, 0.056)
  }
  if (j % 3 === 2) {
    for (let i = 0; i < 8; i++)
      b(0xe6ae51, x + 0.26 + (i % 4) * 0.04, 0.881, z + 0.196, 0.036, 0.037, 0.117, 0, i % 2 ? 0.438 : -0.341)
    globe(0xc28447, x + 0.327, 0.923, z + 0.208, 0.121)
  }
  enclose(x, z, 1.346, 1.776, 1.069)
}
function taps(k, x, z, span) {
  const f = k.front(x, z, -Math.PI / 2)
  f.b(0x456568, 0, 0.528, 0, span, 1.068, 0.84)
  f.b(0x714a32, 0, 1.046, 0, span + 0.249, 0.113, 1.094)
  f.b(gold, 0, 0.892, 0.436, span, 0.067, 0.038)
  f.b(0x4a3a32, 0, 1.277, -2.53, span, 2.658, 0.488)
  f.b(0x564737, 0, 2.673, -2.553, span + 0.131, 0.166, 0.683)
  f.b(light, 0, 2.592, -2.296, span - 0.16, 0.048, 0.125)
  for (let i = 0; i < 3; i++) {
    f.b(driftwood, 0, 1.231 + i * 0.49, -2.173, span, 0.058, 0.342)
    const n = mobile ? 13 : 24
    for (let j = 0; j < n; j++) {
      const u = span * ((j + 0.5) / n - 0.5),
        h = 1.438 + i * 0.491
      const c = [0x328569, 0x476081, 0x9c5f24, 0x923936, 0x3b5153][(i + j) % 5]
      f.b(c, u, h, -2.167, 0.119, 0.314, 0.111)
      f.b(c, u, h + 0.208, -2.167, 0.064, 0.096, 0.061)
      f.b(0xf4ddac, u, h, -2.101, 0.101, 0.129, 0.022)
    }
  }
  for (let i = -2; i <= 2; i++) {
    f.b(gold, i * 0.237, 1.34, 0.025, 0.067, 0.495, 0.067)
    f.b(gold, i * 0.237, 1.579, 0.107, 0.061, 0.065, 0.228)
    f.bulb(i * 0.237, 1.599, 0.246, 0.114, berry)
  }
  for (let j = 0; j < 32; j++) f.b(0x34514f, span * ((j + 0.5) / 32 - 0.5), 0.487, 0.423, 0.041, 0.837, 0.038)
  enclose(x - 1.212, z, 3.303, span, 2.59)
}
function interior(fine) {
  const k = fine
  for (const t of [-1, 1]) {
    for (const [j, z] of [268.7, 272.3, 275.9, 280, 284.1, 288.24, 292.4, 296.4, 300.2, 303.6].entries()) {
      const x = mid + 3.414 * t
      dining(k, x, z, j)
      lightFitting(k, x, z, 2.26, Math.abs(z - Z) < 8 ? 4.833 : 3.56)
      if (j % 2 === 0) lantern(...pierPoint(x, z), deckLevel, 2.252, 2)
    }
    for (const z of [267.116, 277.721, 294.644, 305.321]) {
      const x = mid + 4.13 * t
      plant(k, x, z, 1.024)
      enclose(x, z, 0.48, 0.48, 1.46)
    }
    for (const z of [278.87, 282.312, 289.79, 294.968]) {
      const x = X + t * 3.75
      k.post(chalk, x, 2.364, z, 0.171, 4.725)
      k.post(iron, x, 0.148, z, 0.221, 0.291)
      k.beam(chalk, [x, 4.019, z], [x + t * 1.536, 4.656, z], 0.134)
      enclose(x, z, 0.162, 0.162, 5.298)
    }
  }
  for (const [j, z] of [279.865, 283.343, 286.853, 290.211, 293.97].entries()) {
    dining(k, 6.951, z, j)
    dining(k, -10.384, z, j)
    lightFitting(k, 6.951, z, 2.215, 3.511)
    lightFitting(k, -10.384, z, 2.215, 3.46)
    if (j % 2) plant(k, 8.417, z + 0.231, 0.928)
  }
  taps(k, -7.026, 286.46, 8.742)
  taps(k, -4.324, 308.156, 4.65)
  for (let j = 0; j < 3; j++) {
    const x = mid + 3.558
    k.post(iron, x, 0.426, 306.901 + j * 1.52, 0.183, 0.857)
    k.post(driftwood, x, 0.897, 306.901 + j * 1.52, 0.859, 0.064)
    enclose(x, 306.901 + j * 1.52, 0.682, 0.683, 0.938)
  }
  // The brass rails pick up the line of the lantern above the dining area.
  for (let j = 0; j < 8; j++) {
    const [x, z] = circle(j, 2.891),
      [u, v] = circle(j + 1, 2.891)
    k.beam(gold, [x, 3.962, z], [u, 3.962, v], 0.061)
    lightFitting(k, x, z, 3.146, 5.712)
  }
  lantern(...pierPoint(X, Z), deckLevel, 5.423, 1)
}

export function palmCourt(scene) {
  const kit = pierKit(scene, 358),
    fine = pierKit(scene, mobile ? 38 : 87)
  floor(kit)
  roofing(kit, fine)
  for (let i = 0; i < outline.length - 1; i++) {
    if (i === 4 || i === 5 || i === 14) continue
    windows(kit, fine, outline[i], outline[i + 1])
  }
  for (const t of [-1, 1]) portico(kit, fine, t)
  interior(fine)
  kit.finish()
  fine.finish()
}
