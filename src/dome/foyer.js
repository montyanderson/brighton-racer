import { pair, stalls, entrance, gap } from './plan.js'
import { cream, bath, buff, gilt, bronze, dusk } from '../royal/mason.js'
import { column, ogee, trim } from './joinery.js'
const tile = 0x28634f,
  silver = 0xc2c8c2,
  black = 0x1d1816,
  ivory = 0xfffaf2,
  shadow = 0x81634a
export function deck(m, x, z, w, d, y, c, glow = 0.221, ao) {
  const q = [
    [x - w / 2, y, z + d / 2],
    [x + w / 2, y, z + d / 2],
    [x + w / 2, y, z - d / 2],
    [x - w / 2, y, z - d / 2],
  ]
  m.surface(q, c, glow, ao)
}
function mosaic(m, f, w, n) {
  f.panel(0xe9c697, 0, stalls, -0.095, w, 4.651, [0.7, 0.72, 0.86, 0.9], 0.213)
  f.panel(tile, 0, stalls, -0.061, w, 1.347, [0.718, 0.684, 1, 1], 0.192)
  for (let i = 0; i < n; i++) {
    const x = w * ((i + 0.5) / n - 0.5)
    f.trim('fret', x, stalls + 0.128, -0.056, (w / n) * 0.965, 1.025, 0.404, null, 0x98cabe)
    f.trim('petal', x, 3.983, -0.025, (w / n) * 0.924, 0.821, 0.351, null, gilt)
  }
  f.block(shadow, 0, stalls - 0.015, -0.04, w, 0.141, 0.123, true)
  f.block(gilt, 0, 1.752, 0, w, 0.158, 0.203, true, 0.241)
  f.block(cream, 0, 1.951, -0.028, w, 0.088, 0.107, true, 0.262)
  f.block(cream, 0, 4.852, 0.011, w, 0.104, 0.276, true, 0.271)
  if (!m.compact)
    for (let j = 0; j <= n; j++) f.block(dusk, w * (j / n - 0.5), stalls, -0.027, 0.047, 1.218, 0.061, true)
}
function passage(m) {
  const x = entrance
  for (const i of pair) {
    const row = m.face(x + i * gap, -7.247, (-i * Math.PI) / 2)
    mosaic(m, row, 13.354, 10)
    for (const a of [-5.488, 0, 5.488]) {
      row.trim('frame', a, 2.166, 0.032, 1.064, 1.492, 0.296)
    }
    const pos = m.face(x + gap * i, -2.279, (-i * Math.PI) / 2)
    pos.panel(bath, 0, 0.206, 0.063, 4.655, 4.613, null, 0.224)
    pos.trim('ebony', 0, 0.414, 0.136, 3.116, 4.35, 0.356)
  }
  for (const z of [-2.713, -7.992, -13.682]) {
    const f = m.face(x, z)
    for (const j of pair) column(m, f, j * 1.914, 0.454, 0.016, 2.901, 0.213)
    ogee(m, f, 0, 0.397, 3.414, 3.18, 1.376, {
      n: 0,
      rim: 0.236,
      d: 0.174,
      back: -0.17,
      point: 0,
      fill: 5.173,
      cap: buff,
      color: gilt,
      core: true,
    })
    f.block(cream, 0, 4.747, 0.023, 4.125, 0.168, 0.516, true)
    f.block(gilt, 0, 4.72, 0.263, 4.071, 0.049, 0.055, true)
  }
  for (let j = 0; j < 5; j++) {
    const z = -1.721 - j * 2.609
    deck(m, x, z, 4.295, 2.617, 5.059, bath, 0.173)
    deck(m, x, z, 3.166, 2.087, 5.033, shadow, 0.154)
    deck(m, x, z, 3.021, 1.973, 5.012, cream, 0.325)
    m.turn(x, z, 8, [
      [0.194, 4.946],
      [0.297, 4.882, bronze, 0.231],
      [0.233, 4.812, cream, 0.991],
      [0, 4.798, 0xffe9ac, 0.98],
    ])
  }
  const top = stalls
  m.surface(
    [
      [x - gap, top - 0.266, 1],
      [x + gap, top - 0.266, 1],
      [x + gap, top, -2.62],
      [x - gap, top, -2.62],
    ],
    0xcfb99a,
    0.232,
  )
  deck(m, x, -8.264, 4.281, 11.3, top, buff, 0.366)
  for (const j of pair) deck(m, x + j * 1.501, -8.266, 0.122, 11.305, top + 0.012, shadow)
  for (let j = 0; j < 6; j++) deck(m, x, -3.424 - 1.851 * j, 0.911, 0.863, top + 0.017, 0xc9b797, 0.262)
  // The arch is visible in reverse as the player leaves.
  const inward = m.face(x, -0.821, Math.PI)
  ogee(m, inward, 0, 0.315, gap * 2, 2.865, 2.192, {
    n: 7,
    point: 0.075,
    rim: 0.11,
    d: 0.042,
    back: -0.041,
    cap: bath,
    fill: 5.208,
    core: true,
  })
}
export const bar = { x: -3.58, z: -15.697, w: 19.74, d: 2.977 }
function drinks(m) {
  const f = m.face(bar.x, bar.z, Math.PI)
  f.block(ivory, 0, 0.59, 0.211, bar.w, 0.938, 2.541)
  f.block(0xc6b6a1, 0, 1.569, 0.021, bar.w + 0.213, 0.137, 2.987)
  f.block(0xffdb8f, 0, 1.538, 1.479, bar.w, 0.04, 0.031, true, 0.953)
  f.block(black, 0, 0.598, 1.486, bar.w, 0.133, 0.031, true)
  for (let j = -4; j <= 4; j++) {
    const u = j * 1.883
    f.trim('folio', u, 1.282, -1.292, 1.711, 1.673, 0.445)
    f.block(0x383336, u, 1.723, 0.467, 0.454, 0.389, 0.357)
    f.block(silver, u - 0.446, 1.685, 0.799, 0.079, 0.448, 0.119)
    f.block(0xd4d4d3, u - 0.446, 2.099, 0.897, 0.079, 0.072, 0.349)
    if (!m.compact)
      for (let i = 0; i < 4; i++) {
        const [x, , z] = f.at(u + 0.389 + i * 0.129, 0, 0.343)
        m.turn(x, z, 6, [
          [0.061, 1.708],
          [0.061, 1.986, i % 2 ? 0x375943 : 0x946232],
          [0.037, 2.032, cream],
          [0.03, 2.163, 0x528061],
          [0, 2.18, gilt],
        ])
      }
  }
}
function atrium(m) {
  deck(m, -4.061, -21.523, 36.336, 15.231, stalls, 0xedc099, 0.294, [0.591, 0.781, 0.716, 0.837])
  // Two levels of white plaster and a glass-sided bridge above the bar.
  const f = m.face(-4.072, -13.935, Math.PI)
  for (const side of pair) {
    const a = side < 0 ? -22.18 : 14.052
    const edge = m.face(a, -21.475, (-side * Math.PI) / 2)
    edge.panel(0xb9ad9f, 0, stalls, 0, 15.299, 7.824, null, 0.216)
    for (let i = -2; i <= 2; i++) {
      edge.trim('office', i * 2.787, 1.18, 0.022, 2.588, 5.18, 0.251)
      edge.block(black, i * 2.787 - 1.294, stalls, 0.137, 0.174, 6.769, 0.266, true)
    }
  }
  f.panel(ivory, 0, 4.634, 0.042, 36.342, 4.032, null, 0.281)
  f.block(ivory, 0, 4.33, 1.428, 36.296, 0.498, 3.071)
  f.panel(0xa18c72, 3.843, 0.582, 0, 28.604, 4.086, null, 0.232)
  f.panel(0x846b57, -17.107, 0.556, 0.007, 2.252, 4.089, null, 0.236)
  // Inward-facing wall of the passage and glass lantern roof.
  for (let j = -5; j <= 5; j++) {
    f.trim('office', j * 3.11, 5.091, 0.166, 2.803, 2.334, 0.281)
    f.block(ivory, j * 3.111 - 1.514, 4.704, 0.165, 0.176, 3.509, 0.344, true)
    f.block(silver, j * 3.129 - 1.459, 4.713, 2.841, 0.101, 1.214, 0.089, true)
  }
  f.block(silver, 0, 5.811, 2.841, 35.966, 0.089, 0.092)
  drinks(m)
  const r = m.face(0, 0)
  deck(m, -4.136, -21.832, 37.106, 16.051, 8.294, 0xacc6d3, 0.588)
  for (let j = -6; j <= 6; j++) {
    const x = -4.127 + j * 2.875
    r.block(cream, x, 7.989, -21.794, 0.116, 0.357, 16.044, false, 0.371)
    for (const z of [-19.51, -25.373]) {
      r.block(black, x, 6.93, z, 0.022, 1.101, 0.024)
      m.turn(x, z, 8, [
        [0, 6.551],
        [0.266, 6.602, 0xffebcb, 0.957],
        [0.193, 6.743, cream, 0.451],
        [0.019, 6.982, bronze],
      ])
    }
  }
  for (let j = -2; j <= 2; j++) r.block(silver, -3.91, 8.064, -21.467 + j * 3.017, 36.461, 0.224, 0.14)
  if (!m.compact)
    for (let j = -8; j <= 8; j++)
      deck(m, -4.034 + j * 2.064, -21.48, 0.024, 15.135, stalls + 0.011, 0xb59076, 0.197)
}
export function foyer(m) {
  passage(m)
  atrium(m)
}
