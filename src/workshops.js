import * as T from 'three'
import { canvas, pole } from './art.js'
import { mobile, safe } from './device.js'
import { relief } from './grade.js'
import { wall, fixedWall } from './streets.js'
import { marineGarage as marine } from './workshopPlan.js'
import { sides, drum, iron, lead } from './siteKit.js'

const yellow = 0xfbbb32,
  white = 0xe5e4da,
  blue = 0x203756,
  red = 0xb72e2e
const roller = 0xa4afb6,
  black = 0x171920
const tube = new T.MeshBasicMaterial({ color: 0xfff9df })
const tyre = new T.TorusGeometry(0.244, 0.104, 7, mobile ? 12 : 24)
const rim = new T.TorusGeometry(0.261, 0.024, 6, 24)

// Lettering is drawn once per workshop. No exterior photographs, map
// tiles, off-site requests or third-party fonts are used in the scene.
const signs = new Map()
function painted(key, bg, draw) {
  if (signs.has(key)) return signs.get(key)
  const map = canvas(1024, 248, (g, w, h) => {
    g.fillStyle = bg
    g.fillRect(0, 0, w, h)
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const text = (str, font, color, y, x = w / 2, width = w - 48) => {
      g.font = font
      g.fillStyle = color
      g.fillText(str, x, y, width)
    }
    draw(g, text)
  })
  const mat = new T.MeshStandardMaterial({ map, roughness: 0.52, emissive: 0x292929, emissiveMap: map })
  signs.set(key, mat)
  return mat
}
function typography(word, bg = '#173458', fg = '#eff6fa') {
  return painted(word, bg, (_, text) => text(word, '900 136px Arial', fg, 132))
}
function rack({ put, b }, x, y, z, n) {
  b(iron, x, y + 0.093, z, n * 0.231 + 0.157, 0.162, 0.77)
  for (let i = 0; i < n; i++) {
    const a = x + (i - (n - 1) * 0.5) * 0.231
    put(tyre, black, a, y + 0.473, z, 1, 1, 1, Math.PI / 2)
    if (!mobile)
      for (const k of [-0.037, 0.037]) put(rim, 0x27292a, a + k, y + 0.473, z, 1.236, 1.236, 1, Math.PI / 2)
  }
}
function toolChest({ b }, x, y, z, c) {
  b(c, x, y + 0.48, z, 1.09, 0.89, 0.55)
  b(lead, x, y + 0.96, z, 1.14, 0.089, 0.572)
  for (let i = 0; i < 6; i++) {
    b(iron, x, y + 0.207 + i * 0.127, z + 0.29, 1.013, 0.031, 0.032)
    b(0xe7dfc8, x, y + 0.212 + i * 0.127, z + 0.32, 0.428, 0.013, 0.032)
  }
}
function strip({ b }, u, y, z, w) {
  b(iron, u, y, z, w, 0.091, 0.232)
  b(tube, u, y - 0.054, z, w - 0.105, 0.067, 0.162)
}
function rollerDoor({ b }, x, w, h, c) {
  b(iron, x, 1.71, 0.086, w, 3.28, 0.13)
  b(c, x, h * 0.5 + 0.06, 0.18, w - 0.121, h - 0.11, 0.053)
  for (let i = 0; i < h - 0.108; i += safe ? 0.241 : 0.13) b(roller, x, i, 0.216, w - 0.143, 0.024, 0.034)
  b(iron, x, 0.224, 0.272, w - 0.046, 0.18, 0.12)
  for (const s of sides) b(0x687178, x + (s * w) / 2, h * 0.5, 0.231, 0.133, h, 0.241)
}
// Fit the same ramp hardware to three different bay dimensions. Follow
// the sampled height along the floor, especially on the Race Hill slope.
function service(kit, { bay, x, z }, trim) {
  const { b, put } = kit
  const { width: w, depth: d, lintel: h, toWorld } = bay,
    datum = relief(x, z)
  const level = (u, v) => relief(...toWorld(u, v)) - datum + 0.177
  const back = level(0, -d)
  const top = h + Math.max(0, back - 0.49)
  b(0x697278, 0, top + 0.081, -d / 2, w + 0.21, 0.168, d)
  b(0xb9c2c4, 0, (top - 1.66) / 2, -d, w, top + 1.66, 0.148)
  b(trim, 0, back + 1.09, -d + 0.089, w, 0.206, 0.058)
  for (const s of sides) {
    const u = (s * w) / 2
    b(0xbec1be, u, (top - 1.8) / 2, -d * 0.5, 0.121, top + 1.8, d)
    b(trim, u - s * 0.061, 0.336, -d * 0.5, 0.064, 1.54, d - 0.091)
    b(0x444851, u, h * 0.5, 0.052, 0.144, h, 0.174)
    for (let i = 0; i < 10; i++)
      b(i % 2 ? yellow : black, u, 0.267 + i * 0.157, 0.158, 0.117, 0.151, 0.028, 0, 0.29)
    const at = Math.min(d * 0.45, 5.25)
    const y = level(u * 0.878, -at)
    b(iron, u * 0.855, y + 0.109, -at, 0.34, 0.212, 0.665)
    b(trim, u * 0.86, y + 1.258, -at, 0.268, 2.482, 0.382)
    b(roller, u * 0.86, y + 1.21, -at + 0.197, 0.123, 2.14, 0.057)
    b(yellow, u * 0.86, y + 1.884, -at + 0.253, 0.141, 0.262, 0.076)
    b(iron, u * 0.86, y + 1.958, -at + 0.297, 0.049, 0.061, 0.01)
    // Track channels are set in short strips, following the slope.
    for (let i = 0; i < 9; i++) {
      const v = -1.19 - i * 0.673
      const slope = Math.atan2(level(0, v - 0.34) - level(0, v + 0.34), 0.68)
      b(0x555c61, s * 0.831, level(s * 0.831, v), v, 0.442, 0.058, 0.679, 0, 0, slope)
      b(yellow, s * 1.04, level(s * 1.04, v) + 0.034, v, 0.041, 0.026, 0.673, 0, 0, slope)
    }
    strip(kit, u * 0.47, h - 0.05, -0.638, 1.26)
    for (let v = -3; v > -d; v -= 3.09) strip(kit, u * 0.47, top - 0.149, v, 1.19)
    put(pole, red, u * 0.87, level(u, -2) + 0.424, -2, 0.178, 0.631, 0.178)
    b(iron, u * 0.87, level(u, -2) + 0.766, -2, 0.069, 0.118, 0.216)
  }
  b(iron, 0, h, 0.051, w + 0.18, 0.192, 0.26)
  toolChest(kit, -w / 2 + 0.773, back, -d + 0.512, red)
  rack(kit, 0.657, back, -d + 0.53, 6)
  if (!safe) {
    rack(kit, 0.657, back + 0.841, -d + 0.53, 6)
    for (let i = 0; i < 7; i++) {
      const x = -1.35 + i * 0.119
      b(i % 2 ? 0x8b1921 : 0x296d92, x, back + 1.132, -d + 0.571, 0.113, 0.27, 0.129)
      b(roller, x, back + 1.291, -d + 0.571, 0.059, 0.058, 0.087)
    }
  }
}

