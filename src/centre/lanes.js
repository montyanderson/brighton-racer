import { mobile, safe } from '../device.js'
import { frame, threshold } from './frame.js'
import { edge, engraving } from './plan.js'
import { dining, pendant } from './cafe.js'

const ink = 0x1c191e,
  cream = 0xe4dbc5,
  green = 0x1d392e,
  chalk = 0xeee9dd,
  brass = 0xbb9354
function sash(f, u, y, w, h, v = 0.021) {
  const { b, glass } = f
  b(0xa79a80, u, y + h / 2, v, w + 0.272, h + 0.213, 0.116)
  b(0x35414b, u, y + h / 2, v + 0.062, w, h, 0.063)
  glass(u, y, v + 0.107, w, h)
  for (const k of [-1, 0, 1]) {
    b(chalk, u + k * w * 0.493, y + h / 2, v + 0.138, k ? 0.081 : 0.033, h + 0.051, 0.072)
    b(chalk, u, y + h * 0.5 + k * h * 0.49, v + 0.139, w + 0.124, 0.073, 0.093)
  }
  for (const k of [1, 2, 4, 5]) b(cream, u, y + (h * k) / 6, v + 0.123, w, 0.033, 0.044)
  b(cream, u, y - 0.057, v + 0.157, w + 0.328, 0.113, 0.286)
}
function bottleRow(f, u, y, v, n, step) {
  const { b, rod } = f
  b(0x68472c, u, y, v, n * step, 0.087, 0.327)
  const palette = [0x6b2f1e, 0x435e3d, 0x292838, 0x875f28]
  for (let i = 0; i < n; i++) {
    const x = u + (i - (n - 1) / 2) * step,
      k = palette[i % palette.length]
    if (safe) b(k, x, y + 0.216, v, 0.132, 0.359, 0.119)
    else {
      rod(k, x, y + 0.193, v, 0.136, 0.301, 0.136)
      rod(k, x, y + 0.379, v, 0.062, 0.139, 0.062)
      rod(0xefe6c4, x, y + 0.179, v, 0.139, 0.129, 0.139)
    }
  }
}

function engraver(f) {
  const { b, glass, sign, plan, art, guest, solid } = f,
    w = plan.width
  const red = 0xaa1019
  threshold(f, 2.47, red)
  b(ink, w / 2, 2.633, 0.075, w, 0.383, 0.249)
  b(red, w / 2, 3.346, 0.042, w, 1.079, 0.219)
  b(0xa3081b, w / 2, 2.869, 0.249, w + 0.129, 0.137, 0.391)
  sign('engrave', w / 2, 2.991, 0.171, w - 0.136, 0.686)
  const c = 2.434
  b(red, c, 0.483, 0.041, 2.152, 0.997, 0.242)
  sign('jewellery', c, 0.456, 0.178, 2.058, 0.331)
  glass(c, 0.993, 0.077, 2.104, 1.461)
  for (const x of [0.132, 1.362, 3.55]) b(red, x, 1.258, 0.049, 0.194, 2.622, 0.297)
  b(ink, c, 1.183, -0.47, 2.329, 0.433, 0.562)
  b(0x69432c, 1.836, 1.365, -3.863, 3.631, 2.982, 0.324)
  b(cream, 1.825, 2.563, -1.964, w, 0.111, 3.96)
  for (let i = 0; i < 3; i++) {
    b(0xbba17d, c, 1.278 + i * 0.353, -0.37, 2.032, 0.035, 0.409)
    for (let j = 0; j < 6; j++) {
      const u = c + (j - 2.5) * 0.308
      f.rod(j % 2 ? brass : 0xaab0b7, u, 1.433 + i * 0.353, -0.386, 0.183, 0.208, 0.178)
      if (!safe) b(ink, u, 1.334 + i * 0.353, -0.389, 0.207, 0.064, 0.186)
    }
  }
  b(art.strip, c, 2.37, -0.241, 1.863, 0.098, 0.073)
  solid(c, -0.529, 2.233, 0.792, 1.458)
  solid(1.909, -3.063, 3.163, 0.618, 1.333)
  b(0x764727, 1.835, 0.813, -3.048, 3.224, 1.234, 0.689)
  guest(1.47, -3.567, Math.PI, false, true)
  f.line(0, -3.826, w, -3.826, 4.36)
}

