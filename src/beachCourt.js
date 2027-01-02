// The full-size court replaced the smaller red pitch at OSM way 96648776.
// Court coordinates use X towards the beach and negative Z towards the
// east hoop, in metres. Both baskets share the same shot dimensions.
const x = -888.1,
  z = 595,
  a = 0.2915,
  c = Math.cos(a),
  s = Math.sin(a)
export const court = { id: 'beachBasketball', x, z, a: a + Math.PI / 2, w: 42, y: -3.772 }
export const postZ = 15.43,
  rimZ = 12.425,
  boardZ = 12.8,
  rimY = 3.05
export const courtPoint = (side, depth) => [x - s * side - c * depth, z + c * side - s * depth]
export const eastHoop = a + Math.PI / 2
export const shootStart = [
  'beach-hoops',
  'Beach basketball',
  ...courtPoint(0.54, -3.9),
  eastHoop,
  'Ten shots · Brighton Beach Court',
]
export const courtVisit = [
  'beach-court',
  'Brighton Beach Court',
  ...courtPoint(-6.82, 5.31),
  a + Math.PI * 0.813,
  'Walk onto the court to play',
]
export function atHoops(p) {
  if (!p || p.y > -2.51 || Math.abs(p.x - x) > 18 || Math.abs(p.z - z) > 14) return false
  return Math.abs((p.z - z) * c - (p.x - x) * s) <= 7.69 && Math.abs((p.z - z) * s + (p.x - x) * c) <= 14.65
}
export const oldBasketball = ([k, X, Z]) => k === 'court' && X === x && Z === z
