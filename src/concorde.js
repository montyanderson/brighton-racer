import * as T from 'three'
import { canvas, cube, pole, orb } from './art.js'
import { cream, sides, brass, iron } from './siteKit.js'
import { mobile, safe } from './device.js'
import { point } from './esplanadePlan.js'
import { board, beam, smoked } from './esplanadeKit.js'
import { liftSite, venueFront, terraceY, liftFloors } from './terracePlan.js'
import { fixedWall } from './streets.js'

// Shelter Hall sits below the public walk. A wall that is solid on the
// pavement can be a guard rail or open space on the next level.
export function venueWalls() {
  const fix = (x, z, X, Z, low, high) => fixedWall(point(liftSite, x, z), point(liftSite, X, Z), low, high)
  for (let i = 1; i < venueFront.length; i++) {
    const [x, z] = venueFront[i - 1],
      [X, Z] = venueFront[i]
    fix(x, z, X, Z, -5, terraceY + 1.16)
  }
  for (const s of sides) {
    fix(s * 32.135, -2.901, s * 32.135, 7.352, -5, terraceY - 0.156)
    fix(s * 3.057, -3.289, s * 3.057, 3.057, terraceY - 0.172, 21)
    fix(s * 2.108, 5.86, s * 2.108, 5.969, terraceY - 0.145, 8)
  }
  fix(-3.061, 3.051, 3.061, 3.051, terraceY - 0.141, 21)
  fix(-3.08, -3.389, 3.08, -3.389, 10, 21)
}
const base = -2.425,
  walk = terraceY - base,
  top = liftFloors[2] - base
const mint = 0x7ccaba,
  bottle = 0x38766a,
  blue = 0x599c96,
  key = 0xf7d796,
  brick = 0xad5e41
const face = new T.PlaneGeometry(),
  fan = new T.TorusGeometry(0.5, 0.031, 5, mobile ? 11 : 23, Math.PI)
