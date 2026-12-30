const a = 0.092,
  c = Math.cos(a),
  s = Math.sin(a)
export const pierPoint = (u, v) => [-68 + c * u - s * v, 787.5 + s * u + c * v]
// Approach coordinates on the deck. The painted structures use measured
// attraction footprints where mapped. Offset the entries into the aisles.
const west = -Math.PI / 2,
  east = Math.PI / 2
const stations = [
  ['coaster', 'Crazy Mouse', 0, 486.37, Math.PI],
  ['carousel', 'Gallopers', -10.3, 381, west],
  ['tower', 'i220', 15.34, 438.7, Math.PI],
  ['slide', 'Helter Skelter', -34.36, 403, west],
  ['air-race', 'Air Race', 16.61, 390.9, east],
  ['dodgems', 'Dodgems', -3.51, 468.63, west],
  ['cups', 'Cup ’n’ Saucer', -12.7, 396.6, west],
  ['galaxia', 'Galaxia', -13.08, 414.2, west],
  ['waltzers', 'Waltzers', -25.77, 485.3, west],
  ['twister', 'Twister', 11.99, 456.54, Math.PI],
  ['wild-river', 'Wild River', 19.51, 453.57, east],
  ['pirate', 'Pirate Boat', -25.71, 455.75, west],
  ['sky-surge', 'Sky Surge', -11.86, 432.5, west],
]
export const fairStops = stations.map(([id, name, u, z, angle]) => [
  id,
  name,
  ...pierPoint(u, z),
  angle + 0.092,
  id === 'dodgems' ? 'Palace Pier · Drive a bumper car' : 'Palace Pier · Board the ride',
])
