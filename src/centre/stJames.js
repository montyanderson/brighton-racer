import { mobile, safe } from '../device.js'
import { rowKit } from './rowKit.js'
import { burgers, discount } from './avenue.js'
import menu from '../textures/references/chicken.jpg?no-inline'
import greek from '../textures/references/im0.jpg?no-inline'
import antiques from '../textures/references/dovimg1.jpg?no-inline'

const ink = 0x1f1b1b,
  porcelain = 0xeee4cf,
  brass = 0xba9660
// Each side of the bay has its own pane and sill. Reflect on the
// actual angle instead of painting a corner onto a flat rectangle.
function bay(f, x, w, y, trim, v, bars) {
  const center = w * 0.388,
    side = (w - center) / 2
  for (const sign of [-1, 0, 1]) {
    const angle = sign ? -sign * Math.atan2(v - 0.107, side) : 0
    const arm = f.rotate(x + sign * (center + side) * 0.5, sign ? (v + 0.107) * 0.5 : v, angle)
    const span = sign ? Math.hypot(side, v - 0.107) : center
    const { b, glass } = arm
    b(trim, 0, y, -0.105, span + 0.048, 2.264, 0.22)
    b(sign ? 0x313940 : 0x424d52, 0, y, 0.031, span - 0.044, 2.044, 0.058)
    glass(0, y - 1.016, 0.068, span - 0.039, 2.032)
    for (const k of [-1, 1]) {
      b(trim, k * (span - 0.034) * 0.5, y, 0.093, 0.052, 2.105, 0.084)
      b(trim, 0, y + k * 1.033, 0.093, span + 0.067, 0.108, 0.126)
      b(trim, 0, y + k * 1.128, 0.079, span + 0.115, 0.102, 0.214)
    }
    b(trim, 0, y + 0.241, 0.098, span, 0.065, 0.081)
    if (bars) {
      for (const h of [-0.579, -0.166, 0.648]) b(trim, 0, y + h, 0.089, span, 0.032, 0.039)
      if (!sign) b(trim, 0, y, 0.089, 0.03, 2.064, 0.039)
    }
  }
}
function casements(f, x, w, trim = porcelain, v = 0.42) {
  for (const y of [4.849, 7.914]) {
    bay(f, x, w, y, trim, v, false)
  }
  f.b(trim, x, 6.34, v * 0.5, w + 0.179, 0.779, v + 0.095)
}

function chicken(f) {
  const { b, plan, jamb, leaf, room, shopWindow, print, badge, photo, guest } = f
  const { mid, width, left, right, door, gap } = plan
  const red = 0xb71912,
    tiles = 0x195039
  room(red, 0xefe3cf, 2.176)
  casements(f, 0.397, 2.082)
  for (const i of [-1, 1]) {
    b(porcelain, 0.385 + 1.24 * i, 6.39, 0.22, 0.16, 5.87, 0.735)
    b(0xcdbfa8, 0.385 + 1.22 * i, 6.47, 0.47, 0.24, 0.136, 0.323)
  }
  b(0xe4d6c1, mid, 9.436, 0.12, width + 0.04, 0.153, 0.381)
  b(red, mid, 2.956, 0.165, width, 0.894, 0.562)
  b(0x732022, mid, 3.412, 0.155, width + 0.057, 0.081, 0.572)
  print('chicken', mid, 2.539, 0.455, 2.35, 0.835)
  badge('roundel', right - 0.383, 3.14, 1.054, 0.784)
  jamb(door, gap, red)
  b(0x711a17, door, -0.291, 0.15, gap + 0.129, 0.657, 0.517)
  b(0xbb8870, door, 0.045, 0.223, gap + 0.131, 0.039, 0.44)
  leaf(door, gap, red, 0.095, 2.571, -0.106)
  for (const j of [-1, 1]) {
    const x = j === 1 ? right - 0.31 : left + 0.257
    b(red, x, 1.285, 0.05, 0.545, 2.637, 0.246)
    b(tiles, x, 0.248, 0.109, 0.581, 1.122, 0.236)
  }
  shopWindow(-1.273, 2.284, 3, red, 0.791, 2.481, 0.112)
  const mortar = 0x53604a
  b(mortar, 0.501, 0.033, 0.164, 3.58, 1.391, 0.18)
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 18; i++)
      b((i + j * 3) % 4 ? tiles : 0x235a48, i * 0.197 - 1.166, 0.629 - j * 0.187, 0.258, 0.188, 0.18, 0.02)
  b(0xefe1cb, 0.497, 0.752, 0.225, 3.623, 0.084, 0.32)
  // The menu behind the glazing is also visible in the playable room.
  photo(menu, mid + 0.276, 1.224, -2.081, 3.27, 1.297, 0.005, 0.006, 0.227, 0.472)
  b(0xb72516, mid, 0.55, -1.293, 4.097, 1.028, 0.445)
  b(0xf4f0ee, mid, 1.081, -1.293, 4.144, 0.078, 0.592)
  guest(0.565, -1.749, Math.PI, false, true)
  for (const i of [-1, 1]) {
    const x = mid + 1.194 * i
    b(ink, x, 1.282, -1.127, 0.371, 0.323, 0.103)
    b(0x777977, x, 1.281, -1.072, 0.343, 0.284, 0.014)
  }
  print('roundel', 1.753, 1.261, 0.066, 0.443, 0.458)
  print('card1', -0.652, 1.19, 0.054, 0.61, 0.782)
  print('stripe', 0.5, 2.146, -0.869, 3.41, 0.379)
}

