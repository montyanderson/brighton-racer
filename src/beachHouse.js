import * as T from 'three'
import { pole, orb } from './art.js'
import { mobile, safe } from './device.js'
import { sides, drum, iron, cream } from './siteKit.js'
import { ink, board, acacia, white, zinc, glass, smoked, glow, rail } from './esplanadeKit.js'
const chalk = 0xfff9e9,
  eave = 0x817f76,
  frame = 0x313734
const brolly = new T.ConeGeometry(0.5, 1, mobile ? 10 : 18)
const bush = new T.IcosahedronGeometry(0.5, 0)
function pots({ b, put }, u, y, z, length) {
  b(0x905937, u, y + 0.243, z, length, 0.53, 0.56)
  b(0xc58561, u, y + 0.469, z, length + 0.041, 0.064, 0.622)
  const n = Math.ceil(length / (safe ? 1.12 : 0.54))
  for (let i = 0; i < n; i++) {
    const a = u + ((i + 0.5) / n - 0.5) * length
    put(
      bush,
      [0x416137, 0x6c733a, 0x476338][i % 3],
      a,
      y + 0.771,
      z + 0.064 * Math.sin(i * 4),
      1.045,
      0.891,
      0.798,
    )
    if (!mobile)
      for (const s of sides)
        put(bush, i % 3 ? 0xf5c8b3 : cream, a + 0.143 * s, y + 1.037, z + 0.134 * s, 0.169, 0.19, 0.168)
  }
}
function table(f, u, y, z, n) {
  const { b, put } = f
  put(pole, frame, u, y + 0.356, z, 0.092, 0.712, 0.092)
  put(pole, acacia, u, y + 0.724, z, 1.12, 0.08, 1.12)
  for (const s of sides) {
    const x = u + 0.865 * s
    b(acacia, x, y + 0.269, z, 0.395, 0.529, 0.577)
    b(0xd7bd99, x, y + 0.532, z, 0.566, 0.116, 0.61)
    b(0xd1b28b, x + s * 0.274, y + 0.752, z, 0.111, 0.621, 0.582)
    if (!mobile) put(pole, white, u + 0.324 * s, y + 0.783, z, 0.296, 0.041, 0.296)
  }
  if (!n) return
  put(pole, eave, u, y + 1.364, z, 0.041, 2.731, 0.04)
  put(brolly, chalk, u, y + 2.757, z, 3.36, 0.669, 3.36)
  put(pole, frame, u, y + 2.416, z, 3.332, 0.073, 3.332)
  const count = safe ? 0 : mobile ? 13 : 24
  for (let k = 0; k < count; k++) {
    const a = (k * 6.283) / count
    put(bush, chalk, u + 1.606 * Math.cos(a), y + 2.366, z + 1.606 * Math.sin(a), 0.357, 0.326, 0.362)
  }
}
function storey(f, start, end, front, back, y, height, side) {
  const { b, put } = f
  const w = end - start,
    d = front - back,
    x = (start + end) / 2,
    z = (front + back) / 2
  b(chalk, x, y + height / 2, z, w, height, d)
  b(eave, x, y + height - 0.08, z, w + 1, 0.133, d + 1.16)
  b(white, x, y + height + 0.04, z, w + 1.14, 0.174, d + 1.325)
  b(0xbdaa99, x, y + height + 0.158, z, w, 0.089, d)
  const count = Math.round(w / 4.427)
  for (let j = 0; j < count; j++) {
    const u = start + ((j + 0.5) * w) / count
    b(frame, u, y + 1.431, front, 3.24, 2.846, 0.173)
    b(smoked, u, y + 1.425, front + 0.097, 3.055, 2.662, 0.082)
    for (const s of sides) b(frame, u + 0.478 * s, y + 1.442, front + 0.158, 0.073, 2.803, 0.061)
    b(ink, u, y + 2.339, front + 0.155, 3.2, 0.081, 0.079)
    if (!safe) {
      b(zinc, u + 1.973, y + 2.091, front + 0.111, 0.107, 0.766, 0.152)
      b(glow, u + 1.977, y + 2.138, front + 0.134, 0.11, 0.538, 0.149)
    }
    for (const left of sides) b(smoked, u + 0.752 * left, y + 1.498, back - 0.071, 1.262, 1.717, 0.16)
  }
  if (!side) return
  const k = side < 0 ? start : end,
    r = d * 0.5
  put(drum, chalk, k, y + height * 0.5, z, d, height, d)
  for (let i = 0; i < 9; i++) {
    const a = (side * (i + 0.5) * Math.PI) / 9
    const u = k + Math.sin(a) * r,
      v = z + Math.cos(a) * r
    b(smoked, u, y + 1.543, v, d * 0.128, 2.663, 0.206, a)
    b(frame, u, y + 2.299, v, d * 0.132, 0.068, 0.231, a)
  }
  put(drum, white, k, y + height + 0.041, z, d + 1.411, 0.152, d + 1.411)
  put(drum, eave, k, y + height + 0.158, z, d + 0.476, 0.085, d + 0.476)
}
export function beachHouse(f, top) {
  const { b, put } = f
  // Two terraces, a central break above the lower level, and the pair
  // of rounded return windows at opposite ends of the upper pavilions.
  storey(f, 1.34, 92.61, -4.01, -22.28, top, 3.937, 0)
  storey(f, 94.41, 112.64, -8.823, -16.985, top, 3.234, 0)
  const up = top + 4.143
  storey(f, 7.911, 39.48, -11.09, -21.65, up, 3.433, -1)
  storey(f, 53.08, 85.64, -11.09, -21.65, up, 3.431, 1)
  for (const [a, d] of [
    [8.29, 38.76],
    [53.788, 85.525],
  ]) {
    for (let i = a; i < d; i += 1.248) b(0xbc7654, i, up + 3.716, -16.22, 1.2, 0.077, 9.727)
  }
  for (const x of [9.82, 20.01, 30.2, 62.68, 72.87, 83.06]) {
    pots(f, x, top + 0.037, -0.687, 9.697)
    pots(f, x, up + 0.018, -4.525, 9.581)
  }
  rail(f, iron, 1.344, -4.31, 92.552, -4.31, up + 0.03, 1.074, 2.677, true)
  for (let i = 0; i < 21; i++) {
    const u = 3.31 + i * 4.313
    if (i === 9 || i === 10 || i === 11) continue
    table(f, u, top + 0.025, -2.453, i % 3 !== 2)
    if (!safe) table(f, u, up + 0.013, -7.18, i % 4 !== 2)
  }
  for (const s of sides) b(ink, 46.114 + s * 5.504, top + 1.636, -2.662, 0.141, 3.23, 0.166)
  b(0xb7b99d, 46.11, top + 3.16, -3.27, 11.235, 0.151, 1.839, 0, 0, 0.183)
  // Marine Parade steps downhill to the west, exposing a short stretch
  // of the upper entrance and the lower floor on the same elevation.
  storey(f, -48, -22, -9.177, -22.65, top, 3.045, 0)
  for (const [a, v, X, V] of [
    [-54.86, -27.19, -34.68, -31.438],
    [-34.68, -31.438, -11.636, -33.972],
    [-11.636, -33.972, 25.5, -33.547],
    [25.5, -33.547, 40.22, -31.738],
    [40.22, -31.738, 88.91, -23.143],
    [88.91, -23.143, 124.42, -16.18],
  ]) {
    const r = -Math.atan2(V - v, X - a),
      w = Math.hypot(X - a, V - v),
      M = (X + a) * 0.5,
      N = (V + v) * 0.5
    const along = (color, u, y, d, w, h, l) =>
      b(color, M + u * Math.cos(r) + Math.sin(r) * d, y, N + Math.cos(r) * d - u * Math.sin(r), w, h, l, r)
    const ground = a < 25 ? top - 3.211 : top - 1.12
    along(chalk, 0, ground + 1.69, 1.18, w, 3.46, 2.519)
    along(eave, 0, ground + 3.492, 0.93, w + 0.207, 0.166, 3.186)
    along(cream, 0, ground + 3.592, 0.893, w + 0.298, 0.124, 3.354)
    const count = Math.ceil(w / 3.76)
    for (let j = 0; j < count; j++) {
      const x = ((j + 0.5) * w) / count - w * 0.5
      along(smoked, x, ground + 1.613, -0.145, w / count - 0.397, 2.494, 0.172)
      along(frame, x, ground + 1.54, -0.262, 0.084, 2.477, 0.074)
      along(white, x, ground + 2.565, -0.259, w / count - 0.311, 0.059, 0.091)
    }
    if (a > 39 && a < 66)
      along(board('C E C C O N I ’ S', '#213635', '#fff4df'), 5, ground + 2.975, -0.34, 8.19, 0.828, 0.184)
    if (a < 0 && a > -20)
      along(
        board('B R I G H T O N   B E A C H   H O U S E', '#fff5e2', '#332f23', 'bold 74px Georgia', 1024),
        3,
        ground + 2.931,
        -0.34,
        11,
        0.821,
        0.209,
      )
    if (a > 20 && !safe)
      for (const s of sides) {
        const x = M + Math.cos(r) * w * 0.383 * s - 0.76 * Math.sin(r),
          z = N - Math.sin(r) * w * 0.383 * s - 0.76 * Math.cos(r)
        put(orb, 0x50734c, x, ground + 0.809, z, 0.864, 1.22, 0.864)
        put(pole, acacia, x, ground + 0.267, z, 0.657, 0.655, 0.655)
      }
    along(glass, 0, ground + 4.026, -0.112, w, 1.052, 0.071)
  }
}
