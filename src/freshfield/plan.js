import { edge, storage } from '../centre/plan.js'

// Survey axis of the southern portal. Local v runs down the cutting to
// Stevenson Road. The storage building follows its own skewed frontage.
const a = 0.384
export const portal = edge([936.02, 285.78], [936.02 + Math.cos(a), 285.78 + Math.sin(a)])
export const level = 30.55
export const bay = 21.31
export const exit = 3.45
export const shutterWidth = 4.76
export const clearance = 3.84
export const isStorage = ([x, z]) => x === 912.1 && z === 289

export const storageVisit = [
  'storage',
  'StorageMart',
  ...storage.point(bay, 14.11),
  storage.a,
  'Stevenson Road · Drive through Loading Bay 1',
]
export const tunnelVisit = [
  'cutting',
  'Kemp Town Tunnel',
  ...portal.point(4.13, 15.6),
  portal.a - 0.261,
  'Freshfield · South portal',
]

// The three-metre concrete apron falls to meet the road. Both the
// draped triangles and the tyre sampler use this same vertical offset.
export const lip = 78.72
export const streetEnd = lip + 3
export function rise(x, z) {
  return 0.18 - Math.max(0, Math.min(1, (portal.local(x, z)[1] - lip) / 3)) * 0.172
}
export function yard(x, z) {
  if (x < 849 || x > 948 || z < 253 || z > 379) return false
  const [u, v] = portal.local(x, z)
  return u >= -47 && u <= 7 && v >= 0.41 && v < streetEnd
}
export function yardPlace(x, z, y) {
  if (!yard(x, z) || y > level + 9) return
  const [u, v] = portal.local(x, z)
  if (u > -6 && v < 20) return 'Kemp Town Tunnel'
  if (v < 74) return y > level + 6 ? 'Freshfield · Roof' : 'Freshfield Industrial Estate'
}
export function storageCeiling(x, z, y) {
  if (y > level + clearance || x < 865 || x > 937 || z < 278 || z > 357) return
  const [u, v] = storage.local(x, z)
  if (v > 6.4 || v < -55.5) return
  if (v > 0 ? u < -0.1 || u > storage.width + 0.1 : u < -10.2 || u > 30) return
  if (v > -7.08 && v < 0 && u > 7.5 && u < 17.55) return level + 2.84
  return level + (Math.abs(v) < 1.8 ? clearance : 4.29)
}
