import * as T from 'three'
import { mobile, safe } from '../device.js'
import { corners } from './plan.js'
import { arch } from './stonework.js'
import { pane } from './lights.js'
export const limestone = 0xf1e4cc,
  weathered = 0xc0b59e,
  ash = 0xdacdb8,
  shade = 0x787168,
  reveal = 0x61594d,
  lead = 0x484950
export const octagon = new T.CylinderGeometry(0.5, 0.5, 1, 8)
const taper = new T.CylinderGeometry(0.11, 0.5, 1, 8)
const tip = new T.ConeGeometry(0.5, 1, 8)
const half = Math.PI / 2
export function pinnacle(kit, x, y, z, size, h, principal = false) {
  const post = (geo, c, at, height, w) =>
    kit.put(geo, c, x, y + (at + height * 0.5) * h, z, w * size, height * h, w * size)
  post(octagon, ash, 0, 0.38, 0.79)
  post(octagon, weathered, 0.03, 0.043, 0.98)
  post(taper, ash, 0.35, 0.53, 0.84)
  post(tip, weathered, 0.84, 0.16, 0.238)
  for (const i of safe ? [0, 2] : [0, 1, 2, 3, 4]) {
    post(octagon, i % 2 ? weathered : limestone, 0.366 + 0.106 * i, 0.041, 0.9 - 0.143 * i)
  }
  if (principal || !mobile)
    for (let j = 0; j < 4; j++) {
      const c = Math.cos(j * half),
        s = Math.sin(j * half)
      kit.put(
        tip,
        weathered,
        x + size * c * 0.365,
        y + h * 0.379,
        z + size * s * 0.365,
        size * 0.245,
        h * 0.295,
        size * 0.245,
      )
      if (principal && !safe) {
        kit.b(
          shade,
          x + size * c * 0.392,
          y + h * 0.206,
          z + size * s * 0.392,
          size * 0.122,
          h * 0.201,
          size * 0.122,
        )
        for (let k = 0; k < 5; k++) {
          const q = size * (0.414 - 0.069 * k)
          kit.b(
            ash,
            x + c * q,
            y + (0.414 + k * 0.108) * h,
            z + s * q,
            size * 0.158,
            h * 0.039,
            size * 0.162,
            -j * half,
            Math.PI / 4,
          )
        }
      }
    }
}
export function pier(kit, x, z, top, width) {
  const part = (m, y, h, d) => kit.put(octagon, m, x, y, z, d, h, d)
  part(ash, top * 0.5 - 0.3, top + 0.6, width)
  part(weathered, 0.23, 1.1, width * 1.16)
  for (const y of [0.86, 1.04, top * 0.36, top * 0.61, top * 0.838, top - 0.29, top - 0.063])
    part(y === 0.86 ? shade : limestone, y, 0.177, width * 1.083)
  if (!mobile)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      kit.b(
        limestone,
        x + Math.sin(a) * width * 0.48,
        top * 0.535,
        z + Math.cos(a) * width * 0.48,
        0.106,
        top * 0.913,
        0.114,
        a,
      )
    }
}
export function gablets(f, center, y, d, w, count, rise, ornate = true) {
  const step = w / count
  f.slab(shade, center, y - 0.15, d, w, 0.138, 0.42)
  f.slab(limestone, center, y - 0.032, d, w + 0.21, 0.151, 0.58)
  for (let i = 0; i < count; i++) {
    const x = center - w * 0.5 + step * (i + 0.5)
    for (const side of corners) {
      f.diagonal(ash, x + side * step * 0.5, y + 0.196, x, y + rise, d, 0.154, 0.268)
      if (ornate && !mobile) {
        f.diagonal(weathered, x + side * step * 0.24, y + 0.1, x, y + rise * 0.634, d, 0.105, 0.187)
        f.slab(ash, x + side * step * 0.458, y + 0.132, d, 0.114, 0.31, 0.22)
      }
    }
    if (!safe) f.slab(limestone, x, y + rise, d, 0.153, 0.16, 0.285, Math.PI / 4)
  }
}
// Windows are lights with carved stone divisions, not repeated house bays.
export function lancet(f, name, x, y, d, w, h, rise, n, withBand = false, trim = ash) {
  const r = w / 2
  pane(f, name, x, y, d, w, h, rise)
  const halfBar = Math.min(0.127, (w / n) * 0.11)
  for (let i = 1; i < n; i++) {
    const k = (i / n - 0.5) * w
    const extension = rise * (1 - Math.abs(k) / r) * 0.842
    const len = h - rise + extension
    f.slab(trim, x + k, y + len * 0.5, d + 0.055, halfBar, len, 0.158)
  }
  if (withBand) for (const k of [0.4, 0.478]) f.slab(trim, x, y + h * k, d + 0.11, w, 0.093, 0.19)
  f.slab(shade, x, y - 0.13, d + 0.02, w + 0.61, 0.16, 0.19)
  f.slab(trim, x, y - 0.043, d + 0.087, w + 0.58, 0.125, 0.364)
  arch(f, x, y, d + 0.04, r, h - rise, rise, weathered, 0.145, 0.245)
  if (!mobile || w > 3.2)
    arch(f, x, y - 0.09, d + 0.067, r + 0.146, h - rise + 0.09, rise + 0.183, trim, 0.112, 0.325)
  for (const side of corners) {
    f.slab(trim, x + side * (r + 0.192), y + h - rise, d + 0.133, 0.37, 0.231, 0.41)
  }
}
export function doorway(f, x, y, d, w, h, details = true) {
  const cap = w * 0.341
  pane(f, 'door', x, y, d, w, h, cap)
  f.slab(0x361f21, x, y + (h - 0.044) * 0.5, d + 0.025, 0.058, h - 0.044, 0.066)
  arch(f, x, y, d + 0.053, w * 0.5, h - cap, cap, reveal, 0.12, 0.202)
  arch(f, x, y, d + 0.143, w * 0.5 + 0.12, h - cap, cap + 0.159, ash, 0.115, 0.314)
  f.slab(weathered, x, y - 0.089, d + 0.145, w + 0.55, 0.195, 0.584)
  if (details)
    for (const side of corners) {
      f.slab(limestone, x + side * (w * 0.5 + 0.186), y + 0.405, d + 0.2, 0.26, 0.761, 0.32)
      f.slab(limestone, x + side * (w * 0.5 + 0.186), y + h - cap, d + 0.17, 0.287, 0.151, 0.379)
      f.slab(0xd7ac5a, x + side * 0.126, y + 1.124, d + 0.059, 0.047, 0.36, 0.085)
      f.diagonal(ash, x + side * (w * 0.5 + 0.31), y + h - 0.34, x, y + h + 0.877, d + 0.102, 0.132, 0.275)
    }
}
export function gableRoof(kit, cx, z, w, length, eaves, peak, tone = lead) {
  const rise = peak - eaves
  const slope = Math.atan2(rise, w / 2)
  const run = Math.hypot(w / 2, rise)
  for (const s of corners) {
    kit.b(tone, cx + s * w * 0.25, eaves + rise / 2, z, run + 0.03, 0.156, length, 0, -s * slope)
    if (!mobile)
      for (let k = 1; k < length / 1.71; k++)
        kit.b(
          0x5c5d62,
          cx + s * w * 0.25,
          eaves + rise / 2 + 0.077,
          z + length / 2 - k * 1.71,
          run,
          0.045,
          0.039,
          0,
          -s * slope,
        )
  }
  kit.b(0x888883, cx, peak, z, 0.21, 0.155, length + 0.02)
}
