import { mobile } from '../device.js'
import { frame } from './frame.js'
import { edge } from './plan.js'
import { dining, pendant } from './cafe.js'

const stone = 0xe6dfd1,
  seal = 0x1d252b,
  zinc = 0x6d7a7d,
  navy = 0x26353e
function bays(f, side) {
  const { plan, b, glass } = f,
    w = plan.width,
    n = side ? 9 : 6
  b(stone, w * 0.5, 7.43, -0.14, w + 0.089, 7.26, 0.27)
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) * w) / n
    b(seal, u, 7.537, 0.102, 2.432, 6.201, 0.51)
    b(0x42535c, u, 7.593, 0.356, 2.235, 5.867, 0.073)
    for (const k of [-1, 1]) {
      b(navy, u + k * 1.157, 7.553, 0.408, 0.104, 6.157, 0.196)
      b(0x72777a, u + k * 0.932, 7.672, 0.401, 0.256, 5.87, 0.03)
    }
    for (let j = 0; j < 2; j++) {
      const h = 4.617 + j * 3.01
      glass(u, h, 0.433, 2.17, 2.81, true)
      b(seal, u, h + 0.832, 0.451, 2.21, 0.062, 0.061)
      b(seal, u + 0.436, h + 1.38, 0.448, 0.063, 2.86, 0.066)
    }
    b(0x15252d, u, 7.57, 0.464, 2.347, 0.259, 0.116)
  }
  for (const y of [3.838, 10.965]) b(stone, w / 2, y, 0.049, w + 0.143, 0.24, 0.186)
  b(0x344750, w * 0.5, 12.376, -0.786, w, 2.81, 0.224)
  for (let i = 0; i <= n * 2; i++) {
    const u = (i * w) / (n * 2)
    b(seal, u, 12.375, -0.582, 0.087, 2.753, 0.19)
    b(0xc1c2c2, u, 11.591, 0.018, 0.062, 1.069, 0.074)
  }
  for (const y of [11.124, 12.071]) b(zinc, w * 0.5, y, 0.03, w, 0.085, 0.09)
  glass(w / 2, 11.132, -0.551, w, 2.798, true)
  b(0x7c8181, w * 0.5, 13.803, -0.482, w + 0.109, 0.479, 2.211)
}

function hospitality(f, from, to, id, color, bg) {
  const { b, glass, sign, base } = f,
    w = to - from,
    c = (from + to) / 2
  b(bg, c, 1.761, -1.361, w, 4.65, 0.19)
  b(color, c, 3.46, -0.67, w, 0.768, 1.353)
  const n = Math.max(3, Math.round(w / 1.82))
  glass(c, 0.031, -0.029, w, 3.05)
  for (let j = 0; j <= n; j++) {
    const u = from + (w * j) / n
    b(seal, u, 1.54, 0.013, 0.083, 3.205, 0.121)
    if (j < n) {
      b(0x926f52, u + w / (n * 2), 0.463, -0.646, 1.24, 0.725, 0.63)
      b(0xb28a5e, u + w / (n * 2), 0.871, -0.646, 1.42, 0.099, 0.77)
      pendant(f, u + w / (n * 2), -0.744, 3.154, 0.747)
    }
  }
  b(color, c, 0.077, 0.012, w, 0.171, 0.19)
  if (id) sign(id, c, 3.143, 0.207, Math.min(w * 0.73, 3.76), 0.552)
  if (id === 'rudys') {
    b(stone, c, 3.091, 1.028, w, 0.137, 2.18, 0.0, 0.057)
    for (let i = 0; i < w / 0.26; i += 2)
      b(0x404540, from + 0.095 + i * 0.26, 3.107, 1, 0.095, 0.152, 2.169, 0, 0.057)
    b(stone, c, 2.923, 2.09, w, 0.285, 0.129)
    sign('rudys', c, 2.795, 2.164, 1.92, 0.252)
    sign('napoli', c + 2.54, 2.847, 2.163, 2.125, 0.15)
    if (!mobile) f.guest(from + 2.61, 1.247, -Math.PI / 2, true)
    for (const u of [from + 1.898, to - 2.116]) {
      dining(f, u, 1.247, false, 0x293331)
      const y = base(u, 2.12)
      b(0x714a2e, u, y + 0.564, 2.182, 2.168, 0.769, 0.471)
      b(0x355029, u, y + 0.995, 2.182, 2.139, 0.337, 0.43)
      f.line(u - 1.07, 2.19, u + 1.07, 2.19, 1.18)
    }
  }
}
export function hotel(f, pts) {
  const { b, plan, context } = f,
    w = plan.width
  const front = frame(edge(pts[8], pts[9]), context)
  for (let j = 0; j < pts.length; j++) {
    const A = pts[j],
      B = pts[(j + 1) % pts.length]
    if (j >= 8) continue
    const shape = edge(A, B),
      side = frame(shape, context)
    const size = shape.width
    side.b(stone, size / 2, 5.455, -0.143, size + 0.082, 11.13, 0.283)
    side.b(zinc, size / 2, 11.791, -0.517, size + 0.032, 4.12, 1.04)
    side.b(0x999d9c, size / 2, 13.911, -0.365, size + 0.088, 0.286, 1.531)
    if (size > 7) {
      const n = Math.floor(size / 4.45)
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) * size) / n
        side.b(seal, x, 7.39, 0.005, 1.754, 6.227, 0.151)
        if (!mobile) side.glass(x, 4.49, 0.103, 1.58, 5.88, true)
      }
    }
    side.b(stone, size / 2, 0.602, -0.166, size + 0.021, 4.4, 0.29)
    context.block(A, B, 14.19)
  }
  context.surf.flat(context.roof, pts, 13.811)
  front.line(0, 0, front.plan.width, 0, 14.25)
  f.line(0, 0, w, 0, 14.25)
  bays(f, true)
  bays(front, false)
  b(0x888b86, 0.12, 13.814, -0.08, 1.322, 0.463, 1.244)
  hospitality(f, 0, 14.468, 'rudys', 0xf2efe2, 0x51433a)
  hospitality(f, 14.468, 23.33, null, 0x343638, 0x412922)
  hospitality(f, 23.33, 33.31, 'laine', 0x20382f, 0x4b3834)
  hospitality(f, 33.31, w, 'hotel', 0x302e29, 0x745640)
  hospitality(front, 0, 19.176, null, 0x354047, 0x403128)
  hospitality(front, 19.176, front.plan.width, 'rudys', 0xf0ebdf, 0x423026)
  for (let i = 0; i < 6; i++) {
    const x = (front.plan.width * (i + 0.074)) / 6
    front.b(stone, x, 1.819, 0.16, 0.52, 4.41, 0.454)
  }
  for (const x of [0.227, 14.563, 23.174, 33.19, 44.86]) b(stone, x, 1.821, 0.146, 0.551, 4.375, 0.432)
}
