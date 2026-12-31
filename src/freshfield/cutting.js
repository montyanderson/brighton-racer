import * as T from 'three'
import { mobile } from '../device.js'
import { meadow } from '../outdoors.js'
import { canopy, sprays } from '../treeModel.js'
import { chalkFace } from '../undercliff.js'
import { portal } from './plan.js'
import { randomSequence } from './materials.js'

const foliage = new T.PlaneGeometry()
const stoneChip = new T.DodecahedronGeometry(0.5)
function tint(geo, shade) {
  const attr = geo.attributes.position
  const shades = new T.BufferAttribute(new Float32Array(attr.count * 3), 3)
  for (let i = 0; i < attr.count; i++) {
    const c = new T.Color(shade).multiplyScalar(0.77 + attr.getY(i) * 0.63)
    shades.setXYZ(i, c.r, c.g, c.b)
  }
  geo.setAttribute('color', shades)
  return geo
}
tint(foliage, 0xaebe65)
const thicket = tint(new T.IcosahedronGeometry(0.45, mobile ? 0 : 1), 0x596b38)
const leaves = thicket.attributes.position
for (let i = 0; i < leaves.count; i++) {
  const v = new T.Vector3().fromBufferAttribute(leaves, i)
  v.multiplyScalar(0.94 + 0.25 * Math.cos(v.z * 22 + v.x * 9.1) * Math.sin(v.y * 15))
  leaves.setXYZ(i, v.x, v.y, v.z)
}
thicket.computeVertexNormals()
const iron = 0x22272a
const burnt = 0x703d30
const stone = 0x5b4b41
const yellow = 0xe9a727

// The shutter sits well inside the brick arch. Make the curved inner
// barrel, face above it and joints follow the same springing line.
function mouth({ context: { surf, brick, level }, p, b, panel, sign, line, art }) {
  const ring = surf.batch(brick, ...p(0))
  const spring = 3.41,
    radius = 3.348,
    front = 2.24
  const tone = new T.Color(0x9b6250),
    soot = new T.Color(0x553f38)
  const face = (quad, color, barrel = false) => {
    const j = ring.pos.length / 3
    for (const [u, y, v] of quad) {
      const [x, z] = p(u, v)
      ring.pos.push(x, y + level, z)
      ring.uv.push(barrel ? (Math.atan2(y - spring, u) * radius) / 3.8 : u / 3.8, (barrel ? v : y) / 3.8)
      ring.tint.push(color.r, color.g, color.b)
    }
    ring.indices.push(j, j + 1, j + 2, j + 2, j + 3, j)
  }
  const arch = (t, v) => [radius * Math.cos(t), spring + radius * Math.sin(t), v]
  const count = 44,
    turn = Math.PI / count
  for (let j = 0; j < count; j++) {
    const t = j * turn,
      mid = t + turn / 2
    const A = arch(t, front),
      B = arch(t + turn, front)
    face([B, A, [A[0], 8.21, front], [B[0], 8.21, front]], tone)
    face([A, B, arch(t + turn, 1.05), arch(t, 1.05)], soot, true)
    const keystone = j === 21 || j === 22
    for (const [r, h, d] of [
      [radius + 0.174, keystone ? 0.529 : 0.361, 0.333],
      [radius + 0.435, 0.116, 0.166],
    ]) {
      b(
        keystone ? 0x946153 : [burnt, 0x774533, 0x7d503e, 0x693e31][j % 4],
        r * Math.cos(mid),
        spring + r * Math.sin(mid),
        front + 0.06,
        r * turn * 0.986,
        h,
        d,
        mid - Math.PI * 0.5,
      )
    }
  }
  b(0x25231f, 0, 3.602, 1.055, 7.072, 7.181, 0.172)
  panel(art.metal, 0, 0.194, 1.199, 6.119, 3.558, 2.3, 0.724)
  b(iron, 0, 3.761, 1.197, 6.35, 0.126, 0.24)
  for (const x of [-3.12, 0, 3.12]) b(iron, x, 1.966, 1.239, 0.096, 3.67, 0.188)
  b(iron, 0, 1.709, 1.233, 6.242, 0.075, 0.166)
  sign('gate', -0.95, 2.35, 1.38, 1.55, 0.398)
  line(-5.4, front, 5.4, front, 9.1)
  for (const d of [-1, 1]) {
    const x = d * 4.98
    const l = d > 0 ? radius : -5.51,
      r = d > 0 ? 5.51 : -radius
    surf.quad(brick, ...p(l, front), ...p(r, front), 0, 8.21, l / 3.8, -4 / 3.8, r / 3.8, 8.21 / 3.8, tone)
    b(stone, d * 3.455, 1.76, 1.682, 0.235, 3.527, 1.19)
    b(burnt, d * 3.506, 1.722, 2.332, 0.331, 3.397, 0.274)
    b(0x764b3e, x, 4.646, 1.887, 1.416, 9.253, 1.764)
    surf.quad(brick, ...p(x - 0.673, 2.803), ...p(x + 0.673, 2.803), 0, 9.14, 0, -4 / 3.8, 0.365, 2.406, tone)
    b(stone, x, 0.492, 2.664, 1.667, 0.732, 0.731)
    for (const k of [-1, 1]) b(burnt, x + k * 0.595, 4.04, 2.746, 0.163, 6.26, 0.34)
    for (const y of [7.223, 7.456, 8.258, 9.247]) b(stone, x, y, 2.037, 1.644, 0.145, 2.007)
    for (const u of [-0.422, 0, 0.422]) b(0x663526, x + u, 8.719, 2.819, 0.248, 0.661, 0.139)
    for (const y of [7.875, 9.68])
      for (const u of [-0.532, 0, 0.532]) b(burnt, x + u, y, 2.024, 0.379, 0.629, 1.693)
  }
  for (const h of [7.32, 7.588, 8.225]) b(0x54372b, 0, h, 1.569, 8.59, 0.144, 1.706)
  for (let i = -10; i <= 10; i++) {
    b(0x8b5142, i * 0.405, 7.926, 2.332, 0.232, 0.491, 0.224)
    if (!mobile) b(stone, i * 0.405, 7.671, 2.334, 0.181, 0.137, 0.221)
  }
}

