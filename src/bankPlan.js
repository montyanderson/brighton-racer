import { parkLocal } from './deckPlan.js'
// Southern apron and the temporary cofferdam by the West Breakwater.
// EA first-return raster TQ3000, expressed in the parking survey frame.
// A playable slope replaces a short section of the wall near the gym.
export const bankY = -5.653
export const bank = [
  [8.9, 150.17],
  [67.11, 150.17],
  [67.11, 162.86],
  [79.98, 162.86],
  [79.98, 150.17],
  [248.39, 150.17],
  [248.37, 161.72],
  [222.83, 163.07],
  [171, 162.41],
  [104, 161.4],
  [82.84, 161.15],
  [78.11, 166.44],
  [77.98, 252],
  [77.54, 282.42],
  [75.81, 286.33],
  [53.29, 303.34],
  [46.97, 306.71],
  [41.21, 298.76],
  [46.85, 296.08],
  [68.7, 279.34],
  [69.16, 193.65],
  [69.09, 183.39],
  [60.43, 181.7],
  [35.12, 183.25],
  [10.3, 192.6],
  [8.4, 183.7],
]
export const rampFloor = -7.294,
  rampStart = 149.53,
  rampEnd = 162.86
export function bankHeight(u, v) {
  if (u < 8 || v < 149.53 || u > 248.4 || v > 306.72) return
  if (u >= 67.11 && u <= 79.98 && v <= rampEnd)
    return rampFloor + ((bankY - rampFloor) * (v - rampStart)) / (rampEnd - rampStart)
  let inside = false
  for (let i = 0, j = bank.length - 1; i < bank.length; j = i++) {
    const [a, b] = bank[i],
      [c, d] = bank[j]
    if (v >= b !== v >= d && u < a + ((v - b) * (c - a)) / (d - b)) inside = !inside
  }
  if (inside) return bankY
}
export function westBankHeight(x, z) {
  if (x < 1933 || x > 2200 || z < 1578 || z > 1747) return
  return bankHeight(...parkLocal(x, z))
}
export function gradeBank(xs, zs, h) {
  for (let j = 0; j < zs.length; j++) {
    const z = zs[j]
    if (z < 1557 || z > 1788) continue
    for (let i = 0; i < xs.length; i++) {
      const x = xs[i]
      if (x < 1924 || x > 2218) continue
      const [u, v] = parkLocal(x, z)
      if (u < 5.4 || u > 245 || v < 128) continue
      const k = j * xs.length + i
      if (v <= 159) h[k] = -7.5
      else if (v <= 167 && u < 85) h[k] = -7.57
      else if (v > 166 && v < 306 && u < 233 && u > 14) h[k] = Math.min(h[k], -10.24)
    }
  }
}
