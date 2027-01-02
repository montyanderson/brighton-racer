import { cream, bath, buff, bronze, gilt, slate, tau } from '../royal/mason.js'
import { copper, drum, pair, volumes, octagon } from './plan.js'
import { hips, ashlars } from './structure.js'
import { stock, below, trim, coal, tin, ochre, plinth } from './joinery.js'

function sheet(m, [l, r, b, f, h], tone = slate) {
  m.surface(
    [
      [l, h, f],
      [r, h, f],
      [r, h, b],
      [l, h, b],
    ],
    tone,
    0.052,
  )
}
function hip(m, [l, r, b, f, y, h, dir], tone) {
  const u = (l + r) / 2,
    v = (f + b) / 2
  const points = [
    [l, y, f],
    [r, y, f],
    [r, y, b],
    [l, y, b],
  ]
  const ridge = points.map(([x, , z]) => [
    dir === 2 ? x + (Math.sign(u - x) * (f - b)) / 2 : u,
    y + h,
    dir === 1 ? z + (Math.sign(v - z) * (r - l)) / 2 : v,
  ])
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    const a = points[i],
      b = points[j],
      c = ridge[j],
      d = ridge[i]
    const tri = c[0] === d[0] && c[2] === d[2]
    m.surface(tri ? [a, b, c] : [a, b, c, d], tone, 0.043, [0.654, 0.626, 0.966, 0.962])
    const down = (x) => [x[0], 8.984, x[2]]
    m.surface([down(a), down(b), b, a], i % 2 ? tin : plinth, 0.052)
    const n = m.compact
      ? 1
      : Math.ceil(Math.hypot(a[0] - b[0], a[2] - b[2]) / (tone === slate ? 2.19 : 1.023))
    const between = (a, b, t) => a.map((k, i) => k * (1 - t) + b[i] * t + (i === 1 ? 0.036 : 0))
    for (let j = 0; j < n; j++) {
      const t = j / n,
        q = t + 0.051 / n
      m.fillet(
        [between(a, b, t), between(a, b, q), between(d, c, q), between(d, c, t)],
        tone === slate ? 0xc0bbb2 : 0x494d4d,
        0.16,
      )
    }
  }
}
function copperLight(m, x, z, y, r, h, top = false) {
  const profile = [
    [0.797, 0],
    [0.942, 0.133],
    [0.998, 0.32],
    [1, 0.473],
    [0.943, 0.596],
    [0.79, 0.719],
    [0.503, 0.825],
    [0.246, 0.88],
    [0.164, 0.948],
    [0.068, 1],
  ]
  const N = m.compact ? 16 : 40
  const p = (i, j, d = 0) => {
    const a = (i * tau) / N
    const [k, t] = profile[j],
      radius = r * k + d
    return [x + radius * Math.sin(a), y + t * h, z + radius * Math.cos(a)]
  }
  for (let j = 1; j < profile.length; j++)
    for (let i = 0; i < N; i++) {
      const quad = [p(i, j - 1), p(i + 1, j - 1), p(i + 1, j), p(i, j)]
      const tone = [0x8fc3ac, 0x80bbac, 0x91c8b7, 0x7ba69a, 0x93c7b7][i % 5]
      m.surface(quad, tone, 0.177, [0.836, 0.835, 0.994, 0.988])
      if (!m.compact && i % 2 === 0)
        m.fillet([p(i - 0.066, j - 1), p(i, j - 1, 0.044), p(i, j, 0.054), p(i - 0.066, j)], 0x527473, 0.127)
    }
  const height = y + h
  const scale = top ? 0.644 : 0.971
  const t = (fill) => fill.map(([u, v, c]) => [u * scale, height + v * scale, c])
  m.turn(
    x,
    z,
    m.compact ? 6 : 12,
    t([
      [0.291, -0.087],
      [0.341, 0.045, bronze],
      [0.274, 0.132, cream],
      [0.131, 0.136, gilt],
      [0.113, 0.361, bronze],
      [0.211, 0.513, gilt],
      [0.164, 0.717, gilt],
      [0.068, 0.839, bronze],
      [0.039, 1.218, gilt],
      [0, 1.466, bronze],
    ]),
  )
}
function zinc(m) {
  const { x, z, r, eaves } = drum
  const slices = m.compact ? 36 : 84,
    n = m.compact ? 6 : 15
  const point = (i, j, h = 0) => {
    const a = (tau * i) / slices,
      k = Math.cos((0.5 * Math.PI * j) / n) * r
    return [x + Math.sin(a) * k, ashlars(k) + h, z + Math.cos(a) * k]
  }
  for (let i = 0; i < slices; i++)
    for (let k = 0; k < n - 1; k++) {
      const color = [0xa5a39f, 0x949392, 0xa8a6a2, 0xb8b1a5, 0x979592, 0x9b9994, 0x959692][i % 7]
      m.surface([point(i, k), point(i + 1, k), point(i + 1, k + 1), point(i, k + 1)], color, 0.092)
      if (!m.compact && i % 3 === 0)
        for (const t of pair) {
          m.fillet(
            [
              point(i, k, 0.181),
              point(i + t * 0.137, k, 0.039),
              point(i + t * 0.137, k + 1, 0.039),
              point(i, k + 1, 0.181),
            ],
            t > 0 ? 0x737573 : 0xc7c7c1,
            0.116,
          )
        }
    }
  m.turn(x, z, slices, [
    [r + 0.053, eaves - 0.146],
    [r + 0.053, eaves + 0.13, slate],
    [r - 0.218, eaves + 0.191, coal],
  ])
  m.turn(x, z, m.compact ? 16 : 32, [
    [2.694, 18.053],
    [2.691, 18.379, slate],
    [2.817, 18.429, buff],
    [2.655, 18.639, cream],
    [2.524, 19.517, plinth],
    [2.839, 19.576, bath],
    [2.807, 19.642, bronze],
    [0, 19.722, slate],
  ])
  for (let j = 0; j < 16; j++) {
    const a = (j * tau) / 16
    const f = m.face(x, z, a)
    f.trim('sash', 0, 18.766, 2.536, 0.672, 0.682, 0.185)
  }
  copperLight(m, x, z, 19.65, 2.512, 2.019, true)
}
export function crowns(m) {
  const f = m.face(0, 0)
  for (const part of ['exchange', 'lobby', 'studio', 'terrace']) sheet(m, volumes[part])
  // The double height rectangular range and the auditorium abut. Stop
  // the shallow roof deck at the angled faces of the octagon.
  sheet(m, [-20.568, 19.371, -13.974, -0.239, 10.438])
  sheet(m, [-20.483, 6.786, -13.949, -0.231, 11.638])
  sheet(m, [-23.349, 19.37, -37.31, -13.973, 9.68])
  const back = [...octagon, [19.37, -37.31], octagon[0]]
  for (let j = 1; j < back.length; j++) {
    const pt = ([x, z]) => [x, drum.eaves, z]
    m.surface([pt(back[j - 1]), pt(back[j]), [drum.x, drum.eaves, drum.z]], slate, 0.043)
  }
  f.block(ochre, -6.841, 9.567, -13.894, 27.341, 2.075, 0.157, true)
  f.block(buff, 10.473, 9.467, -13.899, 7.47, 1.008, 0.164, true)
  sheet(m, [-61.594, -20.539, -14.069, -0.119, 11.829])
  sheet(m, [-48.529, -25.87, -55.354, -13.962, 9.697])
  sheet(m, [-55.013, -48.551, -17.644, -13.967, 9.936])
  sheet(m, [-26.481, -23.287, -37.343, -13.971, 9.695])
  for (const name in hips)
    for (const row of hips[name])
      hip(m, row, row[6] === 0 ? 0x9ba7ad : row[6] === 1 && name === 'museum' ? 0x888985 : slate)
  for (const u of copper) copperLight(m, u, -5.002, 12.398, 3.428, 5.924)
  zinc(m)
  const east = m.face(38.29, -26.98, Math.PI / 2)
  stock(m, east, 0, below, 53.54, 9.407, -0.217)
  const west = m.face(19.37, -26.98, -Math.PI / 2)
  stock(m, west, 0, 8.918, 53.539, 9.632, 0.228)
  const fronts = m.face(-6.644, -13.937, Math.PI)
  stock(m, fronts, 0, 9.722, 27.577, 11.589, -0.066)
  for (const [x, z, w, d, h] of [
    [-14.721, -27.68, 5.349, 3.728, 12.18],
    [5.877, -43.814, 3.673, 12.761, 11.621],
    [-17.065, -33.176, 6.55, 2.403, 11.901],
  ]) {
    m.shell([x, z, w, d, h], 0x95948c, 9.482, 0xa8a6a2)
    if (!m.compact)
      for (let i = 0; i < 3; i++) {
        const u = w > d ? x + w * (i - 1) * 0.301 : x,
          v = w > d ? z : z + d * (i - 1) * 0.301
        m.turn(u, v, 10, [
          [0.804, h - 0.017],
          [0.754, h + 0.212, 0x727578],
          [0.621, h + 0.18, 0xb7b8ad],
          [0, h + 0.181, coal],
        ])
      }
  }
}
