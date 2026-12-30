import * as T from 'three'
import { canvas, pole, orb } from './art.js'
import { cream, iron, sides } from './siteKit.js'
import { frame, bond } from './masonry.js'
import { shell, board, beam, ink, smoked, white } from './esplanadeKit.js'
import { kiosk, huts } from './gapPlan.js'
import { mobile, safe } from './device.js'

const chestnut = 0x73452e,
  ash = 0x91583e,
  honey = 0xcd8240,
  grape = 0x5f584b
const disc = new T.CircleGeometry(0.5, mobile ? 24 : 56)
let sign, menu
function roundel(g) {
  g.fillStyle = '#211f1d'
  g.fillRect(0, 0, 512, 512)
  g.lineWidth = 5
  g.strokeStyle = '#f8f4ef'
  g.beginPath()
  g.arc(256, 256, 243, 0, Math.PI * 2)
  g.stroke()
  g.fillStyle = '#fffdf8'
  g.beginPath()
  for (const [x, y] of [
    [109, 137],
    [155, 135],
    [169, 119],
    [189, 119],
    [191, 125],
    [266, 122],
    [284, 186],
    [306, 217],
    [352, 236],
    [372, 235],
    [405, 260],
    [96, 260],
    [153, 223],
    [119, 215],
  ])
    g.lineTo(x, y)
  g.fill()
  g.fillStyle = '#211f1d'
  for (const k of [0, 1]) {
    g.beginPath()
    for (const [u, v] of [
      [141, 132],
      [190, 146],
      [212, 208],
      [248, 237],
      [181, 213],
      [179, 202],
    ])
      g.lineTo(u + k * 49, v)
    g.fill()
  }
  g.fillStyle = '#fffdf8'
  g.font = '900 31px Arial'
  g.fillText('THE', 81, 253)
  g.textAlign = 'center'
  g.font = 'bold 59px Arial'
  g.fillText('UNDERCLIFF', 256, 327, 420)
  g.beginPath()
  for (let u = 0; u <= 129; u++) g.lineTo(191 + u, 364 + 8 * Math.sin(u * 0.109))
  g.stroke()
  for (const [x, y] of [
    [328, 158],
    [365, 127],
    [406, 194],
  ]) {
    g.beginPath()
    g.moveTo(x - 24, y - 9)
    g.quadraticCurveTo(x - 9, y - 11, x, y)
    g.quadraticCurveTo(x + 9, y - 11, x + 24, y - 9)
    g.stroke()
  }
}
function chalkboard(g) {
  g.fillStyle = '#202421'
  g.fillRect(0, 0, 384, 584)
  g.textAlign = 'center'
  let y = 70
  for (const [c, n, m] of [
    ['#ead2a2', 'COFFEE', ''],
    ['white', 'FLAT WHITE', ''],
    ['white', 'LATTE', ''],
    ['#f4c281', 'SALTED ICED', 'COFFEE'],
    ['#a5d5c1', 'FRESH TODAY', ''],
    ['white', 'BÖREK', 'SPINACH + FETA'],
    ['white', 'SAUSAGE ROLL', ''],
  ]) {
    g.fillStyle = c
    g.font = 'bold 39px Georgia'
    g.fillText(n, 192, y, 347)
    y += 58
    if (m) {
      g.font = 'bold 26px Arial'
      g.fillText(m, 192, y - 23, 337)
      y += 29
    }
  }
}
function chair(p, x, z, a) {
  const f = frame(p, x, z, a)
  const wood = 0x865438
  for (const s of sides) {
    for (const t of sides) beam(f, iron, 0.192 * s, 0.03, 0.211 * t, 0.192 * s, 0.426, -0.172 * t, 0.026)
    f.b(iron, s * 0.187, 0.643, -0.173, 0.026, 0.506, 0.033, 0, 0, -0.146)
  }
  for (let j = -2; j <= 2; j++) f.b(wood, 0, 0.446, j * 0.078, 0.427, 0.031, 0.066)
  for (const j of [0, 1, 2])
    f.b(wood, 0, 0.683 + j * 0.079, -0.185 - j * 0.014, 0.448, 0.067, 0.034, 0, 0, -0.161)
}
function table(f, x, z) {
  const q = frame(f, x, z, -0.193)
  for (let j = -3; j <= 3; j++) q.b(j % 2 ? ash : chestnut, 0, 0.75, j * 0.104, 0.77, 0.05, 0.092)
  for (const s of sides) {
    for (const t of sides) beam(q, iron, s * 0.291, 0.02, t * 0.32, s * 0.291, 0.729, -t * 0.29, 0.037)
    chair(q, s * 0.682, 0.05, -s * 1.541)
  }
  q.put(pole, cream, 0.167, 0.842, 0.041, 0.083, 0.143, 0.083)
  q.put(pole, grape, 0.167, 0.918, 0.041, 0.077, 0.011, 0.077)
  q.put(pole, white, -0.195, 0.787, -0.112, 0.211, 0.019, 0.211)
  q.put(orb, honey, -0.195, 0.826, -0.112, 0.123, 0.081, 0.123)
}
function barista(p) {
  const skin = 0xd59974,
    hair = 0x492e23
  p.put(orb, cream, 0, 1.192, 0, 0.551, 0.71, 0.32)
  p.b(0x304544, 0, 1.159, 0.157, 0.401, 0.587, 0.044)
  for (const s of sides) {
    p.b(0x304544, s * 0.135, 1.444, 0.114, 0.051, 0.16, 0.057, 0, 0, 0.163)
    beam(p, cream, s * 0.222, 1.398, 0, s * 0.276, 1.153, 0.09, 0.132)
    beam(p, skin, s * 0.276, 1.144, 0.09, s * 0.201, 1.12, 0.253, 0.098)
    p.put(orb, skin, s * 0.201, 1.12, 0.271, 0.106, 0.094, 0.134)
    p.put(orb, hair, s * 0.111, 1.579, -0.017, 0.134, 0.34, 0.135)
    p.put(orb, ink, s * 0.052, 1.687, 0.13, 0.024, 0.017, 0.011)
    p.put(orb, hair, s * 0.057, 1.718, 0.119, 0.059, 0.019, 0.024)
  }
  p.put(pole, skin, 0, 1.519, 0.018, 0.144, 0.168, 0.143)
  p.put(orb, hair, 0, 1.72, -0.03, 0.327, 0.402, 0.312)
  p.put(orb, hair, 0.045, 1.889, -0.08, 0.228, 0.204, 0.226)
  p.put(orb, skin, 0, 1.666, 0.029, 0.26, 0.329, 0.235)
  p.put(orb, skin, 0, 1.657, 0.141, 0.034, 0.055, 0.039)
  p.put(orb, 0x924539, 0, 1.61, 0.133, 0.067, 0.019, 0.017)
}
function glassCase(p) {
  p.b(0x1c2627, 0, 1.33, -1.063, 3.18, 2.67, 1.575)
  p.b(0xe6e7d8, 0, 2.44, -0.329, 3.09, 0.063, 0.516)
  for (let j = 0; j < 3; j++) {
    const x = (j - 1) * 0.911
    p.b(0x7a8180, x, 1.62, -0.311, 0.824, 1.431, 0.132)
    for (let row = 0; row < 4; row++) {
      const y = 0.948 + row * 0.335
      p.b(cream, x, y, -0.143, 0.825, 0.043, 0.368)
      for (let k = 0; k < (safe ? 4 : 6); k++) {
        const u = x + (k - (safe ? 1.5 : 2.5)) * 0.125
        const col = [0x718648, 0xa33b27, 0xf8e0a8, 0xb86f23, 0x34839b][(Math.floor(k / 3) + j + 2 * row) % 5]
        p.put(pole, col, u, y + 0.131, -0.112, 0.083, 0.203, 0.086)
        if (!safe) {
          p.put(pole, cream, u, y + 0.156, -0.112, 0.088, 0.071, 0.088)
          p.put(pole, ink, u, y + 0.261, -0.112, 0.052, 0.062, 0.052)
        }
      }
    }
    p.b(ink, x + 0.426, 1.643, -0.001, 0.037, 1.574, 0.061)
  }
  barista(frame(p, 0.486, 0.724))
  p.b(0x38241b, 0, 0.932, 1.354, 3.47, 0.129, 0.824)
  for (const x of [-1.19, -0.451]) {
    p.put(pole, grape, x, 1.138, 1.41, 0.079, 0.282, 0.079)
    p.put(pole, white, x, 1.294, 1.41, 0.642, 0.051, 0.642)
    for (let n = -1; n <= 1; n++)
      p.put(orb, n ? 0xb97638 : 0xe2a34c, x + 0.147 * n, 1.372, 1.409, 0.14, 0.104, 0.293)
  }
  for (let n = 0; n < 4; n++) {
    const x = 1.067 + 0.103 * n
    p.put(pole, cream, x, 1.131, 1.338, 0.09, 0.276, 0.096)
    p.put(pole, 0x202728, x, 1.245, 1.338, 0.096, 0.026, 0.097)
  }
  p.b(iron, 0.07, 1.115, 1.617, 0.29, 0.234, 0.069, 0, 0, -0.369)
  p.b(
    board('BÖREK', '#202d29', '#fff6dc', 'bold 86px Georgia', 310),
    -0.45,
    1.137,
    1.721,
    0.39,
    0.157,
    0.041,
    0,
    0,
    -0.184,
  )
}
export function cafeWalls() {
  shell(kiosk, 0, 0, 23.53, 4.3, 3.15)
  shell(kiosk, 7.84, 2.41, 3.5, 0.59, 2.97)
  shell(huts, 0, 0, 23.59, 4.31, 2.83)
}

