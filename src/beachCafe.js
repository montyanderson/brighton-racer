import * as T from 'three'
import { canvas, pole, orb } from './art.js'
import { sides, iron } from './siteKit.js'
import { lantern } from './illumination.js'
import { point } from './esplanadePlan.js'
import { safe, mobile } from './device.js'
import {
  board,
  barrier,
  festoon,
  glow,
  glass,
  smoked,
  ink,
  palm,
  picnic,
  rail,
  white,
} from './esplanadeKit.js'
import { clubhouse, hoveCafe, beachHouse as studio } from './volleyPlan.js'
import { wave, lettering, yellow, oak, edge, steps } from './beachSports.js'

const timber = 0xb98757,
  ash = 0xdab98f,
  lead = 0x737878
const shade = new T.CylinderGeometry(0.068, 0.5, 0.38, 12)
const hipped = new T.BufferGeometry()
const top = [-6.39, 1.569, 0],
  end = [6.39, 1.569, 0]
const corners = [
  [-10.747, 0, -4.336],
  [10.747, 0, -4.336],
  [10.747, 0, 4.336],
  [-10.747, 0, 4.336],
]
const [a, b, c, d] = corners
hipped.setAttribute(
  'position',
  new T.Float32BufferAttribute(
    [a, top, b, b, top, end, b, end, c, c, end, d, d, end, top, d, top, a].flat(),
    3,
  ),
)
hipped.computeVertexNormals()
const zinc = new T.MeshStandardMaterial({
  side: T.DoubleSide,
  color: 0xa79e8b,
  metalness: 0.49,
  roughness: 0.54,
})
let masonry
function brick() {
  if (masonry) return masonry
  const map = canvas(1024, 768, (g, w, h) => {
    g.fillStyle = '#996e56'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 48; i++)
      for (let j = -1; j < 24; j++) {
        const v = (i * 23 + 13 * j * j + 7 * i * j) % 13
        g.fillStyle = 'hsl(' + (13 + v) + ' 36% ' + (32 + v) + '%)'
        g.fillRect(((j + 0.5 * (i % 2)) * w) / 24, i * 16, w / 24 - 1.84, 14.26)
        g.fillStyle = '#3e1d182f'
        g.fillRect(((j + 0.5 * (i % 2)) * w) / 24, i * 16 + 11.6, w / 24 - 1.84, 2.58)
      }
  })
  masonry = new T.MeshStandardMaterial({
    map,
    roughness: 1,
    ...(safe ? {} : { bumpMap: map, bumpScale: 0.035 }),
  })
  return masonry
}
function decking({ b }, x, z, w, l) {
  b(0xa4744d, x, -0.684, z, w, 1.34, l)
  const n = Math.ceil(l / (safe ? 0.372 : 0.178))
  for (let i = 0; i < n; i++)
    b(
      [0xb48457, 0xae7d4e, 0xbc8b5b, 0xb78658][i % 4],
      x,
      -0.039,
      z + l * ((i + 0.5) / n - 0.5),
      w,
      0.077,
      l / n - 0.013,
    )
}
function cafeTable(f, x, z, rot = 0) {
  const { put, b } = f
  put(pole, lead, x, 0.382, z, 0.082, 0.747, 0.082)
  put(pole, iron, x, 0.045, z, 0.421, 0.076, 0.421)
  put(pole, 0xd2cdc2, x, 0.758, z, 0.863, 0.065, 0.863)
  for (const i of [-1, 0, 1]) {
    const a = i * 2.13 + rot,
      s = Math.sin(a),
      c = Math.cos(a)
    const u = x + 0.694 * s,
      v = z + 0.694 * c
    b(lead, u, 0.437, v, 0.443, 0.056, 0.411, a)
    for (const t of sides) {
      b(
        lead,
        u + t * c * 0.19 + 0.187 * s,
        0.417,
        v - t * s * 0.19 + 0.187 * c,
        0.034,
        0.823,
        0.035,
        a,
        0,
        0.114,
      )
      b(lead, u + t * c * 0.19 - 0.173 * s, 0.215, v - t * s * 0.19 - 0.173 * c, 0.036, 0.429, 0.034, a)
    }
    for (const h of [0.63, 0.745]) b(lead, u + 0.209 * s, h, v + 0.209 * c, 0.415, 0.069, 0.048, a)
  }
  if (!safe) {
    put(pole, 0xd2a888, x, 0.883, z, 0.151, 0.18, 0.151)
    put(orb, 0x708040, x, 1.032, z, 0.227, 0.214, 0.214)
    put(pole, white, x + 0.277, 0.882, z, 0.094, 0.186, 0.094)
  }
}
function light({ put }, x, z, h) {
  put(pole, ink, x, (h + 3.14) * 0.5, z, 0.019, 3.14 - h, 0.019)
  put(shade, 0xe6af68, x, h, z, 0.384, 0.563, 0.384)
  put(orb, glow, x, h - 0.116, z, 0.129, 0.166, 0.129)
}
function counter({ b, put }, x, z, n = 6) {
  b(0x354548, x, 0.467, z, n, 0.938, 0.921)
  b(ash, x, 0.978, z, n + 0.092, 0.128, 1.113)
  for (let i = 0; i < n; i++) b(timber, x + i + 0.5 - n / 2, 0.449, z + 0.465, 0.967, 0.83, 0.052)
  b(iron, x + 0.41, 1.227, z, 0.944, 0.372, 0.586)
  b(0xadb2ac, x + 0.41, 1.431, z, 0.998, 0.13, 0.611)
  b(ink, x - 1.14, 1.228, z, 0.424, 0.31, 0.138, 0, 0, -0.23)
  for (let i = 0; i < 6; i++) {
    put(pole, white, x + 0.148 + i * 0.107, 1.558, z, 0.095, 0.134, 0.095)
    put(pole, i % 2 ? 0xa02821 : 0x899345, x + 1.42 + i * 0.149, 1.223, z + 0.21, 0.119, 0.367, 0.119)
  }
  b(0x9eabb0, x - 1.968, 1.462, z, 0.277, 0.853, 0.325)
  put(pole, 0xb68055, x - 1.968, 2.019, z, 0.242, 0.336, 0.242)
}
// The two ends are splayed. Trim each soffit and floor board to the
// footprint to avoid cutting diagonally through the easternmost court.
const front = [-10.1, 13.02, 4.86, 13],
  back = [-14.72, 16.36, -2.48, 17]
