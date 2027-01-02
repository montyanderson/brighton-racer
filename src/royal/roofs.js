import { tau, cream, bath, buff, dusk, joint, slate, bronze, gilt } from './mason.js'
import { main, round, sides, circle, fronts } from './plan.js'
import { spire, minaret, crest } from './stone.js'

const shell = [
  [0.869, 0],
  [0.957, 0.148],
  [0.993, 0.265],
  [1, 0.369],
  [0.961, 0.479],
  [0.878, 0.581],
  [0.777, 0.656],
  [0.572, 0.734],
  [0.383, 0.8],
  [0.21, 0.871],
  [0.104, 0.941],
  [0.083, 1],
]
function radiusAt(t) {
  for (let i = 1; i < shell.length; i++) {
    const [a, y] = shell[i - 1],
      [b, h] = shell[i]
    if (t <= h) return a + ((b - a) * (t - y)) / (h - y)
  }
  return 0.083
}
// The ribs stand out from the body of each dome. The reticulated
// openings are bounded by those same ribs, including on the underside.
export function bulb(m, x, z, y, r, h, n, type = 'small') {
  const large = type === 'saloon'
  const base = type === 'gate' ? 0x77aaa1 : type === 'small' ? 0xffedd1 : 0xfff3d9
  const rim = type === 'gate' ? 0xbedcd3 : cream
  const pieces = m.compact ? 2 : 4
  const edge = (a, t, offset = 0) => {
    const [u, v] = circle(x, z, r * radiusAt(t) + offset, a)
    return [u, y + h * t, v]
  }
  for (let i = 0; i < n; i++) {
    const l = ((i - 0.5) * tau) / n,
      d = tau / n
    for (let part = 0; part < pieces; part++) {
      const a = l + (part * d) / pieces,
        b = a + d / pieces
      const amplitude = (k) => r * (k === 0 || k === pieces ? 0.023 : k === pieces / 2 ? 0.012 : 0)
      const u = amplitude(part),
        v = amplitude(part + 1)
      let p = edge(a, 0, u),
        q = edge(b, 0, v)
      for (let k = 1; k < shell.length; k++) {
        if (m.compact && (k === 2 || k === 6 || k === 8)) continue
        const [, t] = shell[k],
          P = edge(a, t, u),
          Q = edge(b, t, v)
        const tone = part === 0 ? rim : base
        const shade = t < 0.26 ? [0.562, 0.61, 0.892, 0.935] : part === pieces - 1 ? [1, 0.76, 0.79, 1] : null
        m.surface([p, q, Q, P], tone, 0.138 + 0.121 * (1 - t), shade)
        p = P
        q = Q
      }
    }
    if (large || type === 'entrance' || (!m.compact && type === 'small')) {
      const start = large ? 0.31 : type === 'entrance' ? 0.167 : 0.316
      const end = large ? 0.515 : type === 'entrance' ? 0.362 : 0.395
      const segments = m.compact ? 1 : 3
      const key = large ? 'jewel' : 'carved',
        w = d * (large ? 0.398 : type === 'entrance' ? 0.412 : 0.208)
      const offset = r * (m.compact ? 0.058 : 0.023) + 0.012
      for (let j = 0; j < segments; j++) {
        const u = j / segments,
          v = (j + 1) / segments
        const a = start + (end - start) * u,
          b = start + (end - start) * v,
          ax = i * d
        m.inlay(
          key,
          [
            edge(ax - w, a, offset),
            edge(ax + w, a, offset),
            edge(ax + w, b, offset),
            edge(ax - w, b, offset),
          ],
          large ? 0.053 : 0.141,
          null,
          [0, u, 1, u, 1, v, 0, v],
        )
      }
    }
  }
  spire(m, x, z, y + h - 0.076, r * (large ? 0.253 : 0.285))
}
function ring(m, x, z, r, h, y, n, key, light) {
  for (let j = 0; j < n; j++) {
    const a = (tau * j) / n,
      b = (tau * (j + 1)) / n
    const [f, w] = m.link(circle(x, z, r, a), circle(x, z, r, b))
    f.trim(key, 0, y, 0, w + 0.012, h, light)
  }
}
export function rotunda(m) {
  const x = main,
    z = round.z
  const count = m.compact ? 24 : 48
  m.turn(x, z, count, [
    [7.91, 7.25],
    [7.938, 7.576, dusk],
    [7.941, 7.671, cream],
    [7.342, 7.786, buff],
    [7.067, 8.16, bath],
    [6.689, 8.519, cream],
    [6.316, 8.742, cream],
    [6.012, 8.815, bath],
    [5.743, 8.91, buff],
    [5.667, 9.036, joint],
    [5.784, 9.143, cream],
    [5.74, 9.694, bath],
    [5.85, 9.792, dusk],
    [5.89, 9.948, cream],
    [5.898, 10.125, buff],
    [4.93, 10.361, cream],
    [4.898, 10.723, buff],
    [0, 10.778, slate],
  ])
  ring(m, x, z, 6.004, 0.721, 8.982, 7, 'drum', 0.132)
  ring(m, x, z, 5.873, 0.787, 10.016, 12, 'finials', 0.192)
  if (!m.compact) {
    for (let i = 0; i < 60; i++) {
      const a = (tau * (i - 0.5)) / 60,
        b = (tau * (i + 0.5)) / 60
      const p = (ang, r, h) => [x + Math.sin(ang) * r, h, z + Math.cos(ang) * r]
      m.inlay('leaf', [p(a, 7.939, 7.609), p(b, 7.939, 7.609), p(b, 6.575, 8.976), p(a, 6.575, 8.976)], 0.196)
    }
  }
  crest(m, x, z + 7.937, 7.438, 0.67)
  bulb(m, x, z, 10.299, 5.83, 10.527, 28, 'saloon')
  for (const s of sides)
    for (const j of sides) {
      const u = x + s * 6.204,
        v = z + j * 5.064
      m.shell([u, v, 1.25, 1.482, 10.466], buff, 7.108)
      minaret(m, u, v, 9.651, 21.252, 0.888)
    }
  for (const u of fronts) {
    m.turn(u, 5.89, m.compact ? 16 : 32, [
      [3.484, 7.235],
      [3.523, 7.872, bath],
      [3.596, 7.973, cream],
      [3.619, 8.118, dusk],
      [3.65, 8.23, cream],
      [2.837, 8.342, buff],
      [2.837, 8.54, bath],
    ])
    ring(m, u, 5.89, 3.62, 0.504, 8.225, 6, 'finials', 0.133)
    bulb(m, u, 5.89, 8.461, 3.238, 5.369, 18)
  }
}

