import { locatePier, deckLevel } from './palacePlan.js'
import { pierPoint } from './pierPlan.js'
// Palm Court and Victoria's, OSM 96679350. Stationing begins at the
// pier entrance clock. Follow the bends at the corners of the transept.
export const palmOutline = [
  [-12.7, 277.45],
  [-12.24, 277.44],
  [-9.21, 277.38],
  [-7.09, 274.86],
  [-7.08, 264.62],
  [-1.76, 264.63],
  [3.61, 264.63],
  [3.59, 275.14],
  [5.67, 277.15],
  [9.32, 277.09],
  [9.63, 296.43],
  [5.37, 296.49],
  [3.57, 298.4],
  [3.55, 305.4],
  [3.55, 311.44],
  [-7.14, 311.43],
  [-7.13, 305.61],
  [-7.13, 298.28],
  [-7.94, 297.57],
  [-8.92, 296.72],
  [-12.4, 296.78],
  [-12.7, 277.45],
]
export const roomCentre = -1.753
export const restaurant = [
  'palm-court',
  'Palm Court',
  ...pierPoint(roomCentre, 258.1),
  Math.PI + 0.092,
  'Palace Pier · Fish & chips under the dome',
]
export const bar = [
  'victorias',
  'Victoria’s Bar',
  ...pierPoint(-1.71, 316.69),
  0.092,
  'Palace Pier · Take a break on the terrace',
]
export function underGlass(x, z, y) {
  if (z < 1040 || z > 1106 || x < -114 || x > -74 || y > deckLevel + 2 || y < deckLevel - 1) return null
  const [u, v] = locatePier(x, z)
  const a = Math.abs(u - roomCentre)
  if (v < 261.21 || v > 314.067) return null
  if ((v < 266 || v > 309) && a < 5.413) return deckLevel + 2.979
  if (a < (v > 276.48 && v < 297.409 ? 11.517 : 5.714)) return deckLevel + 3.994
  return null
}
export function palmMenu(p) {
  if (!underGlass(p.x, p.z, p.y)) return null
  const [u, v] = locatePier(p.x, p.z)
  if (v > 304.08 && v < 311.487 && u > -6.723 && u < 0.429) return 'lemonade'
  if (v >= 268.056 && v < 293.662 && Math.abs(u - roomCentre) < 4.64) return 'cod'
  return null
}