function outfitters(f) {
  const { plan, room, shopWindow, b, rod, glass, guest, print, base, jamb, leaf } = f
  const blue = 0x2c4663,
    lip = 0x547090
  const { mid, left, right, door, gap, width } = plan
  room(blue, 0x32353d, 2.158)
  for (let k = -2; k <= 2; k++) {
    const u = k * 2.862
    if (Math.abs(k) === 1) casements(f, u, 1.782)
    else for (const y of [4.74, 7.761]) f.upper(u, y, 1.442, 2.127, porcelain, 0.103, 2)
  }
  b(0xf0eadb, mid, 9.614, 0.125, width, 0.124, 0.309)
  b(blue, mid, 2.974, 0.179, width, 0.842, 0.368)
  b(lip, mid, 3.438, 0.157, width + 0.052, 0.14, 0.622)
  b(blue, mid, 3.356, 0.333, width + 0.026, 0.129, 0.287)
  b(0x172335, mid, 2.539, 0.172, width, 0.095, 0.533)
  b(blue, door, 2.957, 0.351, gap + 0.42, 0.766, 0.239)
  print('paw', door, 2.624, 0.483, 0.671, 0.666)
  print('prowler', 2.17, 2.687, 0.371, 3.759, 0.556)
  jamb(door, gap, blue)
  const y = base(door, 0)
  leaf(door - 0.312, 1.124, blue, y + 0.151, 2.53, -0.664)
  b(blue, door + 0.568, 1.511, -0.749, 0.562, 3.142, 0.109)
  glass(door + 0.571, y + 0.718, -0.681, 0.432, 1.637)
  for (const j of [-1, 1]) {
    b(blue, door + j * (gap / 2 + 0.028), 1.282, -0.43, 0.092, 2.684, 0.827)
    b(lip, door + j * (gap / 2 + 0.148), 1.367, 0.153, 0.166, 2.834, 0.115)
  }
  const colours = [0x11233c, 0x8f1e33, 0xe8b632, 0x2d7e7a, 0xe8dbc6, 0x181920, 0xb94152]
  const display = (l, r, count, s) => {
    const w = (r - l) / count
    for (let i = 0; i < count; i++) {
      const id = i + s,
        x = l + w * (i + 0.5)
      const bottom = Math.max(0.335, base(x, 0) + 0.564)
      shopWindow(x - w / 2, x + w / 2, 1, blue, bottom, 2.544, 0.089)
      for (const j of [-1, 1]) {
        b(lip, x, bottom - 0.265 + 0.148 * j, 0.169, w - 0.27, 0.044, 0.068)
        b(blue, x + w * 0.5 * j, (bottom + 2.41) / 2, 0.158, 0.136, 3.494, 0.173)
      }
      b(0x857865, x, bottom - 0.094, -0.598, w, 0.152, 1.254)
      if (id % 2 === 0) {
        for (let n = 0; n < 3; n++) {
          const h = bottom + 0.054 + ((2.43 - bottom) * n) / 3
          b(0xb9afa4, x, h, -0.622, w - 0.204, 0.063, 0.51)
          for (let k = -2; k <= 2; k++) {
            const X = x + k * w * 0.181,
              col = colours[(k + 2 + n * 3 + id) % 7]
            b(col, X, h + 0.187, -0.614, w * 0.161, 0.337, 0.345)
            if (!safe) {
              b(0xd5cbb7, X, h + 0.241, -0.436, w * 0.156, 0.065, 0.021)
              b(ink, X, h + 0.173, -0.435, w * 0.071, 0.026, 0.03)
            }
          }
        }
      } else {
        b(0x9b9f9e, x, 2.134, -0.671, w - 0.137, 0.062, 0.058)
        for (let j = -2; j <= 2; j++) {
          const X = x + j * w * 0.157,
            c = colours[(j + 3 + id) % 7]
          b(c, X, 1.607, -0.748, w * 0.146, 0.756, 0.433, 0, 0, 0.08)
          b(c, X, 1.921, -0.531, w * 0.186, 0.239, 0.092)
          rod(ink, X, 2.048, -0.671, 0.02, 0.158, 0.021)
        }
        print('card' + (id % 3), x + w * 0.182, bottom + 0.187, -0.176, 0.649, 0.831)
      }
    }
  }
  display(left + 0.129, door - 0.984, 2, 0)
  display(door + 1.023, right - 0.119, 4, 2)
  if (!mobile) guest(door - 0.177, -1.628, Math.PI)
}

