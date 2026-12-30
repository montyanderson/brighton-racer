// Select from the same model IDs used by the garage and multiplayer.
// Keep rare cars discoverable without filling each street with racing cars.
const common = [
  0, 2, 9, 10, 15, 7, 19, 21, 22, 2, 9, 12, 5, 39, 0, 9, 37, 36, 7, 2, 22, 10, 25, 39, 7, 15, 9, 0, 27, 10, 2,
  9, 12, 14, 16, 9, 36, 22, 39, 20,
]
const scarce = [3, 4, 6, 8, 11, 17, 18, 20, 24, 26, 28, 30, 31, 32, 34]
export function mixedCar(seed) {
  const h = Math.imul(seed + 163, 2654435761) >>> 0
  return h % 19 === 0 ? scarce[(h >>> 10) % scarce.length] : common[(h >>> 8) % common.length]
}
export const colours = [
  0x34383e, 0xf0ede6, 0xa9b0bb, 0x88212d, 0x687988, 0x293c61, 0x161c21, 0xced3d8, 0x1b5961, 0xbb4831,
  0x163627, 0x61677a, 0x172739, 0xeeede3, 0x808686, 0x173e83, 0,
]

export function streetCar(index) {
  const k = (index * 99 + 17) % 251
  if (k < 5) return [29, 33, 35, 17, 24][k]
  if (k < 28) return [1, 13, 23, 38][k % 4]
  if (k < 45) return [5, 16, 8, 5][k % 4]
  if (k < 72) return [4, 3, 6, 27, 32, 34, 11, 26, 31, 18, 30, 28, 19, 25, 20][k % 15]
  return mixedCar(index)
}

export function roadTint(index, i) {
  if (
    ![0, 2, 3, 4, 5, 6, 7, 9, 10, 12, 14, 15, 16, 18, 19, 20, 21, 22, 27, 30, 32, 34, 36, 37, 39].includes(i)
  )
    return 0
  const seed = Math.imul(index + 31, 2654435761) >>> 0
  return colours[(seed >>> 12) % colours.length]
}
