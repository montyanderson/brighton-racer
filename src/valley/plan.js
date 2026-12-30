// Survey coordinates are in metres. Local +z faces the plaza. The church's
// liturgical east end is at the north end of the gardens, towards The Level.
export const peters = {
  id: 'peters',
  ax: 18.1,
  az: -267.3,
  x: 37.57,
  z: -205.8,
  a: 0.039,
  h: 17.45,
  w: 23.5,
  level: true,
  extent: 66,
  tint: 0xd6cfc1,
}
const c = Math.cos(peters.a),
  s = Math.sin(peters.a)
export function onSite(x, z) {
  return [peters.x + c * x - s * z, peters.z + s * x + c * z]
}
export const churchPlot = ([x, z]) => x === peters.ax && z === peters.az
export const roofs = { hall: 8.2, aisle: 11.22, nave: 17.44, chancel: 18.34, parapet: 33.34, finial: 38.35 }
export const corners = [-1, 1]
export const towerHalf = 7.88,
  towerLength = 14.79
export const portal = { width: 5.18, depth: 1.52, spring: 8.74, rise: 3.55 }
export function churchWalls(pts, wall) {
  // Retain the complex vestry and chancel outline. Replace the three
  // solid tower edges with the same recessed entrances as the artwork.
  const start = pts.findIndex(([x, z]) => x === 30.2 && z === -220.9)
  const matched = start >= 0 && pts[start + 3]?.[0] === 46.1
  for (let i = 0; i < pts.length; i++) {
    if (matched && i >= start && i < start + 3) continue
    const a = pts[i],
      b = pts[(i + 1) % pts.length]
    wall(a, b, a[0] < 26 && a[1] < -245 ? roofs.hall : roofs.chancel)
  }
  if (!matched) return
  for (const side of [0, -1, 1]) {
    const half = side ? towerLength / 2 : towerHalf
    const point = (u, d) => (side ? onSite(side * (towerHalf - d), -half - side * u) : onSite(u, -d))
    const w = portal.width / 2,
      back = portal.depth
    const path = [
      [-half, 0],
      [-w, 0],
      [-w, back],
      [w, back],
      [w, 0],
      [half, 0],
    ]
    for (let i = 1; i < path.length; i++) wall(point(...path[i - 1]), point(...path[i]), roofs.nave)
  }
}

// The central event space and the tree strip west of it follow the edges
// of the paths in the Valley Gardens survey. Heights are above local ground.
export const squareOutline = [
  [-12, 7.02],
  [11.19, 7.17],
  [10.91, 50.57],
  [-12.32, 50.42],
]
export const lawn = [
  [-24.66, -40.61],
  [-12.38, -40.4],
  [-12.3, -14.72],
  [-12.01, 7.03],
  [-12.34, 50.52],
  [-18.09, 40.47],
  [-19.23, 26.61],
  [-20.69, -6.24],
]
export function squareHeight(x, z) {
  const u = (x - peters.x) * c + (z - peters.z) * s,
    v = (z - peters.z) * c - (x - peters.x) * s
  if (u < -25 || u > 17 || v < -66 || v > 50.56) return 0
  if (Math.abs(u) < portal.width / 2 && v < 0.92 && v > -portal.depth) return v < -0.27 ? 0.28 : 0.184
  if (
    Math.abs(v + towerLength / 2) < portal.width / 2 &&
    Math.abs(u) > towerHalf - portal.depth &&
    Math.abs(u) < towerHalf + 0.92
  )
    return 0.209
  if (v > 7.08 && u > -12 - 0.007 * (v - 7.08) && u < 11.21 - 0.006 * (v - 7.08)) return 0.159
  return 0
}
export const seats = [
  [-11.19, 13.91],
  [-11.08, 31.15],
  [10.38, 22.74],
  [10.01, 36.04],
]
export const bins = [
  [6.21, 49.41],
  [-12.93, 9.34],
]
export const hoops = [
  [9.39, 46.6],
  [9.43, 45.74],
  [9.48, 44.88],
]
export function squareWalls(wall) {
  for (const [x, z] of seats) wall(onSite(x, z - 1.16), onSite(x, z + 1.16), 0.94)
  for (const [x, z] of bins) wall(onSite(x - 0.31, z), onSite(x + 0.31, z), 1.29)
  for (const [x, z] of hoops) wall(onSite(x - 0.48, z), onSite(x + 0.48, z), 0.95)
}
export function valleyPlace(x, z) {
  if (x < 12 || x > 60 || z < -277 || z > -154) return
  const u = (x - peters.x) * c + (z - peters.z) * s,
    v = (z - peters.z) * c - (x - peters.x) * s
  if (v > 7 && v < 50.6 && u > -12.33 && u < 11.21) return 'St Peter’s Square'
  if (v >= -66 && v <= 7 && u >= (v < -40 ? -22 : -13.3) && u <= 13.3) return 'St Peter’s Church'
}
