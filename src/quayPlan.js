import { parkLocal } from './deckPlan.js'

// The two apartment buildings flanking the square on the Boardwalk.
// OSM outlines in the same local frame as the parking and leisure surveys.
export const sirius = [
  [282.2, 106.7],
  [268.8, 106.4],
  [269.4, 137.8],
  [265.2, 137.8],
  [263.8, 192.3],
  [265.3, 192.2],
  [265.3, 193.1],
  [285.9, 190.8],
  [288.1, 189.6],
  [288.9, 187.2],
  [287, 175.1],
  [281.6, 153.6],
  [283.1, 151.4],
  [289.5, 149.6],
  [291, 147.2],
  [290, 132.3],
  [284.7, 112.8],
]
export const orion = [
  [261.1, 204.9],
  [261.8, 248.1],
  [261.3, 252.9],
  [270.5, 255.7],
  [279.4, 256.2],
  [284.1, 249.1],
  [287.9, 240.2],
  [289.2, 206.2],
]

// Two separate climbs. The long service road meets the square from the
// coach park. The seaward approach passes the pub before joining the shops.
export const pavement = -2.86
export const quays = [
  [282, 298.8, 68, 90, -6.88, -4.55],
  [263.5, 298.8, 90, 106, -4.55, pavement],
  [263.5, 298.8, 106, 258, pavement, pavement],
  [248.41, 263.5, 124, 198, -7.29, pavement],
  [248.41, 263.5, 198, 252, pavement, pavement],
  [263.5, 292, 258, 261, pavement, pavement],
  [298.8, 305.84, 213.3, 233.7, pavement, pavement],
]
export function boardHeight(x, z) {
  if (x < 2160 || x > 2277 || z < 1565 || z > 1770) return
  const [u, v] = parkLocal(x, z)
  for (const [left, right, a, b, base, top] of quays)
    if (u >= left && u <= right && v >= a && v <= b) return base + ((top - base) * (v - a)) / (b - a)
}

export function gradeQuay(xs, zs, h) {
  for (let j = 0; j < zs.length; j++) {
    if (zs[j] < 1564 || zs[j] > 1789) continue
    for (let i = 0; i < xs.length; i++) {
      if (xs[i] < 2156 || xs[i] > 2294) continue
      const [u, v] = parkLocal(xs[i], zs[j])
      if (u < 237 || u > 314 || v < 59 || v > 272) continue
      const k = j * xs.length + i
      if (u < 266 && v <= 155) h[k] = -7.5
      else if (v < 92 && u > 280 && u < 301) h[k] = -7.11
      else if (v > 93 && (u > 288 || v > 237 || (u < 260 && v > 170))) h[k] = Math.min(h[k], -10.65)
      else if (v >= 91) h[k] = Math.min(h[k], -5.48)
    }
  }
}