function souvlaki(f) {
  const { b, room, plan, print, shopWindow, jamb, leaf, photo, base, shade, rod } = f
  const { left, right, mid, width, door, gap } = plan
  const navy = 0x112837
  room(0xdcd6c4, navy, 1.741)
  for (const k of [-1, 1]) {
    const u = mid + k * 0.983
    bay(f, u, 1.249, 4.74, 0xf1ebdf, 0.351, true)
    b(0xe7dbbd, u, 6.151, 0.133, 1.343, 0.571, 0.515)
    b(0x605e50, u, 6.431, 0.126, 1.497, 0.09, 0.591)
    b(0x784b32, u, 6.985, -0.327, 2, 1.21, 1.57, 0, 0.37)
    b(porcelain, u, 6.93, 0.134, 0.904, 1.256, 0.987)
    f.upper(u, 7.013, 0.742, 0.972, porcelain, 0.541, 2)
    b(0x3e3934, u, 7.669, 0.131, 1.079, 0.127, 1.21)
  }
  // Bright blue channel board below the silver light rail. Retain the
  // original shop footprint so the door and the kitchen still line up.
  b(0x0757a2, mid, 2.911, 0.144, width, 0.828, 0.459)
  b(0x243441, mid, 2.523, 0.176, width, 0.055, 0.459)
  b(0xadb8be, mid, 3.35, 0.156, width + 0.075, 0.056, 0.571)
  b(0xf8fbfd, mid, 3.501, 0.454, width + 0.098, 0.029, 0.036)
  for (const offset of [-1.85, -0.61, 0.61, 1.85])
    b(0x8998a1, mid + offset, 3.418, 0.452, 0.022, 0.176, 0.022)
  print('greek', mid, 2.605, 0.384, width - 0.09, 0.662)
  jamb(door, gap, navy)
  leaf(door, gap, ink, f.base(door, 0) + 0.13, 2.479, -0.341)
  photo(greek, mid - 0.174, 0.262, -1.643, 3.353, 2.239, 0.37, 0.157, 0.596, 0.353)
  b(0x213644, mid, 0.557, -1.263, width - 0.185, 0.989, 0.497)
  for (let i = 0; i < 14; i++)
    b(i % 2 ? 0xc6ad83 : 0xb29466, mid + (i - 6.5) * 0.271, 0.581, -1.014, 0.223, 0.927, 0.042)
  b(porcelain, mid, 1.078, -1.239, width - 0.102, 0.088, 0.619)
  print('kitchen', mid + 0.669, 1.819, -1.303, 1.541, 0.589)
  b(0xb9a889, mid - 1.08, 1.747, -1.282, 0.817, 1.304, 0.104)
  for (let i = 0; i < 5; i++)
    rod(
      i % 2 ? 0x9c4c23 : 0xac6438,
      mid - 1.08,
      1.256 + i * 0.159,
      -1.158,
      0.229 + i * 0.037,
      0.168,
      0.225 + i * 0.037,
    )
  rod(0x696658, mid - 1.08, 2.074, -1.158, 0.056, 0.427, 0.056)
  b(0x968a77, mid - 1.08, 2.309, -1.173, 0.731, 0.148, 0.437)
  for (const k of [-1, 1]) {
    const a = k < 0 ? left + 0.061 : door + 0.616,
      end = k < 0 ? door - 0.62 : right - 0.079,
      u = (a + end) / 2,
      w = end - a
    shopWindow(a, end, 1, 0xebe7d9, 0.679, 2.513, 0.158)
    b(porcelain, u, 0.923, -0.33, w - 0.04, 0.077, 0.779)
    b(0xcea16c, u, 1.113, -0.552, w - 0.201, 0.307, 0.098)
    for (let j = -2; j <= 2; j++)
      rod(j % 2 ? 0x8d332d : 0xebe4b1, u + j * 0.186, 1.128, -0.202, 0.119, 0.341, 0.126)
    const y = base(u, 1.077)
    b(0xf7efe2, u, y + 0.897, 1.22, 0.647, 0.064, 0.656)
    rod(0xb4ac9e, u, y + 0.507, 1.22, 0.065, 0.756, 0.065)
    rod(0xb4ac9e, u, y + 0.163, 1.22, 0.392, 0.049, 0.397)
    for (const j of [-1, 1]) {
      const X = u + j * 0.445
      b(0xbf9968, X, y + 0.583, 1.219, 0.339, 0.057, 0.399)
      b(0xc7a271, X + j * 0.161, y + 0.896, 1.219, 0.052, 0.162, 0.36)
      b(0xe6d8c3, X + j * 0.16, y + 0.98, 1.219, 0.045, 0.034, 0.397)
      b(0xe6d8c3, X - j * 0.128, y + 0.827, 1.219, 0.039, 0.043, 0.379)
      for (const s of [-1, 1]) {
        b(0xc5c2b7, X + j * 0.154, y + 0.587, 1.219 + s * 0.165, 0.027, 0.838, 0.024)
        b(0xccc4bc, X - j * 0.118, y + 0.346, 1.219 + s * 0.165, 0.03, 0.453, 0.03)
      }
    }
    shade(u, 1.219, 1.11, 0.624, 0.136)
  }
}