export function undercliffCafe(batch, node) {
  sign ??= new T.MeshLambertMaterial({ map: canvas(512, 512, roundel) })
  menu ??= new T.MeshLambertMaterial({ map: canvas(384, 584, chalkboard) })
  const f = frame(batch, 0, 0, 0, -3.56 - node.position.y)
  const color = bond(0xffefb8, 'render')
  f.b(color, -2.844, 1.413, 0, 17.915, 3.08, 4.343)
  f.b(color, 10.709, 1.413, 0, 2.169, 3.08, 4.343)
  f.b(color, 7.86, 1.41, -1.57, 3.63, 3.06, 1.28)
  f.b(color, 7.86, 0.416, 1.117, 3.721, 0.979, 3.706)
  f.b(color, 7.855, 2.68, 1.117, 3.86, 0.566, 3.756)
  f.b(ash, 7.854, 0.924, 2.942, 3.545, 0.147, 0.32)
  f.b(chestnut, -2.846, 0.137, 2.178, 17.972, 0.181, 0.066)
  f.b(chestnut, 7.854, 0.107, 2.992, 3.749, 0.161, 0.051)
  f.b(chestnut, 10.72, 0.137, 2.178, 2.143, 0.181, 0.066)
  f.b(white, 0, 2.927, 0, 24.149, 0.209, 4.756)
  for (const s of sides) {
    f.b(color, 7.851 + s * 1.713, 1.401, 1.097, 0.291, 3.095, 3.73)
    f.b(chestnut, 7.851 + 1.555 * s, 1.65, 2.927, 0.123, 1.473, 0.133)
    f.b(chestnut, 7.851, 1.645 + s * 0.704, 2.927, 3.163, 0.124, 0.143)
    f.put(pole, 0xf2dcc2, s * 11.59, 1.472, 2.241, 0.104, 2.94, 0.104)
  }
  glassCase(frame(f, 7.853, 1.382))
  // Sinusoidal fascia and shaded soffit above the projecting hatch.
  const n = mobile ? 21 : 46
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n,
      x = 7.814 + (u - 0.5) * 8.376,
      h = Math.sin(u * Math.PI * 4 + 0.13)
    const a = Math.atan(((0.201 * 4 * Math.PI) / 8.376) * Math.cos(u * Math.PI * 4 + 0.13))
    const w = 8.43 / n
    f.b(0xb5af9b, x, 2.931 + h * 0.201, 2.679, w / Math.cos(a) + 0.005, 0.146, 1.571, 0, a)
    f.b(white, x, 2.951 + h * 0.201, 3.438, w / Math.cos(a) + 0.019, 0.237, 0.141, 0, a)
  }
  for (const x of [-9.712, -4.184, 1.728]) {
    f.b(iron, x, 1.062, 2.199, 1.263, 2.126, 0.069)
    f.b(0x325555, x, 1.033, 2.236, 1.089, 2.06, 0.043)
    f.b(white, x + 0.424, 1.031, 2.287, 0.052, 0.272, 0.041)
    f.b(board('WC', '#18443e', '#fffffe', 'bold 95px Arial', 214), x, 1.563, 2.263, 0.322, 0.19, 0.033)
  }
  for (const x of [-7, -1.365, 4.788, 10.953]) {
    f.put(pole, chestnut, x, 1.721, 2.201, 0.499, 0.112, 0.499, 0, 0, Math.PI / 2)
    f.put(disc, smoked, x, 1.721, 2.265, 0.415, 0.415, 1)
  }
  for (const x of [4.184, 11.538]) {
    f.b(ink, x, 2.794, 2.861, 0.059, 0.063, 1.363)
    f.put(pole, ink, x, 2.234, 3.065, 1.005, 0.078, 1.005, 0, Math.PI / 2)
    for (const s of sides) {
      f.put(disc, sign, x + 0.046 * s, 2.234, 3.065, 0.981, 0.981, 1, (s * Math.PI) / 2)
      f.b(ink, x, 2.707, 3.065 + s * 0.209, 0.062, 0.185, 0.029)
    }
  }
  const side = frame(f, 11.819, 0.204, Math.PI / 2)
  side.b(chestnut, 0, 1.543, 0, 2.444, 1.516, 0.128)
  side.b(smoked, 0, 1.547, 0.067, 2.257, 1.379, 0.071)
  for (let i = -2; i <= 2; i++)
    side.b(i % 2 ? 0xead397 : 0xbcdda8, 0.406 * i, 1.517, 0.116, 0.375, 0.495, 0.026)
  f.b(chestnut, 10.24, 1.29, 2.206, 0.825, 1.32, 0.111)
  f.b(menu, 10.24, 1.29, 2.269, 0.73, 1.187, 0.041)
  f.b(board('THE UNDERCLIFF', '#222520', '#fcf9ee'), 7.864, 2.566, 3.017, 2.303, 0.295, 0.058)
  table(f, 13.563, 1.281)
  table(f, 16.092, 1.183)
  if (!safe) table(f, 18.847, 1.353)
  table(f, -13.282, 1.365)
}
export function gapHuts(batch, node) {
  const f = frame(batch, 0, 0, 0, -3.555 - node.position.y)
  const stucco = bond(0xd7cbad, 'render')
  f.b(stucco, 0, 1.146, 0, 23.747, 2.561, 4.281)
  f.b(0x888273, 0, 2.442, 0, 24.021, 0.174, 4.892)
  f.b(white, 0, 2.447, 2.438, 23.991, 0.253, 0.094)
  const colors = [
    0x39494d, 0x738d98, 0x728186, 0x8a6546, 0x587a86, 0x77999e, 0x745842, 0x667071, 0x445852, 0x899aa4,
    0x665142, 0x657f7f,
  ]
  for (let i = 0; i < 12; i++) {
    const u = (i - 5.5) * 1.959
    f.b(ink, u, 1.089, 2.161, 1.786, 2.143, 0.043)
    for (const s of sides) {
      const x = u + 0.422 * s
      f.b(colors[i], x, 1.08, 2.188, 0.832, 2.07, 0.053)
      for (const y of [0.276, 1.808]) f.b(iron, x + s * 0.241, y, 2.236, 0.337, 0.042, 0.035)
      if (!safe) {
        for (let k = -2; k <= 2; k++) f.b(0x293033, x + 0.134 * k, 1.089, 2.218, 0.009, 2.047, 0.013)
        f.b(iron, u + 0.086 * s, 1.168, 2.247, 0.041, 0.119, 0.073)
      }
    }
    f.b(cream, u, 1.823, 2.239, 0.24, 0.166, 0.042)
    f.put(pole, white, u + 0.942, 1.157, 2.245, 0.059, 2.366, 0.059)
  }
}
