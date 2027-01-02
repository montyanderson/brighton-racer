import { rim } from './rim.js'
import { waterY, coping } from './plan.js'
import { cream, buff, dusk, joint, tau } from './mason.js'

// Bed, stone edge and pads stay in the surrounding masonry batches.
export function lilyBed(m) {
  const n = rim.length
  const y = waterY
  function section([x, z, a, b], t, h) {
    return [x + (a - x) * t, h, z + (b - z) * t]
  }
  for (let j = 0; j < n; j++) {
    const a = rim[j],
      b = rim[(j + 1) % n]
    const courses = [
      [0, 0.031],
      [0, y + 0.026, 0x645b49],
      [0, coping - 0.021, joint],
      [0.031, coping, cream],
      [0.984, coping, j % 3 ? buff : 0xe1c9a4],
      [1, coping - 0.019, cream],
      [1, coping - 0.089, dusk],
      [0.933, coping - 0.101, joint],
      [0.93, -0.028, 0xb7a284],
    ]
    for (let k = 1; k < courses.length; k++) {
      const [s, u] = courses[k - 1],
        [t, v, tone] = courses[k]
      m.surface(
        [section(a, s, u), section(b, s, u), section(b, t, v), section(a, t, v)],
        tone,
        0.038,
        k === 4 ? [0.75, 0.726, 1, 0.979] : null,
      )
    }
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.34 || j % 4 === 0) {
      const shift = (p) => [p[0] + (b[0] - a[0]) * 0.017, p[1], p[2] + (b[1] - a[1]) * 0.017]
      const u = section(a, 0.03, coping + 0.003),
        v = section(a, 0.96, coping + 0.003)
      m.surface([u, v, shift(v), shift(u)], 0x716757, 0.035)
    }
  }
  let seed = 221
  const rand = () => (seed = Math.imul(seed, 48271) >>> 0) / 4294967296
  for (const [u, v, r] of [
    [-8.054, 52.762, 0.812],
    [-4.184, 51.967, 0.512],
    [-7.802, 54.208, 0.561],
    [-2.799, 53.874, 0.741],
    [-1.791, 53.168, 0.311],
    [-9.482, 53.245, 0.395],
  ]) {
    const count = Math.ceil(r * (m.compact ? 13 : 27))
    for (let j = 0; j < count; j++) {
      const s = Math.sqrt(j / count) * r,
        a = 2.39996 * j
      const x = u + Math.sin(a) * s,
        z = v + Math.cos(a) * s,
        R = 0.078 + rand() * 0.134,
        h = y + 0.004 + rand() * 0.013
      const n = m.compact ? 7 : 12,
        col = [0x8eae52, 0x647d32, 0x798534, 0x938945, 0x53652d][j % 5]
      let p
      for (let i = 0; i <= n; i++) {
        const theta = a + (5.91 * i) / n
        const q = [x + R * Math.cos(theta), h + R * (0.012 + 0.042 * rand()), z + R * Math.sin(theta)]
        if (i) m.surface([p, [x, h, z], q], col, 0.019, [1, 0.49, 0.98])
        p = q
      }
      if (j % 13 === 0) {
        for (let i = 0; i < 8; i++) {
          const b = (i * tau) / 8
          const start = [x, h + 0.011, z]
          const edge = (k, t, H) => [x + Math.cos(b + k) * t, h + H, z + Math.sin(b + k) * t]
          m.surface(
            [start, edge(-0.36, 0.046, 0.028), edge(0, 0.083, 0.098), edge(0.36, 0.046, 0.031)],
            i % 2 ? 0xffdeda : 0xfff4e1,
            0.063,
          )
        }
        m.turn(x, z, 6, [
          [0.041, h + 0.034],
          [0.032, h + 0.073, 0xffcf63],
          [0, h + 0.093, 0xfacd47],
        ])
      }
    }
  }
}
