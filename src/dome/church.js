import { pair, entrance, gap, copper } from './plan.js'
import { bath, buff, cream, dusk, joint, bronze } from '../royal/mason.js'
import {
  below,
  stock,
  pinnacle,
  column,
  string,
  cornice,
  apron,
  post,
  tall,
  sash,
  ogee,
  chalk,
  straw,
  plinth,
  trim,
  coal,
  night,
  tin,
} from './joinery.js'

function flag(m, f, x, base) {
  const q = f.at(x, base, 1.006),
    u = m.face(q[0], q[2], f.angle + Math.PI / 2)
  u.block(coal, 0, base, 0, 1.171, 5.21, 0.079)
  for (const h of [base + 0.16, base + 5.041]) f.block(0x453629, x, h, 0.82, 0.101, 0.103, 1.96)
  for (const s of pair) {
    const g = m.face(q[0], q[2], f.angle + (s * Math.PI) / 2)
    m.inlay(
      'sign',
      [
        g.at(-0.447, base + 5.124, 0.05),
        g.at(-0.447, base + 0.088, 0.05),
        g.at(0.447, base + 0.088, 0.05),
        g.at(0.447, base + 5.124, 0.05),
      ],
      0.491,
    )
  }
}
// Light ornamental stone surround with the Borough crest. Leave the
// threshold, the arch and the passage beyond it as one opening.
function doorway(m, f, x, y, w, open) {
  const radius = open ? gap : 1.749,
    outer = radius + 0.509,
    shoulder = y + 2.598,
    top = y + 5.933
  for (const i of pair) {
    const width = w * 0.5 - radius
    stock(m, f, x + i * (w * 0.5 + radius) * 0.5, below, width, 11.85, -0.257)
    f.panel(
      chalk,
      x + i * (outer + radius) * 0.5,
      y - 0.174,
      -0.05,
      outer - radius,
      6.11,
      [0.45, 0.55, 1, 1],
      0.22,
    )
    f.block(trim, x + i * (outer + 0.147), y - 0.378, -0.02, 0.287, 6.482, 0.26, true)
    column(m, f, x + i * (radius + 0.163), y - 0.178, 0.126, 2.937, 0.154)
    f.trim('petal', x + i * (radius + 0.158), y + 2.137, 0.418, 0.426, 0.452, 0.171)
  }
  if (!open) {
    f.panel(night, x, below, -0.362, radius * 2, top - below)
    f.trim('ebony', x, y - 0.067, -0.239, radius * 2, 3.283, 0.157)
    f.trim('ebony', x, y + 3.185, -0.242, radius * 2, 2.035, 0.118)
  }
  ogee(m, f, x, y - 0.21, radius * 2, shoulder, 2.205, {
    n: 7,
    scallop: 0.072,
    point: 0.075,
    rim: 0.207,
    d: 0.152,
    back: open ? -0.83 : -0.229,
    fill: top,
    cap: chalk,
    core: true,
  })
  for (const i of pair) {
    f.trim('petal', x + i * 1.919, y + 4.59, 0.129, 0.482, 0.427, 0.23)
    // Folding lattice grilles parked against the columns.
    if (!m.compact)
      for (let j = 0; j < 4; j++) {
        const t = x + i * (radius + 0.053 + j * 0.104)
        for (const b of pair)
          m.fillet(
            [
              f.at(t - 0.036, y, 0.517),
              f.at(t + 0.004, y, 0.517),
              f.at(t + b * 0.234, y + 0.889, 0.517),
              f.at(t + b * 0.234 - 0.04, y + 0.889, 0.517),
            ],
            coal,
            0.043,
          )
      }
  }
  f.panel(chalk, x, top - 0.034, -0.083, w - 0.573, 11.816 - top, null, 0.152)
  f.block(trim, x, top - 0.067, 0.079, w - 0.986, 0.132, 0.363, true)
  const inner = w - 0.921
  ogee(m, f, x, y - 0.197, inner, y + 6.257, 3.864, { n: 0, rim: 0.19, d: 0.183, back: -0.102, point: 0.478 })
  f.trim('arms', x, y + 7.43, 0.015, 1.571, 1.55, 0.183)
  const step = inner / 9
  for (let j = -4; j <= 4; j++)
    f.trim('petal', x + j * step, y + 6.228, 0.097, step * 0.981, 0.581, 0.171, null, 0xc8b59e)
  f.panel(chalk, x, y + 5.386, 0.136, inner - 0.7, 0.537, null, 0.268)
  f.trim('concert', x, y + 5.462, 0.177, 3.793, 0.399, 0.305)
  f.block(plinth, x, y + 5.247, 0.125, inner - 0.608, 0.094, 0.411, true)
  f.block(coal, x, y + 4.68, -0.362, 0.035, 0.539, 0.047)
  if (open) {
    f.block(night, x, y + 4.776, -0.417, 2.419, 0.219, 0.381)
    for (const i of pair) f.block(coal, x + i * 1.01, y + 4.23, -0.418, 0.044, 0.631, 0.083)
  }
  f.trim('monogram', x, y + 3.168, -0.124, 1.116, 1.241, 0.847)
  for (const i of pair) f.block(tin, x + i * (inner / 2 + 0.2), y + 1.409, 0.283, 0.141, 4.18, 0.193, true)
  string(f, x, w - 0.23, 10.816, 0.154, 0.112)
  cornice(m, f, x, w, 11.7)
}
function library(m) {
  const f = m.face(0, 0)
  const divisions = [-20.52, -12.061, -1.319, 6.817]
  for (let j = 0; j < 3; j++) {
    const u = divisions[j],
      v = divisions[j + 1],
      x = 0.5 * (u + v),
      w = v - u,
      N = j === 1 ? 3 : 2,
      top = j === 1 ? 11.74 : 12.43
    const ground = -0.343 + j * 0.199
    stock(m, f, x, below, w, top, -0.237, straw)
    apron(f, x, ground + 0.673, w)
    for (let k = 0; k < N; k++) {
      const dw = (w - 1.126) / N,
        cx = x + (k + 0.5 - N * 0.5) * dw,
        ww = dw * 0.738
      const y = ground + 0.982,
        span = 4.039 - ground
      ogee(m, f, cx, y, ww, 3.975, 1.234, { n: 0, d: 0.09, rim: 0.173, point: 0.16 })
      sash(m, f, 'book', cx, y, ww, span + 0.372)
      sash(m, f, 'register', cx, 6.247, ww - 0.111, 3.731, 0.122)
      for (const i of pair) {
        const a = cx + i * ww * 0.5
        column(m, f, a, 6.053, 0.106, 4.181, 0.128)
        if (!m.compact) column(m, f, a + i * 0.195, 6.092, 0.122, 4.142, 0.079)
      }
      f.block(buff, cx, 10.089, 0.071, ww + 0.681, 0.236, 0.459, true)
    }
    for (let k = 1; k < N; k++) {
      const a = u + 0.563 + (k * (w - 1.126)) / N
      column(m, f, a, ground + 0.437, 0.096, 5.107 - ground, 0.162)
    }
    string(f, x, w, 5.735, 0.167, 0.109)
    f.block(bath, x, 5.941, 0.175, w + 0.107, 0.143, 0.673, true)
    if (!m.compact)
      for (let k = 0; k < Math.round(w / 0.316); k++)
        f.block(dusk, u + 0.24 + k * 0.306, 5.642, 0.201, 0.136, 0.218, 0.292, true)
    string(f, x, w, 10.426, 0.231, 0.067)
    f.block(dusk, x, 10.775, 0.073, w, 0.104, 0.311, true)
    cornice(m, f, x, w, top - 0.319)
  }
  for (const [i, x] of divisions.entries()) pinnacle(m, f, x, -0.48 + i * 0.156, 12.278, 0.577, 2)
  flag(m, f, 6.79, 5.93)
  flag(m, f, -20.51, 5.93)
  for (const x of copper) {
    const z = -5.002
    m.turn(x, z, 8, [
      [3.768, 11.32],
      [3.766, 12.193, bronze],
      [3.646, 12.381, bath],
      [3.501, 12.702, buff],
      [3.236, 12.756, cream],
    ])
  }
}
function oldLibrary(m) {
  const f = m.face(-20.52, 0, 0.0228)
  const bays = [-41.177, -35.432, -29.77, -24.2, -19.668, -12.527, -7.748, 0]
  for (let i = 0; i < 7; i++) {
    const a = bays[i],
      b = bays[i + 1],
      x = (a + b) / 2,
      w = b - a
    if (i === 6) {
      doorway(m, f, x, -0.569, w, false)
      continue
    }
    stock(m, f, x, below, w, 11.986, -0.267, i % 2 ? 0xe3c998 : 0xe5cda5)
    apron(f, x, -0.063, w, 0.651)
    if (i === 4) {
      f.trim('rose', x, 4.066, -0.225, 5.726, 6.223, 0.184)
      f.trim('grille', x, -0.46, -0.211, 4.329, 5.982, 0.108)
      ogee(m, f, x, -0.53, 5.401, 7.82, 2.367, { n: 9, d: 0.16, rim: 0.152 })
      for (const j of pair)
        for (let k = 0; k < 2; k++) column(m, f, x + j * (2.351 + k * 0.29), -0.689, 0.134, 3.623, 0.156)
      f.block(trim, x, 10.512, 0.028, w - 0.733, 0.566, 0.224, true)
      f.trim('concert', x, 10.553, 0.166, 3.5, 0.41)
    } else {
      const width = w * (i < 3 ? 0.54 : 0.638)
      ogee(m, f, x, 0.496, width + 0.342, 7.84, 1.884, { n: 7, d: 0.152, point: 0.301 })
      sash(m, f, 'register', x, 0.614, width, 3.694)
      sash(m, f, 'upper', x, 4.863, width, 4.769, 0.017)
      string(f, x, width + 0.582, 4.398, 0.113, 0.067)
      if (!m.compact)
        for (const j of pair) column(m, f, x + j * (width * 0.5 + 0.078), 0.507, 0.111, 8.094, 0.119)
    }
    string(f, x, w, 10.907, 0.141)
    cornice(m, f, x, w, 11.852)
  }
  for (let i = 0; i < 7; i++)
    pinnacle(m, f, bays[i], -0.827 + i * 0.051, 11.957, i === 0 ? 0.593 : 0.371, i % 2 === 1 && i < 3 ? 0 : 1)
}
export function exchangeWindow(m, f, x, y, top, w, face) {
  const middle = w * 0.394,
    side = (w - middle) / 2
  for (const i of pair) {
    const k = x + i * 0.5 * (middle + side)
    tall(m, f, k, y + 1.64, side * 0.602, top - y - 2.398)
    apron(f, k, y + 0.616, side)
    pinnacle(m, f, x + i * middle * 0.5, y - 0.167, top + 0.917, 0.429, 1)
    pinnacle(m, f, x + i * w * 0.5, y - 0.19, top, 0.463, 1)
    cornice(m, f, k, side, top - 0.166)
  }
  const panel = middle - 1.298
  f.block(trim, x, y - 0.106, -0.11, panel, top - y + 0.406, 0.314, true, 0.17)
  f.trim('rose', x, y + 4.86, 0.092, panel - 0.028, top - y - 4.824, 0.197)
  f.trim(face ? 'grille' : 'spear', x, y - 0.69, 0.129, panel * 0.784, 6.182, 0.339)
  ogee(m, f, x, y - 1, panel * 0.76, y + 2.593, 2.525, {
    n: 0,
    d: 0.292,
    point: 0.46,
    back: 0.105,
    rim: 0.231,
    color: chalk,
  })
  for (const i of pair)
    for (let j = 0; j < 2; j++)
      column(m, f, x + i * (panel * 0.38 + 0.155 + 0.291 * j), y - 0.823, 0.265, 3.564, 0.156)
  if (face) f.trim('exchange', x, top + 0.211, 0.058, panel + 0.355, 0.61, 0.176)
  f.block(buff, x, top - 0.04, -0.15, middle, 1.02, 0.338, true)
  cornice(m, f, x, middle, top + 1.014, 0, 0.037)
}
function ceres(m) {
  const f = m.face(0, 0),
    x = 46.62,
    y = 1.56,
    w = 14.776
  stock(m, f, 45.684, below, w, 7.971, -0.245, 0xe3d8bc)
  f.block(plinth, 45.653, y - 2.4, -0.128, w, 2.942, 0.265, true)
  for (const side of pair) {
    const q = x + side * 3.596
    f.block(trim, q, y - 0.486, -0.062, 0.777, 6.991, 0.513, true)
    f.block(0xdecfb7, q, y + 5.006, 0.051, 0.399, 2.336, 0.441, true)
    const mid = x + (side > 0 ? 5.116 : -6.124),
      w = side > 0 ? 3.17 : 5.611
    cornice(m, f, mid, w, 7.719, 0, 0.057, 0.518)
    const n = side > 0 ? 1 : 2
    for (let j = 0; j < n; j++) {
      const k = mid + (j - (n - 1) * 0.5) * 2.471
      f.trim('office', k, y + 1.047, 0.076, 1.839, 1.062, 0.212)
      f.trim('tracer', k, y + 3.247, -0.092, 0.913, 1.516, 0.185)
      ogee(m, f, k, y + 3.263, 0.901, y + 4.403, 0.434, { n: 0, d: 0.048, rim: 0.095 })
      string(f, k, 1.096, y + 3.123, 0.102)
    }
  }
  ogee(m, f, x, y - 1.273, 5.889, y + 3.117, 3.082, { n: 0, point: 0.55, d: 0.248, back: -0.186, rim: 0.338 })
  f.trim('ceres', x, y + 2.212, -0.108, 6.026, 4.05, 0.346)
  f.block(trim, x, y - 0.88, -0.016, 6.406, 3.667, 0.096, true)
  f.panel(0x271915, x, y - 1, 0.043, 5.69, 3.826)
  f.trim('ebony', x, y - 0.036, 0.081, 3.72, 2.753, 0.188)
  for (const i of pair) {
    f.trim('frame', x + i * 2.306, y + 0.14, 0.129, 0.897, 2.447, 0.292)
    f.block(bronze, x + i * 1.852, y - 0.258, 0.279, 0.167, 3.022, 0.573, true)
  }
  f.block(tin, x, y + 2.683, 1.091, 7.71, 0.209, 2.426)
  f.block(0xe0d9c3, x, y + 2.714, 2.345, 7.718, 0.383, 0.096)
  f.trim('marque', x, y + 2.761, 2.414, 5.506, 0.317, 0.472)
  for (const i of pair) {
    const k = x + i * 3.369
    for (const t of [-0.034, 0.034])
      m.fillet(
        [
          f.at(k + t - 0.032, y + 3.003, 2.169),
          f.at(k + t + 0.032, y + 3.003, 2.169),
          f.at(k + t + 0.032, y + 4.888, 0.057),
          f.at(k + t - 0.032, y + 4.888, 0.057),
        ],
        joint,
      )
  }
  cornice(m, f, x, 7.241, 8.395, 0, 0.045, 0.668)
}
export function churchStreet(m) {
  oldLibrary(m)
  library(m)
  const f = m.face(0, 0)
  doorway(m, f, entrance, 0.267, 7.644, true)
  const left = 14.46,
    right = 38.315,
    mid = 25.075,
    w = 17.392
  stock(m, f, (left + right) / 2, below, right - left, 10.604, -0.258)
  for (const [a, b] of [
    [left, mid - w / 2],
    [mid + w / 2, right],
  ]) {
    const x = (a + b) / 2
    pinnacle(m, f, x, 1.012, 10.508, 0.324, 0)
    string(f, x, b - a, 5.395, 0.156)
    cornice(m, f, x, b - a, 10.522)
  }
  pinnacle(m, f, left, 0.278, 11.68, 0.451)
  exchangeWindow(m, f, mid, 1.038, 10.548, w, true)
  ceres(m)
  if (!m.compact)
    for (const x of [-57, -50, -42, -36, -29, -18, -10, -3, 3.05, 6.3, 15.11, 21.73, 29.337, 35.63])
      post(m, f, x, x < 0 ? Math.max(-0.9, x * 0.025) : x * 0.034, 2.059 + Math.max(0, -x - 21) * 0.021)
}
