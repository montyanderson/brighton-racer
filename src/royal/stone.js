import { opening } from './panes.js'
import { sides, circle } from './plan.js'
import { cream, bath, buff, dusk, joint, bronze, gilt, tau } from './mason.js'

// A tapered, octagonal shaft on a square plinth. Set backs are real,
// including the flared capitals that carry the return of the arcade.
export function leafColumn(m, x, z, y, h, r = 0.222, finial = true) {
  const n = m.compact ? 6 : 8
  const pts = m.compact
    ? [
        [1.5, 0],
        [1.5, 0.096, buff],
        [1.07, 0.144, cream],
        [0.87, 0.859, bath],
        [1.74, 0.999, buff],
        [0, 1, cream],
      ]
    : [
        [1.51, 0],
        [1.51, 0.048, dusk, 0.074],
        [1.48, 0.092, buff],
        [1.54, 0.101, bath],
        [1.47, 0.11, dusk],
        [1.13, 0.143, cream],
        [1.16, 0.174, buff],
        [1, 0.178, joint],
        [0.878, 0.854, cream, 0.249],
        [1.03, 0.86, buff],
        [1.032, 0.899, cream],
        [1.69, 0.95, buff],
        [1.71, 0.967, cream],
        [1.95, 0.978, dusk],
        [1.95, 1, cream],
        [0, 1, cream],
      ]
  m.turn(
    x,
    z,
    n,
    pts.map(([a, b, k, l]) => [r * a, y + h * b, k, l]),
  )
  if (!m.compact) {
    for (let j = 0; j < 8; j++) {
      const a = (j * tau) / 8,
        [u, v] = circle(x, z, r * 1.085, a)
      const f = m.face(u, v, a)
      f.trim('leaf', 0, y + h * 0.093, r * 0.13, r * 1.62, h * 0.089, 0.084)
      const t = m.face(...circle(x, z, r * 0.983, a), a)
      m.inlay('leaf', [
        t.at(-r * 0.428, y + h * 0.89),
        t.at(r * 0.428, y + h * 0.89),
        t.at(r * 0.614, y + h * 0.959, r * 0.658),
        t.at(-r * 0.614, y + h * 0.959, r * 0.658),
      ])
    }
  }
  if (finial) {
    const base = y + h
    const rows = m.compact
      ? [
          [1.32, 0],
          [1.16, 0.861, bath],
          [0, 1.634, gilt],
        ]
      : [
          [1.41, 0],
          [1.24, 0.153, cream],
          [1.087, 0.24, buff],
          [1.1, 0.84, bath],
          [1.31, 0.873, cream],
          [1.3, 0.941, joint],
          [0.51, 1.04, cream],
          [0.92, 1.22, buff],
          [0.56, 1.345, cream],
          [0.197, 1.45, bronze],
          [0, 1.601, gilt],
        ]
    m.turn(
      x,
      z,
      n,
      rows.map(([a, b, k]) => [a * r, base + b, k]),
      Math.PI / n,
      true,
    )
  }
}
export function cornice(f, w, y, v, small = false) {
  f.block(joint, 0, y - 0.27, v, w, 0.103, 0.32, true, 0.031)
  f.block(buff, 0, y - 0.188, v + 0.056, w, 0.105, 0.423, true)
  f.block(cream, 0, y - 0.084, v + 0.064, w + 0.036, 0.102, 0.497, true)
  if (!small) f.trim('finials', 0, y - 0.015, v + 0.015, w, 0.58, 0.186)
}
export function windowBay(m, f, u, y, d, w, h, kind = 'blind', light = 0.364) {
  const shade = kind === 'entrance' ? 0.083 : light
  f.trim(kind, u, y, d + 0.017, w, h, shade, [0.702, 0.746, 0.891, 0.933])
  const ledge = kind === 'sash' ? 0.12 : 0.171
  f.block(buff, u, y - 0.068, d + 0.067, w + 0.221, 0.122, ledge + 0.137, true)
  if (m.compact) return
  for (const i of sides) {
    f.block(dusk, u + i * w * 0.499, y, d + 0.025, 0.068, h * 0.737, 0.134, true)
    f.block(cream, u + i * w * 0.526, y + 0.042, d + 0.044, 0.069, h * 0.715, 0.19, true)
  }
  // A shallow, stone reveal at the curved head. The joins meet the
  // recessed bars below without extruding the glazing itself.
  const trace = [
    [0.466, 0.712],
    [0.49, 0.772],
    [0.452, 0.803],
    [0.335, 0.839],
    [0.339, 0.875],
    [0.273, 0.919],
    [0, 0.981],
  ]
  if (kind === 'sash') return
  for (const s of sides)
    for (let j = 1; j < trace.length; j++) {
      const [a, b] = trace[j - 1],
        [c, e] = trace[j]
      const pt = (x, z, t, r = 0) => f.at(u + s * (x * w + r), y + z * h + r, d + t)
      m.fillet([pt(a, b, 0.022), pt(c, e, 0.022), pt(c, e, 0.131), pt(a, b, 0.131)], dusk, 0.072)
      m.fillet(
        [pt(a, b, 0.127), pt(c, e, 0.127), pt(c, e, 0.127, 0.054), pt(a, b, 0.127, 0.054)],
        cream,
        0.15,
      )
    }
}
export function arcade(m, points, y, top, style = 'hall') {
  m.chain(points, (f, w) => {
    const base = y + (top - y) * 0.56,
      h = top - base - 0.29
    const width = w - 0.27
    f.trim('lace', 0, base, 0.081, width, h, 0.204)
    if (!m.compact) {
      f.trim('lace', 0, base, -0.082, width, h, 0.096)
      // The same parametric opening is used for both sides of the
      // pierced screen and the reveal seen from underneath the colonnade.
      const n = 28
      let last
      for (let i = -n; i <= n; i++) {
        const [x, v] = opening(i / n)
        const a = f.at(x * width, base + h * (1 - v), 0.092)
        const b = f.at(x * width, base + h * (1 - v), -0.096)
        if (last) m.fillet([last.a, a, b, last.b], i % 4 === 0 ? dusk : buff, 0.106)
        last = { a, b }
      }
    }
    f.block(buff, 0, top - 0.56, 0, w + 0.19, 0.431, 0.32, false)
    cornice(f, w + 0.145, top, 0, style !== 'hall')
  })
  for (const [x, v] of points) leafColumn(m, x, v, y, top - y, 0.233)
}
export function crest(m, x, z, y, r = 0.85) {
  const f = m.face(x, z)
  f.trim('crest', 0, y, 0.073, 1.69 * r, 1.96 * r, 0.159)
}
export function spire(m, x, z, y, scale = 1) {
  const data = m.compact
    ? [
        [0.59, 0],
        [0.21, 0.24, buff],
        [0.428, 0.721, gilt],
        [0.151, 1.22, cream],
        [0.321, 1.66, gilt],
        [0, 2.27, gilt],
      ]
    : [
        [0.562, 0],
        [0.493, 0.14, cream],
        [0.25, 0.274, dusk],
        [0.467, 0.376, gilt],
        [0.508, 0.507, gilt],
        [0.441, 0.64, cream],
        [0.217, 0.72, bronze],
        [0.179, 0.831, gilt],
        [0.331, 1, buff],
        [0.262, 1.18, cream],
        [0.146, 1.306, gilt],
        [0.447, 1.46, gilt],
        [0.212, 1.576, bronze],
        [0.102, 1.67, cream],
        [0.132, 2.071, gilt],
        [0, 2.312, gilt],
      ]
  m.turn(
    x,
    z,
    m.compact ? 6 : 10,
    data.map(([a, b, tone]) => [a * scale, y + b * scale, tone, 0.209]),
  )
}
export function minaret(m, x, z, bottom, top, scale = 1) {
  const s = scale,
    y = top - s * 3.57
  const stack = m.compact
    ? [
        [0.667, bottom],
        [0.48, y, buff],
        [0.86, y + 0.302 * s, cream],
        [0.617, y + 1.69 * s, bronze],
        [0.85, y + 1.847 * s, dusk],
        [0.71, y + 2.14 * s, cream],
        [0, y + 2.81 * s, gilt],
      ]
    : [
        [0.76, bottom],
        [0.697, bottom + 0.788 * s, buff],
        [0.68, bottom + 0.88 * s, cream],
        [0.486, bottom + 1.02 * s, dusk],
        [0.47, y - 0.468 * s, bath],
        [0.536, y - 0.181 * s, dusk],
        [0.943, y + 0.116 * s, buff],
        [1.024, y + 0.175 * s, cream],
        [0.959, y + 0.246 * s, bronze],
        [0.578, y + 0.302 * s, cream],
        [0.573, y + 1.486 * s, 0x3e382e],
        [0.98, y + 1.514 * s, buff],
        [0.968, y + 1.666 * s, cream],
        [0.801, y + 1.784 * s, bronze],
        [0.854, y + 1.932 * s, cream],
        [0.77, y + 2.243 * s, bath],
        [0.48, y + 2.39 * s, buff],
        [0.17, y + 2.516 * s, gilt],
        [0, y + 2.637 * s, cream],
      ]
  m.turn(
    x,
    z,
    8,
    stack.map(([r, h, k]) => [r * s, h, k, 0.205]),
  )
  if (!m.compact)
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8
      const f = m.face(...circle(x, z, 0.643 * s, a), a)
      f.block(bath, 0, y + 0.283 * s, 0, 0.116 * s, 1.276 * s, 0.173 * s)
      f.trim(
        'square',
        0,
        bottom + 1.12 * s,
        -0.151 * s,
        0.236 * s,
        Math.max(0.041, Math.min(s * 2, y - bottom - 1.19 * s)),
        0.18,
      )
    }
  spire(m, x, z, y + s * 2.5, s * 0.44)
}
