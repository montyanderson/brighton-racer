import * as T from 'three'
import { mobile, safe } from './device.js'
import { pole, orb, canvas, cube } from './art.js'
import { relief } from './grade.js'
import { polyline, wall, nearest } from './streets.js'
import { railways } from './streetlife.js'
import { lowerRoad } from './terracePlan.js'
import { sides, brass, plaque, cream, iron, drum } from './siteKit.js'
const mint = 0x98c8b3,
  green = 0x33685a,
  umber = 0x573c34
const brace = new T.TorusGeometry(0.5, 0.015, 5, mobile ? 10 : 19, Math.PI)
const ring = new T.TorusGeometry(0.5, 0.064, 5, 9)
const beam = new T.CylinderGeometry(0.5, 0.5, 1, 8)
const upper = new T.CylinderGeometry(0.31, 0.5, 1, 8)
const westTrack = railways.find(([, p]) => p[0][0] === -512.2 && p[0][1] === -915.7)[1]
const eastTrack = railways
  .find(([, p]) => p[0][0] === -244.3 && p[0][1] === -1122.6)[1]
  .slice()
  .reverse()
const crossing = polyline(
  westTrack.map(([x, z], i) => [(x + eastTrack[i][0]) / 2, (z + eastTrack[i][1]) / 2]),
)
const centre = 156.63,
  interval = 865 / 151
