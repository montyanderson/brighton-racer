import * as T from 'three'
import { paintMark } from './frontage.js'
import { canvas, cube, pole, orb } from './art.js'
import { mobile, safe } from './device.js'
import { cream, iron, sides } from './siteKit.js'
import { club, pods, beachStore, lockers, sauna } from './lanesPlan.js'
import { point } from './esplanadePlan.js'
import { relief } from './grade.js'
import { passenger } from './fairground.js'
import {
  board,
  shell,
  festoon,
  picnic,
  glass,
  smoked,
  zinc,
  ink,
  acacia,
  white,
  glow,
  rail,
} from './esplanadeKit.js'

const boards = [0xba8e5b, 0xbabcad, 0x424845]
const seam = [0x926642, 0x888779, 0x2f3531]
const tin = 0x494e54,
  carbon = 0x25282b
const facings = new Map()
function face(f, x, y, z, a) {
  const c = Math.cos(a),
    s = Math.sin(a)
  const put = (geo, col, u, h, d, w, l, v, r = 0, b = 0, t = 0) =>
    f.put(geo, col, x + u * c - d * s, y + h, z + u * s + d * c, w, l, v, r - a, b, t)
  return { put, b: (...args) => put(cube, ...args) }
}
function paint(name) {
  if (facings.has(name)) return facings.get(name)
  const fika = name === 'FIKA',
    bison = name === 'BISON'
  const map = canvas(680, 312, (g, w, h) => {
    g.fillStyle = fika ? '#ffd968' : bison ? '#161e23' : '#f7f1d9'
    g.fillRect(0, 0, w, h)
    g.fillStyle = bison ? '#f7eddb' : '#171c22'
    g.textAlign = 'center'
    if (fika) {
      g.font = '900 220px Arial'
      g.fillText('FIKA', w / 2, 210, w * 0.818)
      g.font = 'bold 32px Arial'
      g.fillText('C O F F E E   +   B R U N C H', w / 2, 275)
    } else if (bison) {
      g.font = '900 159px Barlow,Arial'
      g.fillText('BISON', 439, 155, 416)
      g.font = '900 112px Barlow,Arial'
      g.fillText('BEACH BAR', w / 2, 267, w * 0.819)
    } else {
      g.font = '900 141px Georgia'
      g.fillText('WOOD', w / 2, 139, w * 0.812)
      g.fillText('× COAL', w / 2, 271, w * 0.803)
    }
  })
  const mat = new T.MeshBasicMaterial({ map })
  if (bison) paintMark('Bison Beer Bar @ Sea Lanes', map.image.getContext('2d'), map, '#161e23', 126, 100, 178, 152)
  facings.set(name, mat)
  return mat
}
const planters = [
  [-14.114, -20.215],
  [-10.72, -1.08],
  [-4.108, 8.535],
  [-2.088, 14.941],
  [6.754, 25.725],
  [21.217, 4.811],
  [28.478, 14.163],
]
const tables = [
  [-17.42, -18.41],
  [-19.691, -14.116],
  [-18.51, -10.431],
  [-18.05, -6.11],
  [-15.621, -1.718],
  [-12.03, 3.111],
  [-10.129, 7.724],
  [-6.788, 11.97],
  [-4.464, 15.343],
  [0.751, 19.481],
  [2.68, 22.796],
  [8.725, 29.442],
]
export function villageWalls() {
  shell(sauna, 0, 0, 6.71, 3.712, 3.024)
  shell(beachStore, 0, 0, 59.06, 3.667, 3.151)
  for (const s of lockers) shell(s, 0, 0, s.w, s.d, 2.903)
  for (const [x, z, w, d, , , levels] of pods) shell(club, x, z, w, d, levels === 1 ? 3.65 : 6.53)
  for (const [x, z] of tables) shell(club, x, z, 1.663, 1.29, 0.771)
  for (const [x, z] of planters) shell(club, x, z, 1.167, 0.69, 0.693)
}
function shrubs(f, x, y, z) {
  const { b, put } = f
  b(ink, x, y + 0.221, z, 1.499, 0.509, 0.744)
  b(acacia, x, y + 0.494, z, 1.551, 0.124, 0.786)
  b(0x4a4130, x, y + 0.562, z, 1.416, 0.048, 0.643)
  const n = mobile ? 7 : 22
  for (let k = 0; k < n; k++) {
    const a = k * 2.403
    put(
      pole,
      [0x6e702e, 0x536044, 0x858d46, 0xac945d][k % 4],
      x + 0.554 * Math.sin(a),
      y + 0.783,
      z + 0.192 * Math.cos(a),
      0.081,
      0.58 + 0.323 * Math.cos(k * 5.745),
      0.055,
      a,
      0.61 * Math.sin(a),
    )
  }
}
function windows(f, w, start, floor) {
  const { b } = f
  const n = Math.max(1, Math.floor(w / 3.076))
  for (let j = 0; j < n; j++) {
    const u = w * ((j + 0.5) / n - 0.5),
      h = floor * 3.206
    const a = (j + start) % 4
    const door = !floor && !j
    const v = h + (door ? 1.271 : 1.536),
      H = door ? 2.487 : 1.59,
      W = Math.min(w / n - 0.788, a === 1 ? 1.545 : 2.176)
    b(ink, u, v, 0.027, W + 0.158, H + 0.163, 0.131)
    b(a === 2 ? 0x78644b : smoked, u, v, 0.109, W, H, 0.074)
    b(0x677878, u, v + H * 0.396, 0.16, W - 0.049, H * 0.18, 0.051)
    b(carbon, u, v + H * 0.294, 0.188, W + 0.093, 0.065, 0.062)
    b(tin, u - 0.155, v, 0.176, 0.081, H, 0.073)
    b(zinc, u, v - H * 0.52, 0.162, W + 0.228, 0.074, 0.307)
    if (door) b(zinc, u - 0.307, v - 0.066, 0.245, 0.036, 0.373, 0.047)
  }
}
function kiosk(f, w, name) {
  const { put, b } = f
  const size = Math.min(6.628, w - 0.441)
  const fika = name === 'FIKA',
    bison = name === 'BISON'
  const frame = fika ? 0xf7bc43 : bison ? 0x202d30 : 0x5b362d
  b(carbon, 0, 1.556, 0.099, size, 2.854, 0.256)
  b(0x443930, 0, 1.493, 0.251, size - 0.32, 2.399, 0.039)
  b(ink, 0, 0.501, 0.612, size - 0.241, 1.022, 0.991)
  b(acacia, 0, 0.988, 0.693, size, 0.135, 1.197)
  b(frame, 0, 1.981, 0.137, size - 0.178, 0.057, 0.453)
  b(frame, 0, 2.853, 0.726, size + 0.172, 0.161, 1.536, 0, 0, 0.056)
  b(tin, 0, 2.929, 0.745, size + 0.219, 0.096, 1.587, 0, 0, 0.056)
  b(paint(name), 0, 4.678, 0.185, 3.11, 1.379, 0.111)
  for (const s of sides) {
    const u = s * (size * 0.5 - 0.102)
    b(frame, u, 1.455, 0.586, 0.154, 2.865, 1.088)
    b(acacia, u - s * 0.079, 2.058, 0.388, 0.18, 0.067, 0.767)
    put(pole, ink, s * size * 0.309, 2.612, 0.657, 0.034, 0.327, 0.035)
    put(orb, glow, s * size * 0.309, 2.426, 0.659, 0.197, 0.149, 0.184)
  }
  for (let j = 0; j < 13; j++) {
    const u = (size - 0.8) * (j / 12 - 0.5)
    b(boards[0], u, 0.486, 1.121, 0.211, 0.937, 0.051)
    put(pole, [0x754320, 0x284e43, 0x9a6828, 0x426770][j % 4], u, 2.197, 0.321, 0.118, 0.306, 0.121)
    put(pole, cream, u, 2.158, 0.323, 0.123, 0.126, 0.123)
    put(pole, acacia, u, 2.376, 0.324, 0.059, 0.145, 0.06)
  }
  if (fika) {
    b(zinc, -0.759, 1.344, 0.807, 0.846, 0.569, 0.414)
    b(ink, -0.759, 1.244, 1.054, 0.741, 0.276, 0.129)
    for (let i = 0; i < 3; i++) put(pole, white, -0.992 + i * 0.227, 1.724, 0.818, 0.182, 0.218, 0.185)
  } else
    for (let i = 0; i < 4; i++) {
      const u = -0.754 + i * 0.201
      put(pole, zinc, u, 1.333, 0.932, 0.062, 0.603, 0.065)
      put(orb, i % 2 ? 0xdd9233 : 0xe9e2be, u, 1.618, 0.937, 0.169, 0.165, 0.134)
    }
  b(glass, size * 0.304, 1.814, 1.094, size * 0.283, 1.407, 0.051)
  b(
    board(
      fika ? 'FRESHLY  BREWED' : bison ? 'BRIGHTON  •  ON  TAP' : 'BBQ  •  SMOKEHOUSE',
      '#1f2728',
      '#fff0ca',
      'bold 73px Arial',
    ),
    0,
    0.514,
    1.162,
    size * 0.713,
    0.433,
    0.021,
  )
  // Barista behind the counter.
  put(orb, 0xedd5aa, 0.413, 2.009, 0.766, 0.282, 0.337, 0.297)
  put(orb, bison ? 0x334b36 : 0x532d20, 0.413, 2.124, 0.772, 0.316, 0.171, 0.301)
  put(orb, fika ? cream : ink, 0.411, 1.566, 0.712, 0.488, 0.69, 0.343)
  b(0x404441, 0.411, 1.421, 0.864, 0.351, 0.613, 0.089)
  b(0xbd8842, 0.381, 1.521, 0.926, 0.147, 0.098, 0.023)
  put(orb, 0xd78f62, 0.414, 1.994, 0.915, 0.046, 0.072, 0.052)
  b(0x7d4632, 0.415, 1.931, 0.895, 0.071, 0.014, 0.024)
  for (const s of sides) {
    put(orb, 0x392619, 0.413 + s * 0.057, 2.024, 0.902, 0.029, 0.025, 0.023)
    b(0x56362a, 0.413 + s * 0.059, 2.053, 0.911, 0.036, 0.01, 0.013, 0, s * 0.13)
    put(orb, 0xdea374, 0.419 + s * 0.245, 1.479, 0.829, 0.116, 0.417, 0.148, 0, s * 0.263, -0.422)
    put(orb, 0xdeb287, 0.42 + s * 0.192, 1.244, 0.996, 0.119, 0.127, 0.147)
    b(0x333a38, 0.411 + s * 0.122, 1.714, 0.851, 0.038, 0.319, 0.036)
  }
  for (const s of sides) put(pole, white, 0.116 + s * 0.217, 1.159, 1.077, 0.159, 0.189, 0.154)
}
function cabin(f, w, d, name, kind, floors, i) {
  const { b, put } = f
  const h = floors * 3.21 + 0.188,
    col = boards[kind]
  b(col, 0, (h - 0.742) * 0.5, 0, w, h + 0.742, d)
  b(tin, 0, h, 0, w + 0.15, 0.192, d + 0.145)
  b(0x5a5c5b, 0, h + 0.087, 0, w - 0.231, 0.056, d - 0.246)
  for (const s of sides) {
    b(tin, 0, h + 0.126, s * d * 0.491, w + 0.065, 0.169, 0.133)
    b(tin, s * w * 0.49, h + 0.107, 0, 0.174, 0.188, d + 0.033)
    for (const t of sides) b(seam[kind], s * (w * 0.5 - 0.042), h * 0.5, t * d * 0.499, 0.176, h, 0.133)
  }
  // Timber courses, steel ties and rooftop heat exchangers.
  if (!safe)
    for (let j = 0; j < h; j += mobile ? 0.353 : 0.189) {
      for (const s of sides) {
        b(seam[kind], 0, j, s * (d * 0.5 + 0.005), w - 0.066, 0.014, 0.022)
        b(seam[kind], s * (w * 0.5 + 0.004), j, 0, 0.022, 0.014, d - 0.065)
      }
    }
  if (i % 3) {
    b(zinc, -w * 0.251, h + 0.329, d * 0.284, 1.279, 0.52, 0.874)
    for (let j = -1; j <= 1; j++)
      b(ink, -w * 0.251, h + 0.318 + j * 0.116, d * 0.284 + 0.472, 1.102, 0.056, 0.051)
  }
  const snack = ['FIKA', 'BISON', 'WOOD × COAL'].includes(name)
  if (snack) {
    const front = face(f, -w * 0.5, 0, 0, Math.PI / 2)
    kiosk(front, d, name)
    if (d > 6.54) {
      for (const s of sides) front.b(smoked, s * 4.241, 1.45, 0.067, 1.331, 2.491, 0.151)
    }
    if (name === 'BISON') {
      rail(f, zinc, -w * 0.496, -d * 0.494, -w * 0.496, d * 0.493, h + 0.169)
      rail(f, zinc, -w * 0.496, d * 0.493, w * 0.496, d * 0.493, h + 0.169)
      rail(f, zinc, -w * 0.496, -d * 0.494, w * 0.496, -d * 0.493, h + 0.169)
      for (const s of sides) picnic(f, s * 1.614, h + 0.135, 0.156)
      for (let j = 0; j < 3; j++) passenger(f, j * 1.591 - 1.64, h + 0.587, 0.773, 0, j + 1)
    }
  } else {
    for (let k = 0; k < floors; k++) windows(face(f, -w / 2, 0, 0, Math.PI * 0.5), d, i, k)
  }
  for (let k = 0; k < floors; k++) {
    windows(face(f, w / 2, 0, 0, -Math.PI * 0.5), d, i + 1, k)
    if (!snack || k === 0) windows(face(f, 0, 0, -d / 2, Math.PI), w, i + 2, k)
    if (k || d > 6.431) windows(face(f, 0, 0, d / 2, 0), w, i + 3, k)
  }
  if (name) {
    b(
      snack ? paint(name) : board(name, '#243337', '#fff6df', 'bold 81px Arial'),
      0,
      snack ? 4.671 : 3.114,
      -d / 2 - 0.122,
      Math.min(w - 0.48, snack ? 3.761 : 5.921),
      snack ? 1.667 : 0.647,
      0.113,
      Math.PI,
    )
    if (!snack)
      b(
        board(name, '#243337', '#fff6df', 'bold 81px Arial'),
        -w / 2 - 0.118,
        3.164,
        0,
        Math.min(d - 0.37, 5.932),
        0.626,
        0.128,
        -Math.PI / 2,
      )
  }
  for (const s of sides) put(orb, glow, s * w * 0.376, 2.751, -d / 2 - 0.19, 0.151, 0.142, 0.131)
}
export function seaVillage(f, node) {
  const height = (u, z) => relief(...point(club, u, z)) - node.position.y + 0.09
  for (const [i, [x, z, w, d, name, kind, floors = 2]] of pods.entries())
    cabin(face(f, x, height(x, z), z, 0), w, d, name, kind, floors, i)
  for (const [i, [x, z]] of tables.entries()) {
    const y = height(x, z)
    picnic(f, x, y, z)
    if (i % 3 !== 2) passenger(f, x - 0.287, y + 0.451, z + 0.646, 0, i + 3)
    if (!mobile) {
      if (i % 2) passenger(f, x + 0.45, y + 0.472, z - 0.655, Math.PI, i)
      for (const side of sides)
        f.put(pole, side < 0 ? white : 0xc89724, x + side * 0.419, y + 0.909, z, 0.135, 0.199, 0.137)
    }
  }
  for (const [x, z] of planters) shrubs(f, x, height(x, z), z)
  for (const [x, z, w, d] of [
    [-18.139, -19.1, -10.266, -16.411],
    [-19.42, -10.522, -10.195, -10.942],
    [-11.941, 5.041, -6.748, 6.246],
    [-7.561, 11.51, -0.832, 12.435],
    [0.336, 20.843, 5.981, 20.414],
  ]) {
    const y = height(x, z)
    f.put(pole, iron, x, y + 1.911, z, 0.068, 3.859, 0.068)
    festoon(f, x, z, w, d, y + 3.81, 0.691)
  }
}
const waterline = 0x609da1
export function hotHut(f) {
  const { b, put } = f
  b(0x98755a, 0, 1.299, 0, 6.742, 3.387, 3.73)
  for (let i = 0; i < 17; i++) {
    b(0x634a35, 0, i * 0.174, 1.877, 6.723, 0.012, 0.021)
    b(0x72523b, 0, i * 0.174, -1.877, 6.723, 0.012, 0.021)
  }
  b(iron, 0, 3.048, 0, 6.893, 0.161, 3.92)
  for (const s of sides) {
    b(ink, s * 1.838, 1.362, 1.91, 1.23, 2.551, 0.13)
    b(acacia, s * 1.831, 1.435, 2.017, 1.044, 2.256, 0.091)
    b(smoked, s * 1.844, 1.69, 2.096, 0.536, 1.153, 0.082)
    b(cream, s * 1.394, 1.263, 2.139, 0.048, 0.517, 0.052)
    for (let j = 0; j < 3; j++) {
      put(pole, zinc, s * 1.717 + j * 0.346, 3.796, -1.341, 0.166, 1.552, 0.172)
      put(pole, tin, s * 1.717 + j * 0.346, 4.34, -1.341, 0.223, 0.161, 0.232)
    }
    put(pole, zinc, s * 2.456, 0.406, 3.827, 1.883, 0.825, 1.171)
    put(pole, waterline, s * 2.456, 0.824, 3.827, 1.799, 0.052, 1.077)
    for (const y of [0.17, 0.52, 0.76]) put(pole, 0x757e7d, s * 2.456, y, 3.827, 1.901, 0.036, 1.188)
  }
  b(board('LUNA   HUT', '#412f28', '#fff1d8', 'bold 84px Georgia'), 0, 2.344, 1.933, 2.045, 0.588, 0.085)
  b(
    board('LUNA   HUT    /    SAUNA', '#412f28', '#fff1d8', 'bold 82px Georgia'),
    0,
    2.091,
    -1.927,
    4.231,
    0.679,
    0.072,
    Math.PI,
  )
}
// Painted backs face the railway. Use original marine murals rather
// than sticking the brick shop atlas onto the low beach storage units.
const prints = new Map()
function mural(n) {
  if (prints.has(n)) return prints.get(n)
  const map = canvas(1024, 294, (g, w, h) => {
    const colors = ['#2ea3bc', '#214c7b', '#e95043', '#ec9448', '#f8d771', '#d5e2d8']
    g.fillStyle = ['#246d79', '#143353', '#164d63', '#283b57'][n % 4]
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 5; i++) {
      g.fillStyle = colors[(i + n) % 6]
      g.beginPath()
      g.moveTo(0, h)
      for (let j = 0; j <= w; j += 5)
        g.lineTo(j, h * 0.291 + i * 41 + 67 * Math.sin((j + i * 57) * 0.015 + n))
      g.lineTo(w, h)
      g.fill()
    }
    const x = [295, 608, 772][n % 3]
    g.fillStyle = '#123942'
    g.beginPath()
    g.ellipse(x, 129, 142, 65, n % 2 ? 0.119 : -0.167, 0, Math.PI * 2)
    g.moveTo(x - 88, 132)
    g.lineTo(x - 207, 44)
    g.lineTo(x - 204, 214)
    g.fill()
    g.fillStyle = '#fff8e1'
    g.beginPath()
    g.arc(x + 78, 117, 19, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = '#122632'
    g.beginPath()
    g.arc(x + 86, 115, 9, 0, Math.PI * 2)
    g.fill()
    g.strokeStyle = '#fff5ca'
    g.lineWidth = 5
    for (let j = 0; j < 11; j++) {
      g.beginPath()
      g.arc(
        (x + 191 + j * 29) % 1010,
        120 - 56 * Math.sin(j * 3.43),
        13 + 7 * Math.sin(j * 7.87),
        0,
        Math.PI * 2,
      )
      g.stroke()
    }
  })
  const m = new T.MeshBasicMaterial({ map })
  prints.set(n, m)
  return m
}
export function beachLockers({ b }, node, site) {
  const w = site.w,
    d = site.d || 3.746,
    old = site === beachStore
  const bands = old ? 6 : Math.ceil(w / 10.19)
  const h = old ? 3 : 2.791
  b(0xddd9c9, 0, (h - 0.822) * 0.5, 0, w, h + 0.822, d)
  b(tin, 0, h, 0, w + 0.214, 0.171, d + 0.201)
  for (let j = 0; j < bands; j++)
    b(
      mural((j + lockers.indexOf(site) + 1) % 4),
      w * ((j + 0.5) / bands - 0.5),
      h * 0.518,
      -d * 0.5 - 0.032,
      w / bands - 0.145,
      h - 0.275,
      0.043,
      Math.PI,
    )
  const n = Math.max(2, Math.round(w / (old ? 2.765 : 1.421)))
  for (let k = 0; k < n; k++) {
    const x = w * ((k + 0.5) / n - 0.5)
    const width = w / n - 0.169
    b(old ? 0x396e72 : 0xe9e9e7, x, 1.204, d / 2 + 0.019, width, 2.312, 0.089)
    b(0xe9debf, x, 2.463, d / 2 + 0.171, width + 0.081, 0.11, 0.337)
    b(iron, x + 0.273 * width, 1.171, d / 2 + 0.11, 0.084, 0.178, 0.093)
    for (let j = 1; j < (mobile ? 4 : 9); j++)
      b(old ? 0x275553 : 0xc0c0c0, x, (2.305 * j) / (mobile ? 4 : 9), d / 2 + 0.071, width, 0.025, 0.018)
  }
}

