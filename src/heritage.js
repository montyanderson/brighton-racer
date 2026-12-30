import * as T from 'three'
import { mobile, safe } from './device.js'
import { tau, pole, orb } from './art.js'
import { brass, cream, iron, slate, sides, plaque, lead, drum, needle, lantern, dome } from './siteKit.js'
const honey = 0xe9d0a3,
  ivory = 0xffe7bc,
  shadow = 0x756049,
  glass = 0x304347,
  patina = 0x72a992
const outline = [
  [0.69, 0],
  [0.77, 0.058],
  [0.841, 0.149],
  [0.976, 0.351],
  [1, 0.497],
  [0.962, 0.656],
  [0.84, 0.772],
  [0.631, 0.877],
  [0.337, 0.994],
  [0.182, 1.06],
  [0, 1.27],
]
const onion = new T.LatheGeometry(
  outline.map((p) => new T.Vector2(...p)),
  mobile ? 28 : 64,
)
const seam = new T.TubeGeometry(
  new T.CatmullRomCurve3(outline.map(([r, y]) => new T.Vector3(0, y, r + 0.004))),
  mobile ? 9 : 19,
  0.008,
  mobile ? 4 : 6,
)
const oct = new T.CylinderGeometry(0.5, 0.5, 1, 8)

function crown({ put }, x, y, z, r, h, tone, n) {
  put(onion, tone, x, y, z, r, h, r)
  if (!safe)
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n
      put(seam, cream, x, y, z, r, h, r, a)
      if (r > 5) {
        const w = r * 1.008
        put(
          orb,
          glass,
          x + w * Math.sin(a),
          y + h * 0.451,
          z + w * Math.cos(a),
          r * 0.094,
          r * 0.21,
          r * 0.043,
          a,
        )
      }
    }
  put(pole, brass, x, y + h * 1.342, z, 0.117, h * 0.36, 0.117)
  for (let j = 0; j < 3; j++) {
    const d = (0.25 - j * 0.06) * Math.sqrt(r)
    put(orb, brass, x, y + h * 1.215 + j * 0.472, z, d, d * 1.23, d)
  }
  put(needle, brass, x, y + h * 1.516, z, 0.114, 1.046, 0.114)
}
function minaret({ put }, x, z, y, scale = 1) {
  put(oct, honey, x, y - 4 * scale, z, 0.73 * scale, 8 * scale, 0.73 * scale)
  for (let i = 0; i < 3; i++) {
    const size = (i === 1 ? 1.485 : 1.132) * scale
    put(oct, i === 1 ? shadow : cream, x, y + scale * (i - 1) * 1.21, z, size, 0.218, size)
  }
  put(oct, glass, x, y + scale * 0.65, z, 0.631 * scale, 1.24 * scale, 0.631 * scale)
  for (const s of sides)
    put(
      pole,
      cream,
      x + s * 0.298 * scale,
      y + 0.65 * scale,
      z + 0.186 * scale,
      0.101 * scale,
      1.23 * scale,
      0.1 * scale,
    )
  put(onion, honey, x, y + 1.31 * scale, z, 0.598 * scale, 0.857 * scale, 0.598 * scale)
  put(needle, brass, x, y + 2.804 * scale, z, 0.127, 0.995 * scale, 0.127)
}
export function pavilion(kit) {
  const { b, put, window, column } = kit
  b(honey, -1.5, 4.07, 13.6, 96.64, 10.564, 2.828)
  for (const y of [0.37, 5.732, 9.31]) {
    b(cream, -1.5, y, 15.299, 96.87, 0.389, 1.235)
    b(0xba9764, -1.5, y - 0.248, 15.13, 96.87, 0.11, 1.061)
  }
  for (let k = -16; k < 16; k++) {
    const x = k * 2.92
    if (Math.abs(x + 5.7) < 10.45) continue
    window(x, 0.641, 15.541, 1.979, 4.396, ivory, true)
    column(honey, x - 1.412, 0.11, 15.662, 0.316, 5.56)
    window(x, 6.13, 15.541, 1.228, 2.676, ivory, true)
  }
  for (let k = -31; k < 30; k++) {
    const x = k * 1.567
    put(oct, cream, x, 9.967, 15.653, 0.187, 1.27, 0.187)
    put(needle, honey, x, 10.861, 15.653, 0.396, 0.673, 0.396)
    if (!safe) for (const d of sides) b(cream, x + 0.733, 9.93, 15.644, 0.065, 1.736, 0.115, 0, d * 1.067)
  }
  for (const [x, z, r, h] of [
    [-5.43, 9.21, 9.04, 12.75],
    [-38.62, 4.45, 7.531, 9.341],
    [34.318, 4.925, 7.7, 9.331],
    [-23.71, 11.052, 4.532, 5.63],
    [14.28, 11.76, 4.542, 5.673],
  ]) {
    const main = r > 8
    const y = main ? 13.6 : 10.64
    put(drum, honey, x, (y + 8) * 0.5, z, r * 1.582, y - 7.27, r * 1.582)
    for (let i = 0; i < 3; i++)
      put(
        drum,
        i === 1 ? shadow : cream,
        x,
        y - 0.233 * i,
        z,
        r * (1.803 - i * 0.069),
        0.236,
        r * (1.803 - i * 0.069),
      )
    crown(kit, x, y, z, r, h, ivory, main ? 28 : 18)
    for (const s of sides)
      minaret(kit, x + s * r * 1.081, z + 1.53, main ? 24.442 : r > 6 ? 19.89 : 14.8, main ? 1.5 : 1)
  }
  // East portico. Projected columns, pierced arch ribs and diamond lattice.
  const centre = -5.44
  put(oct, honey, centre, 0.28, 12.177, 19.01, 0.554, 19.011, Math.PI / 8)
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.355,
      x = centre + Math.sin(a) * 9.301,
      z = 11.422 + Math.cos(a) * 9.301
    column(cream, x, 0.194, z, 0.492, 9.36)
    for (const y of [0.74, 6.186, 6.557, 9.26]) put(oct, honey, x, y, z, 0.824, 0.285, 0.824)
    if (i === 3) continue
    const bearing = a + 0.1775
    const X = centre + Math.sin(bearing) * 9.24,
      Z = 11.422 + Math.cos(bearing) * 9.24
    b(honey, X, 9.336, Z, 3.46, 2.483, 0.531, bearing)
    b(cream, X, 10.56, Z, 3.54, 0.37, 0.864, bearing)
    b(cream, X, 8.44, Z, 3.54, 0.213, 0.668, bearing)
    for (const s of sides) {
      for (let j = 0; j < 6; j++) {
        const u = s * 1.48 * (1 - (j + 0.5) ** 2 / 36),
          y = 6.08 + j * 0.42
        b(
          cream,
          X + Math.cos(bearing) * u,
          y,
          Z - Math.sin(bearing) * u,
          0.249,
          0.729,
          0.31,
          bearing,
          s * Math.atan(0.219 * j),
        )
      }
      if (!safe)
        for (let j = -3; j <= 3; j++)
          b(
            cream,
            X + Math.cos(bearing) * j * 0.327 + Math.sin(bearing) * 0.284,
            9.496,
            Z - Math.sin(bearing) * j * 0.327 + Math.cos(bearing) * 0.284,
            0.056,
            2.107,
            0.088,
            bearing,
            0.516 * s,
          )
    }
    put(
      orb,
      glass,
      X + Math.sin(bearing) * 0.29,
      9.463,
      Z + Math.cos(bearing) * 0.29,
      0.76,
      1.144,
      0.172,
      bearing,
    )
    put(needle, honey, X, 11.3, Z, 0.384, 1.353, 0.384)
  }
  for (const x of [-45.58, -30.83, -16.49, 5.65, 23.271, 41.83]) minaret(kit, x, 13.39, 13.052, 0.79)
}
export function concertHall(kit) {
  const { b, put, window } = kit
  const tan = 0xd4bf93
  put(drum, tan, 0, 11.15, -33, 35.4, 4.87, 35.4)
  put(dome, patina, 0, 13.5, -33, 36, 23.94, 36)
  put(drum, 0x548475, 0, 13.69, -33, 36.49, 0.439, 36.49)
  put(lantern, patina, 0, 26.42, -33, 5.68, 5.17, 5.68)
  put(needle, brass, 0, 30.23, -33, 0.719, 4.028, 0.719)
  b(tan, 0, 5.63, 0, 41.3, 11.85, 0.688)
  for (let k = -6; k <= 6; k++) {
    const x = k * 3.087
    if (Math.abs(k) > 1) window(x, 1.39, 0.373, 1.78, 5.86, cream, true)
    b(0xb69a76, x + 1.487, 5.81, 0.581, 0.386, 11.6, 0.653)
    for (let i = -1; i <= 1; i++) {
      b(tan, x + i * 0.906, 11.886, 0.263, 0.726, 1.34, 0.826)
      put(needle, tan, x + i * 0.906, 12.895, 0.263, 0.863, 0.967, 0.853)
    }
  }
  b(iron, 0, 2.69, 0.532, 8.4, 5.596, 0.51)
  b(plaque('BRIGHTON DOME'), 0, 5.901, 0.854, 9.537, 1.13, 0.221)
  for (const x of [-18.173, -5.035, 5.035, 18.173]) {
    put(oct, tan, x, 6.09, 0.659, 1.814, 12.4, 1.849)
    minaret(kit, x, 0.662, 14.119, 0.893)
  }
}
const pale = 0xd3cbc0,
  stone = 0xb7b2a4
