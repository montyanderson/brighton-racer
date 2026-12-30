// Metres along the pier from the clock, with +u to the east. The
// surviving pavilion follows OSM 96659794. Heights are relative to the
// deck. The arch profile and rotunda radii come from the 1 m surface grid.
import mariners from './pier.json' with { type: 'json' }
import { pierPoint } from './pierPlan.js'
const c = Math.cos(0.092),
  s = Math.sin(0.092)
export const deckLevel = -2.45
export function locatePier(x, z) {
  const dx = x + 68,
    dz = z - 787.5
  return [c * dx + s * dz, c * dz - s * dx]
}
// Brick paving on the forecourt sits over the final road grid cell.
// Descend gently to meet the boardwalk instead of dropping at the seam.
export const forecourtHeight = (v) => Math.min(0.158, Math.max(0, -0.0395 * v))
export const outline = mariners
  .find((p) => p[1] === 'Brighton Palace Pier Arcade')[2]
  .map((p) => locatePier(...p))
export const centre = -1.023
export const drum = 103.18
export const head = 72.67,
  tail = 158.52
export const insidePalace = (x, z) => {
  if (x < -99 || x > -61 || z < 852 || z > 951) return false
  const [u, v] = locatePier(x, z)
  return (
    v >= head &&
    v <= tail &&
    Math.abs(u - centre) <
      (v > 148.7
        ? 7.7 - 0.3 * (v - 148.7)
        : v > 134.6
          ? 7.65
          : Math.max(8.26, Math.sqrt(Math.max(0, 10.83 ** 2 - (v - drum) ** 2))))
  )
}
export const pierRoof = (x, z, y = deckLevel) => {
  if (x < -100 || x > -54 || z < 781 || z > 952 || y > deckLevel + 2 || y < deckLevel - 1) return null
  const [u, v] = locatePier(x, z)
  if (v > -2.76 && v < 6.29 && Math.abs(u + 0.41) < 10.41) return deckLevel + 3.465
  if (v >= 6.29 && v < 66 && Math.abs(u + 0.573) < (v < 12 ? 3.31 : 2.38)) return deckLevel + 3.282
  if (!insidePalace(x, z)) return null
  return deckLevel + (v > 148 ? 3.47 : v > 134 ? 4.73 : Math.abs(u - centre) < 3.29 ? 5.9 : 4.21)
}
// Counter lines face the forecourt. The angles change where the kiosks
// turn in towards the canopy (OSM 96616435 and 139312798).
export const boothRow = [
  ['Ice Cream', [-12.68, -12.4], [-12.75, -15.43], 'ice'],
  ['Donut Factory', [-12.61, -9.96], [-12.68, -12.4], 'donuts'],
  ['Fish & Chips', [-12.15, -6.11], [-12.61, -9.96], 'fish'],
  ['Seaside Sweets', [-10.03, -3.27], [-12.15, -6.11], 'rock'],
  ['Moo Moo’s', [12.98, -15.38], [12.77, -11.47], 'shake'],
  ['Donuts & Churros', [12.77, -11.47], [12.28, -8.94], 'donuts'],
  ['Crêpes', [12.28, -8.94], [11.82, -6.58], 'waffles'],
  ['Hot Dogs', [11.82, -6.58], [9.54, -3.58], 'dogs'],
]
// Kiosks on the outer platforms either side of the wooden approach.
// The gaps between them and the row down the middle are the two aisles.
export const stands = [
  ['Donuts & Crêpes', -1.14, 28.9, 3.61, 10.99, 'donuts'],
  ['Jewellery Box', -1.18, 40.31, 3.61, 9.61, 'jewels'],
  ['Pier Shellfish Bar', -1.19, 52.26, 3.55, 9.9, 'shellfish'],
  ['Coffee Trader', -1.15, 60.02, 3.56, 5.47, 'coffee'],
  ['Koh Surf', 8.94, 57.92, 3.7, 3.79, 'jewels'],
  ['Donuts & Churros', -1.03, 173.24, 3.49, 15.61, 'donuts'],
  ['Moo Moo’s', -10.61, 187.27, 5.67, 8, 'shake'],
  ['Brighton Rock Shop', -10.59, 195.31, 5.66, 7.88, 'rock'],
  ['Rich and Famous', -10.53, 202.39, 5.63, 5.83, 'jewels'],
  ['Asase', 8.53, 189.49, 5.16, 12.11, 'jewels'],
  ['Hook a Duck', 8.49, 200.69, 5.17, 9.91, 'duck'],
  ['Henna Tattoos', -1.01, 198.8, 3.39, 9.69, 'jewels'],
  ['Jewellery Box', -5.48, 219.1, 2.02, 9.81, 'jewels'],
  ['Rock Shop', -1.04, 325.42, 3.37, 9.6, 'rock'],
  ['Toffee Apples', -1.06, 345.24, 3.37, 8.84, 'sweet'],
  ['Belgian Waffles', -1.07, 353.08, 3.37, 6.42, 'waffles'],
]
export const pierDoor = [
  'clock',
  'Pier clock',
  ...pierPoint(3.964, -21.16),
  Math.PI + 0.092,
  'Drive through the gates',
]
export const arcadeWalk = [
  'palace',
  'Palace of Fun',
  ...pierPoint(centre, 64.29),
  Math.PI + 0.092,
  'Enter the pier arcade',
]
export const hallDrive = [
  'arcade-drive',
  'Arcade drive',
  ...pierPoint(centre, 66.95),
  Math.PI + 0.092,
  'Take the centre aisle under the dome',
]
