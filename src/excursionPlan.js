// Stations sit on either side of the mapped line. The entry points are on
// the platforms, clear of the rails and the doorways of the station buildings.
export const excursions = [
  ['volks', 'Volk’s Electric Railway', 201.27, 808.49, -1.412, 'Aquarium station · Ride to Black Rock'],
  ['halfway', 'Halfway Station', 1015.85, 1074.36, -1.239, 'Volk’s Railway · Passing loop'],
  ['black-rock', 'Black Rock Station', 1712.58, 1297.93, 2.94, 'Volk’s Railway · Ride towards the pier'],
  ['i360', 'Brighton i360', -1081.4, 527.5, 3.463, 'Observation pod · View the city from above'],
]
export const stopsById = new Map(excursions.map((s) => [s[0], s]))
export function excursionAt(p) {
  if (p.z < 500 || p.z > 1340) return
  return excursions.find(([, , x, z]) => Math.abs(x - p.x) < 16 && Math.hypot(x - p.x, z - p.z) < 10.6)
}
export const specialBuildings = new Set([
  '-569.8,280.9',
  '173.1,804.8',
  '1729.3,1308.7',
  '-1113.4,517.7',
  '-1057.7,532.8',
])
export const buildings = [
  ['aquarium', 179.14, 806.51, 0.195, 33],
  ['halfway', 1015.85, 1074.36, 0.332, 39],
  ['workshop', 1076.32, 1093.14, 0.336, 34],
  ['blackrock', 1712.35, 1304.3, 0.387, 44],
  ['tollhouse', -1109.93, 523.47, 0.252, 16],
  ['tollhouse', -1054.13, 538.61, 0.252, 16],
  ['jubilee', -570.51, 278.06, 0.282, 14],
].map(([id, x, z, a, w]) => ({ id, x, z, a, w }))
const platforms = [
  [buildings[0], 19.38, -2.314, 24.84, 2.84, 0.39],
  [buildings[1], 0, 0, 28.79, 2.41, 0.375],
  [buildings[3], 0.23, -4.31, 32, 3.787, 0.332],
]
export function platformHeight(x, z, height) {
  if (x < 181 || x > 1733 || z < 800 || z > 1315) return
  for (const [p, X, Z, w, d, h] of platforms) {
    if (Math.abs(p.x - x) > 36 || Math.abs(p.z - z) > 16) continue
    const s = Math.sin(p.a),
      c = Math.cos(p.a)
    const u = (x - p.x) * c + (z - p.z) * s - X
    const v = (z - p.z) * c - (x - p.x) * s - Z
    if (Math.abs(u) < w / 2 && Math.abs(v) < d / 2) return height(p.x, p.z) + h + 0.02
  }
}