export const wrought = [
  { id: 'viaduct', x: -430, z: -1024, a: 0, w: 338 },
  ...Array.from({ length: 8 }, (_, i) => {
    const x = 421 + (19 * i + 9.5) * interval * 0.953
    return { id: 'terrace', x, z: lowerRoad(x) - 8, a: 0, w: 109, index: i }
  }),
]
const location = (s) => {
  const { x, z, dx, dz } = crossing.at(s, {})
  return { x, z, a: Math.atan2(dz, dx) }
}
const boundaries = [
  ...Array.from({ length: 12 }, (_, k) => (k * (centre - 9.2)) / 11),
  ...Array.from({ length: 16 }, (_, k) => centre + 9.2 + (k * (crossing.length - centre - 9.2)) / 15),
]
function frame(f, site, x, z, a, y) {
  const c = Math.cos(a),
    s = Math.sin(a)
  const Y = y - relief(site.x, site.z)
  const put = (geo, col, u, v, w, dx, dy, dz, rz = 0, ry = 0, rx = 0) =>
    f.put(geo, col, x - site.x + c * u - s * w, Y + v, z - site.z + s * u + c * w, dx, dy, dz, ry - a, rz, rx)
  return { put, b: (...a) => put(cube, ...a) }
}
export function supports() {
  for (const d of boundaries) {
    const { x, z, a } = location(d)
    if (nearest(x, z, true).distance < 4.15) continue
    const dx = Math.sin(a) * 4,
      dz = Math.cos(a) * 4
    wall([x - dx, z + dz], [x + dx, z - dz], 20)
  }
  for (let i = 0; i <= 151; i++) {
    const x = 421 + i * interval * 0.953,
      z = lowerRoad(x) - 9.32
    wall([x - 0.1, z], [x + 0.1, z + 0.05], 7.12)
  }
}
export function viaduct(f, node, site) {
  const brick = 0x915b43,
    rust = 0x9e644d,
    top = 30.54
  for (let i = 0; i < boundaries.length; i++) {
    const u = boundaries[i]
    const p = location(u)
    const y = relief(p.x, p.z)
    const h = Math.max(3.45, top - y)
    if (nearest(p.x, p.z, true).distance > 4.15) {
      const pier = frame(f, site, p.x, p.z, p.a, top)
      pier.b(brick, 0, -h * 0.5 - 0.88, 0, 2.719, h + 1.85, 9.05)
      pier.b(umber, 0, -h + 1, 0, 3.182, 2.73, 9.772)
      for (const s of sides) {
        pier.b(rust, 0, -h * 0.5 - 1, s * 4.59, 1.349, h - 2.46, 0.718)
        for (const k of [0, 0.38]) pier.b(0xbd8a61, 0, -6.19 + k, 4.632 * s, 2.61, 0.275, 0.991)
      }
    }
    if (i === 0) continue
    const last = location(boundaries[i - 1]),
      a = Math.atan2(p.z - last.z, p.x - last.x)
    const L = Math.hypot(p.x - last.x, p.z - last.z)
    const { b, put } = frame(f, site, (p.x + last.x) / 2, (p.z + last.z) / 2, a, top)
    b(brick, 0, -1.002, 0, L + 0.636, 2.068, 9.42)
    b(0x5f5550, 0, 0.12, 0, L + 0.46, 0.294, 8.1)
    for (const s of sides) {
      for (const r of sides) b(iron, 0, 0.27, s * 1.889 + r * 0.765, L + 0.315, 0.131, 0.165)
      b(0xd5b483, 0, -0.222, s * 4.712, L + 0.813, 0.297, 0.476)
      b(0xab714e, 0, 0.878, s * 4.603, L + 0.813, 0.336, 0.533)
      for (let k = -4; k <= 4; k++) b(brick, (L * k) / 9, 0.385, s * 4.601, 0.383, 0.804, 0.424)
    }
    // The Preston Road span is a wider ellipse. Other arch openings are
    // roughly 30 feet, with a continuous barrel vault across both tracks.
    const w = i === 12 ? 15.24 : Math.min(9.14, L - 2.3),
      rise = 4.614
    for (let k = 0; k < 22; k++) {
      const x = w * ((k + 0.5) / 22 - 0.5)
      const arch = rise * Math.sqrt(1 - ((x * 2) / w) ** 2)
      const gap = rise - arch
      b(k % 2 ? rust : brick, x, -1.986 - gap * 0.5, 0, w / 22 + 0.014, gap + 0.171, 9.35)
      const angle = Math.atan((-4 * x * rise ** 2) / (w * w * arch))
      for (const side of sides)
        b(0xc69365, x, -6.113 + arch, side * 4.723, w / 22 / Math.cos(angle) + 0.022, 0.694, 0.259, angle)
    }
    for (const s of sides) put(brace, 0x78442c, 0, -6.593, s * 4.858, w, 2 * rise, 0.91)
  }
}
export function terrace(f, node, site) {
  const a0 = site.index * 19
  const spacing = interval * 0.953
  for (let i = a0; i < Math.min(151, a0 + 19); i++) {
    const x = 421 + (i + 0.5) * spacing,
      z = lowerRoad(x) - 9.32
    const a = Math.atan2(lowerRoad(x + spacing * 0.5) - lowerRoad(x - spacing * 0.5), spacing)
    const w = spacing / Math.cos(a)
    const { put, b } = frame(f, site, x, z, a, relief(x, z))
    const ox = -w / 2
    put(pole, green, ox, 2.74, 0, 0.235, 6.421, 0.235)
    put(pole, mint, ox, 1.762, 0, 0.192, 3.42, 0.192)
    put(upper, green, ox, 0.335, 0, 0.443, 1.07, 0.443)
    for (const y of [0.866, 3.154, 3.392, 5.547, 5.71])
      put(pole, y > 3 ? brass : green, ox, y, 0, 0.377, 0.128, 0.377)
    // Promenade on cast-iron ribs and crossed balustrades.
    b(green, 0, 6.287, -2.586, w + 0.096, 0.298, 5.78)
    b(0xb7a998, 0, 6.484, -2.641, w + 0.114, 0.214, 5.95)
    b(0x3d4536, 0, 2.442, -5.414, w + 0.178, 6.76, 0.26)
    b(mint, 0, 6.262, 0.326, w + 0.139, 0.279, 0.146)
    put(brace, green, 0, 3.392, 0.062, w, 5.237, 4.28)
    put(brace, mint, 0, 3.392, 0.116, w - 0.29, 4.944, 3.781)
    put(brace, mint, 0, 3.392, 0.134, w - 0.61, 4.661, 3.018)
    for (let j = 0; j < (safe ? 5 : 11); j++) {
      const t = ((j + 0.5) * Math.PI) / (safe ? 5 : 11)
      put(
        ring,
        cream,
        (w * 0.5 - 0.228) * Math.cos(t),
        3.392 + 2.435 * Math.sin(t),
        0.179,
        0.187,
        0.182,
        0.18,
      )
    }
    for (const d of sides) {
      const X = d * (w * 0.5 - 0.591)
      b(mint, X, 5.979, 0.074, 1.367, 0.192, 0.178)
      if (!safe) {
        put(ring, green, X, 5.472, 0.082, 0.862, 0.862, 0.795)
        put(ring, mint, X, 5.472, 0.151, 0.664, 0.664, 0.716)
        for (let j = 0; j < 5; j++) b(mint, X, 5.472, 0.124, 0.043, 0.811, 0.116, (Math.PI * j) / 5)
      }
    }
    put(orb, brass, ox, 7.866, 0.092, 0.234, 0.26, 0.233)
    for (const h of [6.691, 7.48, 7.749]) b(green, 0, h, 0.066, w + 0.112, 0.073, 0.115)
    for (let k = 0; k < 6; k++) {
      const u = w * (k / 6 - 0.5)
      b(green, u, 7.157, 0.063, 0.071, 1.229, 0.128)
      if (!safe) for (const d of sides) b(mint, u + w / 12, 7.071, 0.11, 0.062, 1.225, 0.087, d * 0.866)
    }
    if (i % 8 === 0) {
      put(pole, green, ox, 8.073, 0.09, 0.105, 3.12, 0.106)
      put(orb, cream, ox, 9.714, 0.089, 0.514, 0.702, 0.517)
      put(upper, green, ox, 10.074, 0.093, 0.605, 0.276, 0.605)
    }
    if (i > 79 && i < 94) b(iron, 0, 3.34, -0.4, w + 0.115, 6.117, 0.233)
    if (i === 88) {
      const roof = new T.CylinderGeometry(0.16, 0.5, 1, 4)
      roof.userData.local = true
      b(green, 0, 10.256, -1.714, 5.177, 8.632, 5.291)
      b(plaque('CONCORDE  2', '#231f1f', '#faf0c3'), 0, 4.293, 0.779, 7.646, 1.365, 0.481)
      for (const h of [6.39, 10.99, 14.42]) b(mint, 0, h, -1.711, 5.761, 0.296, 5.79)
      for (let k = -1; k <= 1; k++) {
        b(cream, k * 1.48, 12.65, 0.989, 1.356, 2.583, 0.116)
        b(0x395561, k * 1.48, 12.65, 1.087, 1.084, 2.324, 0.137)
      }
      put(roof, green, 0, 16.038, -1.648, 8.48, 3.147, 8.486, 0, Math.PI / 4)
      put(pole, brass, 0, 18, -1.651, 0.115, 2.04, 0.115)
    }
  }
}
