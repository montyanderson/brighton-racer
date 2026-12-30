import * as T from 'three'
import { mobile } from './device.js'
import { cube } from './art.js'
import { relief } from './grade.js'
import { polyline, wall, nearest } from './streets.js'
import { railways } from './streetlife.js'
import { sides, iron } from './siteKit.js'
const umber = 0x573c34
const brace = new T.TorusGeometry(0.5, 0.015, 5, mobile ? 10 : 19, Math.PI)
const westTrack = railways.find(([, p]) => p[0][0] === -512.2 && p[0][1] === -915.7)[1]
const eastTrack = railways
  .find(([, p]) => p[0][0] === -244.3 && p[0][1] === -1122.6)[1]
  .slice()
  .reverse()
const crossing = polyline(
  westTrack.map(([x, z], i) => [(x + eastTrack[i][0]) / 2, (z + eastTrack[i][1]) / 2]),
)
const centre = 156.63
export const wrought = [{ id: 'viaduct', x: -430, z: -1024, a: 0, w: 338 }]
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
