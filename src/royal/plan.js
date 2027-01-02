// Local metres. +u points along the garden front towards Church Street,
// +v towards the Steine. The mapped east outline includes the terrace.
// Survey returns put the glazed wall several metres behind that line.
export const palace = {
  id: 'pavilion',
  ax: -148.6,
  az: 369.7,
  x: -149,
  z: 424,
  a: -1.128,
  h: 8.46,
  w: 105,
  tint: 0xefe1c8,
  level: true,
  extent: 57,
}
const cos = Math.cos(palace.a),
  sin = Math.sin(palace.a)
export const gardenPoint = (u, v) => [palace.x + u * cos - v * sin, palace.z + v * cos + u * sin]
export const localPoint = (x, z) => [
  (x - palace.x) * cos + (z - palace.z) * sin,
  (z - palace.z) * cos - (x - palace.x) * sin,
]
export const southGate = [-32.05, -33.09]
export const arrival = [-5.66, -26.07]
export const sides = [-1, 1]
export const main = -5.92
export const round = { x: main, z: 5.74, r: 7.94, sweep: 1.34 }
export const east = [-41.08, 29.24]
export const fronts = [-27.43, -15.86, 4.02, 15.59]
export const towers = [-28.17, 13.89, 44.56]
const high = 10.73
export const gatePlot = ([x, z]) => x === -193.9 && z === 435
export const palacePlot = ([x, z]) => x === palace.ax && z === palace.az
export const circle = (x, z, r, a) => [x + r * Math.sin(a), z + r * Math.cos(a)]
export const arc = (x, z, r, sweep, n) =>
  Array.from({ length: n + 1 }, (_, j) => circle(x, z, r, ((j * 2) / n - 1) * sweep))
export const radial = arc(round.x, round.z, round.r, round.sweep, 7)
export const bays = (x, z, w, n) => Array.from({ length: n + 1 }, (_, j) => [x + w * (j / n - 0.5), z])
export const frontRow = (x) => bays(x, 10.78, 16.76, 6)
export const porchColumns = []
for (const [x, z] of [southGate, arrival]) {
  const gate = x === southGate[0]
  const list = []
  for (const i of sides)
    for (const j of sides) {
      if (gate) list.push([x + 2.221 * i, z + 2.218 * j])
      else
        for (const [u, v] of [
          [3.86, 3.38],
          [3.06, 3.38],
          [3.86, 2.58],
        ])
          list.push([x + i * u, z + j * v])
    }
  porchColumns.push(list)
}
// Width, depth and parapet datum shared with the streaming model.
export const wings = [
  [main, 0.21, 52.24, 15.76, 8.1],
  [main, -8.93, 43.45, 5.89, 8.41],
  [main, -13.87, 10.96, 2.35, 11.77],
  [main, -9.93, 10.96, 6.05, 11.77],
  [-16.66, -12.48, 11.17, 2.01, 4.25],
  [5.38, -12.48, 11.09, 2.01, 4.25],
  [-28.35, -13.91, 12.18, 15.86, 8.1],
  [-52.08, 2.54, 4.27, 14.98, 5.18],
  [14.1, -13.73, 6.6, 15.43, 8.91],
  [28.96, -11.94, 25.16, 12.51, 9.24],
  [44.56, -18.5, 8.96, 8.4, 9.24],
  [43.68, -6.41, 6.9, 16.07, 9.28],
  [44.71, 2.75, 8.56, 7.18, 9.16],
  [43.64, 7.67, 9.6, 2.86, 6.93],
]
export const entry = [
  [-9.12, -14.81],
  [-9.12, -20.23],
  [-7.66, -21.89],
  [-3.65, -21.89],
  [-2.2, -20.23],
  [-2.2, -14.81],
]
export const hallPlan = (x) => [x, 0.9, 17.9, 14.36, high]
export const bayPlan = (x) => arc(x, 5.89, 3.52, 0.935, 3)
export const foot = 0.286
export function pondRim(x, z, X, Z) {
  // The low coping is a separate mapped way from the high perimeter wall.
  return (
    x >= -106.5 && x <= -100 && z >= 446.3 && z <= 457 && X >= -106.5 && X <= -100 && Z >= 446.3 && Z <= 457
  )
}
export function gardenFloor(x, z, base) {
  const [u, v] = localPoint(x, z)
  if (v > 50.35 && v < 56.08 && u > -11.13 && u < 0.33) {
    const dist = ((u + 5.56) / 5.489) ** 2 + ((v - 53.16) / 2.85) ** 2
    if (dist <= 0.77) return base + waterY
    if (dist <= 1) return base + coping
  }
  if (v < 6.5 || v > 14.81) return
  const r = Math.hypot(u - main, v - round.z)
  const edge = Math.max(
    r <= 9.08 ? Math.min(9.08 - r, 1) : 0,
    Math.abs(u - main) < 44.64 ? Math.min(1, 12.255 - v) : 0,
  )
  if (edge <= 0) return
  return base + foot - (edge < 0.36 ? 0.113 : 0)
}
export function estatePlace(x, z) {
  if (x < -225 || x > -65 || z < 350 || z > 494) return
  const [u, v] = localPoint(x, z)
  if (Math.abs(u - southGate[0]) < 4.2 && Math.abs(v - southGate[1]) < 3.6) return 'India Gate'
  if (Math.abs(u - arrival[0]) < 5 && v < -20 && v > -31.7) return 'Royal Pavilion entrance'
  if (Math.abs(u - main) < 47 && v > 0 && v < 15.5) return 'Royal Pavilion'
  if (Math.abs(u - main) < 44 && v > 15 && v < 60) return 'East lawn'
  if (u > -30 && u < 45 && v < -19 && v > -46) return 'Pavilion Gardens'
}
export function palaceWalls(gate, { fixedWall, base, roofs, index }) {
  const at = (pt) => gardenPoint(...pt)
  function line(a, b, h, lo = -32) {
    const edge = fixedWall?.(at(a), at(b), base + lo, base + h)
    if (edge) edge.plot = index
  }
  function box([x, z, w, d, h], lo) {
    const path = [
      [x - w / 2, z - d / 2],
      [x + w / 2, z - d / 2],
      [x + w / 2, z + d / 2],
      [x - w / 2, z + d / 2],
    ]
    for (let i = 0; i < 4; i++) line(path[i], path[(i + 1) % 4], h, lo)
    roofs?.add(index, path.map(at), base + h)
  }
  function row(points, h, depth) {
    for (let i = 1; i < points.length; i++) line(points[i - 1], points[i], h, depth)
  }
  function piers(points, r, h) {
    for (const [x, z] of points) line([x - r, z], [x + r, z], h)
  }
  if (gate) {
    for (const s of sides) box([southGate[0], southGate[1] + s * 2.332, 5.59, 1.001, 8.91])
    box([...southGate, 5.69, 5.61, 9.11], 5.08)
    return
  }
  for (const shell of wings) box(shell)
  for (const x of east) {
    box(hallPlan(x))
    box([x, 9.42, 17.9, 2.96, 7.79], 5.9)
    piers(frontRow(x), 0.234, 8)
    box([x, 1.84, 11, 10.95, 17.23], 10.49)
  }
  for (const x of fronts) row(bayPlan(x), 8.32)
  for (const s of sides) {
    box([main + s * 15.73, 8.95, 10.73, 2.23, 4.33])
  }
  row(arc(main, 5.74, 5.71, 1.14, 7), 11.39)
  box([main, 5.78, 8.18, 8.18, 19.47], 8.08)
  piers(radial, 0.219, 8)
  row(radial, 7.83, 5.7)
  row(entry, 4.16)
  box([...arrival, 8.92, 8.09, 5.57], 4.79)
  piers(porchColumns[1], 0.279, 5.5)
  box([48.92, -7.37, 3.62, 17, 4.72], 3.87)
  piers(
    Array.from({ length: 6 }, (_, i) => [50.394, -6.12 - (i - 2.5) * 3.01]),
    0.21,
    4.47,
  )
  box([28.96, -19.28, 24.39, 3.18, 4.48], 3.87)
  piers(bays(28.96, -20.74, 23.57, 7), 0.221, 4.47)
}