export function yellowCafe(kit, node, site) {
  node.position.y = site.y
  steps(kit, site)
  for (const u of [-8, -4, 0, 4, 8]) {
    const [x, z] = point(site, u, site === clubhouse ? 1.91 : 0.26)
    lantern(x, z, site.y, 2.64, 2)
  }
  const { b } = kit
  decking(kit, -0.894, 7.597, 14.642, 5.47)
  const rows = safe ? 20 : 46
  for (let i = 0; i < rows; i++) {
    const f = (i + 0.5) / rows
    const left = back[0] + f * (front[0] - back[0]),
      right = back[1] + f * (front[1] - back[1])
    const w = right - left,
      x = (left + right) / 2,
      z = back[2] + f * 7.34,
      d = 7.34 / rows
    b(0x826344, x, -0.651, z, w, 1.249, d + 0.014)
    b(i % 3 ? timber : 0xaa794c, x, -0.056, z, w, 0.108, d - 0.011)
    b(lead, x, 3.334, z, w + 0.753, 0.146, d + 0.013)
    b(i % 4 ? ash : 0xc9975c, x, 3.17, z, w + 0.69, 0.192, d - 0.006)
  }
  for (const [L, R, z, n] of [front, back]) {
    const w = (R - L) / n
    for (let i = 0; i < n; i++) {
      const x = L + (i + 0.5) * w
      if (i !== 1 && i !== n - 2) {
        b(timber, x, 0.381, z, w, 0.831, 0.183)
        b(glass, x, 1.921, z, w, 2.119, 0.097)
        b(oak, x, 0.814, z, w, 0.106, 0.231)
      }
      b(ink, x - w / 2, 1.54, z, 0.083, 3.13, 0.132)
    }
    const side = Math.sign(z),
      middle = (L + R) / 2
    b(ink, middle, 2.969, z, R - L, 0.107, 0.183)
    b(edge, middle, 3.184, z + side * 0.18, R - L + 0.767, 0.56, 0.457)
    const turn = z > 0 ? 0 : Math.PI
    b(wave(), middle - 1.67 * side, 3.376, z + side * 0.541, 4.771, 0.951, 0.271, turn)
    b(
      board('BEACH  CAFÉ', '#303735', '#fffaf2'),
      middle + 2.709 * side,
      3.249,
      z + side * 0.518,
      3.461,
      0.623,
      0.228,
      turn,
    )
  }
  for (let k = 0; k < 2; k++) {
    const L = back[k],
      R = front[k],
      dx = R - L,
      dz = 7.34,
      len = Math.hypot(dx, dz),
      turn = -Math.atan2(dz, dx)
    b(edge, (L + R) / 2, 1.484, 1.196, len, 3.538, 0.189, turn)
    const sign = k ? 1 : -1
    for (let j = 0; j < 45; j++) {
      const f = (j + 0.5) / 45
      b(
        j % 3 ? 0xb48862 : 0xc29669,
        L + dx * f + ((sign * dz) / len) * 0.11,
        1.489,
        back[2] + dz * f - ((sign * dx) / len) * 0.11,
        len / 45 - 0.019,
        3.186,
        0.075,
        turn,
      )
    }
    b(
      wave(),
      (L + R) / 2 + ((sign * dz) / len) * 0.218,
      2.49,
      1.196 - ((sign * dx) / len) * 0.218,
      3.741,
      0.859,
      0.162,
      turn + (k ? Math.PI : 0),
    )
  }
  for (let x = -8.16; x <= 10; x += 2.76) light(kit, x, 2.031, 2.349)
  counter(kit, 0, -0.71, 9)
  b(0xe0c6a7, 0, 1.56, -2.292, 11.58, 3.21, 0.175)
  for (const [i, text] of ['COFFEE', 'TOASTIES', 'CAKES'].entries())
    b(lettering(text, '#1c2929', '#fffde9'), (i - 1) * 3.1, 2.207, -2.116, 2.86, 0.916, 0.053)
  for (const x of [-5.12, -1.65, 1.6, 5.04, 8.43]) cafeTable(kit, x, 2.621, x)
  for (const x of [-6.24, -2.93, 0.184, 3.668]) picnic(kit, x, 0, 7.253)
  for (const x of [-7.663, -1.325, 5.832]) {
    b(0x886140, x, 0.31, 9.103, 0.93, 0.605, 0.867)
    palm(kit, x, 0.598, 9.103, 1.88)
    kit.put(pole, edge, x, 1.713, 9.801, 0.089, 3.431, 0.089)
  }
  festoon(kit, -7.663, 9.801, -1.325, 9.801, 3.413)
  festoon(kit, -1.325, 9.801, 5.832, 9.801, 3.413)
}

