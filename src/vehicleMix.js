import { fleet } from '../worker/vehicles.mjs'
// Hard restrictions follow the model even if a slot changes hands.
export const cabId = fleet.indexOf('rank')
const saloonCab = fleet.indexOf('taxi')
export const electricIds = ['electric', 'bubble', 'swift', 'pulse', 'giro', 'flux'].map((type) =>
  fleet.indexOf(type),
)
// Select from the same model IDs used by the garage and multiplayer.
// Keep rare cars discoverable without filling each street with racing cars.
const common = [
  0, 2, 9, 10, 7, 7, 19, 21, 22, 2, 9, 0, 5, 2, 0, 9, 37, 10, 7, 2, 22, 10, 25, 2, 7, 15, 9, 0, 27, 10, 2, 9,
  0, 14, 5, 9, 36, 22, 2, 20,
]
const scarce = [3, 4, 6, 8, 11, 12, 13, 17, 18, 20, 23, 24, 26, 28, 30, 31, 32, 34, 38, 39]
// Avoid dispatching long commercial bodies into tight kerbside bays.
// Use a separate hash slice for variety on parallel rows of parked cars.
const local = [46, 48, 50, 54, 55, 55, 56, 45, 49, 61, 55, 48, 54, 55, 56, 48]
const street = [89, 109, 89, 112, 78, 78, 85, 110, 91, 91, 103, 92, 92, 88, 74, 77]
const visiting = [
  43, 44, 45, 47, 49, 51, 52, 53, 57, 60, 62, 62, 62, 70, 71, 72, 68, 73, 74, 75, 77, 78, 79, 82, 83, 84, 85,
  86, 87, 88, 91, 92, 93, 94, 95, 95, 101, 103, 104, 105, 106, 107, 108, 109, 109, 110, 111, 112, 112, 114,
  117, 118, 119, 120, 122, 123, 124, 125, 128,
]
export function mixedCar(seed) {
  const h = Math.imul(seed + 163, 2654435761) >>> 0
  if (h % 6 === 1) return street[(h >>> 19) & 15]
  if (h % 7 === 3) return local[(h >>> 17) & 15]
  return h % 19 === 0 ? scarce[(h >>> 10) % scarce.length] : common[(h >>> 8) % common.length]
}
export const colours = [
  0x34383e, 0xf0ede6, 0xa9b0bb, 0x88212d, 0x687988, 0x293c61, 0x161c21, 0xced3d8, 0x1b5961, 0xbb4831,
  0x163627, 0x61677a, 0x172739, 0xeeede3, 0x808686, 0x173e83, 0,
]

export function streetCar(index) {
  const k = (index * 99 + 17) % 251
  if (k < 5) return [29, 33, 35, 17, 24][k]
  if (k < 28) return k < 11 ? saloonCab : cabId
  if (k < 34) return [37, 18, 13, 37, 38, 37][k - 28]
  if (k < 45) return [5, 16, 8, 5, 5, 8, 5][k % 7]
  if (k < 72) return [4, 3, 6, 27, 32, 34, 11, 26, 31, 18, 30, 28, 19, 25, 20][k % 15]
  if (k >= 251 - visiting.length) return visiting[k + visiting.length - 251]
  return mixedCar(index)
}

export function roadTint(index, i) {
  if (
    ![
      0, 2, 3, 4, 5, 6, 7, 9, 10, 12, 13, 14, 15, 18, 19, 20, 21, 22, 27, 30, 32, 34, 36, 37, 39, 43, 45, 46,
      49, 50, 51, 52, 53, 54, 55, 56, 70, 71, 72, 73, 74, 75, 77, 78, 82, 83, 84, 85, 86, 87, 88, 89, 91, 92,
      93, 101, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 114, 117, 118, 119, 120, 122, 123, 124, 125,
      128,
    ].includes(i)
  )
    return 0
  const seed = Math.imul(index + 31, 2654435761) >>> 0
  return colours[(seed >>> 12) % colours.length]
}
