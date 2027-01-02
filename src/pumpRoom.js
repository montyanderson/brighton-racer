import * as T from 'three'
import { canvas, pole, orb } from './art.js'
import { mobile, safe } from './device.js'
import { fixedWall } from './streets.js'
import { edgePoint, pumpSteps, parapet, terraceY } from './piazzaPlan.js'

const iron = 0x338d87,
  lime = 0xf0e9d7,
  red = 0xb2593e,
  trim = 0x263238
const blue = 0x223881
const fan = new T.CircleGeometry(0.5, mobile ? 14 : 28, 0, Math.PI)
const band = new T.TorusGeometry(0.5, 0.026, 5, mobile ? 13 : 24, Math.PI)
const cone = new T.CylinderGeometry(0.32, 0.047, 0.81, 12)
const glass = new T.MeshPhongMaterial({
  color: 0x658296,
  opacity: 0.251,
  transparent: true,
  depthWrite: false,
})
const shell = new T.CylinderGeometry(0.5, 0.5, 0.1, 18, 1, false, -Math.PI / 2, Math.PI)
let signs
const land = -3.864

// The two stair flights are ways 96648785 and 96648759. The projecting
// semicircle of the landing follows the curved parapet above the hatch.
export function pumpWalls() {
  const wall = (a, d, b, D, lo, hi) => fixedWall(edgePoint(a, d), edgePoint(b, D), lo, hi)
  for (let u = 233.2; u < 262.9; u++) {
    const U = Math.min(u + 1, 262.9)
    wall(u, 2.681, U, 2.681, -4.3, Math.max(pumpSteps(u), pumpSteps(U)) + 1.145)
  }
  wall(264.7, 3.176, 277.18, 3.176, -4.38, 0.07)
  for (const u of [264.7, 277.18]) wall(u, 0.01, u, 3.176, -4.38, 0.07)
  for (const u of [241.08, 244.31, 248.76, 252.24, 255.59]) wall(u - 1.14, 3.47, u + 1.14, 3.47, -4.35, -2.87)
}

function canopy(f, u, d, y, w, colour, striped = false) {
  const n = striped ? 13 : 1
  for (let j = 0; j < n; j++) {
    const a = u + (w * (j + 0.5)) / n - w * 0.5
    const tone = j % 2 ? 0xe6e0d0 : colour
    f.block(tone, a, d + 0.577, y + 0.122, w / n + 0.006, 0.064, 1.309, 0, 0.247)
    f.block(tone, a, d + 1.218, y - 0.091, w / n + 0.004, 0.197, 0.061)
  }
  for (const s of [-1, 1])
    f.block(trim, u + s * (w * 0.49), d + 0.553, y - 0.298, 0.045, 0.045, 1.308, 0, -0.48)
}

function landing(f) {
  for (const [start, stop] of [
    [233.2, 243.6],
    [262.9, 252],
  ]) {
    const span = (stop - start) / 32
    for (let j = 0; j < 32; j++) {
      const m = start + j * span
      const u = m + 0.5 * span,
        y = pumpSteps(u)
      f.block(0xb2a48c, u, 1.318, y - 0.227, Math.abs(span) + 0.019, 0.454, 2.623)
      f.block(0x615d55, m + 0.017 * Math.sign(span), 1.318, y - 0.021, 0.033, 0.051, 2.691)
      if (j % 4 === 0) {
        f.make(pole, iron, m, 2.58, pumpSteps(m) + 0.477, 0.088, 1.36, 0.088)
        f.make(orb, iron, m, 2.58, pumpSteps(m) + 1.112, 0.157, 0.171, 0.16)
      }
    }
    const top = pumpSteps(stop)
    f.brick.wall(red, start, 2.697, stop, 2.697, land - 0.34, land + 0.636, land - 0.34, top + 0.457)
    const width = Math.hypot(stop - start, top - land)
    const slope = Math.atan((top - land) / (stop - start))
    const centre = (stop + start) / 2
    f.block(lime, centre, 2.597, (top + land) * 0.5 + 0.541, width + 0.152, 0.154, 0.371, slope)
    for (const h of [0.85, 1.078])
      f.block(iron, centre, 2.557, (top + land) * 0.5 + h, width + 0.145, 0.064, 0.068, slope)
  }
  f.flags.deck(0xccc1b0, 243.6, -0.074, 252, 2.74, parapet)
  f.brick.wall(
    red,
    243.6,
    2.697,
    252,
    2.697,
    land - 0.25,
    parapet(243.6) + 0.153,
    land - 0.25,
    parapet(252) + 0.153,
  )
  f.block(lime, 247.8, 2.615, parapet(247.8) + 0.131, 8.53, 0.163, 0.432, 0.00451)
  const y = parapet(247.8)
  for (let i = 0; i <= 6; i++) {
    const u = 243.6 + 1.4 * i
    f.make(pole, iron, u, 2.583, parapet(u) + 0.618, 0.096, 1.114, 0.096)
    if (i < 6)
      for (const s of [-1, 1])
        f.block(iron, u + 0.7, 2.583, parapet(u) + 0.601, 1.509, 0.046, 0.052, s * 0.344)
  }
  for (const h of [0.954, 1.111]) f.block(iron, 247.8, 2.583, y + h, 8.571, 0.066, 0.082, 0.00451)
  for (const [t, r, h] of [
    [-0.329, 4.138, 4.363],
    [-0.123, 4.441, 1.09],
    [0.019, 4.671, 1.284],
  ]) {
    f.make(shell, t > 0 ? 0xf0e3ce : 0xc4b395, 247.8, 2.664, y + t, r, h, r * 0.829)
  }
  // Radial stone ribs visible when looking up from the sand courts.
  for (let j = 0; j < 13; j++) {
    const a = (Math.PI * (j + 0.5)) / 13
    const [x, z] = edgePoint(247.8 + 1.042 * Math.cos(a), 2.64 + 0.857 * Math.sin(a))
    f.b(0xb3a593, x, y - 0.554, z, 2.236, 0.117, 0.075, -0.279 - a)
  }
}