export function marineGarage(kit, node, site) {
  const { b, put } = kit
  service(kit, site, red)
  const navy = 0x202833
  b(0x555860, -2.37, 4.06, -6.24, 9.904, 0.19, 12.73)
  for (const s of sides) {
    b(navy, s * 2.275, 1.29, -6.36, 0.338, 5.55, 12.82)
    b(white, s * 2.319, 2.281, 0.112, 0.078, 4.62, 0.124)
    b(0xbdc0bf, -2.44 + s * 2.51, 4.582, -6.293, 5.21, 0.186, 13.011, 0, -s * 0.195)
    b(white, -2.44 + s * 2.51, 4.51, 0.156, 5.21, 0.117, 0.24, 0, -s * 0.195)
    for (let j = 0; j < 9; j++) {
      const u = (j + 0.5) * 0.56
      b(0x586070, -2.44 + s * u, 5.107 - u * 0.196, -6.239, 0.044, 0.047, 12.821)
      b(navy, -2.44 + s * u, 4.36 - u * 0.092, 0.014, 0.56, 1.288 - u * 0.18, 0.166)
    }
  }
  // White clad reception and black glazed office door left of the lane.
  b(white, -4.872, 1.19, -3.216, 5.079, 5.819, 6.57)
  b(navy, -2.951, 1.503, 0.079, 1.586, 5.809, 0.182)
  b(white, -3.42, 1.162, 0.219, 1.01, 2.341, 0.13)
  b(0x213444, -3.42, 1.52, 0.295, 0.821, 1.341, 0.021)
  b(white, -3.42, 1.701, 0.314, 0.832, 0.057, 0.056)
  b(lead, -3.09, 1.371, 0.34, 0.052, 0.277, 0.056)
  for (const u of [-6.72, -5.66, -4.61]) kit.window(u, 0.838, 0.161, 0.954, 1.472, white)
  for (let j = 0; j < 11; j++) b(0xb9c5c9, -5.59, 2.445 + 0.166 * j, 0.095, 3.63, 0.017, 0.043)
  b(typography('RECEPTION', '#242e38'), -3.44, 1.988, 0.338, 0.747, 0.171, 0.025)
  b(typography('M O T', '#09548a'), -4.001, 2.383, 0.251, 0.687, 0.291, 0.033)
  for (const [i, letter] of [...'MOT'].entries())
    b(
      painted(letter, '#202833', (_, text) => text(letter, '900 218px Arial', '#fff7e4', 129)),
      2.245,
      2.978 - i * 0.663,
      0.25,
      0.437,
      0.677,
      0.073,
    )
  const sign = painted('marine', '#263447', (g, text) => {
    text('Welcome to', 'italic 600 41px Georgia', '#fff4da', 32, 203, 335)
    g.font = 'italic 900 159px Arial'
    g.strokeStyle = '#f8f1dd'
    g.lineWidth = 11
    g.strokeText('marine', 510, 112, 911)
    text('marine', 'italic 900 159px Arial', '#a62239', 112, 510, 911)
    text('g a r a g e   s e r v i c e s', '500 48px Arial', '#efeee5', 214)
  })
  b(navy, 0, 4.034, 0.183, 4.021, 1.014, 0.133)
  b(sign, 0, 4.034, 0.283, 3.834, 0.914, 0.077)
  put(drum, white, -2.96, 4.45, 0.219, 0.259, 0.21, 0.259, 0, 0, 1.55)
  strip(kit, -2.87, 4.277, 0.324, 0.434)
}
export function garageWalls() {
  const { room, rect, lintel } = marine.bay
  for (const p of [room, rect(-7.436, -6.57, -2.045, 0.116)]) {
    for (const j of [3, 0, 1]) wall(p[j], p[(j + 1) % 4], 4.25)
    if (p !== room) wall(p[2], p[3], 4.25)
  }
  const y = relief(marine.x, marine.z)
  fixedWall(room[3], room[2], y + lintel, y + 4.886)
}

