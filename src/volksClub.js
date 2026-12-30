import * as T from 'three'
import { cube, pole, orb } from './art.js'
import { cream, iron, brass, sides, drum } from './siteKit.js'
import { safe, mobile } from './device.js'
import { shoreSites, point } from './esplanadePlan.js'
import {
  board,
  barrier,
  shell,
  rail,
  picnic,
  palm,
  beam,
  smoked,
  white,
  ink,
  glow,
  zinc,
  acacia,
  festoon,
} from './esplanadeKit.js'
import { relief } from './grade.js'
const spruce = 0x205950,
  sea = 0x71bfad
const stations = [
  [11.15, 'V O L K S', '#221f1e', 0xd64931],
  [39.16, 'SEASIDE  •  FISH & CHIPS', '#3087ae', 0x3f99b6],
  [73.63, 'OFF THE HOOK', '#22252d', 0xf4be3c],
]
const cove = new T.TorusGeometry(0.5, 0.034, 4, mobile ? 12 : 22, Math.PI)
const stone = new T.IcosahedronGeometry(0.5, 0)
const cone = new T.ConeGeometry(0.5, 1, 9)
export function retailWalls() {
  const [club, pirates, anchor] = shoreSites.slice(2)
  barrier(club, 0, 0.1, 104, 0.1, 7.4)
  barrier(club, 104, 0.1, 104, -4.2, 7.4)
  barrier(club, 0, -4.2, 104, -4.2, 7.41)
  barrier(club, 0, 0.1, 0, -4.2, 7.42)
  shell(pirates, 0, 0, 12, 4.21)
  for (const s of sides) barrier(pirates, 7, 6.4 + s * 5.11, 39.43, 6.4 + s * 5.11, 1.46, true)
  barrier(pirates, 39.43, 1.29, 39.43, 11.51, 1.46, true)
  barrier(pirates, 7, 1.29, 7, 11.51, 1.46, true)
  shell(anchor, -0.5, 0.07, 2.61, 1.48, 1.417)
  barrier(anchor, 1.43, 0.47, 12.65, 0.47, 2.25)
}
function fishBar(f, x, y, text, c, trim) {
  const club = text.startsWith('V')
  const { b, put } = f
  b(ink, x, y + 1.211, 0.147, 10.1, 3.743, 0.244)
  b(iron, x, y + 3.588, 0.343, 10.62, 0.994, 0.574)
  b(
    board(text, c, '#fff8ee', club ? '900 108px Arial' : 'bold 84px Arial'),
    x,
    y + 3.631,
    0.649,
    club ? 6.794 : 9.46,
    0.792,
    0.117,
  )
  for (const side of sides) {
    const u = x + side * 2.638
    b(smoked, u, y + 1.223, 0.275, 4.041, 2.99, 0.098)
    b(trim, u, y + 0.411, 0.342, 4.022, 1.291, 0.094)
    b(ink, u, y + 1.041, 0.592, 4.382, 0.093, 0.846)
    b(
      board(
        club ? 'CLUB • BAR' : side < 0 ? 'CHIPS   3.50' : 'FISH   9.95',
        c,
        '#fff7dd',
        'bold 61px Arial',
        512,
      ),
      u,
      y + 1.923,
      0.363,
      1.621,
      0.922,
      0.047,
    )
    b(white, x + side * 4.87, y + 1.495, 0.317, 0.177, 3.661, 0.538)
    b(white, x + side * 0.896, y + 1.364, 0.304, 0.104, 3.39, 0.227)
    for (let j = -1; j <= 1; j++) put(orb, glow, u + j * 1.31, y + 2.879, 0.485, 0.126, 0.151, 0.124)
    for (let i = 0; i < 9; i++) {
      const a = u - 1.96 + (i + 0.5) * 0.434
      b(club ? ink : i % 2 ? cream : trim, a, y + 2.753, 0.915, 0.442, 0.114, 1.613, 0, 0, 0.307)
      b(club ? trim : i % 2 ? cream : trim, a, y + 2.424, 1.656, 0.444, 0.263, 0.095)
    }
    if (club)
      for (let i = 0; i < 3; i++) {
        const h = y + 1.144 + 0.521 * i
        b(acacia, u - 1.443 * side, h, 0.474, 0.851, 0.065, 0.343)
        for (let k = 0; k < 4; k++) {
          const dx = u + (-1.761 + k * 0.212) * side
          put(pole, k % 2 ? spruce : 0xc19134, dx, h + 0.158, 0.533, 0.146, 0.222, 0.143)
          put(pole, brass, dx, h + 0.321, 0.533, 0.072, 0.117, 0.069)
        }
      }
    b(brass, x + side * 0.146, y + 1.046, 0.359, 0.041, 0.603, 0.095)
  }
}
export function volksClub(f, node, site) {
  const { b, put } = f
  const h = 6.36 - node.position.y
  b(0xdfccad, 52, (h - 4) * 0.5, -2.12, 104, h + 4, 4.231)
  b(0xbca986, 52, h - 0.763, -0.162, 104.27, 0.293, 0.661)
  b(cream, 52, h - 0.173, -1.96, 104.55, 0.283, 4.764)
  b(zinc, 52, h, -2.001, 104.64, 0.132, 4.528)
  rail(f, spruce, -0.021, 0.12, 104, 0.12, h, 1.081, 1.28)
  b(sea, 52, h + 1.11, 0.115, 104, 0.082, 0.095)
  for (let i = 0; i < 18; i++) {
    const x = ((i + 0.5) * 104) / 18,
      y = relief(...point(site, x, 0)) - node.position.y
    const L = h - y,
      center = h - 0.997
    b(0xd4b999, x - 2.839, center - L / 2 - 0.673, 0.013, 0.439, L + 1.345, 0.318)
    b(cream, x - 2.839, h - 1.076, 0.102, 0.636, 0.318, 0.453)
    if (!safe) for (let k = 1; k < 8; k++) b(0xc7ac89, x, center - 0.418 * k, 0.023, 5.368, 0.033, 0.046)
    if (stations.some(([dx]) => Math.abs(x - dx) < 6.1)) continue
    const yy = h - 2.998
    put(cove, cream, x, yy, 0.213, 3.427, 3.362, 1)
    b(0x867464, x, yy - 1.52, 0.094, 3.229, 3.103, 0.185)
    b(i % 3 === 0 ? spruce : 0x80796b, x, yy - 1.49, 0.201, 3.065, 3.069, 0.159)
    for (let k = 0; k < 10; k++) b(0x3e3b37, x, yy - 0.237 - k * 0.273, 0.281, 3.046, 0.033, 0.051)
  }
  for (const [x, text, c, trim] of stations) {
    const y = relief(...point(site, x, 0.217)) - node.position.y
    fishBar(f, x, y, text, c, trim)
    if (x >= 20)
      for (const k of sides) {
        const u = x + 2.673 * k,
          d = 3.15
        picnic(f, u, relief(...point(site, u, d)) - node.position.y, d, 0xaf845f)
      }
  }
  for (let i = 0; i < 7; i++) {
    const x = 1.442 + 17.034 * i,
      d = 2.143,
      y = relief(...point(site, x, d)) - node.position.y
    if (i % 2 === 0) palm(f, x, y, d, 3.92, i)
    else {
      f.column(iron, x, y, d, 0.172, 4.981)
      put(orb, glow, x, y + 5.262, d, 0.446, 0.66, 0.441)
      put(pole, spruce, x, y + 5.579, d, 0.558, 0.112, 0.552)
      put(cone, spruce, x, y + 5.73, d, 0.458, 0.328, 0.466)
    }
  }
  // Max Miller Walk runs along the top of the kiosks. Vegetation and flint
  // follow the exposed bank beyond the end of the colonnade.
  for (let i = 0; i < 21; i++) {
    const x = 107.8 + i * 6.608,
      d = -2 - 0.054 * i
    const y = relief(...point(site, x, d)) - node.position.y
    const t = relief(...point(site, x, d - 9.14)) - node.position.y
    const top = Math.max(y + 3.84, t + 0.63)
    const H = top - y
    b(0x847a6b, x, y + H * 0.5 - 0.74, d - 1.159, 6.621, H + 1.476, 1.783)
    b(0xb4a387, x, top - 0.171, d - 1.077, 6.624, 0.401, 2.126)
    rail(f, spruce, x - 3.32, d - 0.178, x + 3.32, d - 0.178, top, 1.091, 1.649)
    if (!safe)
      for (let j = 0; j < 34; j++) {
        const a = x - 2.976 + ((j * 3.117) % 5.986),
          b = y + 0.423 + ((j * 0.674) % (H - 0.964))
        put(stone, [0x52574a, 0x45433c, 0x546036, 0x6b614c][j % 4], a, b, d - 0.26, 0.831, 0.34, 0.21)
      }
    for (let k = 0; k < 7; k++) {
      const l = 0.887 + 2.976 * (0.52 + 0.48 * Math.sin(i * 1.35 + k * 0.136))
      const colors = [0x46602d, 0x5e662e, 0x3d4e2d, 0x485124]
      put(stone, colors[(i + k) % 4], x - 3.04 + k * 0.996, top - l * 0.339, d - 0.132, 1.943, l, 0.993, i)
      const n = safe ? 2 : mobile ? 4 : 8
      for (let j = 0; j < n; j++) {
        const wobble = Math.sin(i * 71.311 + k * 8 + j * 12.987)
        put(
          stone,
          colors[(i + j + 2 * k) % 4],
          x - 3.04 + k * 0.996 + 0.48 * wobble,
          top - l * ((j + 0.3) / n),
          d + 0.255 + 0.151 * wobble,
          0.881,
          0.833,
          0.742,
          j,
          i,
        )
      }
    }
  }
}
const patch = new T.CylinderGeometry(0.5, 0.5, 1, 12)
export function pirates(f, node) {
  const { b, put } = f
  b(0x7c4b38, 0, 1.203, 0, 12.012, 4.28, 4.063)
  b(iron, 0, 3.466, 0, 12.537, 0.41, 4.678)
  for (const s of sides) {
    for (let j = -2; j < 3; j++) {
      b(smoked, j * 2.326, 1.755, 2.045 * s, 1.96, 1.393, 0.111)
      b(0xf1c375, j * 2.327, 0.952, s * 2.205, 2.198, 0.113, 0.525)
      b(white, j * 2.328, 1.711, 2.135 * s, 0.076, 1.383, 0.051)
    }
    b(
      board(s < 0 ? 'P I R A T E   G O L F' : 'ICE CREAM • TICKETS', '#202628', '#ffe8b4'),
      0,
      2.944,
      s * 2.094,
      7.012,
      0.736,
      0.135,
      s < 0 ? Math.PI : 0,
    )
    b(iron, 0, 2.519, s * 2.503, 12.044, 0.141, 1.127, 0, 0, s * 0.251)
    rail(f, 0x71513c, 7.02, 6.38 + s * 5.141, 39.38, 6.38 + s * 5.141, 0, 0.93, 1.64)
    rail(f, 0x71513c, 23.22 + 16.2 * s, 1.237, 23.22 + 16.2 * s, 11.516, 0, 0.93, 1.39)
  }
  const h = -3.152 - node.position.y
  b(0x977452, 23.28, h - 0.657, 6.544, 32.34, 1.314, 10.41)
  b(0xbaa883, 23.3, h, 6.543, 32.392, 0.093, 10.421)
  for (let i = 0; i < 10; i++) {
    const x = 9.754 + 6.676 * (i % 5),
      z = i < 5 ? 3.715 : 9.041
    for (let k = 0; k < 2; k++) {
      put(
        patch,
        k ? 0x468448 : 0x685141,
        x,
        h + 0.108 + k * 0.051,
        z,
        k ? 6.072 : 6.362,
        0.146,
        k ? 3.63 : 3.883,
        0.171 * Math.cos(i),
      )
      b(acacia, x + 1.24 * k, h + 0.286, z + Math.sin(i), 0.272, 0.247, 1.389, i)
    }
    put(pole, white, x + 1.98, h + 0.686, z, 0.036, 0.96, 0.037)
    b(i % 2 ? 0xffba31 : 0xc02c1a, x + 2.168, h + 1.076, z, 0.371, 0.242, 0.039)
    put(pole, ink, x + 1.978, h + 0.229, z, 0.269, 0.05, 0.263)
    if (i % 2 === 0) palm(f, x, h, 6.522, 2.98, i)
  }
  for (const s of sides) festoon(f, 7, 6.34 + s * 5.12, 39.36, 6.34 + s * 5.12, 3.62, 1.169)
  for (const x of [7, 39.36])
    for (const s of sides) put(pole, acacia, x, 1.689, 6.34 + s * 5.12, 0.122, 3.977, 0.122)
  // Mast, crossed yards and a small stranded hull in the middle of the greens.
  b(0x653520, 23.51, h + 0.504, 6.3, 6.078, 1.143, 1.443)
  for (const s of sides) {
    b(acacia, 23.51, h + 0.991, 6.3 + s * 0.752, 6.248, 0.219, 0.168)
    b(0x663c27, 23.51 + 3.308 * s, h + 0.777, 6.3, 1.199, 0.881, 1.42, 0, s * 0.387)
  }
  put(pole, acacia, 23.51, h + 2.86, 6.31, 0.181, 5.82, 0.18)
  b(acacia, 23.51, h + 4.643, 6.31, 3.874, 0.117, 0.111)
  b(cream, 23.51, h + 3.442, 6.278, 3.574, 2.253, 0.127, 0, 0, 0.113)
  b(ink, 24.239, h + 5.438, 6.289, 1.379, 0.734, 0.128)
  put(orb, white, 24.166, h + 5.496, 6.159, 0.364, 0.383, 0.064)
  for (const s of sides)
    beam(f, cream, 23.811, h + 5.363 + s * 0.182, 6.113, 24.761, h + 5.363 - s * 0.182, 6.113, 0.055, cube)
}
function benches(f, x, y, z, w) {
  const { b } = f
  for (const s of sides) {
    for (let j = 0; j < 5; j++) b(acacia, x, y + 0.504, z + s * (0.286 + j * 0.105), w, 0.075, 0.091)
    for (let k = 0; k < 3; k++) b(acacia, x, y + 0.738 + k * 0.113, z + s * 0.207, w, 0.099, 0.071)
  }
  for (let j = 0; j < w; j += 1.46) b(spruce, x + j - w / 2 + 0.212, y + 0.186, z, 0.091, 0.606, 1.27)
}
export function shelter(f, node, site) {
  const { b, put } = f
  const w = site.w
  const roof = 0x345c59
  b(0xabaa9c, 0, -0.715, 0, w, 1.63, 3.15)
  benches(f, 0, 0.142, 0, w - 0.496)
  for (const side of sides) {
    b(0x465b51, 0, 2.768, 1.181 * side, w + 0.449, 0.116, 1.953, 0, 0, 0.417 * side)
    b(sea, 0, 2.381, 2.061 * side, w + 0.526, 0.166, 0.153)
    for (const s of sides) f.column(spruce, s * (w / 2 - 0.251), 0.094, side * 1.313, 0.185, 2.61)
  }
  b(roof, 0, 3.342, 0, w + 0.494, 0.133, 0.136)
  for (let i = 0; i < w - 0.28; i += 1.58) {
    b(smoked, i + 0.551 - w * 0.5, 1.649, 0, 1.526, 1.237, 0.081)
    b(spruce, i - 0.246 - w * 0.5, 1.422, 0, 0.093, 2.814, 0.133)
  }
  for (const s of sides) put(orb, brass, s * (w / 2 - 0.067), 3.586, 0, 0.241, 0.419, 0.217)
}
export function anchor(f) {
  const { b, put } = f
  b(0xc0b19f, 0, 0.042, 0.25, 4.741, 0.487, 2.18)
  b(0x999186, 7.435, -0.713, 1.066, 11.388, 1.52, 2.31)
  benches(f, 7.52, 0.023, 0.889, 11.413)
  b(0x425957, 7.501, 2.384, 0.993, 11.669, 0.164, 2.775)
  b(sea, 7.501, 2.454, -0.402, 11.641, 0.137, 0.131)
  for (let j = 0; j <= 7; j++) {
    const u = 1.948 + j * 1.588
    b(spruce, u, 1.184, 0.876, 0.101, 2.365, 0.148)
    if (j < 7) b(smoked, u + 0.788, 1.718, 0.884, 1.5, 1.24, 0.079)
  }
  const head = 0x4e504c
  beam(f, iron, -1.272, 0.73, 0.21, 1.876, 1.11, 0.23, 0.303, cube)
  put(drum, head, -1.01, 0.661, 0.216, 0.482, 1.525, 0.508, 0, 0, Math.PI / 2)
  for (const s of sides) {
    b(head, -1.122, 0.676, 0.231 + s * 0.63, 0.976, 0.593, 0.251, 0, -0.443)
    b(zinc, -1.36, 0.838, 0.232 + s * 0.63, 0.601, 0.162, 0.262, 0, -0.577)
    beam(f, iron, 1.889, 1.112, 0.223, 1.89, 0.291, 0.214 + s * 0.533, 0.066, cube)
  }
  put(cove, 0x665c4e, 1.891, 1.111, 0.243, 0.519, 0.544, 0.517)
  b(board('ATHINA   B'), 0.861, 0.328, -0.646, 1.011, 0.358, 0.168, Math.PI, 0, 0.823)
}