function fence({ b, rod, line, sign }) {
  const v = 4.53
  for (let i = -33; i <= 30; i++) b(iron, i * 0.19, 1.709, v, 0.034, 2.949, 0.036)
  for (const h of [0.321, 2.958, 3.154]) b(iron, -0.35, h, v, 12.12, 0.053, 0.067)
  for (const u of [-6.34, -2.72, 1.72, 5.74]) b(iron, u, 1.735, v, 0.119, 3.103, 0.154)
  for (const u of [-5.98, 5.335]) {
    rod(yellow, u, 0.847, v + 0.417, 0.158, 1.384, 0.158)
    for (const y of [0.597, 1.215]) rod(iron, u, y, v + 0.418, 0.179, 0.22, 0.179)
  }
  sign('gate', -2.18, 1.67, v + 0.089, 1.22, 0.344)
  line(-6.46, v, 5.87, v, 3.16)
  // Corrugated container just inside the sliding gate.
  b(0x263b50, -7.597, 1.61, 2.962, 6.182, 2.78, 2.32)
  b(0xc9cecc, -7.6, 1.592, 4.09, 5.906, 2.561, 0.118)
  for (let j = 0; j < 24; j++) b(0x9da6a8, -10.432 + j * 0.248, 1.602, 4.169, 0.057, 2.56, 0.049)
  for (const h of [0.34, 2.933]) b(iron, -7.61, h, 4.186, 6.18, 0.122, 0.187)
  line(-10.714, 4.22, -6.44, 4.22, 3.13)
  line(-10.714, 2, -10.714, 4.22, 3.13)
}