function innFront(f) {
  const { b, glass, sign, plan, art } = f
  threshold(f, 2.885, green)
  for (const [k, u] of [
    [0, 1.322],
    [1, 4.87],
  ]) {
    const w = 2.186
    b(green, u, 0.54, 0.087, w, 1.313, 0.28)
    b(cream, u, 1.088, 0.228, w + 0.118, 0.093, 0.427)
    glass(u, 1.12, 0.183, w, 1.851)
    for (let j = -2; j <= 2; j++) {
      b(green, u + j * w * 0.24, 2.046, 0.216, j % 2 ? 0.053 : 0.074, 1.881, 0.089)
    }
    for (const y of [1.176, 2.52, 2.941]) b(green, u, y, 0.206, w, 0.077, 0.141)
    b(0x255140, u, 3.211, 0.628, w + 0.32, 0.133, 1.23, 0, 0.242)
    for (let j = -5; j <= 5; j++) f.ball(green, u + j * 0.227, 2.966, 1.186, 0.295, 0.153, 0.122)
    // Two shallow bow windows with painted signboards under the glazing.
    const depth = 0.699
    b(cream, u, 4.906, 0.09, w + 0.101, 3.134, 0.579)
    for (const j of [-1, 0, 1]) {
      const a = j * 0.29,
        z = depth - Math.abs(j) * 0.109
      const bay = f.rotate(u + j * 0.731, z, a * -1)
      bay.b(cream, 0, 4.752, 0, 0.785, 3.068, 0.185)
      bay.b(0x253932, 0, 3.867, 0.162, 0.787, 1.01, 0.251)
      sash(bay, 0, 4.461, 0.697, 1.739, 0.063)
      bay.b(chalk, 0, 6.383, 0.082, 0.836, 0.153, 0.317)
    }
    if (k) sign('inn', u, 3.614, 1.014, 1.384, 0.653)
    else {
      sign('the', u, 4.011, 1.014, 0.76, 0.317)
      sign('market', u, 3.511, 1.017, 2.038, 0.497)
    }
    for (const y of [3.313, 4.408]) b(cream, u, y, 0.771, 2.292, 0.075, 0.317)
    for (const y of [6.948, 9.673]) sash(f, u, y, 1.303, 1.974)
    b(art.strip, u, 2.823, -0.252, 1.996, 0.069, 0.102)
  }
  for (const u of [0.116, 2.407, 3.84, 6.162]) b(cream, u, 1.427, 0.183, 0.198, 3.507, 0.38)
  f.rod(brass, plan.door, 3.84, 0.469, 0.039, 1.446, 0.048)
  f.b(ink, plan.door, 4.473, 0.853, 0.081, 0.079, 1.508)
  for (const k of [-1, 1]) {
    const blade = f.rotate(plan.door, 1.221, (k * Math.PI) / 2)
    blade.b(green, 0, 3.94, 0.038, 1.117, 0.89, 0.059)
    blade.sign('pub', 0, 3.783, 0.087, 1.058, 0.302)
  }
  b(green, plan.door, 2.83, 0.034, 1.346, 0.354, 0.115)
  sign('pub', plan.door, 2.685, 0.114, 1.288, 0.269)
}
export function marketInn(f, pts) {
  const { b, context, art, plan } = f,
    w = plan.width
  for (const j of [0, 1, 4]) {
    const A = pts[j],
      B = pts[(j + 1) % pts.length],
      shape = edge(A, B)
    const side = frame(shape, context)
    side.b(cream, shape.width / 2, 5.728, -0.057, shape.width + 0.021, 13.092, 0.124)
    context.block(A, B, 12.64)
  }
  context.surf.flat(art.paving, pts, 0.156, 3.29)
  context.surf.flat(context.roof, pts, 12.311, 4.64)
  b(0xf2eee4, w / 2, 7.702, -0.206, w, 9.493, 0.405)
  b(0xccc1ac, w / 2, 12.34, 0.077, w, 0.464, 0.392)
  b(0xd2b79b, w / 2, 3.122, -2.493, w, 0.17, 4.938)
  b(0xebdfd0, 6.31, 2.13, -2.449, 0.185, 4.464, 4.991)
  f.line(6.31, 0, 6.31, -5.281, 4.23)
  f.floor(art.clay, 4.817, 3.334, 12.11, 6.612, 3.441, 0.138)
  innFront(f)
  const shop = frame(engraving, context)
  shop.b(0xe7e2d9, 1.814, 8.082, -0.09, 3.689, 8.845, 0.175)
  for (const h of [4.196, 6.873, 9.611]) sash(shop, 1.82, h, 1.353, 1.946, 0.032)
  engraver(shop)
  b(0x482c20, 3.49, 1.49, -4.376, 5.761, 3.075, 0.476)
  for (const y of [1.41, 2.07]) bottleRow(f, 3.36, y, -4.01, 17, 0.261)
  b(0x63412a, 3.42, 0.579, -2.907, 5.257, 1.235, 0.81)
  b(0xa07043, 3.42, 1.264, -2.907, 5.393, 0.138, 0.894)
  f.solid(3.42, -2.907, 5.333, 0.964, 1.36)
  f.guest(3.09, -3.587, Math.PI, false, true)
  for (const u of [1.208, 4.987]) {
    pendant(f, u, -1.575, 3.066, 0.492)
    dining(f, u, 1.434, false, 0x9e7146)
    if (!mobile) f.guest(u - 0.718, 1.434, Math.PI * 0.5, true)
  }
}

