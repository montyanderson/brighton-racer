import { columns, octagon, stock as wing, pair, volumes } from './plan.js'
import { buff, dusk, bronze } from '../royal/mason.js'
import {
  below,
  stock,
  apron,
  ogee,
  string,
  column,
  pinnacle,
  cornice,
  post,
  tall,
  trim,
  coal,
  plinth,
} from './joinery.js'

function arcade(m, f, x, w, top, y, blind = false) {
  const width = w * 0.531
  const height = top - y - 1.239
  const head = top - 3.282
  const key = blind ? 'blind' : 'tracer'
  const window = blind ? 'blind' : 'upper'
  f.trim(key, x, y + height * 0.52, -0.141, width, height * 0.492, 0.225)
  ogee(m, f, x, y + height * 0.529, width * 0.912, head, height * 0.177, { n: 6, d: 0.001, rim: 0.103 })
  f.trim(window, x, y + 0.143, -0.137, width * 0.929, height * 0.357, 0.151)
  ogee(m, f, x, y + 0.134, width * 0.887, y + height * 0.252, height * 0.127, { n: 6, d: 0.071, rim: 0.101 })
  if (!m.compact)
    for (const k of pair)
      for (const j of [0, 1])
        f.trim(
          'blind',
          x + k * w * 0.397,
          y + 0.21 + j * 0.489 * height,
          -0.147,
          w * 0.165,
          height * 0.36,
          0.147,
        )
  string(f, x, w, y + height * 0.456, 0.113)
  f.block(trim, x, y + 0.059, 0.006, width + 0.201, 0.117, 0.201, true)
}
function south(m) {
  // Exposed faces of Porden's octagon. The centre is a blind stage
  // backing. The side returns have two floors of recessed openings.
  m.chain(octagon, (f, w, i) => {
    if (i === 3) return
    const central = i === 1,
      count = central ? 3 : i === 0 ? 4 : 3
    const width = w / count
    const high = i === 1 ? 10.947 : 10.06,
      y = -0.849 + i * 0.016
    stock(m, f, 0, below, w, high, -0.226)
    apron(f, 0, y + 0.446, w, 0.853)
    for (let j = 0; j < count; j++) {
      const x = width * (j + 0.5 - count * 0.5)
      if (central && j === 1) {
        const a = x - width * 0.799,
          b = x + width * 0.799
        f.panel(trim, x, y + 0.27, -0.135, b - a, high - y - 0.904, null, 0.166)
        for (const s of pair) pinnacle(m, f, x + s * width * 0.783, y - 0.31, high + 0.571, 0.541)
        for (const k of [0, 1]) {
          const v = y + 0.387 + k * 4.943
          f.trim('blind', x, v, -0.079, width * 1.154, 4.691, 0.118)
          ogee(m, f, x, v, width * 1.172, v + 2.279, 2.242, {
            n: 9,
            point: 0.376,
            d: 0.021,
            rim: 0.156,
            back: -0.101,
          })
        }
        string(f, x, width * 1.247, y + 5.053, 0.137)
      } else if (central) arcade(m, f, x * 1.168, width * 0.635, high, y + 0.529, true)
      else arcade(m, f, x, width, high, y + 0.564, j > 0 && j < count - 1)
      if (j && !central && j % 2 === 0) pinnacle(m, f, x - width * 0.5, y - 0.23, high, 0.33, 1)
    }
    if (i < 3) pinnacle(m, f, -w / 2, y - 0.381, high, 0.503)
    cornice(m, f, 0, w, high - 0.051)
  })
}
function museumFace(m) {
  const [f, w] = m.link(wing[7], wing[8]),
    y = -0.814
  stock(m, f, 0, below, w, 10.754, -0.22)
  const b = [-w / 2, -7.411, -0.337, 3.531, w / 2]
  for (const [i, x] of b.entries()) {
    pinnacle(m, f, x, y - 0.13, 10.74, 0.438)
    if (i === 4) break
    const t = (x + b[i + 1]) * 0.5,
      d = b[i + 1] - x
    if (i !== 3) {
      const big = i === 1,
        H = big ? 8.366 : 7.253,
        W = d * (big ? 0.789 : 0.597)
      tall(m, f, t, y + 0.748, W, H, 'spear', 0.069)
      for (const s of pair)
        f.block(buff, t + s * (W * 0.5 + 0.226), y + 0.51, -0.071, 0.087, H + 0.367, 0.204, true)
      f.block(buff, t, y + 0.861 + H, -0.071, W + 0.541, 0.11, 0.207, true)
    } else {
      f.trim('museum', t - 0.046, 5.871, -0.091, 4.298, 2.377, 0.174)
      for (const s of pair) {
        f.block(s === 1 ? 0x97543b : 0xae6c46, t + s * 1.529, y - 0.163, -0.081, 2.377, 3.867, 0.323, true)
        f.trim(s > 0 ? 'upper' : 'frame', t + s * 1.529, y + 0.134, 0.143, 1.948, 3.029, 0.284)
      }
    }
    apron(f, t, y + 0.355, d)
    cornice(m, f, t, d, 10.524)
  }
}
function porch(m) {
  const f = m.face(-48.56, -50.355, -Math.PI * 0.5)
  for (const z of columns) {
    const x = z + 50.355
    column(m, f, x, -0.883, 4.177, 4.713, 0.275)
    f.block(buff, x, 3.78, 4.148, 0.969, 0.18, 0.946)
    if (!m.compact)
      for (const i of pair) {
        const u = x + i * 0.394
        f.trim('petal', u, 3.136, 4.528, 0.396, 0.534, 0.243)
      }
  }
  f.block(plinth, 0, 3.838, 2.177, 8.423, 0.302, 4.665)
  f.block(trim, 0, 4.083, 2.166, 8.741, 0.157, 4.889)
  f.block(dusk, 0, 4.271, 2.207, 8.524, 0.192, 4.628)
  cornice(m, f, 0, 8.586, 4.47, 21, 4.532, 0.46)
  for (const s of pair)
    cornice(m, m.face(-50.784, -50.355 + s * 4.21, s > 0 ? 0 : Math.PI), 0, 4.6, 4.479, 11, 0.065, 0.446)
  for (let j = -1; j <= 1; j++) {
    const x = j * 2.471
    f.trim('blind', x, 5.142, -0.152, 1.836, 3.319, 0.17)
    ogee(m, f, x, 5.112, 1.683, 7.413, 0.989, { n: 5, d: 0.017, rim: 0.098 })
    f.trim('ebony', x, -0.755, -0.113, 1.79, 3.887, 0.263)
    ogee(m, f, x, -0.793, 1.631, 1.545, 1.49, { n: 5, rim: 0.127, d: 0.031 })
  }
}
function east(m) {
  m.chain([...wing, wing[0]], (f, w, i) => {
    if ([1, 6, 7].includes(i)) return
    const top = i === 8 ? 10.795 : i === 0 ? 11.894 : 10.39
    stock(m, f, 0, below, w, top, -0.254)
    if (i === 8 || i === 0) {
      const n = i === 8 ? 6 : 3
      const first = -w / 2 + (i === 8 ? 9.61 : 0),
        d = (w / 2 - first) / n
      for (let j = 0; j < n; j++) {
        const x = first + d * (j + 0.5)
        arcade(m, f, x, d, top, -0.152)
        if (j % 2 === 0) pinnacle(m, f, x - d / 2, -0.733, top, 0.467, j === 0 ? 1 : 0)
      }
      pinnacle(m, f, w / 2, -0.682, top, 0.471)
      cornice(m, f, 0, w, top - 0.182)
      string(f, 0, w, top - 1.202, 0.171)
      apron(f, 0, -0.056, w)
    }
  })
}
function cornExchange(m) {
  const f = m.face(28.83, -53.79, Math.PI)
  const w = volumes.exchange[1] - volumes.exchange[0],
    y = 0.227
  stock(m, f, 0, below, w, 10.33, -0.229)
  for (const x of [-w / 2, -6.84, 5.64, w / 2]) {
    pinnacle(m, f, x, y - 0.29, 10.874, x === -w / 2 ? 0.623 : 0.44, 1)
    if (x !== -w / 2) tall(m, f, x - 1.251, y + 0.411, 1.391, 6.618)
  }
  f.block(trim, 0, y - 0.282, -0.033, 3.571, 2.912, 0.326, true)
  f.trim('ebony', 0, y - 0.226, 0.148, 2.666, 2.65, 0.161)
  tall(m, f, -0.255, 2.757, 7.882, 7.014)
  cornice(m, f, 0, w, 10.259)
  string(f, 0, w, 9.997, 0.219)
  if (!m.compact) for (let j = -2; j < 3; j++) post(m, f, j * 3.42, 0.109, 1.866)
}
export function concertGardens(m) {
  south(m)
  museumFace(m)
  east(m)
  porch(m)
  cornExchange(m)
  borders(m)
}

