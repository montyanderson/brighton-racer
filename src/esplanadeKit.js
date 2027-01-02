import * as T from 'three'
import { paintMark } from './frontage.js'
import { pole, orb, label, cube } from './art.js'
import { cream, iron, sides } from './siteKit.js'
import { safe, mobile } from './device.js'
import { point } from './esplanadePlan.js'
import { wall } from './streets.js'

export const zinc = 0xbcc9c5,
  white = 0xf5f2e8,
  acacia = 0xb27448,
  ink = 0x192327,
  lamp = 0xffce72,
  marigold = 0xed9923
export const glass = new T.MeshStandardMaterial({
  color: 0x709696,
  metalness: 0.31,
  roughness: 0.182,
  transparent: true,
  opacity: 0.332,
  depthWrite: false,
})
export const smoked = new T.MeshStandardMaterial({ color: 0x3c5058, metalness: 0.35, roughness: 0.179 })
export const glow = new T.MeshBasicMaterial({ color: 0xffde8d })

const labels = new Map()
const venues = new Map([
  ['SEA LIFE  •  BRIGHTON', 'Sea Life Centre'],
  ['V O L K S', 'Volks'],
  ['OFF THE HOOK', 'OFF THE HOOK - Fish and Chips'],
  ['LUNA   HUT', 'Luna Hut Sea Lanes'],
  ['LUNA   HUT    /    SAUNA', 'Luna Hut Sea Lanes'],
  ['BRIGHTON  ZIP', 'Brighton Zip Line'],
  ['50 m   /   SEA LANES', 'Sea Lanes'],
  ['BRIGHTON RACECOURSE', 'Brighton Racecourse'],
])
export function board(s, bg = '#1e2630', fg = '#fff7e9', font = 'bold 94px Arial', w = 768) {
  const key = [s, bg, fg, font, w].join()
  if (!labels.has(key)) {
    const material = label(s, bg, fg, font, w, 128)
    const name = venues.get(s)
    if (name) paintMark(name, material.map.image.getContext('2d'), material.map, bg, w / 2, 64, w - 8, 118)
    labels.set(key, material)
  }
  return labels.get(key)
}
export function barrier(site, u, d, U, D, h = 2.12, onlyCars = false) {
  wall(point(site, u, d), point(site, U, D), h, false, 0, onlyCars)
}
export function shell(site, x, z, w, d, h = 3.4) {
  for (const i of sides) {
    barrier(site, x - w / 2, z + (i * d) / 2, x + w / 2, z + (i * d) / 2, h)
    barrier(site, x + (i * w) / 2, z - d / 2, x + (i * w) / 2, z + d / 2, h)
  }
}
export function beam({ put }, col, x, y, z, X, Y, Z, r = 0.064, shape = pole) {
  const ux = X - x,
    uy = Y - y,
    uz = Z - z
  put(
    shape,
    col,
    (X + x) / 2,
    (Y + y) / 2,
    (Z + z) / 2,
    r,
    Math.hypot(ux, uy, uz),
    r,
    -Math.atan2(uz, ux),
    -Math.atan2(Math.hypot(ux, uz), uy),
  )
}
export function rail(f, c, x, z, X, Z, y, h = 1.04, gap = 1.54, panes = false) {
  const count = Math.max(1, Math.round(Math.hypot(X - x, Z - z) / gap))
  const step = (X - x) / count,
    d = (Z - z) / count
  for (let i = 0; i <= count; i++) f.b(c, x + i * step, y + h / 2, z + i * d, 0.071, h, 0.072)
  for (const v of panes ? [0.11, h] : [0.17, 0.53, h])
    beam(f, c, x, y + v, z, X, y + v, Z, v === h ? 0.067 : 0.041, cube)
  if (panes)
    f.b(
      glass,
      (x + X) / 2,
      y + 0.49 * h,
      (z + Z) / 2,
      Math.hypot(X - x, Z - z),
      h * 0.844,
      0.038,
      -Math.atan2(Z - z, X - x),
    )
}
export function picnic(f, x, y, z, c = acacia, a = 0) {
  const { b } = f
  const at = (col, v, h, w, l, d) => b(col, x + Math.sin(a) * v, y + h, z + Math.cos(a) * v, w, l, d, a)
  at(c, 0, 0.749, 1.779, 0.085, 0.695)
  if (!safe) for (const o of [-0.17, 0, 0.17]) at(0x60372a, o, 0.793, 1.765, 0.011, 0.012)
  for (const side of sides) {
    at(c, side * 0.565, 0.421, 1.78, 0.081, 0.311)
    for (const r of sides)
      b(
        ink,
        x + r * 0.607 * Math.cos(a) + side * 0.262 * Math.sin(a),
        y + 0.356,
        z - r * 0.607 * Math.sin(a) + side * 0.262 * Math.cos(a),
        0.079,
        0.805,
        0.08,
        a,
        0,
        -side * 0.477,
      )
  }
  if (!mobile) {
    putCup(f, x, y + 0.801, z, cream)
    putCup(f, x + 0.353 * Math.cos(a), y + 0.801, z - 0.353 * Math.sin(a), lamp)
  }
}
function putCup({ put }, x, y, z, c) {
  put(pole, c, x, y + 0.055, z, 0.079, 0.115, 0.079)
  put(pole, white, x, y + 0.124, z, 0.091, 0.021, 0.091)
}
export function festoon(f, x, z, X, Z, y, drop = 0.51) {
  const n = Math.max(3, Math.round(Math.hypot(x - X, z - Z) / (mobile ? 1.6 : 0.754)))
  let px = x,
    pz = z,
    py = y
  for (let i = 1; i <= n; i++) {
    const t = i / n,
      a = x + (X - x) * t,
      b = z + (Z - z) * t,
      k = y - 4 * drop * t * (1 - t)
    beam(f, ink, px, py, pz, a, k, b, 0.026, cube)
    if (i < n) {
      f.b(iron, a, k - 0.073, b, 0.037, 0.136, 0.037)
      f.put(orb, glow, a, k - 0.185, b, 0.12, 0.157, 0.12)
    }
    px = a
    pz = b
    py = k
  }
}
export function palm(f, x, y, z, h, n = 0) {
  const { put, b } = f
  const r = 0.233 + h * 0.014
  put(pole, 0x79614b, x, y + h / 2, z, r, h, r)
  if (!safe)
    for (let i = 0.21; i < h; i += 0.323) put(pole, 0x56483e, x, y + i, z, r + 0.016, 0.046, r + 0.016)
  put(orb, 0x42462a, x, y + h - 0.074, z, 0.688, 0.714, 0.688)
  const count = safe ? 9 : mobile ? 13 : 21
  for (let i = 0; i < count; i++) {
    const a = 2.4 * i + n * 4.3,
      length = 0.86 + (i % 5) * 0.238
    const s = Math.sin(a),
      c = Math.cos(a),
      v = 0.85 - 1.281 * (i / count),
      tone = [0x395d2b, 0x4d6f2e, 0x5b7737, 0x395029][i % 4]
    beam(f, tone, x, y + h, z, x + s * length * 0.57, y + h + v, z + c * length * 0.57, 0.063, cube)
    b(
      tone,
      x + s * length * 0.714,
      y + h + v - 0.18,
      z + c * length * 0.714,
      0.33,
      0.066,
      length * 0.79,
      a,
      0,
      0.658 - v * 0.82,
    )
    if (!mobile)
      for (const k of sides)
        b(
          tone,
          x + s * length * 0.89 + k * 0.157 * c,
          y + h + v - 0.416,
          z + c * length * 0.89 - k * 0.157 * s,
          0.12,
          0.049,
          length * 0.433,
          a + k * 0.23,
          0,
          0.893 - v * 0.72,
        )
  }
}
