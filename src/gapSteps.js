import { frame, bond } from './masonry.js'
import { sides, cream } from './siteKit.js'
import { fixedWall } from './streets.js'
import { beam, board, ink } from './esplanadeKit.js'
import { pole, cube } from './art.js'
import { mobile, safe } from './device.js'
import { start, rows, step } from './cliffPlan.js'
import { gapPath, railPath, stairHalf } from './gapPlan.js'

const turquoise = 0x29918a,
  tread = 0xb7ada1,
  edge = 0xd2b772,
  patina = 0x497c72
const retaining = [
  // The dark retaining walls climb behind the kiosk in a triangular fan.
  [4496, 2190.7, 2],
  [4503, 2190.86, 2.52],
  [4515.7, 2197.17, 2.91],
  [4524.8, 2201.91, 3.47],
  [4532, 2205.62, 6.9],
  [4537, 2207.4, 8.03],
  [4542, 2204.1, 8.17],
  [4552.7, 2208.16, 8.17],
  [4559.5, 2216.27, 6.17],
  [4563, 2220.87, 3.43],
  [4572, 2226, 2.79],
  [4583.2, 2232.98, 1.25],
  [4592, 2243.78, -0.1],
]
function rail(i, side) {
  const { x, z, dx, dz } = railPath[i]
  return [x + dx * side, z + dz * side]
}
export function stepWalls() {
  for (let i = 0; i < gapPath.length - 1; i++) {
    const { y, Y } = gapPath[i]
    for (const s of sides) fixedWall(rail(i, s), rail(i + 1, s), Math.min(y, Y) - 0.27, Math.max(y, Y) + 1.01)
  }
  for (let i = 1; i < retaining.length; i++)
    fixedWall(
      retaining[i - 1].slice(0, 2),
      retaining[i].slice(0, 2),
      -4,
      Math.min(retaining[i - 1][2], retaining[i][2]) - 0.01,
    )
  // The solid faces beneath the treads stop vehicles, leaving the foot in front open.
  for (const [a, b] of [
    [
      [4541.76, 2208],
      [4550.6, 2213.57],
    ],
    [
      [4550.6, 2213.57],
      [4555.38, 2217],
    ],
    [
      [4555.38, 2217],
      [4553.98, 2219.95],
    ],
    [
      [4555.97, 2221],
      [4558.3, 2216.43],
    ],
    [
      [4558.3, 2216.43],
      [4558.02, 2214.53],
    ],
  ]) {
    fixedWall(a, b, -4.2, -2.83)
  }
  fixedWall([4553.92, 2219.92], [4556.1, 2220.94], -4.05, -2.71, true)
}
function bench(f, x, z, y, a) {
  const p = frame(f, x, z, -a, y)
  for (const s of sides) {
    p.b(ink, s * 0.74, 0.245, 0, 0.088, 0.49, 0.418)
    p.b(ink, s * 0.74, 0.54, -0.219, 0.078, 0.79, 0.056, 0, 0, -0.11)
    p.b(ink, s * 0.74, 0.692, 0.02, 0.082, 0.054, 0.436)
    p.b(ink, s * 0.74, 0.573, 0.209, 0.049, 0.23, 0.046)
  }
  for (let i = -2; i <= 2; i++) p.b(i % 2 ? 0x875733 : 0xa77847, 0, 0.46, i * 0.099, 1.9, 0.058, 0.09)
  for (let i = 0; i < 3; i++)
    p.b(0x99663f, 0, 0.612 + i * 0.118, -0.213 - i * 0.018, 1.9, 0.106, 0.033, 0, 0, -0.126)
}
export function gapSteps(batch, node, site) {
  const f = frame(batch, -site.x, -site.z, 0, -node.position.y)
  const concrete = bond(0x888177, 'render'),
    shaded = bond(0x645e54, 'render')
  for (let i = 1; i < retaining.length; i++) {
    const [x, z, y] = retaining[i - 1],
      [X, Z, Y] = retaining[i],
      a = Math.atan2(Z - z, X - x),
      L = Math.hypot(X - x, Z - z)
    const p = frame(f, x, z, -a)
    const N = Math.ceil(L / 1.4)
    for (let j = 0; j < N; j++) {
      const u = (L * (j + 0.5)) / N,
        top = y + ((Y - y) * (j + 0.5)) / N
      p.b(j % 4 ? concrete : shaded, u, (top - 4.5) / 2, -0.405, L / N + 0.018, top + 4.5, 0.83)
      p.b(0x878074, u, top + 0.01, -0.333, L / N + 0.026, 0.142, 0.997)
      if (i >= 4 && i <= 6) {
        p.b(0x756c5f, u, (top - 1.5) * 0.5, -0.09, 0.232, top + 1.9, 0.84, 0, 0, -0.193)
        p.b(0x978e7a, u, -2.31, 0.231, 0.334, 2.55, 0.74)
      }
    }
  }
  for (const [i, a] of gapPath.entries()) {
    if (i === gapPath.length - 1) continue
    const p = frame(f, a.x, a.z, -Math.atan2(a.s, a.c))
    if (!a.count) {
      const d = a.Y - a.y,
        L = Math.hypot(a.length, d)
      p.b(
        concrete,
        a.length / 2,
        (a.y + a.Y) * 0.5 - 0.273,
        0,
        L + 0.069,
        0.54,
        stairHalf * 2 + 0.192,
        0,
        Math.atan2(d, a.length),
      )
      if (i !== 0)
        p.b(
          shaded,
          a.length / 2,
          (a.y - 4.01) / 2 - 0.13,
          0,
          a.length + 0.077,
          a.y + 3.78,
          stairHalf * 2 - 0.24,
        )
    } else {
      const top = i < 4 ? 5.9 : -4.06
      for (let j = 0; j <= a.count; j++) {
        const from = j === 0 ? 0 : a.start + a.tread * j,
          to = j === a.count ? a.length : a.start + a.tread * (j + 1),
          u = (from + to) / 2,
          y = a.height(u)
        p.b(
          j % 5 ? concrete : shaded,
          u,
          (y + top) / 2 - 0.033,
          0,
          to - from + 0.009,
          y - top - 0.014,
          stairHalf * 2 + 0.089,
        )
        p.b(tread, u, y - 0.046, 0, to - from + 0.042, 0.092, stairHalf * 2 + 0.123)
        if (!safe)
          p.b(
            j === 0 || j === a.count ? edge : cream,
            to - 0.031,
            y + 0.004,
            0,
            0.052,
            0.012,
            stairHalf * 2 + 0.113,
          )
      }
    }
    if (i >= 4 && i !== 7) {
      const floor = i >= 5 ? -4.05 : i === 1 ? 9.33 : 5.62
      f.b(
        concrete,
        a.x,
        (a.y + floor) / 2 - 0.027,
        a.z,
        2.55,
        a.y - floor - 0.052,
        2.55,
        -Math.atan2(a.s, a.c),
      )
      f.b(tread, a.x, a.y - 0.07, a.z, 2.641, 0.141, 2.641, -Math.atan2(a.s, a.c))
    }
    // Cast iron guard rails. Keep the apron level at tight turns.
    for (const s of sides) {
      const [x, z] = rail(i, s),
        [X, Z] = rail(i + 1, s)
      const lo = (x - a.x) * a.c + (z - a.z) * a.s,
        hi = (X - a.x) * a.c + (Z - a.z) * a.s
      const cuts = [lo]
      if (a.start > lo + 0.01 && a.start < hi) cuts.push(a.start)
      if (a.length - a.end < hi - 0.01 && a.length - a.end > lo) cuts.push(a.length - a.end)
      cuts.push(hi)
      function from(t) {
        const u = (t - lo) / (hi - lo)
        const y = a.y + (a.Y - a.y) * Math.max(0, Math.min(1, (t - a.start) / (a.length - a.end - a.start)))
        return [x + u * (X - x), y, z + u * (Z - z)]
      }
      for (let k = 1; k < cuts.length; k++) {
        const [A, b, C] = from(cuts[k - 1]),
          [D, e, F] = from(cuts[k])
        const n = Math.ceil(Math.hypot(A - D, C - F) / 1.314)
        for (let j = 0; j < n; j++) {
          const q = j / n
          f.put(
            pole,
            turquoise,
            A + (D - A) * q,
            b + 0.543 + (e - b) * q,
            C + (F - C) * q,
            0.087,
            1.204,
            0.087,
          )
          if (!safe)
            f.put(pole, patina, A + (D - A) * q, b + 0.132 + (e - b) * q, C + (F - C) * q, 0.14, 0.274, 0.14)
        }
        for (const h of mobile ? [0.52, 1.116] : [0.249, 0.527, 0.797, 1.116])
          beam(f, turquoise, A, b + h, C, D, e + h, F, h > 1 ? 0.082 : 0.051)
        beam(f, 0x877c6b, A, b + 0.046, C, D, e + 0.046, F, 0.149, cube)
      }
      if (i === 8) f.put(pole, turquoise, X, a.Y + 0.54, Z, 0.104, 1.165, 0.104)
    }
  }
  for (const [x, z] of [
    [4541, 2215.2],
    [4543.8, 2216.2],
    [4546.5, 2217.6],
  ]) {
    const y = rows[Math.round((x - start) / step)][1]
    bench(f, x, z, y, 0.489)
  }
  bench(f, 4546.4, 2204.63, 8.34, 0.363)
  const g = frame(f, 4558.3, 2217.72, -0.48, -3.507)
  g.b(board('OVINGDEAN GAP', '#153946', '#f7f5ec'), 0, 2.28, 0, 2.32, 0.355, 0.117)
  for (const x of [-1, 1]) g.put(pole, patina, x, 1.21, 0, 0.066, 2.47, 0.066)
  g.put(pole, 0x263338, -0.45, 0.46, 0.55, 0.56, 0.933, 0.56)
  g.put(pole, 0x141e1c, -0.45, 0.927, 0.55, 0.614, 0.085, 0.614)
  for (const h of [0.147, 0.832]) g.put(pole, 0xc49b48, -0.45, h, 0.55, 0.568, 0.026, 0.568)
}
