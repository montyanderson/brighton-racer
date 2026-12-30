import * as T from 'three'
import { label, scenery, pole, orb, tau } from './art.js'
import { relief } from './grade.js'
import { wall } from './streets.js'
const metal = 0x204845,
  trim = 0xfff0ce,
  gold = 0xc39851
export function waterfront(scene) {
  const { b, put, finish } = scenery(scene)
  // King's Road bandstand. The open octagon faces the promenade.
  const x = -1358.87,
    z = 434.13,
    y = relief(x, z),
    R = 6.32
  const drum = new T.CylinderGeometry(0.5, 0.5, 1, 8)
  const cap = new T.CylinderGeometry(0.09, 0.5, 1, 8)
  const rotation = Math.PI / 8 - 0.255
  put(drum, trim, x, y - 0.48, z, R * 2, 0.98, R * 2, rotation)
  put(drum, 0x795c4e, x, y + 0.086, z, R * 2, 0.14, R * 2, rotation)
  put(cap, 0x425c58, x, y + 5.7, z, 14.47, 3.06, 14.47, rotation)
  put(drum, metal, x, y + 7.41, z, 2.69, 0.58, 2.69, rotation)
  put(cap, 0x284a4a, x, y + 8.22, z, 3.44, 1.19, 3.44, rotation)
  put(pole, metal, x, y + 9.32, z, 0.082, 1.77, 0.082)
  put(orb, gold, x, y + 10.19, z, 0.31, 0.31, 0.31)
  for (let j = 0; j < 8; j++) {
    const a = (j * tau) / 8 + 0.255,
      c = Math.cos(a),
      s = Math.sin(a)
    const pt = (u, v) => [x + c * u - s * v, z + s * u + c * v]
    const add = (color, u, H, v, w, h, d, roll = 0) => {
      const [X, Z] = pt(u, v)
      b(color, X, y + H, Z, w, h, d, -a, roll)
    }
    const [X, Z] = pt(-2.42, 5.84)
    put(pole, metal, X, y + 2.18, Z, 0.184, 4.18, 0.184)
    for (const h of [0.42, 0.78, 3.18, 3.61, 4.09]) put(pole, trim, X, y + h, Z, 0.324, 0.106, 0.324)
    add(metal, 0, 4.14, 5.84, 4.99, 0.26, 0.41)
    add(trim, 0, 4.17, 5.84, 5.08, 0.05, 0.46)
    for (let t = -9; t <= 9; t++) {
      const u = t * 0.25
      add(trim, u, 3.92, 5.84, 0.138, 0.29, 0.116)
      add(metal, u, 3.77 - 0.13 * u * u, 5.84, 0.295, 0.09, 0.12, -Math.atan(0.26 * u))
    }
    if (j !== 4 && j !== 0) {
      wall(pt(-2.42, 5.84), pt(2.42, 5.84), 1.25)
      for (const h of [0.32, 1.16]) add(metal, 0, h, 5.84, 4.84, 0.072, 0.084)
      for (let i = -12; i <= 12; i++) add(i % 4 ? metal : trim, i * 0.187, 0.73, 5.84, 0.046, 0.83, 0.047)
    }
  }
  // Food counters on the two existing outlines facing the pier gate.
  for (const [[x, z], [X, Z], name, tone] of [
    [[-79.5, 780.3], [-79.4, 775.8], 'FISH & CHIPS', 0x235578],
    [[-79.4, 775.8], [-79.3, 771], 'DONUT FACTORY', 0xa33438],
    [[-53.7, 773.4], [-54.2, 777.2], 'ICE CREAM', 0x267e85],
    [[-54.2, 777.2], [-55.6, 782], 'CRÊPES', 0x8f2940],
    [[-55.6, 782], [-58.2, 784.8], 'HOT DOGS', 0x204669],
  ]) {
    const w = Math.hypot(X - x, Z - z),
      c = (X - x) / w,
      s = (Z - z) / w,
      a = Math.atan2(s, c)
    const y = relief((x + X) / 2, (z + Z) / 2)
    const add = (col, u, h, v, W, H, D, tilt = 0) =>
      b(col, (x + X) / 2 + c * u - s * v, y + h, (z + Z) / 2 + s * u + c * v, W, H, D, -a, 0, tilt)
    add(tone, 0, 1.15, 0.069, w, 2.57, 0.18)
    add(0x283940, 0, 1.62, 0.186, w - 0.3, 1.29, 0.079)
    add(trim, 0, 1.01, 0.37, w, 0.126, 0.71)
    add(tone, 0, 2.9, 0.106, w, 0.843, 0.27)
    add(label(name, '#172c40', '#fff7d4', 'bold 55px Georgia'), 0, 2.94, 0.262, w - 0.23, 0.56, 0.061)
    for (let k = -5; k <= 5; k++) {
      add(k % 2 ? trim : tone, (k * w) / 11, 2.36, 0.68, w / 11 + 0.003, 0.082, 1.26, 0.256)
      add(k % 2 ? trim : tone, (k * w) / 11, 2.103, 1.268, w / 11 + 0.003, 0.221, 0.05)
      add(k % 2 ? 0xe9a142 : 0xbd3836, k * 0.19, 1.21, 0.32, 0.13, 0.276, 0.16)
    }
    for (let side of [-1, 1]) add(trim, side * (w / 2 - 0.062), 1.64, 0.183, 0.104, 3.37, 0.21)
  }
  finish()
}
