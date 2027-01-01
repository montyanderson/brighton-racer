import * as T from 'three'
import { brandLabel } from './frontage.js'
import { orb, pole } from './art.js'
import { data } from './streets.js'
import { contains } from './park.js'
const ivory = 0xf4ede0,
  black = 0x252830,
  pale = 0xe4d3b4,
  glass = 0x364953
export const squares = new Set([
  'Brunswick Square',
  'Brunswick Terrace',
  'Adelaide Crescent',
  'Palmeira Square',
  'Sussex Square',
  'Lewes Crescent',
  'Marine Square',
  'Bedford Square',
  'Regency Square',
  'New Steine',
  'Royal Crescent',
  'Norfolk Square',
  'Russell Square',
  'Lansdowne Square',
  'Clarence Square',
])
const half = new T.CircleGeometry(0.5, 36, 0, Math.PI)
const schoolLabel = () => brandLabel('Brighton Girls', 'BRIGHTON GIRLS', '#183332', '#e8bf76', 'bold 63px Georgia')
let sign
// Arcade and mansard of the historic Temple, using the two street elevations.
export function temple(b, put, x, z, c, s, L, main) {
  const a = Math.atan2(s, c)
  const pos = (u, v) => [x + c * u - s * v, z + s * u + c * v]
  const round = (geo, m, u, y, v, w, h, d) => {
    const [X, Z] = pos(u, v)
    put(geo, m, X, y, Z, w, h, d, -a)
  }
  b(0xb2afa0, 0, 5.1, 0.09, L, 11.6, 0.21)
  b(0x505663, 0, 11.65, 0.13, L, 2.66, 0.28)
  for (const [h, t, w] of [
    [0.6, 0.84, 0.5],
    [1.18, 0.14, 0.57],
    [6.14, 0.39, 0.63],
    [6.47, 0.19, 0.54],
    [10.04, 0.17, 0.55],
    [10.39, 0.56, 0.88],
    [10.75, 0.13, 1],
  ])
    b(ivory, 0, h, w * 0.46, L + 0.15, t, w)
  const n = main ? 5 : 7,
    pitch = L / n
  function sash(u, y, w, h, v) {
    b(ivory, u, y, v, w + 0.28, h + 0.29, 0.21)
    b(glass, u, y, v + 0.128, w, h, 0.069)
    for (let k = -1; k <= 1; k++) b(ivory, u + (k * w) / 4, y, v + 0.179, 0.044, h, 0.047)
    for (let j = -2; j <= 2; j++) b(ivory, u, y + (j * h) / 6, v + 0.187, w, 0.046, 0.048)
    b(ivory, u, y - h / 2 - 0.13, v + 0.13, w + 0.44, 0.169, 0.33)
  }
  for (let i = 0; i < n; i++) {
    const u = (i - (n - 1) / 2) * pitch
    round(half, ivory, u, 4.28, 0.314, pitch, pitch * 0.77, 1)
    round(half, 0x788983, u, 4.28, 0.332, pitch - 0.54, pitch * 0.77 - 0.54, 1)
    b(0x788983, u, 2.66, 0.29, pitch - 0.52, 3.3, 0.1)
    if (main && i === 2) {
      b(black, u, 2.64, 0.38, 1.94, 3.42, 0.17)
      for (const d of [-1, 1])
        for (let y = 0; y < 3; y++) b(0x354640, u + d * 0.459, 1.43 + y * 1.13, 0.49, 0.78, 0.93, 0.12)
      for (let j = 0; j < 6; j++) b(0xb5ab97, u, 0.915 - j * 0.144, 1.01 + j * 0.36, 3.84, 0.19, 0.41)
    } else sash(u, 2.92, 1.57, 2.88, 0.39)
    for (const d of [-1, 1]) {
      const col = u + d * (pitch / 2 - 0.3)
      round(pole, ivory, col, 2.72, 0.532, 0.424, 3.44, 0.424)
      for (const y of [1.15, 4.28]) round(pole, ivory, col, y, 0.532, 0.566, 0.21, 0.566)
    }
    sash(u, 8.218, 1.45, 2.69, 0.284)
  }
  for (let j = -1; j <= 1; j++) {
    const u = j * L * 0.291
    sash(u, 11.81, j === 0 ? 1.7 : 2.77, 1.99, 0.414)
    for (const d of [-1, 1]) b(ivory, u + d * 0.866, 13.145, 0.498, 1.94, 0.125, 0.66, 0, -d * 0.36)
  }
  if (!main) return
  for (let d of [-1, 1]) {
    b(0x6b5543, d * (L / 4 + 1.17), 0.39, 5.45, L / 2 - 2.26, 2.14, 0.51)
    b(pale, d * (L / 4 + 1.17), 1.52, 5.45, L / 2 - 2.26, 0.18, 0.64)
    for (let j = 0; j < 3; j++) {
      const u = d * (2.42 + 4 * j)
      b(0x685344, u, 0.84, 5.45, 0.843, 3.29, 0.83)
      b(pale, u, 2.57, 5.45, 0.979, 0.262, 1)
      round(orb, pale, u, 2.94, 5.45, 0.61, 0.61, 0.61)
    }
    b(black, d * 1.09, 1.75, 5.45, 2.22, 0.118, 0.094)
    for (let j = 0; j < 13; j++) b(black, d * (0.079 + j * 0.17), 0.95, 5.45, 0.054, 1.88, 0.063)
  }
  b((sign ??= schoolLabel()), 4.53, 1.22, 5.81, 3.1, 0.757, 0.09)
}
export function terrace(b, L, H) {
  for (let k = 0; k < 9; k++) b(pale, 0, 0.4 + k * 0.347, 0.047, L, 0.023, 0.099)
  for (const d of [-1, 1]) {
    const u = d * (L / 2 - 0.136)
    b(ivory, u, H * 0.5, 0.123, 0.215, H, 0.23)
    for (const y of [3.19, H - 0.917]) b(ivory, u, y, 0.21, 0.329, 0.27, 0.319)
  }
  b(ivory, 0, H - 0.77, 0.18, L, 0.19, 0.44)
  b(pale, 0, H - 0.56, 0.226, L, 0.083, 0.52)
  for (let i = 0.2; i < L; i += 0.354) b(ivory, i - L / 2, H - 0.927, 0.173, 0.106, 0.18, 0.189)
}
export function squareGardens(put, along, surf) {
  const gravel = new T.MeshLambertMaterial({
    color: 0xb9a482,
    side: T.DoubleSide,
  })
  const covers = data.sites.filter(([n]) => squares.has(n) || n === 'New Steine Square')
  for (const [, cx, cz, , , , , pts] of covers) {
    for (let i = 0; i < pts.length; i++) {
      const [x, z] = pts[i],
        [X, Z] = pts[(i + 1) % pts.length]
      const a = Math.atan2(Z - z, X - x),
        len = Math.hypot(X - x, Z - z),
        c = Math.cos(a),
        s = Math.sin(a)
      const dir = (cz - z) * c - (cx - x) * s > 0 ? 1 : -1
      for (let j = 0, n = Math.ceil(len / 2.18); j < n; j++) {
        if (j === Math.floor(n / 2) || j === 0 || j === n - 1) continue
        const w = len / n,
          u = (j + 0.5) * w,
          U = x + u * c,
          V = z + u * s,
          b = along(U, V, a)
        for (const y of [0.27, 1.098]) b(black, 0, y, 0, w + 0.02, 0.064, 0.067)
        b(black, -w / 2, 0.677, 0, 0.084, 1.18, 0.093)
        for (let k = -5; k <= 5; k++) b(black, (k * w) / 11, 0.694, 0, 0.028, 0.99, 0.029)
        if (j % 9 === 2) {
          b(0x83553b, 0, 0.62, dir * 1.17, 1.86, 0.084, 0.53)
          b(0x845434, 0, 0.94, dir * 0.91, 1.86, 0.32, 0.068)
          for (let d of [-0.72, 0.72]) b(black, d, 0.41, dir * 1.17, 0.068, 0.54, 0.47)
        }
        if (j % 4 === 3) put(orb, 0x466537, U - s * dir * 1.6, 0.74, V + c * dir * 1.6, 2.94, 1.33, 2.75, -a)
      }
    }
    for (const line of data.paths)
      for (let i = 1; i < line.length; i++) {
        const [x, z] = line[i - 1],
          [X, Z] = line[i]
        if (Math.abs(x - cx) > 190 || Math.abs(z - cz) > 190 || !contains(pts, (x + X) / 2, (z + Z) / 2))
          continue
        const a = Math.atan2(Z - z, X - x),
          s = Math.sin(a),
          c = Math.cos(a)
        surf.flat(
          gravel,
          [
            [x - s, z + c],
            [X - s, Z + c],
            [X + s, Z - c],
            [x + s, z - c],
          ],
          0.172,
        )
      }
  }
}
