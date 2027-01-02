import { arch } from './cells.js'
import { pair } from './plan.js'
import { cream, bath, buff, dusk, joint, gilt, bronze } from '../royal/mason.js'
export const ochre = 0xe6cfa2,
  straw = 0xeed9ad,
  coal = 0x353434,
  plinth = 0xa9977d,
  tin = 0x767476,
  brass = 0xdda864,
  trim = 0xf3e3cc,
  chalk = 0xfff7ed,
  night = 0x291d1c
export const below = -2.11
export const shade = [0.56, 0.55, 0.94, 0.98]
export function stock(m, f, x, y, w, top, d = -0.211, tone = ochre, ao = shade) {
  m.brick(f.quad(x, y, d, w, top - y), tone, 0.121, ao)
}
export function apron(f, x, y, w, h = 0.47, d = -0.081) {
  f.block(plinth, x, y - h, d, w, h, 0.203, true)
  f.block(bath, x, y, d + 0.02, w, 0.115, 0.234, true)
}
export function string(f, x, w, y, h = 0.174, d = 0.035) {
  f.block(joint, x, y - 0.057, d - 0.012, w, 0.071, 0.144, true)
  f.block(trim, x, y, d, w, h, 0.21, true)
}
export function cornice(m, f, x, w, y, n = 0, d = 0, high = 0.69) {
  const count = n || Math.max(2, Math.round(w / 0.462)),
    sw = w / count
  f.block(joint, x, y - 0.218, d - 0.084, w, 0.264, 0.225, true)
  f.block(trim, x, y - 0.155, d - 0.072, w, 0.146, 0.308, true)
  for (let i = 0; i < count; i++) {
    const u = x + sw * (i + 0.5 - count / 2)
    f.trim('petal', u, y, d + 0.046, sw * 1.055, high, 0.183)
    if (!m.compact) {
      const v = u - sw * 0.481,
        s = u + sw * 0.481
      const a = f.at(v, y, d),
        b = f.at(s, y, d),
        c = f.at(s, y + 0.712 * high, d),
        e = f.at(v, y + 0.712 * high, d)
      const peak = f.at(u, y + 0.975 * high, d)
      m.fillet([a, b, c, e], buff, 0.13)
      m.fillet([e, c, peak], bath)
      for (const [p, q] of [
        [a, e],
        [e, peak],
        [peak, c],
        [c, b],
      ])
        m.fillet(
          [
            p,
            q,
            [q[0] - Math.sin(f.angle) * 0.22, q[1], q[2] - Math.cos(f.angle) * 0.22],
            [p[0] - Math.sin(f.angle) * 0.22, p[1], p[2] - Math.cos(f.angle) * 0.22],
          ],
          dusk,
          0.072,
        )
    }
  }
}
function shaft(m, f, u, d, rows, n = 8, finish = false) {
  const [x, , z] = f.at(u, 0, d)
  m.turn(x, z, n, rows, f.angle + Math.PI / n, finish)
}
// Buttresses are divided into narrow octagonal stocks. The tracery,
// spires and rings above the parapet stay visible from the street.
export function pinnacle(m, f, x, base, top, r = 0.447, style = 1, offset = 0.02) {
  const y = top - 0.41,
    fac = style === 2 ? 1.24 : 1
  const route = [
    [1.19, base - 0.86],
    [1.19, base + 0.342, plinth],
    [1.227, base + 0.413, trim],
    [1.124, base + 0.55, buff],
    [1, base + 0.628, ochre],
  ]
  for (const t of [base + (y - base) * 0.422, y - 1.41]) {
    route.push([1, t, straw, 0.242], [1.195, t + 0.041, joint])
    if (!m.compact) route.push([1.269, t + 0.102, cream], [1.277, t + 0.182, bath])
    route.push([1, t + 0.226, dusk])
  }
  route.push(
    [1, y, ochre, 0.225],
    [1.241, y + 0.079, bronze],
    [1.283, y + 0.182, bath],
    [0.992, y + 0.253, cream],
  )
  if (!style) route.push([0.957, y + 0.69, bath], [0, y + 0.778, trim])
  else if (style === 2) {
    route.push(
      [0.952, y + 1.104, straw],
      [1.632, y + 1.413, dusk],
      [1.649, y + 1.513, cream],
      [1.103, y + 1.574, bronze],
      [1.061, y + 2.583, ochre],
      [1.228, y + 2.679, bath],
      [0.82, y + 2.834, buff],
      [1.103, y + 3.118, bath],
      [0.945, y + 3.316, dusk],
      [0.418, y + 3.515, cream],
      [0.152, y + 3.589, bronze],
      [0.127, y + 3.9, gilt],
      [0, y + 4.067, bronze],
    )
  } else {
    route.push(
      [0.969, y + 1.282, straw],
      [1.222, y + 1.425, dusk],
      [1.16, y + 1.498, bath],
      [0.47, y + 1.547, cream],
      [0.75, y + 1.906, plinth],
      [0.49, y + 2.147, bath],
      [0.18, y + 2.21, bronze],
      [0.112, y + 2.53, gilt],
      [0, y + 2.729, bronze],
    )
  }
  shaft(
    m,
    f,
    x,
    offset,
    route.map(([k, b, t, l]) => [k * r, b, t, l]),
    m.compact ? 6 : 8,
  )
  if (m.compact) return
  if (style === 2) {
    for (let j = 0; j < 8; j++) {
      const [u, , v] = f.at(x, 0, offset),
        a = f.angle + j * Math.PI * 0.25,
        g = m.face(u, v, a)
      g.trim('tracer', 0, y + 1.612, r * 0.992, r * 0.47, 0.846, 0.13, null, 0x554e47)
      m.fillet(
        [
          g.at(-r * 0.22, y + 1.04, r),
          g.at(r * 0.22, y + 1.04, r),
          g.at(0.343 * r, y + 1.39, r * 1.568),
          g.at(-0.343 * r, y + 1.39, r * 1.568),
        ],
        cream,
        0.22,
      )
    }
  }
  for (const t of [base + (y - base) * 0.422, y - 1.41])
    f.trim('fret', x, t + 0.051, offset + r * 1.183, r * 0.912, 0.161, 0.266)
  if (style)
    shaft(
      m,
      f,
      x,
      offset,
      [
        [r * 0.24, y + fac * 1.877],
        [r * 0.107, y + (style === 2 ? 3.971 : 2.64), bronze],
        [0.091, y + (style === 2 ? 4.125 : 2.739), brass],
        [0, y + (style === 2 ? 4.327 : 2.972), joint],
      ],
      6,
      true,
    )
}
// Build the reveal as concentric strips. The intrados is a real soffit,
// including the full underside over the open concert hall entrance.
export function ogee(
  m,
  f,
  x,
  y,
  w,
  spring,
  rise,
  {
    d = 0.098,
    back = -0.195,
    n = 7,
    point = 0.251,
    scallop = 0.047,
    rim = 0.137,
    color = trim,
    fill = 0,
    cap = 0,
    core = false,
  } = {},
) {
  const r = w * 0.5,
    N = n ? (m.compact ? 2 : 4) * n : m.compact ? 7 : 17
  const at = (t, e, z, lobes = n) => {
    const [u, v] = arch(t, lobes, point, scallop)
    return f.at(x + u * (r + e), spring + v * (rise + e), z)
  }
  const rings = (t) => {
    const p = [at(t, 0, back), at(t, 0, d)]
    if (!m.compact) p.push(at(t, 0.29 * rim, d + 0.036), at(t, 0.51 * rim, d + 0.048))
    p.push(at(t, rim, d), at(t, 1.15 * rim, d - 0.064))
    if (cap) p.push(at(t, 1.78 * rim, d - 0.062, 0))
    return p
  }
  function stitch(a, b, leg = 0) {
    const last = a.length - 1
    for (let k = 0; k < last; k++) {
      const draw = k !== 0 && k < last - 1 && !core && !m.compact ? m.fillet : m.surface
      const tone =
        k === 0
          ? dusk
          : k === 1
            ? color
            : k === last - 1 && cap
              ? cap
              : k === last - 1
                ? dusk
                : k === 2
                  ? cream
                  : buff
      draw(
        [a[k], b[k], b[k + 1], a[k + 1]],
        tone,
        k === 0 ? 0.057 : 0.222,
        k === 0 ? [0.48, 0.49, 0.93, 0.96] : null,
      )
    }
    if (fill && !leg) {
      const low = a[last],
        high = b[last]
      m.surface(
        [low, high, [high[0], fill, high[2]], [low[0], fill, low[2]]],
        cap || color,
        0.183,
        [0.766, 0.766, 0.94, 0.95],
      )
    }
  }
  let a = rings(-1)
  if (spring > y)
    stitch(
      a.map(([u, , v]) => [u, y, v]),
      a,
      -1,
    )
  for (let i = 1; i <= 2 * N; i++) {
    const b = rings(i / N - 1)
    stitch(a, b)
    a = b
  }
  if (spring > y)
    stitch(
      a,
      a.map(([u, , v]) => [u, y, v]),
      1,
    )
}
export function column(m, f, x, y, d, h, r = 0.153) {
  const rows = m.compact
    ? [
        [1.32, 0],
        [1.33, 0.116, plinth],
        [1, 0.151, bath],
        [0.8, 0.854, bath],
        [1.476, 0.979, buff],
        [1.442, 1, trim],
      ]
    : [
        [1.51, 0],
        [1.51, 0.039, plinth],
        [1.337, 0.07, buff],
        [1.301, 0.128, trim],
        [1.388, 0.135, joint],
        [1.006, 0.168, cream],
        [0.824, 0.813, trim, 0.234],
        [1.062, 0.831, joint],
        [1.06, 0.871, bath],
        [1.466, 0.923, buff],
        [1.729, 0.948, trim],
        [1.674, 0.974, dusk],
        [1.789, 0.98, bath],
        [1.778, 1, cream],
        [0, 1, trim],
      ]
  shaft(
    m,
    f,
    x,
    d,
    rows.map(([a, b, t, l]) => [a * r, y + h * b, t, l]),
    m.compact ? 6 : 8,
  )
  if (!m.compact)
    for (const i of pair)
      shaft(
        m,
        f,
        x + i * 0.516 * r,
        d + 0.699 * r,
        [
          [0.172 * r, y + 0.18 * h],
          [0.134 * r, y + 0.819 * h, cream],
        ],
        5,
        true,
      )
}
export function tall(m, f, x, y, w, h, key = 'spear', d = 0.073) {
  const spring = y + h * 0.628
  ogee(m, f, x, y, w, spring, h * 0.339, {
    d,
    n: key === 'tracer' ? 6 : 8,
    scallop: 0.046,
    color: buff,
    rim: 0.129,
    point: 0.308,
  })
  f.trim(key, x, y - 0.019, -0.143, w * 1.124, h, 0.306, [0.76, 0.79, 0.87, 0.96])
  f.block(trim, x, y - 0.172, d - 0.098, w + 0.366, 0.168, 0.372, true)
  if (!m.compact) {
    for (let j = -1; j <= 1; j++)
      f.block(dusk, x + j * w * 0.231, y, d - 0.107, 0.046, spring - y, 0.112, true)
    f.block(cream, x, spring - 0.048, d - 0.074, w, 0.092, 0.163, true)
  }
}
export function sash(m, f, key, x, y, w, h, d = 0.061) {
  f.trim(key, x, y, -0.144, w, h, 0.264, [0.651, 0.644, 0.922, 0.956])
  for (const i of pair)
    f.block(buff, x + i * (w * 0.5 + 0.041), y - 0.04, d - 0.156, 0.103, h + 0.052, 0.346, true)
  f.block(trim, x, y - 0.201, d - 0.088, w + 0.335, 0.17, 0.397, true)
  if (!m.compact) {
    const dh = key === 'book' ? 0.544 : key === 'register' ? 0.782 : 0.551
    f.block(buff, x, y, d - 0.134, 0.071, h * (key === 'book' ? 0.732 : 1), 0.171, true)
    f.block(trim, x, y + h * dh, d - 0.145, w, 0.055, 0.196, true)
  }
}
export function post(m, f, x, y, d = 1.87) {
  shaft(
    m,
    f,
    x,
    d,
    [
      [0.129, y - 0.307],
      [0.136, y + 0.079, coal],
      [0.089, y + 0.163, tin],
      [0.079, y + 0.842, coal],
      [0.1, y + 0.91, bronze],
      [0.101, y + 0.966, coal],
      [0.067, y + 1.002, bronze],
      [0.096, y + 1.041, coal],
      [0.068, y + 1.149, coal],
      [0, y + 1.163, coal],
    ],
    m.compact ? 6 : 9,
    true,
  )
}