export function madeiraGarage(kit, node, site) {
  service(kit, site, 0x245996)
  const { b } = kit
  const fascia = painted('madeira', '#ebe9db', (g, text) => {
    text('MADEIRA GARAGE', 'bold 85px Georgia', '#a82829', 59)
    text('SERVICING   •   MOTs   •   REPAIRS', 'bold 44px Arial', '#253858', 133)
    text('97  MAY ROAD     KEMP TOWN', 'bold 42px Arial', '#344052', 196)
  })
  b(0xeae0ca, 0, 3.699, 0.084, 4.367, 1.416, 0.212)
  b(fascia, 0, 3.885, 0.224, 3.851, 0.999, 0.119)
  b(0x29395a, 0, 3.183, 0.299, 4.331, 0.311, 0.416)
  b(typography('Automotive Services', '#eae6d8', '#1b5191'), 0, 3.219, 0.55, 3.714, 0.274, 0.122)
  for (const s of sides) {
    b(white, s * 1.987, 1.134, 0.158, 0.393, 4.039, 0.226)
    b(0x1955a4, s * 1.826, 1.28, 0.22, 0.116, 3.49, 0.117)
    b(iron, s * 1.672, 4.414, 0.191, 0.041, 0.178, 0.302)
    strip(kit, s * 1.583, 4.447, 0.369, 0.419)
    b(0xd4cfc6, s * 1.776, 2.207, 0.305, 0.143, 0.177, 0.146)
  }
  b(0x525960, 0, 4.381, 0.087, 4.548, 0.081, 0.507)
  b(typography('97', '#1a3650'), 1.988, 2.43, 0.314, 0.326, 0.257, 0.061)
}