export function church({ b, put, column }) {
  const apex = (x, y, z, w, h) => {
    b(0x302d31, x, y + h * 0.5, z, w, h, 0.159)
    for (const sign of sides) {
      b(pale, x + sign * w * 0.53, y + h * 0.5, z + 0.109, w * 0.09, h + 0.13, 0.32)
      for (let j = 0; j < 5; j++) {
        const u = sign * w * 0.53 * (1 - (j + 0.5) ** 2 / 25)
        b(
          pale,
          x + u,
          y + h + (j + 0.5) * w * 0.152,
          z + 0.11,
          0.179,
          w * 0.273,
          0.323,
          0,
          sign * Math.atan(0.29 * j),
        )
      }
      b(iron, x + sign * w * 0.25, y + h + w * 0.175, z, w * 0.555, w * 0.68, 0.133, 0, sign * 0.561)
    }
    for (let i = -1; i <= 1; i++) b(pale, x + i * w * 0.238, y + h * 0.5, z + 0.19, 0.075, h, 0.103)
  }
  b(stone, 0, 15.243, -5.331, 11.182, 31.974, 11.52)
  b(pale, 0, 10.714, -4.5, 15.78, 22.378, 10.01)
  for (const s of sides) {
    for (const [x, h, z] of [
      [s * 7.45, 22.44, 0.49],
      [s * 4.782, 33.204, 0.42],
      [s * 4.782, 33.204, -10.91],
    ]) {
      put(oct, stone, x, h * 0.5, z, 1.819, h, 1.829)
      for (let k = 0; k < 6; k++) put(oct, pale, x, h - k * 3.55, z, 2.024, 0.325, 2.024)
      put(needle, stone, x, h + 2.796, z, 1.795, 5.86, 1.79)
      for (let k = 0; k < 5; k++)
        put(oct, pale, x, h + 0.62 + k * 0.967, z, 1.738 - k * 0.283, 0.265, 1.738 - k * 0.283)
      put(needle, iron, x, h + 5.879, z, 0.413, 1.077, 0.413)
    }
    for (const y of [14.97, 20.98, 30.968]) b(pale, 0, y, -4.721, 11.15, 0.552, 11.011)
    column(pale, s * 4.344, 0, 0.89, 0.534, 19.847)
    b(stone, s * 2.544, 14.055, 0.929, 6.264, 0.385, 0.708, 0, -s * 0.546)
    for (let k = 0; k < 9; k++) {
      const z = -16.883 - k * 5.411
      b(pale, s * 11.53, 8.222, z, 1.383, 17.325, 1.076)
      put(needle, stone, s * 11.53, 18.306, z, 0.988, 2.93, 0.988)
      b(glass, s * 11.59, 8.418, z - 2.703, 0.478, 9.359, 2.37)
    }
  }
  apex(0, 0.167, 0.856, 5.034, 8.773)
  b(0x8e2b2a, 0, 2.273, 1.055, 3.226, 4.543, 0.135)
  b(iron, 0, 2.273, 1.143, 0.148, 4.543, 0.135)
  apex(0, 21.716, 0.537, 4.49, 5.877)
  for (let j = 0; j < 16; j++) b(slate, 0, 22.041 + j * 0.325, 0.662, 4.236, 0.119, 0.172)
  for (const [tone, r, d] of [
    [iron, 3.533, 0.864],
    [pale, 3.134, 0.991],
    [0x48515a, 2.79, 1.116],
  ])
    put(drum, tone, 0, 18.232, d, r, 0.184, r, 0, 0, Math.PI / 2)
  for (let k = 0; k < 12; k++)
    b(
      cream,
      Math.sin((k * tau) / 12) * 1.154,
      18.232 + Math.cos((k * tau) / 12) * 1.154,
      1.222,
      0.119,
      0.318,
      0.078,
      0,
      (-k * tau) / 12,
    )
  b(brass, -0.317, 18.449, 1.271, 0.112, 0.957, 0.098, 0, 0.971)
  b(brass, 0.225, 18.702, 1.273, 0.091, 1.198, 0.093, 0, -0.398)
}