export function yellowHove(kit, node, site) {
  node.position.y = site.y
  steps(kit, site)
  for (const u of [-8, -4, 0, 4, 8]) {
    const [x, z] = point(site, u, site === clubhouse ? 1.91 : 0.26)
    lantern(x, z, site.y, 2.64, 2)
  }
  const { b, put } = kit
  decking(kit, 0, 0, 21.19, 8.182)
  const wall = brick()
  put(hipped, zinc, 0, 3.492, 0, 1, 1, 1)
  for (const s of sides) {
    const z = s * 4.051
    for (const x of [-6.2, 6.2]) {
      b(wall, x, 1.456, z, 8.684, 3.995, 0.29)
      b(0xd9bd9a, x, 0.093, z, 8.707, 0.346, 0.363)
    }
    b(wall, 0, 3.136, z, 6.27, 0.671, 0.28)
    b(ink, 0, 3.57, z, 21.481, 0.163, 0.59)
    b(0xdec6a9, 0, 3.377, z, 21.418, 0.111, 0.489)
    b(wall, s * 10.49, 1.416, 0, 0.311, 4.226, 8.247)
    b(ink, s * 10.524, 3.543, 0, 0.426, 0.211, 8.417)
    for (let j = -2; j <= 2; j++) {
      const u = s * 10.662,
        v = j * 1.434
      b(ink, u, 1.652, v, 0.161, 2.167, 1.079)
      b(smoked, u + s * 0.091, 1.67, v, 0.054, 1.92, 0.891)
      b(ash, u + s * 0.141, 1.244, v, 0.039, 0.05, 0.925)
    }
    const x = s * 1.855
    b(ink, x, 1.412, z, 0.178, 2.939, 0.344)
    b(ink, x * 0.756, 1.475, z, 1.047, 2.821, 0.193)
    b(glass, x * 0.75, 1.475, z + 0.118 * s, 0.838, 2.571, 0.067)
    b(0x917a60, x * 0.51, 1.175, z + 0.214 * s, 0.061, 0.703, 0.088)
    for (let j = 0; j < 7; j++) {
      const u = (j - 3) * 1.528
      b(0x2c3642, u, 4.383, s * 2.198, 1.451, 0.091, 3.021, 0, 0, s * 0.346)
      for (const r of sides) b(0x99a5a7, u + r * 0.719, 4.437, s * 2.198, 0.024, 0.029, 3.02, 0, 0, s * 0.346)
    }
    put(pole, white, 0, 4.021, 4.337 * s, 1.426, 0.143, 1.426, 0, 0, Math.PI / 2)
    put(pole, yellow, 0, 4.049, 4.452 * s, 1.098, 0.135, 1.098, 0, 0, Math.PI / 2)
    b(wave(), 0, 3.69, 4.56 * s, 3.225, 0.647, 0.172, s === 1 ? 0 : Math.PI)
    for (const u of [-9.548, -7.985, -6.367, -3.48, 3.48, 6.367, 7.985, 9.548]) {
      const arched = Math.abs(u) > 5,
        w = arched ? 0.801 : 2.15
      kit.window(u, 0.677, z + s * 0.171, w, 2.119, ink, arched, s)
    }
  }
  counter(kit, -4.893, -2.421, 5)
  for (const x of [-9.124, -6.663, -3.291, 2.988, 5.821, 8.732]) {
    light(kit, x, 1.89, 2.58)
    cafeTable(kit, x, 1.724, x)
  }
  b(ash, 0, 3.102, 0, 21.034, 0.115, 8.058)
  b(board('HOVE  BEACH  PARK'), 4.187, 2.581, -3.645, 4.11, 0.612, 0.172)
}