// Only this stretch of the much larger, irregular corner block is replaced.
export function knoops(f) {
  const { plan, b, rod, glass, art, sign, solid, panel } = f
  const { door: u, h, width: w } = plan
  const sand = 0xcfbfa5,
    base = 0xae9978
  threshold(f, 2.854, ink)
  f.floor(art.clay, w / 2, 1.354, w + 0.093, 2.633, 3.441, 0.138)
  f.floor(art.paving, w / 2, -3.581, w, 7.203, 4.5)
  b(cream, w / 2, (h + 3.69) / 2, -0.083, w, h - 3.687, 0.194)
  for (let y = 5.34; y < h - 1.893; y += 2.973)
    for (const x of [1.04, 3.161, 5.74]) sash(f, x, y, 1.349, 1.934, 0.08)
  for (const y of [4.019, 4.958, h - 0.63, h - 0.178]) {
    b(base, w / 2, y, 0.066, w + 0.053, 0.142, 0.291)
    b(chalk, w / 2, y + 0.064, 0.125, w + 0.15, 0.082, 0.324)
  }
  for (const x of [0.17, 3.575, 4.09, w - 0.199]) {
    rod(sand, x, 1.63, 0.31, 0.423, 3.038, 0.433)
    for (const j of [0, 1, 2, 3]) {
      const y = 0.362 + j * 0.686
      b(sand, x, y, 0.308, 0.592, 0.351, 0.548)
      b(base, x, y - 0.176, 0.32, 0.613, 0.042, 0.56)
    }
    for (let j = 0; j < 4; j++) {
      const span = 0.473 + j * 0.084
      b(j % 2 ? cream : sand, x, 2.74 + j * 0.097, 0.343, span, 0.108, span)
    }
  }
  b(0x19191d, u, 3.745, 0.158, 3.379, 1.896, 0.286)
  for (const k of [-1, 1]) {
    b(sand, u + 1.572 * k, 3.355, 0.269, 0.676, 0.645, 0.705)
    b(cream, u + 1.572 * k, 3.663, 0.281, 0.802, 0.133, 0.831)
    glass(u + 1.283 * k, 0.118, 0.013, 0.557, 2.781)
    for (let i = 0; i < 11; i++) {
      const a = 0.109 + (i + 0.5) * 0.106
      const x = u + k * 1.753 * Math.cos(a),
        y = 3.589 + 1.294 * Math.sin(a)
      const angle = k * Math.atan2(1.294 * Math.cos(a), -1.753 * Math.sin(a))
      b(cream, x, y, 0.352, 0.238, 0.229, 0.518, angle)
      b(sand, x, y - 0.124, 0.462, 0.24, 0.112, 0.394, angle)
    }
  }
  rod(sand, u, 4.588, 0.368, 0.877, 0.361, 0.874, 0, Math.PI / 2)
  rod(cream, u, 4.588, 0.562, 0.785, 0.083, 0.783, 0, Math.PI / 2)
  sign('number', u, 3.674, 0.317, 0.285, 0.241)
  sign('choc', u, 3.041, 0.319, 1.895, 0.367)
  const c = 5.681
  b(sand, c, 3.349, 0.178, 3.499, 0.738, 0.577)
  b(cream, c, 3.761, 0.179, 3.558, 0.136, 0.649)
  sign('choc', c, 3.189, 0.487, 1.806, 0.36)
  glass(c, 0.216, 0.079, 2.627, 2.805)
  b(ink, c, 0.126, 0.083, 2.624, 0.306, 0.179)
  for (const i of [-1, 1]) b(ink, c + i * 0.51, 1.599, 0.097, 0.074, 2.898, 0.088)
  b(0x5e432f, w / 2, 3.41, -3.755, w, 0.162, 7.568)
  b(0x664c39, w / 2, 1.53, -7.418, w, 4.02, 0.175)
  f.line(0, -7.216, w, -7.216, 3.6)
  for (const k of [-1, 1]) {
    const x = w / 2 + (k * (w - 0.093)) / 2
    b(cream, x, 1.496, -3.717, 0.129, 4.184, 7.41)
    f.line(x, 0, x, -7.4, 3.64)
  }
  panel(art.ash, w / 2, 0.118, -7.241, w, 3.365, 3.18, 1)
  for (const y of [0.43, 1.126, 1.799, 2.39]) {
    b(ink, 3.722, y, -6.97, 6.597, 0.063, 0.487)
    for (let j = 0; j < (safe ? 9 : 19); j++) {
      const x = 0.762 + (safe ? 0.722 : 0.333) * j
      b([0x522d23, 0x705739, 0x936345, 0x3d201d][j % 4], x, y + 0.258, -6.949, 0.288, 0.439, 0.244)
      b(chalk, x, y + 0.253, -6.82, 0.174, 0.209, 0.019)
    }
  }
  sign('choc', 3.81, 2.925, -6.873, 1.967, 0.368)
  const side = f.rotate(5.87, -3.41, Math.PI * 0.5)
  side.b(0x855b39, 0, 0.651, 0, 5.08, 1.341, 0.958)
  side.b(ink, 0, 1.338, 0, 5.184, 0.083, 1.148)
  for (let i = 0; i < 12; i++) side.b(0xb38e66, -2.337 + i * 0.422, 0.684, 0.477, 0.052, 1.21, 0.06)
  solid(5.863, -3.393, 1.144, 5.124, 1.379)
  b(sand, 5.92, 1.618, -2.111, 0.603, 0.425, 0.722)
  f.guest(6.843, -3.71, -Math.PI / 2, false, true)
  for (const x of [2.31, 5.866]) for (const z of [-1.397, -4.723]) pendant(f, x, z, 3.314, 0.734)
  dining(f, 2.127, -5.07)
  dining(f, 5.762, 1.235, false, 0x2d3034)
  f.line(0.272, 1.409, 0.775, 1.409, 1.18)
  b(ink, 0.523, 0.731, 1.395, 0.714, 1.014, 0.067, 0, -0.162)
  sign('knoops', 0.523, 0.852, 1.496, 0.682, 0.181)
}