function blackDove(f) {
  const { plan, b, room, jamb, print, glass, photo, ball, rod, guest, shopWindow, art } = f
  const { mid, left, width, right, door, gap } = plan
  const charcoal = 0x353537
  room(0x231f1c, 0x181512, 1.86)
  b(charcoal, mid, 6.387, 0.009, width, 6.398, 0.177)
  for (const u of [mid - 3.2, mid + 3.2]) {
    casements(f, u, 2.357, 0x302f30, 0.511)
    for (const y of [3.541, 6.426, 9.263]) {
      b(0x19191b, u, y, 0.373, 2.795, 0.165, 0.819)
      b(0x494547, u, y + 0.063, 0.649, 2.902, 0.052, 0.351)
    }
  }
  for (const y of [3.388, 6.342, 9.439, 9.672]) b(0x1d1d1f, mid, y, 0.18, width + 0.134, 0.139, 0.472)
  b(0x141313, mid, 6.688, 0.201, 1.71, 2.49, 0.254)
  b(0x333134, mid, 6.688, 0.305, 1.478, 2.237, 0.186)
  b(0x151618, mid, 5.455, 0.352, 1.97, 0.165, 0.302)
  for (const k of [-1, 1]) b(0x191b1e, mid + k * 0.501, 8.106, 0.249, 1.134, 0.117, 0.274, -k * 0.308)
  b(0x151618, mid, 2.965, 0.209, width, 0.792, 0.447)
  b(0x302d2c, mid, 3.372, 0.256, width + 0.057, 0.115, 0.618)
  print('dove', mid, 2.678, 0.442, 4.649, 0.469)
  // The old frosted door is separate from the panelled entrance to the bar.
  b(ink, left + 1.108, 0.968, 0.015, 2.197, 3.535, 0.335)
  b(0x757472, left + 1.165, 1.269, 0.171, 1.112, 1.975, 0.114)
  b(0x2d2926, left + 1.165, 0.747, 0.206, 1.12, 1.16, 0.073)
  for (const k of [-1, 1]) b(ink, left + 1.165 + k * 0.552, 1.253, 0.234, 0.168, 2.341, 0.216)
  b(ink, right - 1.269, 1.131, -0.281, 2.518, 3.81, 0.791)
  jamb(door, gap, charcoal)
  b(0x4d231e, door, 1.319, -0.46, gap, 2.577, 0.299)
  for (const k of [-1, 1]) {
    b(0x312121, door + k * 0.32, 0.72, -0.329, 0.575, 0.914, 0.107)
    b(0x61281f, door + k * 0.32, 0.718, -0.259, 0.446, 0.763, 0.061)
    b(0x1a1716, door + k * 0.32, 1.831, -0.251, 0.547, 0.942, 0.094)
    glass(door + k * 0.32, 1.393, -0.181, 0.514, 0.886, true)
    b(0x211918, door + 0.766 * k, 1.344, -0.156, 0.179, 2.614, 0.613)
  }
  b(brass, door - 0.502, 1.107, -0.131, 0.051, 0.388, 0.089)
  print('door', door, 1.162, -0.167, 0.339, 0.233)
  const a = left + 2.303,
    z = door - gap / 2 - 0.181,
    x = (a + z) / 2
  shopWindow(a, z, 7, charcoal, 0.788, 2.377, 0.159)
  photo(antiques, x, 0.529, -1.741, z - a + 0.511, 1.911, 331 / 800, 107 / 600, 494 / 800, 188 / 600)
  b(0x5c412b, x, 0.896, -0.456, z - a, 0.063, 0.458)
  for (let i = 0; i < 7; i++) {
    const u = a + ((z - a) * (i + 0.48)) / 7
    b(0x2c231b, u, 2.191, -0.372, 0.021, 0.469, 0.027)
    ball(art.strip, u, 1.963, -0.38, 0.162, 0.216, 0.168)
    rod(brass, u, 2.079, -0.381, 0.171, 0.081, 0.17)
    for (let j = 0; j < (safe ? 1 : 3); j++) {
      const X = u + (j - 1) * 0.159,
        col = [0x56351d, 0x345239, 0x844424][(i + j) % 3]
      rod(col, X, 1.093, -0.366, 0.109, 0.309, 0.104)
      rod(col, X, 1.269, -0.366, 0.045, 0.117, 0.049)
      if (!mobile) rod(0xe2cda1, X, 1.083, -0.364, 0.116, 0.119, 0.113)
    }
  }
  if (!mobile) guest(0.922, -1.312, Math.PI)
  print('bird', left + 1.141, 1.438, 0.242, 0.697, 0.688)
  for (let i = 0; i < 26; i++) {
    const u = mid + ((i - 12.5) * width) / 27
    b(0x333131, u, 2.565, 0.374, 0.041, 0.095, 0.079)
    ball(art.strip, u, 2.506, 0.374, 0.043, 0.074, 0.043)
  }
}

const fronts = {
  'The Black Dove': blackDove,
  'Souvlaki Greekery': souvlaki,
  "Morley's": chicken,
  Prowler: outfitters,
  "McDonald's": burgers,
  Poundland: discount,
}

export function featureFront(shop, surf, along, put, block) {
  const f = rowKit(shop, surf, along, put)
  const { plan, p } = f
  fronts[plan.name](f)
  if (block) {
    block(p(plan.left, 0.291), p(plan.right, 0.291), 3.57)
    block(p(plan.left, 1.31), p(plan.right, 1.31), 4.02, true)
  }
}