export function beachHouse(kit, node, site) {
  node.position.y = site.y
  steps(kit, site)
  for (const u of [-8, -4, 0, 4, 8]) {
    const [x, z] = point(site, u, site === clubhouse ? 1.91 : 0.26)
    lantern(x, z, site.y, 2.64, 2)
  }
  const { b, put } = kit
  decking(kit, 0, 0, 19.09, 4.118)
  b(lead, 0, 3.535, 0, 19.767, 0.161, 4.815)
  b(ash, 0, 3.361, 0, 19.45, 0.207, 4.638)
  b(edge, 0, 3.222, -2.226, 19.52, 0.398, 0.279)
  b(board('THE  BEACH  HOUSE', '#3e3832', '#ffeaaa'), -1.714, 3.22, -2.433, 4.933, 0.551, 0.15, Math.PI)
  for (let i = 0; i < 12; i++) {
    const x = (i - 5.5) * 1.586
    b(glass, x, 1.557, 2, 1.578, 3.085, 0.089)
    if (i !== 6 && i !== 5) b(glass, x, 1.557, -2, 1.578, 3.085, 0.089)
    for (const s of sides) b(timber, x - 0.793, 1.58, 2 * s, 0.138, 3.188, 0.182)
    if (!mobile) b(oak, x, 3.211, 0, 0.093, 0.172, 4.311)
    for (const s of sides) b(ink, x, 0.057, 2 * s, 1.59, 0.101, 0.188)
  }
  for (const s of sides) {
    b(ash, s * 9.451, 1.563, 0, 0.189, 3.306, 4.279)
    for (let j = 1; j <= 4; j++) {
      b(j % 2 ? 0xe59e38 : 0x368b91, s * j * 1.741, 0.016, 0, 0.69, 0.024, 1.975)
      put(orb, oak, s * j * 1.741, 0.207, 1.392, 0.556, 0.363, 0.556)
      light(kit, s * j * 1.987, 0, 2.684)
    }
  }
  rail(kit, oak, -9.476, 2.114, 9.477, 2.114, 0, 0.904, 1.1)
}
export function clubWalls() {
  for (const k of [0, 1]) {
    barrier(clubhouse, front[k], front[2], back[k], back[2], 3.6)
    const sign = k ? 1 : -1
    for (const s of [hoveCafe, studio]) {
      const w = s === studio ? 9.47 : 10.49,
        d = s === studio ? 2.025 : 4.062
      barrier(s, w * sign, -d, w * sign, d, 3.6)
      barrier(s, w * sign, -d, (s === studio ? 1.56 : 0.94) * sign, -d, 3.6)
      barrier(s, w * sign, d, (s === studio ? 0 : 0.94) * sign, d, 3.6)
    }
  }
  for (const [L, R, z, n] of [front, back]) {
    const w = (R - L) / n
    barrier(clubhouse, L, z, L + w, z, 3.594)
    barrier(clubhouse, L + 2 * w, z, R - 2 * w, z, 3.594)
    barrier(clubhouse, R - w, z, R, z, 3.594)
  }
  barrier(clubhouse, -4.55, -0.212, 4.55, -0.212, 1.161)
  barrier(hoveCafe, -7.33, -1.984, -2.518, -1.984, 1.161)
}