// The clipped borders follow the edge of the mapped lawn. Leave the
// path from the porch and the service lane behind the hall unobstructed.
const perimeter = [
  [
    [-61, -42, -1.063],
    [-60.78, -55.49, -1.403],
    [-55.37, -60.45, -1.38],
  ],
  [
    [-51.72, -63.91, -1.37],
    [-45.12, -65.39, -1.264],
    [-31.79, -67.44, -1.128],
    [-21.09, -71.41, -1.222],
    [-8.998, -75.745, -1.242],
    [8.492, -76.278, -0.875],
    [17.991, -67.356, -0.417],
  ],
  [
    [21.617, -66.551, -0.311],
    [28.471, -66.117, -0.031],
    [37.84, -68.311, 0.333],
    [48.01, -70.973, 0.827],
  ],
]
function borders(m) {
  let seed = 18719
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const greens = [0x658733, 0x527732, 0x486831, 0x345326, 0x618443]
  for (const [index, path] of perimeter.entries())
    for (let j = 1; j < path.length; j++) {
      const [l, r] = [path[j - 1], path[j]]
      const [f, w] = m.link(l, r),
        n = Math.ceil(w / (m.compact ? 1.835 : 1.366)),
        s = w / n
      const on = (a) => l[2] + (r[2] - l[2]) * a
      for (let i = 0; i < n; i++) {
        const x = s * (i + 0.5) - w * 0.5,
          y = on((i + 0.5) / n)
        const h = (index === 0 ? 1.23 : 1.053) + 0.161 * Math.sin(i * 2.31) + random() * 0.35
        const q = 0.61 + random() * 0.342
        // A solid leafy core, crest and broken edges. Keep the small leaves
        // on the same atlas as the rest of the garden.
        const tint = greens[Math.floor(random() * 5)]
        const high = y + h * 0.774
        for (const side of pair) {
          const a = x - s * 0.534,
            b = x + s * 0.534
          m.surface(
            [
              f.at(a, y - 0.148, side * q * 0.937),
              f.at(b, y - 0.148, side * q * 0.937),
              f.at(b, high, side * q),
              f.at(a, high, side * q),
            ],
            tint,
            0.061,
            [0.176, 0.148, 0.636, 0.739],
          )
          m.surface(
            [f.at(a, high, side * q), f.at(b, high, side * q), f.at(b, y + h, 0), f.at(a, y + h, 0)],
            tint,
            0.063,
            [0.637, 0.668, 0.985, 0.958],
          )
          f.trim(
            'laurel',
            x,
            y + 0.114,
            side * (q + 0.005),
            s * 1.433,
            h * 0.902,
            0.051,
            [0.423, 0.391, 0.883, 0.914],
          )
          f.trim(
            'laurel',
            x + s * 0.067,
            y + 0.353,
            side * q * 0.592,
            s * 1.443,
            h * 0.967,
            0.051,
            [0.572, 0.549, 1, 1],
          )
          if (!m.compact)
            for (let k = 0; k < 3; k++) {
              const u = x + (random() - 0.5) * s,
                H = high + random() * 0.466
              const t = (q + 0.103) * side
              const hue = [0xf3ba53, 0xffdeb7, 0xc57682, 0xaa4749, 0xf2e5a3][(i + k + j) % 5]
              for (let a = 0; a < 4; a++) {
                const c = Math.cos(a * 1.571),
                  s = Math.sin(a * 1.571)
                const q = (l, v, b) => f.at(u + c * l - s * v, H + s * l + c * v, t + b * side)
                m.fillet(
                  [q(0, 0, 0), q(0.04, -0.022, 0.006), q(0.056, 0.002, 0.015), q(0.042, 0.021, 0.025)],
                  hue,
                  0.096,
                )
              }
            }
        }
      }
    }
  for (const [x, z, y] of [
    [-54.75, -57.77, -1.288],
    [-49.12, -62.38, -1.248],
    [-25.03, -69.154, -0.967],
    [6.61, -73.125, -0.772],
    [24.723, -64.317, -0.144],
    [48.179, -68.91, 0.783],
  ]) {
    m.turn(x, z, m.compact ? 5 : 8, [
      [0.164, y - 0.094],
      [0.168, y + 0.435, coal],
      [0.106, y + 0.603, bronze],
      [0.066, y + 0.782, coal],
      [0.058, y + 3.13, coal],
      [0.13, y + 3.171, bronze],
      [0.173, y + 3.327, coal],
      [0.271, y + 3.812, 0xffe4a3, 0.911],
      [0.33, y + 3.821, coal],
      [0.348, y + 3.919, coal],
      [0.128, y + 4.069, 0x486354],
      [0.041, y + 4.149, coal],
      [0, y + 4.364, bronze],
    ])
  }
}