function bank(f) {
  const {
    p,
    line,
    context: { surf, put },
    rod,
    base,
  } = f
  const random = randomSequence(8367)
  const project = (x, z) => {
    const [u, v] = portal.local(x, z)
    return [(u + 0.21 * v) / 8.364, (base(u, v) - v * 0.39) / 10.32]
  }
  function scrub(u, y, v, w, h, depth, n) {
    const [x, z] = p(u, v)
    put(thicket, canopy, x, y, z, w, h, depth, random() * 6.28, (random() - 0.5) * 0.65)
    // A few overlapping sprigs break up the silhouette, especially
    // where ivy overhangs the coping and reaches down over the brick.
    for (let j = 0; j < (mobile ? Math.ceil(n * 0.67) : n + 2); j++) {
      const a = random() * Math.PI * 2
      const [x, z] = p(u + Math.sin(a) * w * 0.399, v + depth * (0.29 + 0.25 * Math.cos(a)))
      const d = 0.95 + random() * 0.53
      put(
        foliage,
        sprays,
        x,
        y + (random() - 0.48) * h * 0.89,
        z,
        w * 0.82 * d,
        h * 0.886 * d,
        1,
        -portal.a - (random() - 0.5) * 1.67,
        a,
        0.31 * random(),
        false,
      )
    }
  }
  surf.flat(
    meadow,
    [p(-57, -21), p(20, -21), p(20, 32), p(8, 29), p(5.3, 1), p(-45, 1), p(-51, 16)],
    0.208,
    1,
    [],
    true,
    project,
  )
  surf.flat(
    chalkFace(),
    [
      p(-53, 8),
      p(-52, -5),
      p(-46, -12),
      p(-38, -10),
      p(-34, -11),
      p(-28, -7),
      p(-24, -9),
      p(-17, -5),
      p(-14, -7),
      p(-9, -6),
      p(-6, -2),
      p(1, -3),
      p(7, -8),
      p(13, -2),
      p(13, 10),
      p(8, 19),
      p(5.76, 17),
      p(4.61, 1.54),
      p(-45, 1.721),
      p(-48, 8),
    ],
    0.226,
    1,
    [],
    true,
    (x, z) => {
      const [u, v] = portal.local(x, z)
      return [(u - v * 0.74) / 12, (base(u, v) + 0.047 * u + 0.109 * v) / 12]
    },
  )
  for (let j = 0; j < 57; j++) {
    const u = -48 + 59 * random(),
      v = -12.74 + 8.84 * random()
    const h = base(u, v)
    const w = 1.5 + random() * 3.4
    scrub(u, h + 0.49, v, w, w * 1.13, w * 0.79, 3)
    if (j % 5 === 0) {
      const tall = 3.63 + random() * 3.9
      rod(0x4f402e, u, h + 0.191 * tall, v, 0.241, 1.22 * tall, 0.221, random() * 0.289)
      scrub(u, h + tall * 0.815, v, 4.78, 5.61, 4.612, 4)
    }
  }
  for (let j = 0; j < 34; j++) {
    const u = -9.4 + 16.14 * random(),
      v = -3.83 + random() * 3.36
    const w = 1.211 + 2.13 * random()
    scrub(u, Math.max(base(u, v) + 0.57, 8.656), v + 1.473, w, w * 1.025, w * 1.31, 5)
  }
  for (let j = 0; j < 16; j++) {
    const u = -6.16 + 0.826 * j,
      h = 8.76 + (Math.abs(u) > 4.2 ? 1.07 : 0)
    const v = Math.abs(u) > 4.2 ? 2.455 : 1.915
    scrub(u, h, v, 1.348, 0.979 + random() * 0.908, 1.714, 6)
    if (j % 3 === 0) scrub(u + 0.179, h - 0.819, v + 0.656, 0.872, 1.567, 0.572, 5)
  }
  for (let j = 0; j < 27; j++) {
    const u = -47 + 39 * random(),
      v = -3 + random() * 4.45
    const w = 1.491 + random() * 2.189
    if (j % 3 === 0) scrub(u, base(u, v) + 0.472, v, w, 1.927, w * 0.69, 3)
    else
      put(
        stoneChip,
        j % 2 ? 0xbfb6a2 : 0xcfc8b6,
        p(u, v)[0],
        base(u, v) - 0.352,
        p(u, v)[1],
        w,
        1.84 + random() * 2.28,
        w * 0.75,
        random() * 0.421,
      )
  }
  for (let j = 0; j < 16; j++) {
    const v = 1.31 + 1.68 * j,
      u = 6.671 + Math.max(0, v - 14) * 0.273
    scrub(u + 0.324, base(u, v), v, 2.325, 3.189, 2.744, 3)
  }
  // Retain the service lane around the warehouse but prevent vehicles
  // climbing the exposed rock or entering the disused tunnel.
  line(-47, 2, -5.396, 2, 13)
  line(5.965, 2, 5.765, 17.94, 12)
  line(5.765, 17.94, 8.82, 29.77, 8.2)
  line(-47, 2, -48.092, 29.88, 12)
}

export function cutting(f) {
  bank(f)
  mouth(f)
  fence(f)
}
