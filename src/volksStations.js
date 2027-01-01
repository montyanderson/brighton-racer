import { brandLabel } from './frontage.js'
import { pole, orb } from './art.js'
import { cream, iron, sides, drum } from './siteKit.js'
import { safe, mobile } from './device.js'
import * as T from 'three'

const coal = 0x23252b,
  cladding = 0x35353d,
  wine = 0x761c2a,
  umber = 0x986045,
  sea = 0x236462,
  brass = 0xc3974d
const pane = new T.MeshStandardMaterial({ color: 0x2d4c59, roughness: 0.23, metalness: 0.44 })
const board = new Map()
function sign(text, dark = '#22242a', light = '#fbf5e3') {
  if (!board.has(text))
    board.set(text, brandLabel(text, text, dark, light, 'bold 71px Georgia', mobile ? 512 : 1024, 140, 8.53))
  return board.get(text)
}
function gable({ b }, x, z, w, d, h, pitch, c) {
  const r = d * 0.5
  const rise = pitch * r,
    angle = Math.atan(pitch)
  for (const s of sides) {
    b(c, x, h + rise * 0.5, z + r * 0.5 * s, w + 0.36, 0.193, Math.hypot(r, rise) + 0.21, 0, 0, s * angle)
    for (let i = 0; i < w; i += safe ? 1.23 : 0.72)
      b(
        0x1f242b,
        x - w * 0.5 + i,
        h + rise * 0.5 + 0.096,
        z + r * 0.5 * s,
        0.044,
        0.071,
        Math.hypot(r, rise) + 0.16,
        0,
        0,
        s * angle,
      )
    for (let i = 0; i < 21; i++)
      b(c, x + s * (w * 0.5 - 0.06), h + (rise * (i + 0.5)) / 21, z, 0.173, rise / 20, d * (1 - i / 21))
  }
}
function platform({ b, put }, x, z, w, d, h) {
  b(0x797471, x, h - 0.57, z, w, 1.12, d)
  b(0xbdb4a2, x, h - 0.06, z, w, 0.128, d)
  for (const side of sides) {
    b(cream, x, h + 0.011, z + side * (d / 2 - 0.08), w, 0.019, 0.156)
    b(0xefbb36, x, h + 0.013, z + side * (d / 2 - 0.275), w, 0.018, 0.046)
  }
  for (let u = -w / 2 + 1; u < w / 2; u += 1.05) b(0x85817b, x + u, h + 0.015, z, 0.014, 0.007, d - 0.34)
}
function bench(art, u, z, y) {
  const { b } = art
  for (const d of sides) b(iron, u + 0.89 * d, y + 0.248, z, 0.068, 0.49, 0.51)
  for (let k = -2; k <= 2; k++) b(umber, u, y + 0.501, z + k * 0.1, 2.23, 0.07, 0.082)
  for (let k = 0; k < 3; k++) b(umber, u, y + 0.69 + k * 0.125, z + 0.219 + k * 0.024, 2.23, 0.1, 0.07)
  for (const d of sides) b(iron, u + 0.89 * d, y + 0.748, z + 0.289, 0.062, 0.6, 0.064, 0, 0, 0.14)
}
function crossing(art, u, z) {
  const { b, put } = art
  for (const s of sides) {
    put(pole, 0xf4e7cc, u + s * 2.9, 1.34, z, 0.155, 2.86, 0.155)
    b(iron, u + s * 2.9, 2.55, z, 0.524, 0.37, 0.275)
    for (const i of sides) put(orb, 0xcb2c32, u + s * 2.9 + i * 0.1, 2.56, z - 0.144, 0.16, 0.16, 0.16)
    for (let k = 0; k < 7; k++)
      b(k % 2 ? cream : wine, u + s * (2.71 - k * 0.36), 1.1, z, 0.369, 0.105, 0.084)
  }
}
export function aquarium(art) {
  const { b, put } = art
  for (const side of sides) {
    const w = side < 0 ? 15.92 : 13.76,
      z = side * 2.292,
      x = side < 0 ? -0.49 : -0.45
    b(coal, x, 1.39, z, w, 5, 4.47)
    gable(art, x, z, w, 4.52, 3.86, 0.943, side < 0 ? coal : 0xada9a2)
    for (let k = 0; k < w; k += mobile ? 0.317 : 0.126)
      b(cladding, x + k - w * 0.5, 1.88, z + side * 2.237, 0.026, 3.93, 0.053)
    for (let k = 0; k < 5; k++) {
      const u = x - 5.65 + k * 2.73
      b(pane, u, 1.58, z + side * 2.29, 2.28, 2.88, 0.11)
      b(coal, u, 1.59, z + side * 2.365, 0.092, 3.01, 0.05)
      b(0x58626b, u, 2.59, z + side * 2.368, 2.31, 0.068, 0.044)
    }
    for (const s of sides) {
      b(sign('Volk’s Electric Railway'), x, 3.38, z + s * 2.373, 8.62, 1.01, 0.096, s < 0 ? Math.PI : 0)
    }
    for (let n = 0; n < 3; n++)
      b(
        sign(['Volk’s', 'Electric', 'Railway'][n]),
        x + w / 2 + 0.079,
        3.42 - n * 0.632,
        z,
        2.96,
        0.675,
        0.097,
        Math.PI * 0.5,
      )
  }
  // The eastern platform has a separate cantilevered roof.
  platform(art, 19.38, -2.314, 24.84, 2.84, 0.39)
  for (let j = 0; j < 5; j++) {
    const x = 8.26 + j * 5.6
    put(pole, coal, x, 1.866, -3.32, 0.132, 3.12, 0.132)
    b(coal, x, 3.232, -2.27, 0.11, 0.124, 3.61, 0, 0, 0.057)
  }
  b(coal, 19.68, 3.37, -2.31, 24, 0.192, 3.75, 0, 0, 0.057)
  b(sign('Aquarium', '#252e32'), 17.54, 2.87, -0.52, 5.12, 0.679, 0.078)
  bench(art, 13.04, -3.11, 0.42)
  for (let i = -1; i <= 1; i++) {
    const x = i * 3.23
    put(pole, iron, x, 0.501, -6.04, 0.086, 1.01, 0.086)
    put(drum, cream, x, 1, -6.04, 1.02, 0.08, 1.02)
    for (const s of sides) {
      b(sea, x + s * 0.76, 0.61, -6.04, 0.459, 0.063, 0.524)
      for (const k of sides)
        b(cream, x + s * 0.881, 0.49, -6.04 + k * 0.204, 0.051, 1.01, 0.058, 0, s * 0.091)
      b(sea, x + s * 0.94, 0.982, -6.04, 0.06, 0.217, 0.47)
    }
  }
}
export function halfway(art) {
  const { b, put } = art
  platform(art, 0, 0, 28.79, 2.41, 0.375)
  for (const i of [-1, 1]) {
    const x = i * 10.92
    for (const s of sides) put(pole, wine, x + s * 1.033, 1.486, 0, 0.088, 2.287, 0.088)
    for (const side of sides)
      b(sign('Halfway', '#691e28'), x, 2.459, 0.031 * side, 2.236, 0.498, 0.062, side < 0 ? Math.PI : 0)
    for (const side of sides) b(cream, x, 2.734, side * 0.041, 2.44, 0.05, 0.108)
  }
  bench(art, 6.71, -0.19, 0.38)
  bench(art, -6.71, -0.19, 0.38)
}
export function workshop(art) {
  const { b } = art
  // A pair of open doors straddles the through track.
  for (const s of sides) {
    const z = s * 5.46
    gable(art, 0, z, 19.04, 10.92, 4.63, 0.41, 0xa7a6a1)
    b(0x969898, 0, 2, s * 10.94, 19.21, 5.27, 0.19)
    for (let k = -4; k <= 4; k++) {
      b(pane, k * 2.09, 3.549, s * 11.03, 1.767, 1.235, 0.078)
      b(cream, k * 2.09, 3.504, s * 11.085, 0.067, 1.251, 0.052)
    }
  }
  for (const s of sides) {
    const u = s * 9.49
    b(0x979b9b, u, 4.33, 0, 0.29, 0.59, 21.88)
    b(0x959494, u, 1.68, 7.97, 0.31, 5.21, 5.85)
    for (const z of [-10.83, -7.32, -3.92, -0.69, 5.02, 10.83]) b(0x565758, u, 2, z, 0.27, 5.27, 0.263)
    for (const z of [-9.1, -5.61, -2.23])
      for (let i = 0; i < 14; i++) b(i % 2 ? 0x807d78 : 0x89867f, u, 0.148 + i * 0.282, z, 0.061, 0.293, 3.1)
    b(
      sign('VOLK’S   •   WORKSHOP', '#293841'),
      u + s * 0.19,
      4.27,
      2.16,
      5.44,
      0.59,
      0.082,
      (s * Math.PI) / 2,
    )
  }
  for (let u = -9; u < 10; u += 3) {
    b(0x343639, u, 4.398, 0, 0.157, 0.256, 21.74)
    b(cream, u, 4.229, 1.61, 0.09, 0.103, 2.81)
  }
}
export function blackrock(art) {
  const { b, put } = art
  const pale = 0xdcd7b6
  b(pale, 0, 1.2, 0, 34.41, 4.76, 4.78)
  b(0x6c6962, 0, 3.681, 0, 34.47, 0.228, 4.83)
  for (let i = -2; i <= 2; i++) {
    const x = i * 6.78
    for (const side of sides) {
      const z = side * 2.43
      b(i === 2 ? 0x466555 : pane, x, 1.49, z, 2.017, 2.948, 0.14)
      for (const s of sides) {
        b(cream, x + s * 1.11, 1.62, z, 0.174, 2.984, 0.232)
        const u = x + s * 3.005
        b(0xf1e9ca, u, 1.48, z, 0.536, 3.99, 0.33)
        for (const y of [0.22, 2.91, 3.21]) b(pale, u, y, z, 0.67, 0.135, 0.457)
      }
      for (const j of [-1, 0, 1]) b(cream, x + j * 0.558, 1.634, z + side * 0.098, 0.048, 2.57, 0.076)
      b(cream, x, 2.34, z + side * 0.116, 2.063, 0.058, 0.09)
    }
    for (const y of [3.47, 3.71, 4.25, 4.41]) b(cream, x, y, 0, 6.95, 0.095, 5.29)
    b(pale, x, 3.957, 0, 6.92, 0.627, 5.02)
  }
  for (const side of sides) {
    for (let i = -2; i <= 2; i++) b(0xcfcaa8, side * 17.241, 1.8, i * 0.88, 0.181, 3.49, 0.068)
    b(sign('Black Rock Station', '#234353'), side * 17.35, 2.882, 0, 3.96, 0.62, 0.116, (side * Math.PI) / 2)
    b(
      sign('Black Rock Station', '#234353'),
      0.425,
      3.934,
      side * 2.62,
      5.94,
      0.644,
      0.099,
      side < 0 ? Math.PI : 0,
    )
  }
  platform(art, 0.23, -4.31, 32, 3.787, 0.332)
  crossing(art, -19.43, -4.81)
  for (let x = -12; x <= 12; x += 8) bench(art, x, -2.916, 0.342)
}