// Interior in the local frame of the shop visit. The walls and floor are
// shared with the street shop renderer, fixtures follow the mapped width.
export function outfitCafe({ put, b }, width, name) {
  const bar = name.startsWith('Bison'),
    coffee = name === 'FIKA'
  const logo = coffee ? 'FIKA' : bar ? 'BISON' : 'WOOD × COAL'
  const half = width / 2,
    span = width / 7.9
  const wood = bar
    ? [0xdfba8d, 0xdcb68b, 0xd9b082, 0xe2bf92]
    : coffee
      ? [0xe4c496, 0xdfbe8c, 0xe7cda5, 0xddba8a]
      : [0x50392e, 0x43332d, 0x362e2c, 0x503c32]
  const accent = bar ? 0x014776 : coffee ? 0xf8b53b : 0xd3542b
  const drinks = bar
    ? ['LUCKY SAINT', 'Beach House', 'BISON BEACH BAR']
    : coffee
      ? ['ESPRESSO    FLAT WHITE', 'PASTRIES    BRUNCH', 'FIKA  ·  COFFEE']
      : ['WOOD × COAL', 'FIRE & SMOKE', 'BEACH KITCHEN']
  const tint = bar ? '#064b78' : coffee ? '#1d3532' : '#392a22'
  const can = (c, x, y, z, r, h) => put(pole, c, x, y, z, r, h, r)
  b(paint(logo), 0, 2.707, -4.717, 2.98 * span * 1.688, 1.292, 0.063)
  for (const side of [-1, 1]) {
    const x = side * (half - 0.18)
    for (let i = 0; i < 12; i++) {
      b(wood[(i * 7 + side + 1) % 4], x, 1.556 + i * 0.187, 0, 0.071, 0.181, 9.861)
      for (const z of [-3.557, -0.059, 3.254]) {
        b(0x785135, x - side * 0.037, 1.563 + i * 0.187, z, 0.016, 0.016, 0.016)
        if (i % 2)
          put(
            orb,
            0x966842,
            x - side * 0.036,
            1.483 + i * 0.187,
            z + Math.sin(z * 5 + i) * 0.764,
            0.009,
            0.031,
            0.093,
          )
      }
    }
    for (const z of [-3.51, -1.652, 1.019, 3.489]) {
      b(acacia, x - side * 0.079, 2.461, z, 0.088, 2.002, 0.117)
      const px = x - side * 0.273
      can(iron, px, 3.418, z, 0.018, 0.56)
      can(ink, px, 3.031, z, 0.255, 0.226)
      for (let k = 0; k < 21; k++) {
        const a = k * 2.4
        const l = 0.218 + 0.451 * Math.abs(Math.cos(1.48 * k + side))
        put(
          orb,
          [0x688140, 0x355043, 0x909743][k % 3],
          px + 0.143 * Math.cos(a),
          3.154 - (k % 4 ? 0.17 : 0.57) * l,
          z + 0.142 * Math.sin(a),
          0.134,
          l,
          0.089,
          -a,
          1.09 + 0.877 * Math.cos(3.8 * k),
        )
      }
    }
    const facing = (-side * Math.PI) / 2
    for (const [i, z] of [
      [0, -0.321],
      [1, 2.27],
    ]) {
      const u = x - side * 0.084
      if (bar) {
        put(orb, accent, u, 2.364, z, 2.14, 0.688, 0.104, facing)
        b(
          board(drinks[i * 2], '#f4f3ef', tint, '900 88px Arial'),
          u - side * 0.06,
          2.398,
          z,
          1.766,
          0.231,
          0.021,
          facing,
        )
        b(
          board(drinks[1], tint, '#f4efe9', 'italic bold 89px Georgia'),
          u - side * 0.058,
          2.198,
          z,
          0.73,
          0.101,
          0.021,
          facing,
        )
      } else {
        b(acacia, u, 2.347, z, 1.614, 1.101, 0.089, facing)
        b(ink, u - side * 0.05, 2.347, z, 1.521, 1.019, 0.03, facing)
        for (let k = 0; k < 3; k++)
          b(
            board(
              drinks[(k + i * 2) % 3],
              tint,
              k === 0 ? '#ffd263' : '#fff4df',
              k === 0 ? 'bold 89px Arial' : 'bold 68px Georgia',
            ),
            u - side * 0.079,
            2.615 - k * 0.265,
            z,
            1.442,
            0.245,
            0.023,
            facing,
          )
      }
    }
  }
  for (let i = -2; i <= 2; i++) {
    const x = i * span
    b(wood[(i + 2) % 4], x, 0.467, -2.091, 0.974 * span, 0.837, 0.026)
  }
  b(paint(logo), 0, 0.497, -2.06, 1.474, 0.621, 0.059)
  if (bar) {
    for (const s of [-1, 1]) can(ink, -0.336 + s * 0.621, 1.247, -2.804, 0.084, 0.455)
    b(ink, -0.336, 1.475, -2.805, 1.471, 0.098, 0.11)
    for (let j = 0; j < 6; j++) {
      const x = -0.939 + j * 0.241
      b(zinc, x, 1.451, -2.639, 0.067, 0.087, 0.316)
      can(zinc, x, 1.363, -2.504, 0.062, 0.138)
      can(j % 2 ? ink : acacia, x, 1.636, -2.589, 0.055, 0.326)
      put(orb, [white, 0xfda923, accent][j % 3], x, 1.827, -2.589, 0.149, 0.149, 0.064)
      can(glass, x, 1.151, -2.342, 0.094, 0.241)
    }
  } else {
    const x = -1.716 * span
    if (coffee) {
      b(cream, x, 1.763, -2.794, 0.685, 0.274, 0.383)
      b(ink, x, 1.766, -2.591, 0.615, 0.177, 0.033)
      for (let i = -1; i <= 1; i++) {
        can(white, x + i * 0.139, 1.96, -2.838, 0.113, 0.118)
        put(orb, zinc, x + i * 0.211, 1.761, -2.566, 0.072, 0.072, 0.052)
      }
    }
    for (let i = 0; i < 3; i++) {
      const z = i * 1.791 - 0.916,
        u = half - 0.459
      can(cream, u, 1.078, z, 0.32, 0.021)
      can(accent, u, 1.149, z, 0.134, 0.132)
      can(0x462916, u, 1.215, z, 0.112, 0.01)
      if (coffee) put(orb, 0xf7e3c1, u, 1.222, z, 0.066, 0.004, 0.072)
      else {
        can(cream, u, 1.078, z + 0.344, 0.289, 0.021)
        for (let k = 0; k < 4; k++)
          put(
            orb,
            [0xd99949, 0x733328, 0x9eb733, 0xf6ad51][k],
            u,
            1.117 + k * 0.032,
            z + 0.344,
            0.154,
            k === 3 ? 0.073 : 0.045,
            0.154,
          )
      }
    }
  }
}
