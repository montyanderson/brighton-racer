// Survey frame. Across increases towards the east shops, along towards Komedia.
import { data } from './streets.js'

export const angle = Math.atan2(41.7, 141.8)
export const east = Math.cos(angle),
  north = Math.sin(angle)
export const across = (x, z) => (x + 302.1) * east + (z - 200) * north
export const along = (x, z) => (x + 302.1) * north - (z - 200) * east
export const point = (u, v) => [-302.1 + u * east + v * north, 200 + u * north - v * east]

export const planters = [
  [-3.49, 10],
  [3.55, 17.4],
  [-3.5, 29.7],
  [3.55, 40.4],
]
export const bicycle = [-3.36, 22.3]
export const row = data.shops.filter(
  ([, , , width, , , street, number]) =>
    street === 'Gardner Street' &&
    width &&
    ((+number >= 2 && +number <= 10) || (+number >= 50 && +number <= 56)),
)

// Cut only the surveyed street fronts. Party walls, roofs and the collision
// edges stay intact even when the high-detail group is outside its draw range.
export function insetFront(x, z, dx, dz) {
  if (x < -308 || x > -284 || z < 155 || z > 199) return false
  return row.some(
    ([X, Z, a, w]) =>
      Math.abs(X - x) < 0.4 &&
      Math.abs(Z - z) < 0.4 &&
      Math.abs(dx * Math.sin(a) - dz * Math.cos(a)) < 0.19 &&
      Math.abs(Math.hypot(dx, dz) - w) < 0.75,
  )
}