function boards() {
  const hat = (bg, ink, text, lines, arc = false) => {
    const map = canvas(720, 400, (g) => {
      g.fillStyle = bg
      g.fillRect(0, 0, 720, 400)
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillStyle = ink
      if (arc) {
        g.font = '900 49px Arial'
        g.fillText('THE WORLD FAMOUS', 360, 81, 454)
        g.font = '900 81px Arial'
        g.fillText(text, 360, 151, 619)
        return
      }
      g.font = '900 83px Arial'
      g.fillText(text, 360, 83, 646)
      for (const [i, s] of lines.entries()) {
        g.font = i === 0 ? 'italic bold 52px Georgia' : 'bold 43px Arial'
        g.fillText(s, 360, 199 + i * 68, 627)
      }
    })
    return new T.MeshLambertMaterial({ map })
  }
  return {
    pump: hat('#f6f0de', '#18192c', 'PUMP ROOM', [], true),
    board: hat('#20272b', '#fff8ef', 'CAFÉ DE LA MER', ['By the sea', 'SANDWICHES', 'CAKES   •   COFFEE']),
    cafe: hat('#f8f3dd', '#273444', 'CAFÉ DE LA MER', ['Brighton Beach', 'COFFEE   •   SNACKS']),
    green: hat('#53902d', '#ffffe3', 'V360', ['Vegan Café', 'SOFT SERVE', 'GELATO   •   COFFEE']),
    menus: hat('#2b2e2f', '#f7f0d1', 'HOT FOOD', [
      'Fish and chips',
      'BURGER   •   CHIPS',
      'TEA   •   COFFEE',
    ]),
  }
}

function opening(f, u, d, y, w, h, r, tone, door, counter = false) {
  const cap = y + h
  f.block(door, u, d, y + h * 0.5, w, h, 0.088)
  f.make(fan, door, u, d + 0.048, cap, w, 2 * r, 1)
  f.make(band, tone, u, d + 0.108, cap, w, 2 * r, 1)
  for (const s of [-1, 1]) {
    const p = u + s * w * 0.5
    f.block(tone, p, d + 0.134, y + h * 0.5, 0.104, h + 0.038, 0.194)
    f.block(lime, p, d + 0.124, cap, 0.192, 0.168, 0.22)
  }
  if (!counter) {
    for (let j = -3; j <= 3; j++)
      f.block(0xb3a592, u + (j * w) / 9, d + 0.051, y + h * 0.49, 0.015, h * 0.963, 0.014)
    f.block(0x574e45, u - w * 0.29, d + 0.074, y + 0.853, 0.119, 0.062, 0.038)
    return
  }
  f.block(tone, u, d + 0.213, y + 0.497, w - 0.13, 0.989, 0.332)
  f.block(0x3e3024, u, d + 0.353, y + 0.999, w - 0.06, 0.091, 0.46)
  f.block(glass, u, d + 0.579, y + 1.218, w - 0.164, 0.499, 0.022, 0, 0, false)
  for (let j = -3; j <= 3; j++) {
    const m = u + (w * j) / 8
    f.block(j % 2 ? 0xd3c7b7 : 0xb19665, m, d + 0.44, y + 1.086, w * 0.112, 0.077, 0.151)
    f.make(orb, j % 2 ? 0xddab6e : 0x9a513d, m, d + 0.477, y + 1.189, w * 0.091, 0.143, 0.137)
  }
  f.block(0x31302b, u, d + 0.122, y + h - 0.393, w * 0.739, 0.489, 0.065)
  if (!safe)
    for (const s of [-1, 1])
      for (let j = 0; j < 4; j++)
        f.block(
          lime,
          u + s * w * 0.168,
          d + 0.162,
          y + h - 0.248 - j * 0.092,
          w * 0.26 - (j % 3) * 0.132,
          0.038,
          0.041,
        )
}
function pump(f) {
  for (const s of [-1, 1]) {
    opening(f, 247.88 + s * 10.752, 2.735, land, 1.116, 1.067, 0.486, 0xfaf6e8, s < 0 ? 0x169a89 : 0xb62922)
    opening(f, 247.88 + s * 8.739, 2.735, land, 2.397, 1.534, 0.832, trim, lime)
    opening(f, 247.88 + s * 5.961, 2.735, land, 2.713, 2.289, 1.031, trim, lime)
    opening(
      f,
      247.88 + s * 2.224,
      2.735,
      land,
      4.046,
      2.552,
      1.302,
      s > 0 ? blue : trim,
      s > 0 ? 0x352e27 : lime,
      s > 0,
    )
  }
  const u = 250.104
  f.make(fan, signs.pump, u, 2.854, land + 2.553, 3.862, 2.443, 1)
  canopy(f, u, 2.913, land + 2.297, 3.961, trim, true)
  canopy(f, u + 3.75, 2.804, land + 2.181, 3.311, trim, true)
  f.block(signs.menus, u + 2.357, 3.512, land + 0.881, 1.082, 1.214, 0.068, 0, 0.047)
  for (const j of [0, 1, 2])
    f.make(pole, 0xf2d02a, u - 1.923, 3.468, land + 0.124 + j * 0.408, 0.407, 0.472, 0.407)
}

