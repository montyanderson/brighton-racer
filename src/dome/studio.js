import { pair } from './plan.js'
import { cream, buff, bronze, dusk, joint } from '../royal/mason.js'
import { below, stock, apron, string, cornice, sash, trim, coal } from './joinery.js'
const grey = 0xdacbb5,
  lime = 0xe3d7c3
function tower(m, f, u, y, w, h, cap) {
  stock(m, f, u, below, w, h, 0.083, grey)
  apron(f, u, y + 0.223, w, 0.98, 0.16)
  f.block(buff, u, h - 0.348, -1.393, w, 0.283, 3.267)
  f.block(lime, u, h - 0.66, -1.41, w + 0.113, 0.189, 3.444)
  cornice(m, f, u, w, h - 0.17, 0, 0.184, 0.652)
  f.block(grey, u, h - 2.711, -1.534, w, 2.132, 3.12)
  string(f, u, w, h - 2.487, 0.162, 0.241)
  if (cap) {
    f.trim('tracer', u, y + 4.024, 0.217, 1.071, 1.751, 0.185)
    f.block(trim, u, y + 3.947, 0.185, 1.22, 0.093, 0.319, true)
  } else {
    const t = f.at(u, 0, 1.034)
    f.block(coal, u, y + 5.896, 1.001, 0.063, 0.088, 1.936)
    f.block(coal, u, y + 3.28, 1.001, 0.063, 0.088, 1.936)
    for (const j of pair) {
      const side = m.face(t[0], t[2], j === 1 ? 0 : Math.PI)
      m.inlay(
        'sign',
        [
          side.at(-0.583, y + 5.871, 0.032),
          side.at(-0.583, y + 3.367, 0.032),
          side.at(0.583, y + 3.367, 0.032),
          side.at(0.583, y + 5.871, 0.032),
        ],
        0.31,
      )
    }
  }
}
function bistro(m) {
  const put = (c, x, y, z, w, h, d) => m.face(x, z).block(c, 0, y, 0, w, h, d)
  // Tables are on the covered terrace, leaving the central line of New Road clear.
  for (let i = 0; i < 5; i++) {
    const x = 42.284 + 2.993 * i,
      z = -55.611,
      y = 0.983 + i * 0.116
    m.turn(x, z, m.compact ? 6 : 12, [
      [0.318, y - 0.07],
      [0.318, y + 0.099, bronze],
      [0.057, y + 0.164, coal],
      [0.053, y + 0.782, coal],
      [0.629, y + 0.815, bronze],
      [0.629, y + 0.892, cream],
      [0, y + 0.909, trim],
    ])
    if (!m.compact)
      for (const s of pair) {
        put(0x658776, x + s * 0.874, y + 0.499, z, 0.489, 0.063, 0.53)
        put(0x68897a, x + s * 1.064, y + 0.521, z, 0.068, 0.452, 0.507)
        for (const v of pair) put(0x537062, x + s * 0.884, y - 0.099, z + v * 0.193, 0.049, 0.631, 0.063)
      }
    if (i % 2 === 0) put(0x58483b, x + 1.311, y - 0.27, z - 0.893, 0.102, 4.163 - y, 0.091)
  }
  put(0x638371, 49.384, 0.877, -57.218, 15.514, 0.657, 0.299)
  put(0x456352, 49.384, 1.535, -57.218, 15.514, 0.126, 0.261)
  if (!m.compact)
    for (let i = 0; i < 89; i++) {
      const x = 41.71 + i * 0.173
      m.fillet(
        [
          [x - 0.077, 1.617, -57.312],
          [x + 0.099, 1.571, -57.349],
          [x + 0.14 * Math.sin(i), 2.113 + 0.24 * Math.cos(9 * i), -57.29],
        ],
        i % 2 ? 0x7a924f : 0x576b39,
        0.055,
      )
    }
  const sail = m.face(49.43, -54.185, Math.PI)
  for (let i = 0; i < 20; i++) {
    const x = i * 0.727 - 7.268
    m.surface(
      [
        sail.at(x, 3.824, 3.281),
        sail.at(x + 0.727, 3.824, 3.281),
        sail.at(x + 0.727, 4.559, 0.122),
        sail.at(x, 4.559, 0.122),
      ],
      i % 2 ? 0xb4997c : 0xe0c8a4,
      0.102,
    )
  }
  sail.block(joint, 0, 3.611, 3.292, 14.721, 0.24, 0.109)
}
export function studio(m) {
  const f = m.face(58.35, -41.052, Math.PI / 2),
    y = 1.767
  stock(m, f, 0, below, 15.163, 10.641, -0.266, grey)
  tower(m, f, -6.126, 1.965, 2.942, 11.912, false)
  tower(m, f, 5.919, 1.567, 3.328, 11.912, true)
  const q = 8.932
  for (let i = 0; i < 5; i++) {
    const x = 1.458 * (i - 2)
    f.trim('tracer', x, 6.49, -0.112, 1.176, 1.764, 0.257)
    for (const s of pair) f.block(trim, x + s * 0.599, 6.426, -0.081, 0.148, 1.841, 0.179, true)
  }
  for (const x of [-3.818, 3.818]) f.block(lime, x, 6.127, -0.038, 0.201, 2.687, 0.311, true)
  for (const h of [6.109, 8.568]) string(f, 0, 7.881, h, 0.171, 0.018)
  cornice(m, f, 0, q, 10.371, 0, 0.082, 0.625)
  apron(f, 0, y + 0.39, 12.622, 0.701)
  string(f, 0, 15.14, 4.359, 0.267, 0.194)
  for (const k of [-1, 1]) {
    const u = k * 5.981
    f.trim('ebony', u, y - 0.163, 0.143, 2.071, 2.604, 0.216)
    for (const s of pair) f.block(cream, u + s * 1.096, y - 0.416, 0.087, 0.123, 2.972, 0.286, true)
  }
  f.block(trim, 5.846, 4.001, 0.084, 3.791, 0.59, 0.351, true)
  f.trim('words', 5.791, 4.091, 0.305, 3.302, 0.358, 0.349)
  f.block(dusk, -1.923, 4.067, 0.821, 11.147, 0.298, 2.178)
  f.block(0x806d56, -1.923, 4.117, 1.964, 11.18, 0.166, 0.123)
  for (let j = 0; j < 6; j++) sash(m, f, 'office', 1.466 * (j - 2.5), y + 0.562, 1.271, 1.571)
  for (const z of [-33.47, -48.63]) {
    const end = m.face(48.05, z, z === -33.47 ? 0 : Math.PI)
    stock(m, end, 0, below, 20.6, 10.348, -0.244, grey)
    for (let j = -3; j <= 3; j++) end.trim('office', j * 2.339, 7.812, -0.153, 1.899, 1.656, 0.104)
    string(end, 0, 20.31, 9.678, 0.158)
  }
  const terrace = m.face(47.261, -54.18, Math.PI)
  stock(m, terrace, 0, below, 19.036, 6.762, -0.232, 0xd2c4a4)
  for (let i = 0; i < 7; i++) {
    const x = 2.532 * (i - 3)
    terrace.trim('office', x, 4.716, -0.071, 2.109, 1.308, 0.154)
    terrace.trim(i % 3 ? 'office' : 'ebony', x, 1.321, -0.055, 2.074, 2.52, 0.149)
  }
  string(terrace, 0, 19.03, 4.42, 0.134)
  cornice(m, terrace, 0, 19.019, 6.684)
  const turn = m.face(56.77, -51.414, Math.PI / 2)
  stock(m, turn, 0, below, 5.533, 6.817, -0.238, grey)
  for (const i of pair) {
    turn.trim('office', i * 0.681, 4.96, -0.121, 1.23, 1.303, 0.213)
    turn.trim('office', i * 0.681, 1.927, -0.147, 1.248, 1.817, 0.214)
  }
  string(turn, 0, 5.526, 4.52, 0.127)
  cornice(m, turn, 0, 5.529, 6.737)
  bistro(m)
}