export function tyreCentre(kit, node, site) {
  service(kit, site, blue)
  const { b, put } = kit
  const logo = painted('kf', '#102b54', (g, text) => {
    text('Kwik Fit', 'italic 900 194px Arial', '#f7f7f3', 137, 437, 743)
    g.fillStyle = '#fda91b'
    g.beginPath()
    for (const [x, y] of [
      [832, 37],
      [913, 37],
      [993, 124],
      [913, 213],
      [832, 213],
      [917, 124],
    ])
      g.lineTo(x, y)
    g.fill()
  })
  b(white, 0.748, 4.788, 0.038, 30.651, 1.533, 0.173)
  b(blue, 0.748, 4.771, 0.213, 30.661, 1.138, 0.309)
  b(yellow, 0.748, 4.214, 0.378, 30.716, 0.072, 0.125)
  b(0x5a6470, 0.744, 5.585, 0.143, 30.839, 0.175, 0.432)
  b(logo, -0.046, 4.94, 0.487, 6.844, 1.741, 0.314)
  for (const x of [-9.26, -4.7, 4.76, 9.35]) {
    rollerDoor(kit, x, 4.14, 4.088, 0x74808c)
    for (let i = 0; i < 5; i++) b(0x2b3844, x - 1.51 + i * 0.754, 1.823, 0.264, 0.705, 0.478, 0.094)
    b(blue, x, 0.283, 0.302, 4.01, 0.268, 0.128)
    strip(kit, x, 4.127, 0.479, 1.95)
  }
  for (const [x, w] of [
    [-13.113, 2.92],
    [13.612, 4.188],
  ]) {
    b(blue, x, 1.892, 0.174, w, 4.29, 0.269)
    const pane = w / 3
    for (const s of [-1, 0, 1]) kit.window(x + s * pane, 0.469, 0.352, pane - 0.053, 2.323, white)
    b(typography(x < 0 ? 'TYRES' : 'RECEPTION'), x, 3.331, 0.328, w - 0.29, 0.692, 0.194)
    rack(kit, x, 0.163, 1.001, 7)
  }
  for (let i = 0; i < 6; i++) {
    b(white, -11.5 + 4.61 * i, 1.954, 0.275, 0.219, 4.273, 0.295)
    put(pole, yellow, -11.5 + 4.61 * i, 0.758, 1.064, 0.181, 1.229, 0.181)
  }
  const poleX = -11.393,
    poleZ = 14.41
  for (const s of sides) b(blue, poleX + s * 1.239, 2.564, poleZ, 0.152, 5.47, 0.186)
  for (const [i, title] of ['MOT', 'TYRES', 'BRAKES', 'SERVICING'].entries())
    b(typography(title), poleX, 3.988 - i * 0.584, poleZ, 2.36, 0.542, 0.168)
  b(logo, poleX, 4.722, poleZ, 2.806, 0.832, 0.276)
}