function gelato(f) {
  const u = 183.697,
    d = 4.37,
    y = terraceY(u, d)
  opening(f, u, d, y, 3.871, 2.16, 0.831, 0x86b758, 0x233029, true)
  for (let j = -9; j <= 9; j++) {
    const a = j * 0.157
    f.block(
      j % 2 ? 0xf2b94b : 0xe9dfb7,
      u + 1.961 * Math.sin(a),
      d + 0.158,
      y + 2.146 + 0.854 * Math.cos(a),
      0.214,
      0.163,
      0.082,
      -a * 0.8,
    )
  }
  f.block(signs.green, u, d + 0.398, y + 0.486, 2.903, 0.873, 0.06)
  canopy(f, u, d + 0.127, y + 2.29, 4.355, 0x639944)
  f.block(signs.green, u + 2.976, d + 0.072, y + 1.479, 1.971, 2.781, 0.088)
  f.make(cone, 0xe59c40, u - 1.787, d + 0.703, y + 0.606, 0.993, 1.23, 0.993)
  for (let j = 0; j < 5; j++) {
    const w = 0.694 - 0.093 * j
    f.make(orb, 0xfff7e7, u - 1.77 + 0.063 * Math.sin(j * 2), d + 0.708, y + 1.11 + j * 0.144, w, 0.311, w)
  }
  // An empty shutter and the poster panels visible below the ramp.
  f.block(0x191f20, u - 4.591, d - 0.067, y + 1.16, 4.392, 2.719, 0.147)
  for (let j = 0; j < 18; j++)
    f.block(0x464e4f, u - 4.59, d + 0.025, y + 0.054 + j * 0.128, 4.238, 0.072, 0.051)
  for (let j = 0; j < 6; j++) {
    const a = u + 5.341 + j * 1.964
    f.block(iron, a, d - 0.08, y + 1.188, 1.852, 2.034, 0.101)
    f.block(j % 2 ? 0x466e94 : 0xa64f36, a, d - 0.012, y + 1.188, 1.752, 1.95, 0.036)
    f.make(fan, 0xf6ba57, a, d + 0.027, y + 1.31, 0.927, 1.253, 1)
    f.block(0x294054, a, d + 0.033, y + 0.742, 1.685, 0.982, 0.029)
    for (let k = 0; k < 4; k++)
      f.block(lime, a, d + 0.051, y + 0.986 - 0.129 * k, k === 0 ? 1.356 : 0.979, 0.05, 0.024)
  }
}

function mer(f) {
  const u = 270.951
  f.brick.wall(red, u - 6.227, 3.103, u + 6.227, 3.103, land - 0.24, land + 3.986)
  for (const s of [-1, 1])
    f.brick.wall(red, u + s * 6.227, 0, u + s * 6.227, 3.106, land - 0.28, land + 4.057)
  f.block(0x595152, u, 1.603, land + 4.031, 12.507, 0.244, 3.309)
  for (let j = -1; j <= 1; j++)
    opening(f, u + j * 3.739, 3.247, land, 3.373, 2.512, 1.14, lime, 0x483f32, true)
  canopy(f, u, 3.27, land + 2.091, 11.44, lime)
  for (const s of [-1, 1]) {
    f.block(signs.board, u + s * 4.349, 4.287, land + 0.938, 0.932, 1.51, 0.092, 0, 0.054)
    f.block(signs.cafe, u + s * 3.68, 3.332, land + 2.735, 3.031, 0.91, 0.069)
  }
  f.block(signs.cafe, u, 3.664, land + 0.537, 3.13, 0.954, 0.06)
}

export function pumpRoom(f) {
  signs ??= boards()
  landing(f)
  pump(f)
  gelato(f)
  mer(f)
}