const ring = new T.TorusGeometry(0.5, 0.055, 5, mobile ? 9 : 15)
const capital = new T.CylinderGeometry(0.5, 0.256, 1, 10)
const copper = new T.MeshStandardMaterial({ color: 0x6b8277, roughness: 0.63, metalness: 0.35 })
const dome = new T.LatheGeometry(
  [
    [0, 0],
    [1.931, 0],
    [1.827, 0.26],
    [1.82, 0.56],
    [1.695, 1.112],
    [1.368, 1.567],
    [1.157, 1.703],
    [0.715, 1.871],
    [0.449, 2.062],
    [0, 2.151],
  ].map(([x, y]) => new T.Vector2(x, y)),
  mobile ? 16 : 32,
)
let clay
function bricks() {
  if (clay) return clay
  const map = canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#d4a081'
    g.fillRect(0, 0, w, h)
    const tones = ['#ae614a', '#a6523a', '#b45c42', '#a34d33', '#ac5845', '#98513b', '#c4724f']
    for (let j = 0; j < 40; j++)
      for (let i = -1; i < 14; i++) {
        const x = ((i + 0.5 * (j % 2)) * w) / 14,
          y = (j * h) / 40
        g.fillStyle = tones[Math.abs(Math.round(Math.sin(i * 7.1231 + j * 1.411) * 571)) % 7]
        g.fillRect(x + 0.76, y + 0.79, w / 14 - 1.39, h / 40 - 1.28)
        g.fillStyle = '#713d263d'
        g.fillRect(x + 0.8, y + 1, w / 14 - 1.4, 1.47)
      }
  })
  map.wrapT = map.wrapS = T.RepeatWrapping
  map.repeat.set(1.28, 1.54)
  return (clay = new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.018, roughness: 0.92 }))
}
function pier({ put, b }, x, y, z, h, r = 0.218) {
  put(pole, mint, x, y + h * 0.48, z, r, h * 0.96, r)
  put(pole, blue, x, y + 0.53, z, r * 1.43, 1.062, r * 1.43)
  put(capital, mint, x, y + h - 0.219, z, r * 2.11, 0.476, r * 2.11)
  for (const a of [0.082, 0.202, 0.986, h - 0.613, h - 0.387, h - 0.058])
    put(pole, a < 0.1 ? cream : a === 0.986 ? key : mint, x, y + a, z, 1.591 * r, 0.105, 1.591 * r)
  b(mint, x, y + h - 0.05, z, r * 2.176, 0.141, r * 2.04)
}
function balcony({ put, b }, x, y, z, X, Z) {
  const a = Math.atan2(Z - z, X - x),
    w = Math.hypot(X - x, Z - z),
    n = Math.max(1, Math.round(w / 1.372))
  for (const k of [0.07, 0.957, 1.118])
    b(k < 0.9 ? bottle : mint, (X + x) / 2, y + k, (Z + z) / 2, w + 0.068, 0.064, 0.087, -a)
  for (let j = 0; j <= n; j++) {
    const u = x + ((X - x) * j) / n,
      d = z + ((Z - z) * j) / n
    b(blue, u, y + 0.588, d, 0.069, 1.178, 0.083, -a)
    if (j % 2 === 0) put(orb, key, u, y + 1.192, d, 0.112, 0.149, 0.115)
    if (j === n) continue
    const mid = u + (X - x) / (2 * n),
      far = d + (Z - z) / (2 * n)
    put(ring, mint, mid, y + 0.514, far, 0.499, 0.523, 0.47, -a)
    for (const s of sides)
      for (const t of sides)
        b(
          mint,
          mid + (s * (X - x) * 0.339) / n,
          y + 0.51 + t * 0.269,
          far + (s * (Z - z) * 0.339) / n,
          0.055,
          0.763,
          0.057,
          -a,
          -s * t * 1.043,
        )
  }
}
function windowBay(f, u, d, w, door, center) {
  const { put, b } = f
  b(bottle, u, 2.262, d - 0.193, w, 4.524, 0.192)
  b(smoked, u, 2.782, d - 0.071, w - 0.224, 3.585, 0.071)
  for (const s of sides) {
    const v = u + s * w * 0.5
    pier(f, v, 0, d + 0.268, 4.472)
    b(mint, v - s * 0.125, 2.438, d - 0.011, 0.093, 4.047, 0.107)
    if (!safe) put(fan, blue, v - s * 0.492, 3.496, d + 0.204, 0.976, 1.287, 0.672)
  }
  put(fan, door ? mint : cream, u, 3.187, d + 0.077, w - 0.341, 2.007, 0.926)
  b(cream, u, 3.149, d + 0.064, w - 0.277, 0.093, 0.092)
  for (let j = 1; j <= 7; j++) {
    const a = (Math.PI * j) / 8
    beam(
      f,
      door ? blue : 0xc1b99f,
      u,
      3.162,
      d + 0.044,
      u + (w * 0.5 - 0.191) * Math.cos(a),
      3.17 + 0.967 * Math.sin(a),
      d + 0.044,
      0.033,
      cube,
    )
  }
  if (door) {
    for (const s of sides) {
      const x = u + s * 0.418
      b(center ? cream : mint, x, 1.48, d + 0.061, 0.816, 2.957, 0.123)
      b(smoked, x, 1.88, d + 0.135, 0.685, 1.862, 0.031)
      b(cream, x, 2.417, d + 0.168, 0.721, 0.052, 0.069)
      b(cream, x, 1.879, d + 0.166, 0.054, 1.851, 0.062)
      b(brass, u + s * 0.091, 1.218, d + 0.223, 0.045, 0.427, 0.067)
      b(0xcbb892, x, 0.168, d + 0.139, 0.732, 0.213, 0.037)
    }
    for (const s of sides) b(mint, u + s * 0.932, 1.529, d + 0.194, 0.168, 3.075, 0.23)
    b(bottle, u, 3.025, d + 0.131, 1.863, 0.159, 0.265)
    if (center)
      b(
        board('M A D E I R A   L I F T', '#25625a', '#ffefc5', 'bold 68px Georgia'),
        u,
        3.426,
        d + 0.178,
        1.965,
        0.285,
        0.055,
      )
  } else {
    b(brick, u, 0.509, d + 0.008, w - 0.296, 1.025, 0.188)
    b(cream, u, 1.051, d + 0.081, w - 0.343, 0.071, 0.146)
    for (const s of sides) b(0xd9ccb6, u + s * w * 0.132, 2.176, d + 0.03, 0.048, 2.171, 0.059)
    b(0xbcbbb0, u, 2.39, d + 0.041, w - 0.305, 0.049, 0.074)
    if (!mobile) {
      for (let j = 1; j <= 9; j++) b(0xca8762, u, j * 0.109, d + 0.112, w - 0.352, 0.012, 0.016)
      for (let j = 0; j < 5; j++) b(bottle, u + (j - 2) * 0.399, 0.488, d + 0.216, 0.027, 0.748, 0.036)
      for (const y of [0.178, 0.858]) b(blue, u, y, d + 0.218, w - 0.371, 0.037, 0.046)
    }
  }
}
function row(f, x, w, d, n, centre) {
  const { b } = f
  b(brick, x, 2.49, (d - 2.9) / 2, w, 5.843, d + 2.134)
  b(0x73695e, x, 0.056, d - 0.116, w, 0.321, 0.473)
  b(0x9a8370, x, walk - 0.286, (d + 6.919) / 2, w + 0.051, 0.519, d - 6.496)
  for (let j = 0; j < n; j++) {
    const u = x + w * ((j + 0.5) / n - 0.5)
    const central = Math.abs(u) < 1
    const door = central || (!centre && j === 3) || (centre && (j === 1 || j === n - 2))
    windowBay(f, u, d, w / n, door, central)
  }
  b(bottle, x, 4.55, d + 0.271, w + 0.175, 0.287, 0.892)
  b(mint, x, 5.149, d + 0.499, w + 0.152, 1.076, 0.168, 0, 0, -0.264)
  b(blue, x, 5.849, d + 0.346, w + 0.195, 0.134, 0.242)
  b(cream, x, 5.711, d + 0.336, w + 0.164, 0.072, 0.231)
  b(blue, x, 4.538, d + 0.684, w + 0.148, 0.136, 0.169)
  for (let i = 0; i <= n; i++) {
    const u = x + w * (i / n - 0.5)
    b(blue, u, 5.148, d + 0.587, 0.078, 1.156, 0.113, 0, 0, -0.266)
    if (!safe)
      for (const s of sides) b(key, u + s * 0.066, 5.131, d + 0.602, 0.026, 1.12, 0.071, 0, 0, -0.267)
  }
  if (centre)
    b(
      board('C O N C O R D E   2', '#315f57', '#fff1b1', '900 98px Georgia', 1024),
      0,
      5.161,
      d + 0.749,
      6.85,
      0.851,
      0.068,
      0,
      0,
      -0.259,
    )
}
function gateway(f, d, y, s) {
  const { b, put } = f
  b(cream, 0, y + 1.501, d, 2.404, 3.03, 0.211)
  put(fan, cream, 0, y + 2.997, d, 2.388, 2.451, 2.041, s === 1 ? 0 : Math.PI)
  for (const side of sides) {
    b(blue, 0.438 * side, y + 1.241, d + s * 0.123, 0.869, 2.506, 0.115)
    for (let i = 0; i < 4; i++)
      b(mint, side * (0.115 + i * 0.214), y + 1.219, d + s * 0.184, 0.184, 2.409, 0.044)
    b(brass, side * 0.138, y + 1.221, d + s * 0.224, 0.036, 0.361, 0.056)
  }
  b(
    board('M A D E I R A   L I F T', '#fbefdc', '#204a40', 'bold 75px Georgia'),
    0,
    y + 2.737,
    d + s * 0.125,
    2.17,
    0.338,
    0.067,
    s === 1 ? 0 : Math.PI,
  )
}
function tower(f) {
  const { put, b } = f
  const h = top - walk
  b(brick, 0, walk + h * 0.495, -0.047, 6.03, h, 6.079)
  put(face, bricks(), 0, walk + h * 0.5, 3.004, 6.04, h, 1)
  for (const s of sides) {
    put(face, clay, 3.019 * s, walk + h * 0.5, -0.051, 6.09, h, 1, s * Math.PI * 0.5)
    b(iron, 3.029 * s, walk + 5.578, 0, 0.114, 1.661, 0.553)
    put(fan, cream, 3.089 * s, walk + 6.418, 0, 0.641, 0.626, 1, s * Math.PI * 0.5)
    b(cream, s * 3.058, walk + 4.689, 0, 0.325, 0.131, 0.794)
    for (const t of sides) b(0xbd654a, s * 2.862, walk + h * 0.5, t * 2.741, 0.541, h, 0.549)
    pier(f, s * 2.119, walk, 5.921, 4.679, 0.29)
    put(fan, mint, s * 1.036, walk + 3.394, 5.881, 2.02, 2.416, 1.21)
    for (const d of [3.135, 5.91]) b(blue, s * 2.182, walk + 4.598, d, 0.106, 0.349, 0.137)
  }
  gateway(f, 3.135, walk, 1)
  b(cream, 0, walk + 4.756, 5.031, 6.404, 0.241, 4.397)
  b(mint, 0, walk + 4.857, 5.031, 6.51, 0.163, 4.452)
  b(copper, 0, walk + 5.322, 4.611, 4.519, 0.943, 2.969)
  b(blue, 0, walk + 5.733, 4.427, 4.76, 0.131, 3.43)
  for (const [n, w] of [
    [-0.86, 6.492],
    [-0.658, 6.72],
    [-0.495, 7.058],
    [-0.339, 7.346],
    [-0.172, 7.841],
  ])
    b(cream, 0, top + n, -0.038, w, 0.224, w)
  b(0xe5d6ad, 0, top + 1.725, -0.023, 5.56, 3.563, 5.536)
  b(board('1 8 9 0', '#e9dcbb', '#355947', 'bold 57px Georgia'), 0, top + 1.83, 2.779, 3.92, 2.663, 0.059)
  gateway(f, -2.839, top, -1)
  for (const s of sides) {
    balcony(f, s * 3.81, top, -3.797, s * 3.81, 3.789)
    for (const d of [-2.76, 2.76]) {
      pier(f, s * 2.779, top, d, 3.773, 0.345)
      b(mint, s * 2.694, top + 3.335, d, 0.144, 0.92, 1.87, 0, 0, s * 0.884)
    }
    for (let j = -2; j <= 2; j++) {
      b(smoked, s * 2.798, top + 1.982, j * 0.819, 0.069, 2.102, 0.743)
      b(mint, s * 2.845, top + 2.289, j * 0.819, 0.112, 0.095, 0.814)
    }
  }
  balcony(f, -3.801, top, 3.784, 3.801, 3.784)
  const y = top + 3.68
  for (const [h, w, col] of [
    [0, 6.186, cream],
    [0.16, 6.37, mint],
    [0.283, 6.65, blue],
    [0.404, 5.391, 0x455e55],
    [0.621, 4.55, leadColor],
    [0.812, 4.224, mint],
  ])
    b(col, 0, y + h, 0, w, 0.221, w)
  put(dome, copper, 0, y + 0.89, 0, 1.198, 1.13, 1.198)
  for (let j = 0; j < (mobile ? 8 : 18); j++) {
    const a = (j * Math.PI * 2) / (mobile ? 8 : 18)
    let last = null
    for (const { x: r, y: v } of dome.parameters.points) {
      const p = [r * 1.211 * Math.cos(a), y + 0.911 + v * 1.13, r * 1.211 * Math.sin(a)]
      if (last) beam(f, bottle, ...last, ...p, 0.053, cube)
      last = p
    }
  }
  put(pole, blue, 0, y + 3.779, 0, 0.12, 1.531, 0.121)
  put(orb, mint, 0, y + 3.334, 0, 0.587, 0.544, 0.592)
  put(ring, blue, 0, y + 3.835, 0, 0.783, 0.842, 0.926)
  put(pole, brass, 0, y + 4.199, 0, 0.087, 1.466, 0.087, 0, Math.PI * 0.5)
  put(orb, brass, 0.242, y + 4.52, 0, 0.851, 0.397, 0.158, 0, 0.163)
  for (const s of sides)
    put(orb, bottle, -0.331, y + 4.511 + s * 0.109, 0, 0.522, 0.151, 0.146, 0, -s * 0.653)
  put(orb, bottle, 0.528, y + 4.505, 0.079, 0.067, 0.062, 0.064)
}
const leadColor = 0x789689
export function concorde(f, node) {
  node.position.y = base
  row(f, 0, 29.72, 13.64, 11, true)
  for (const s of sides) {
    row(f, s * 23.51, 17.303, 11.2, 7, false)
    f.b(mint, s * 14.864, 5.137, 12.909, 0.137, 1.294, 2.608)
    f.b(blue, s * 32.174, 5.157, 9.37, 0.179, 1.351, 4.975)
    for (let j = 0; j < 5; j++) {
      const z = 9.547 - 0.972 * j
      f.b(smoked, s * 32.192, 2.541, z, 0.093, 2.876, 0.856)
      f.b(mint, s * 32.231, 2.44, z + 0.478, 0.135, 4.077, 0.093)
      f.b(cream, s * 32.256, 2.201, z, 0.081, 0.048, 0.94)
      f.b(cream, s * 32.256, 1.09, z, 0.113, 0.092, 0.958)
      f.b(cream, s * 32.256, 3.991, z, 0.113, 0.092, 0.958)
    }
  }
  for (let i = 1; i < venueFront.length; i++)
    balcony(f, venueFront[i - 1][0], walk, venueFront[i - 1][1], ...venueFront[i])
  tower(f)
}
