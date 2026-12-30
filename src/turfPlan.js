// Distance is measured along the course in metres from the winning post.
// Negative on the run in, positive on the run out towards Manor Hill.
import survey from './racecourse.json' with { type: 'json' }

export const transmitter = { id: 'relay', x: 1547.74, z: 134.78, a: 0.409, w: 58, extent: 48, level: 1 }
export const stand = { id: 'grandstand', x: 1622.8, z: -343.13, a: -1.147, w: 178, extent: 100, level: 1 }
export const paddock = { ...stand, id: 'paddock', level: 0, w: 201 }
export const standAnchors = [
  [1622.2, -388],
  [1552.2, -325],
  [1552.9, -313.1],
  [1596.1, -405.4],
  [1606.5, -425.9],
  [1531.8, -241.3],
  [1538.9, -254],
  [1566.2, -239.5],
  [1583.2, -251.9],
  [1591.8, -258.7],
  [1558.7, -226.4],
  [1560, -209.3],
  [1545, -220.1],
  [1512.5, -292.9],
]
export function raceFootprint([x, z]) {
  return (
    (x === 1564.8 && z === 144.6) ||
    (x >= 1512 && x <= 1623 && z >= -426 && z <= -209 && standAnchors.some(([X, Z]) => x === X && z === Z))
  )
}
const { rail } = survey
export const begin = -2472,
  end = 376
export const railLine = rail.map(([x, z, w], i) => {
  const p = rail[Math.max(0, i - 1)],
    q = rail[Math.min(i + 1, rail.length - 1)]
  const a = Math.atan2(q[0] - p[0], p[1] - q[1])
  const c = Math.cos(a),
    s = Math.sin(a)
  return {
    x,
    z,
    w,
    a,
    c,
    s,
    left: [x - c * w, z - s * w],
    right: [x + c * w, z + s * w],
    distance: begin + i * 4,
  }
})
export const courseShape = railLine.map((p) => p.left).concat(railLine.map((p) => p.right).reverse())
export function runIn(distance, offset = 0) {
  const j = Math.max(0, Math.min(rail.length - 1, (distance - begin) / 4))
  const i = Math.min(rail.length - 2, Math.floor(j))
  const p = railLine[i],
    q = railLine[i + 1],
    f = j - i
  const c = p.c + (q.c - p.c) * f,
    s = p.s + (q.s - p.s) * f
  return [p.x + (q.x - p.x) * f + c * offset, p.z + (q.z - p.z) * f + s * offset, Math.atan2(s, c)]
}
// Two ordinary roads cut across the turf. Keep the open gates set back
// far enough from both pavements for passing traffic to make wide turns.
export const crossing = (s) => (s >= -1244 && s < -1220) || (s >= 116 && s < 152)
export const openRail = (s, side) =>
  crossing(s) || (side > 0 && ((s >= 36 && s < 52) || (s >= -144 && s < -128)))
export const turfSections = []
const cells = new Map()
const index = (x, z) => x + z * 128
for (let i = 0; i < rail.length - 1; i++) {
  const p = railLine[i],
    q = railLine[i + 1]
  if (i % 44 === 0) {
    const last = Math.min(i + 44, railLine.length - 1)
    const { x, z } = railLine[(i + last) >> 1]
    turfSections.push({ id: 'runningRail', a: 0, w: 176, extent: 95, level: 1, x, z, first: i, last })
  }
  const r = Math.max(p.w, q.w) + 4
  for (let u = Math.floor((p.x - r) / 32); u <= Math.floor((p.x + r) / 32); u++)
    for (let v = Math.floor((p.z - r) / 32); v <= Math.floor((p.z + r) / 32); v++) {
      const key = index(u, v)
      if (!cells.has(key)) cells.set(key, [])
      cells.get(key).push(i)
    }
}
export function turfAt(x, z) {
  if (x < 1515 || x > 3192 || z < -1024 || z > 116) return false
  const list = cells.get(index(Math.floor(x / 32), Math.floor(z / 32)))
  if (!list) return false
  for (let n = 0; n < list.length; n++) {
    const i = list[n],
      p = railLine[i],
      q = railLine[i + 1]
    const u = x - p.x,
      v = z - p.z
    const f = u * p.s - v * p.c
    if (f < 0) continue
    const t = (x - q.x) * q.s - (z - q.z) * q.c
    if (t >= 0) continue
    if (crossing(p.distance)) continue
    const side = u * p.c + v * p.s
    if (Math.abs(side) <= p.w + ((q.w - p.w) * f) / (f - t)) return true
  }
  return false
}
export const raceHill = [
  'racecourse',
  'Brighton Racecourse',
  ...runIn(-142, 2.8),
  'Whitehawk Hill · Winning post',
]
export const turfDash = Array.from({ length: 22 }, (_, j) => {
  const s = -804 + j * 38.28
  return runIn(s, j === 0 || j === 21 ? 0 : j % 2 ? 4.7 : -4.7).slice(0, 2)
})

// Aisles and top circulation deck are open on foot. Keep the elevations
// here shared by the shaped seats, tread colliders and camera target.
const c = Math.cos(stand.a),
  s = Math.sin(stand.a)
export function inStand(x, z) {
  const X = x - stand.x,
    Z = z - stand.z
  return [c * X + s * Z, c * Z - s * X]
}
export const rowCount = 16,
  rise = 0.356,
  tread = 0.771,
  front = 2.67,
  apron = 115.763,
  upper = apron + rowCount * rise
export const aisles = Array.from({ length: 7 }, (_, i) => (i - 3) * 13)
export function standFloor(x, z) {
  if (x < 1586 || x > 1658 || z < -390 || z > -296) return
  const [u, v] = inStand(x, z)
  if (Math.abs(u) > 40.06 || v < -11.6 || v > 4.72) return
  if (v > front) return apron - Math.floor((v - front) / 0.5125) * 0.159
  return apron + Math.min(rowCount * 2, 1 + Math.floor(((front - v) * 2) / tread)) * rise * 0.5
}
export const viewStand = [
  'grandstand',
  'Racecourse grandstand',
  stand.x + 10.69 * s,
  stand.z - 10.69 * c,
  Math.PI + stand.a,
  'Brighton Racecourse · Top terrace',
]
// Local rectangles (centre, width, depth and eaves). Form a row of
// five pairs of loose boxes and the long members’ building on Race Hill.
export const stableSheds = [
  [-124.9, -55.34, 10.2, 29.2, 3.05],
  [-110.3, -55.8, 10.1, 32.7, 3.18],
  [-112.6, -22.1, 10.1, 26.4, 3.02],
  [-100.43, -16.4, 6.79, 35.1, 2.95],
  [-127.58, -23.43, 9.84, 26.16, 2.75],
  [-128.03, -2.93, 6.85, 38.37, 2.4, true],
  [-141.71, -26.45, 4.69, 12.79, 2.34],
  [-92.64, -62.11, 14.57, 35.7, 3.11],
]
export const gateHouses = [
  [-15.3, -51.1, 61.66, 10.56],
  [-51.13, -54.33, 10.04, 6.41],
  [42.18, -46.55, 32.69, 6.71],
  [93.28, -43.63, 49.26, 9.73],
]
export const parade = [-72.54, -25.41, 20.28, 14.05]