export const waterY = 0.254
export const coping = 0.391

// Undersides are world levels. Keep the rain test and chase camera on
// the same side of a canopy when a car momentarily straddles its edge.
export function pavilionRoof(x, z, y, relief, approach = false) {
  if (x < -201 || x > -101 || z < 356 || z > 476 || y > 8.2) return
  const [u, v] = localPoint(x, z)
  let h
  const border = Math.max(0, Math.abs(u - arrival[0]) - 4.484, Math.abs(v - arrival[1]) - 4.192)
  if (Math.abs(u - southGate[0]) < 2.879 && Math.abs(v - southGate[1]) < 2.843)
    h = 5.386 - 0.482 * Math.abs(v - southGate[1])
  else if (!border) h = 4.904
  else if (v > 7.921 && v < 10.82 && east.some((a) => Math.abs(u - a) < 8.652)) h = 7.33
  else if (v > 8 && (u - main) ** 2 + (v - round.z) ** 2 < 62.74) h = 7.24
  else if (u > 46.97 && u < 50.879 && v > -14.1 && v < 1.35) h = 4.16
  else if (u > 16.79 && u < 41.13 && v < -18.02 && v > -21.135) h = 4.13
  else if (approach && border < 7 && y < 4.72) h = 4.904 + border * border * 0.069
  else return
  const height = relief(palace.x, palace.z) + h
  return y > height ? undefined : height
}
export function gardenLimit(x, z, y, eye, relief) {
  if (x < -218 || x > -87 || z < 340 || z > 490) return
  const a = pavilionRoof(x, z, y, relief, true)
  const b = pavilionRoof(eye.x, eye.z, y, relief, true)
  return a == null ? b : b == null ? a : Math.min(a, b)
}
