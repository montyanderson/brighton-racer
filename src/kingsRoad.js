import { brandLabel } from './frontage.js'
import * as T from 'three'
import { orb, pole, tau } from './art.js'
import { mobile, safe } from './device.js'
import { cream, slate, brass, iron, lead, sandstone, drum, dome, lantern, plaque, sides } from './siteKit.js'

const glass = new T.MeshStandardMaterial({ color: 0x3c5967, metalness: 0.46, roughness: 0.173 })
const zinc = 0x78868a,
  white = 0xfefcf2

// Grand Brighton. The offset western turret and the projecting verandah
// follow the small changes of alignment at the seaward edge of the plot.
export function grand({ b, put, window, column, balcony }) {
  const bone = 0xf0e6d4
  b(bone, -3, 12.17, -1.54, 67, 28.34, 3.59)
  for (const side of sides) {
    const x = -3 + side * 22.61
    b(cream, x, 13.62, 0.52, 8.22, 27.27, 1.67)
    b(white, x, 27.37, 0.426, 8.59, 0.62, 2.19)
    b(cream, x, 28.66, -1.3, 7.83, 3.6, 5.48)
    for (const d of [-2, 0, 2]) window(x + d, 27.48, 1.46, 1.47, 2.45, bone, true)
    b(white, x, 30.46, -1.29, 8.65, 0.37, 6.22)
    for (let y = 5.43; y < 26; y += 3.56) {
      for (const j of [-2, 0, 2]) window(x + j, y, 1.39, 1.27, 2.47, white, y > 22)
      b(white, x, y - 0.16, 1.45, 8.56, 0.283, 0.64)
    }
  }
  for (let i = -6; i <= 6; i++) {
    const x = -3 + i * 2.74
    for (let k = 0; k < 6; k++) {
      const y = 5.43 + k * 3.56
      window(x, y, 0.312, 1.56, 2.563, white, k === 5)
      if (k === 5) b(white, x, y + 2.73, 0.43, 2.21, 0.152, 0.37)
    }
  }
  for (let k = 0; k < 5; k++) {
    const y = 5.32 + k * 3.56
    balcony(-3, y, 1.01, 36.53, iron, true)
    for (let i = -6; i <= 6; i++) {
      const x = -3 + i * 2.74
      column(iron, x, y, 2.09, 0.078, 3.51)
      b(brass, x, y + 3.39, 2.09, 0.235, 0.23, 0.232)
      if (!mobile)
        for (const sign of sides)
          b(iron, x + sign * 0.34, y + 3.064, 2.08, 0.886, 0.092, 0.075, 0, sign * 0.87)
    }
  }
  for (const y of [5.1, 22.84, 26.19, 26.61]) b(white, -3, y, 0.435, 66.94, 0.295, 1.247)
  b(cream, -3, 28.19, -2.8, 15.39, 3.84, 5.7)
  b(white, -3, 30.16, -2.8, 15.93, 0.426, 6.31)
  b(plaque('THE   GRAND', '#f6efe1', '#574735'), -3, 27.11, 0.513, 12.22, 1.43, 0.17)
  for (let i = -3; i <= 3; i++) window(-3 + i * 1.957, 27.888, 0.113, 1.32, 1.849, cream, true)
  for (let k = 0; k < 6; k++) {
    const y = 5.5 + 3.52 * k
    for (const x of [-29.98, 24.13, 27.81]) window(x, y, 0.419, 1.63, 2.53, cream)
  }
  put(drum, cream, -34.02, 15.53, 1.22, 6.76, 21.02, 6.76)
  for (let j = 0; j <= 4; j++) {
    const a = (j - 2) * 0.58,
      s = Math.sin(a),
      c = Math.cos(a)
    for (let k = 0; k < 6; k++) {
      const y = 5.68 + 3.52 * k
      b(glass, -34.02 + 3.364 * s, y + 1.14, 1.22 + 3.364 * c, 1.13, 2.29, 0.217, a)
      b(white, -34.02 + 3.501 * s, y + 1.139, 1.22 + 3.501 * c, 0.061, 2.29, 0.068, a)
    }
  }
  for (let k = 0; k < 7; k++) put(drum, white, -34.02, 5.21 + k * 3.52, 1.22, 7.19, 0.261, 7.19)
  put(dome, zinc, -34.02, 26.54, 1.22, 6.97, 6.57, 6.97)
  put(pole, brass, -34.02, 30, 1.22, 0.111, 2.11, 0.119)
  // Glazed winter garden and entrance portico.
  b(glass, -3, 2.13, 2.27, 56.9, 4.64, 2.78)
  b(lead, -3, 4.59, 2.723, 57.022, 0.128, 3.412, 0, 0, 0.357)
  for (let k = -24; k <= 24; k++) {
    b(white, -3 + k * 1.176, 2.011, 3.717, 0.074, 4.016, 0.117)
    b(white, -3 + k * 1.176, 4.681, 2.741, 0.073, 0.12, 3.5, 0, 0, 0.357)
  }
  for (let y of [0.51, 3.77]) b(white, -3, y, 3.71, 57.22, 0.19, 0.187)
  b(iron, -3, 1.82, 3.87, 6.49, 3.64, 0.233)
  b(cream, -3, 3.96, 4.22, 8.974, 0.479, 3.44)
  for (const s of sides) {
    for (const x of [2.96, 3.69]) column(white, -3 + s * x, 0, 5.31, 0.34, 3.76)
    b(white, -3 + s * 2.14, 4.834, 5.7, 4.81, 0.37, 0.33, 0, -s * 0.343)
    b(iron, -3 + s * 5.28, 1.45, 4.84, 0.76, 2.87, 0.832)
    put(orb, 0x3a6442, -3 + s * 5.28, 2.674, 4.84, 1.35, 1.435, 1.35)
  }
  b(plaque('THE GRAND', '#193830'), -3, 3.339, 5.718, 4.896, 0.67, 0.096)
  put(pole, iron, -3, 33, -1, 0.107, 5.98, 0.107)
  b(0x1a3558, -1.662, 34.83, -1, 2.682, 1.57, 0.058)
  b(0xe3b954, -1.662, 34.83, -0.962, 0.871, 0.53, 0.051)
}
export function metropole({ b, put, window, column, balcony }) {
  const brick = 0x994831,
    red = 0xa85840,
    stone = 0xd79a76
  b(brick, 0, 11.79, -1.74, 83.3, 26.75, 3.17)
  for (let n = -12; n <= 12; n++) {
    const x = n * 3.24
    window(x, 0.229, -0.068, 2.25, 4.03, stone, true)
    for (let i = 0; i < 6; i++) {
      const y = 5.23 + i * 3.404
      window(x, y, -0.084, 1.575, 2.314, cream, i === 3)
      if (!safe) for (const d of sides) b(red, x + 1.139 * d, y + 1, -0.038, 0.221, 2.42, 0.182)
    }
  }
  for (const y of [4.82, 8.2, 11.59, 15.01, 18.39, 21.81, 25.4]) {
    b(stone, 0, y, -0.031, 83.96, 0.245, 0.719)
    b(red, 0, y - 0.25, -0.02, 83.91, 0.198, 0.579)
    if (!mobile) for (let i = -60; i <= 60; i++) b(stone, i * 0.68, y - 0.241, 0.294, 0.137, 0.127, 0.205)
  }
  for (const n of [-12, -5, -2, 2, 5, 12]) {
    const x = n * 3.24,
      z = n === -5 ? 4.54 : n === 12 ? 4.6 : 1.41
    b(red, x, 12.726, z * 0.5 - 1.08, 3.69, 26.72, z + 2.78)
    for (let i = 0; i < 6; i++) {
      const y = 5.21 + i * 3.403
      window(x, y, z + 0.396, 1.68, 2.385, cream, i === 3)
      b(stone, x, y - 0.197, z + 0.392, 3.941, 0.334, 0.639)
    }
    b(stone, x, 26.166, z * 0.5, 4.27, 0.392, z + 1.573)
    put(lantern, slate, x, 26.859, z * 0.5, 5.53, 1.173, z + 3.18, Math.PI / 8)
  }
  b(brick, 30.55, 11.85, 2.54, 16.82, 25.69, 4.557)
  for (let k = 7; k < 12; k++) {
    const x = k * 3.235
    window(x, 0.29, 4.895, 2.35, 3.87, stone, true)
    for (let i = 0; i < 6; i++) window(x, 5.21 + i * 3.403, 4.884, 1.793, 2.365, cream, i === 3)
  }
  for (let i = 0; i < 3; i++) {
    const y = 4.946 + i * 3.403
    for (const [x, z, w] of [
      [-27.6, 0.23, 19.26],
      [0, 1.21, 10.193],
      [27.6, 4.828, 19.3],
    ])
      balcony(x, y, z, w, cream, true)
  }
  for (const s of sides) {
    b(red, s * 9.441, 26.66, -2.57, 10.286, 3.48, 6.26)
    for (let j = -1; j <= 1; j++) window(s * 9.441 + j * 2.675, 25.978, 0.626, 1.69, 1.924)
    b(cream, s * 9.441, 28.421, -2.57, 10.52, 0.189, 6.53)
    b(slate, s * 3.963, 29.036, -2.82, 8.468, 0.46, 6.672, 0, -s * 0.335)
    column(iron, s * 2.88, 0, 4.414, 0.18, 3.893)
  }
  b(glass, 0, 27.378, -1.87, 9.387, 3.425, 4.743)
  b(iron, 0, 2.09, 0.43, 5.735, 4.219, 0.833)
  b(plaque('METROPOLE', '#343030', '#f5ede1'), 0, 4.099, 2.729, 6.38, 0.781, 0.097)
  for (let i = -2; i <= 2; i++) {
    const z = 2.701 + i * 0.918
    for (let k = -6; k <= 6; k++) {
      const a = k * 0.178
      b(cream, Math.sin(a) * 3.267, 2.11 + Math.cos(a) * 2.19, z, 0.603, 0.149, 0.114, 0, -a * 0.89)
    }
  }
}
// The two adjacent event buildings have different silhouettes and window bands.
export function centre({ b, window, put }) {
  const stone = 0xc9c7c0
  b(stone, 0, 8.381, -0.28, 49.739, 18.746, 3.255)
  b(glass, 0, 2.17, 1.481, 49.548, 4.354, 0.197)
  b(glass, 0, 11.84, 1.428, 49.67, 1.95, 0.208)
  b(iron, 0, 16.397, 1.421, 50.432, 2.938, 0.587)
  b(0x905243, 0, 18.32, 0.61, 51.368, 1.734, 2.75)
  for (let i = -11; i <= 11; i++) {
    b(0xe3dfd3, i * 2.128, 7.65, 1.606, 1.969, 6.908, 0.682)
    b(glass, i * 2.128, 7.333, 1.982, 1.262, 3.687, 0.095)
    b(lead, i * 2.128, 2.138, 1.756, 0.078, 4.323, 0.284)
    b(iron, i * 2.128, 11.86, 1.568, 0.091, 1.912, 0.086)
  }
  for (let k = -4; k <= 4; k++) b(stone, k * 5.542, 1.947, 2.089, 0.238, 4.58, 0.713)
  b(iron, -3, 4.548, 2.374, 33.82, 0.451, 1.679)
  b(brandLabel('Brighton Centre', 'BRIGHTON CENTRE', '#1c3545', '#fffdf4', 'bold 76px Georgia', 1024, 124, 9.41), -3, 4.498, 3.231, 12.399, 1.318, 0.157)
  for (let k = 0; k < 3; k++) {
    const a = k * 0.6
    b(stone, 26.68 + Math.sin(a) * 5.44, 9.334, -3 + Math.cos(a) * 4.412, 3.945, 20.73, 1.712, a)
    b(cream, 26.68 + Math.sin(a) * 5.44, 21.17, -3 + Math.cos(a) * 4.412, 3.96, 3.046, 1.732, a)
  }
  for (let i = 0; i < 6; i++) put(pole, iron, -20 + i * 5.71, 0.49, 4.893, 0.153, 0.96, 0.153)
}
export function waterfrontHotel({ b, window }) {
  for (let i = -10; i <= 10; i++) {
    const x = i * 3.426
    b(cream, x, 10.24, 0.23, 3.051, 20.89, 1.04)
    for (let k = 0; k < 5; k++) window(x, 4.265 + k * 3.23, 0.89, 2.384, 2.261, iron)
    b(glass, x, 1.913, 0.876, 2.724, 3.879, 0.597)
  }
  b(0x858477, 0, 3.86, 0.696, 74.83, 0.449, 2.189)
  b(plaque('WATERFRONT'), 0, 3.958, 1.853, 11.48, 1.142, 0.196)
}