const lead = 0x698187
const tent = [
  [8.811, 10.72],
  [6.701, 10.95],
  [4.962, 11.31],
  [4.352, 11.66],
  [3.573, 12.28],
  [2.663, 13.28],
  [2.123, 14.11],
  [1.32, 16.09],
  [0.789, 18.55],
]
// Four curved lead slopes, rather than a revolved bell. The square
// plan tapers to an octagon at the pierced collar, then a slender peak.
export function tentRoof(m, x, z) {
  for (let side = 0; side < 4; side++) {
    const f = m.face(x, z, side * Math.PI * 0.5)
    const n = m.compact ? 8 : 16
    const point = (r, h, s, lip = 0) => {
      const corner = Math.max(0, Math.abs(s) - 0.71) * Math.min(1, Math.max(0, h - 10.91) * 0.55)
      const fwd = (1 - 0.489 * corner) * r
      const w = (1 - 0.489 * corner) * s * r
      return f.at(w, h + lip, fwd + lip)
    }
    for (let j = 0; j < n; j++) {
      const s = (2 * j) / n - 1,
        t = (2 * (j + 1)) / n - 1
      let a = point(tent[0][0], tent[0][1], s),
        b = point(tent[0][0], tent[0][1], t)
      for (let k = 1; k < tent.length; k++) {
        const [r, y] = tent[k]
        const p = point(r, y, s),
          q = point(r, y, t)
        const tone = j % 3 === 1 ? 0x61767a : j % 3 === 2 ? 0x8a9498 : lead
        m.surface([a, b, q, p], tone, 0.093, [0.675, 0.879, 0.956, 0.693])
        if (!m.compact) {
          const [R, Y] = tent[k - 1]
          m.fillet(
            [
              point(R, Y, s, 0.042),
              point(R, Y, s + 0.013, 0.042),
              point(r, y, s + 0.013, 0.042),
              point(r, y, s, 0.042),
            ],
            0xb2b9b3,
            0.12,
          )
        }
        a = p
        b = q
      }
    }
  }
  for (const s of sides)
    for (const i of sides) {
      const u = x + s * 7.138,
        v = z + i * 7.34
      m.shell([u, v, 1.298, 1.345, 11.664], buff, 10.51)
      minaret(m, u, v, 10.84, 21.817, 1.049)
    }
  m.turn(x, z, 16, [
    [3.413, 13.11],
    [3.433, 13.93, buff],
    [3.02, 14.148, cream],
    [2.275, 14.158, slate],
  ])
  const k = m.compact ? 16 : 20
  for (let i = 0; i < k; i++) {
    const a = (i * tau) / k
    m.face(...circle(x, z, 3.505, a), a).trim('jewel', 0, 13.063, 0, 1.004, 1.166, 0.106)
  }
  m.turn(x, z, 16, [
    [1.072, 18.15],
    [0.937, 18.613, bath],
    [0.473, 18.793, cream],
  ])
  spire(m, x, z, 18.683, 1.52)
}
