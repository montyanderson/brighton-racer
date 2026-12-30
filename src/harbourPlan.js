import { boardHeight } from './quayPlan.js'
import { westBankHeight } from './bankPlan.js'
import features from './pier.json' with { type: 'json' }

// The outer faces are sampled from the two OSM breakwater outlines in
// districts.shore. Use one smooth centre line for the deck, rails and
// tyres. The elevation survey alone misses the thin wall between samples.
export const arms = [
  [
    [1972, 1494],
    [1950, 1579],
    [1945, 1615],
    [1936, 1652],
    [1928, 1690],
    [1926, 1729],
    [1931, 1768],
    [1942, 1806],
    [1961, 1852],
    [1985, 1898],
    [2006, 1931],
    [2030, 1962],
    [2052, 1992],
  ],
  [
    [3016, 1592],
    [3009, 1619],
    [2935, 1801],
    [2929, 1812],
    [2910, 1859],
    [2888, 1892],
    [2850, 1927],
    [2807, 1954],
    [2769, 1967],
    [2719, 1973],
    [2668, 1975],
    [2627, 1972],
    [2577, 1964],
    [2526, 1956],
    [2486, 1948],
    [2436, 1938],
    [2386, 1931],
    [2346, 1924],
    [2296, 1911],
    [2249, 1893],
    [2213, 1873],
    [2188, 1861],
    [2153, 1851],
    [2102, 1850],
    [2066, 1853],
  ],
]
export const deckLevel = -4.07,
  pontoonLevel = -8.415
export const clubhouse = { x: 2381.28, z: 1650.3, a: 0.249, w: 17.89, d: 23.39 }
export function clubPoint(u, v) {
  const { x, z, a } = clubhouse
  return [x + Math.cos(a) * u - Math.sin(a) * v, z + Math.sin(a) * u + Math.cos(a) * v]
}
export const marinaStops = [
  [
    'yacht-club',
    'Brighton Marina Yacht Club',
    ...clubPoint(0, 15.87),
    clubhouse.a,
    'West Jetty · Floating clubhouse',
  ],
  [
    'west-arm',
    'Western Breakwater',
    1947.6,
    1596.2,
    -Math.PI + 0.138,
    'Drive the sea wall · Harbour entrance',
  ],
  ['east-arm', 'Eastern Breakwater', 2974.8, 1703.14, -Math.PI + 0.386, 'Drive the sea wall · Outer harbour'],
]
export function segment([x, z], [X, Z], half, y, kind) {
  const length = Math.hypot(X - x, Z - z),
    a = Math.atan2(Z - z, X - x)
  return { x, z, X, Z, length, a, c: Math.cos(a), s: Math.sin(a), half, y, kind }
}
export const seaWalls = [],
  docks = [],
  berths = []
const lookup = new Map()
const key = (x, z) => Math.floor(x / 34) * 1024 + Math.floor(z / 34)
function register(section, target) {
  target.push(section)
  const { x, z, X, Z, half } = section
  const d = half + 1.32
  for (let u = Math.floor((Math.min(x, X) - d) / 34); u <= Math.floor((Math.max(x, X) + d) / 34); u++)
    for (let v = Math.floor((Math.min(z, Z) - d) / 34); v <= Math.floor((Math.max(z, Z) + d) / 34); v++) {
      const k = u * 1024 + v
      if (!lookup.has(k)) lookup.set(k, [])
      if (section.kind === 'ramp') lookup.get(k).unshift(section)
      else lookup.get(k).push(section)
    }
}
for (const [i, line] of arms.entries()) {
  for (let j = 1; j < line.length; j++) {
    const edge = segment(line[j - 1], line[j], 4.11, deckLevel, 'wall')
    edge.arm = i
    edge.outer = i ? -1 : 1
    edge.start = j === 1
    edge.end = j === line.length - 1
    register(edge, seaWalls)
  }
}
// The raised boardwalk fills the last few metres between the waterfront
// paving and the pontoon network. Leave the two sloping gangways open.
const edge = [
  [2269.7, 1566.3],
  [2403.3, 1600.5],
  [2559.3, 1647.8],
  [2729.9, 1692.5],
  [2901.2, 1744],
]
export const quay = -7.448
for (let j = 1; j < edge.length; j++) {
  const side = segment(edge[j - 1], edge[j], 0, quay, 'quay')
  const a = at(side, -0.4, -4.6),
    b = at(side, side.length + 0.4, -4.6)
  register(segment(a, b, 6.28, quay, 'quay'), docks)
}
for (const [kind, name, points] of features) {
  if (kind !== 'pier' || points[0][0] < 1900 || points[0][0] > 3100) continue
  for (let j = 1; j < points.length; j++) {
    const at = points[j - 1]
    const main = name === 'West Jetty' || (at[0] > 2700 && at[0] < 2750 && points.length > 3)
    const dock = segment(at, points[j], main ? 1.61 : 1.12, pontoonLevel, 'dock')
    if (dock.length < 0.7) continue
    register(dock, docks)
  }
}
register(segment(clubPoint(0, -11.78), clubPoint(0, 12), 9.21, pontoonLevel, 'club'), docks)
register(segment(clubPoint(8.83, 9.67), clubPoint(13.21, 9.67), 1.27, pontoonLevel, 'access'), docks)
export const gangways = [
  segment([2408.26, 1602.16], [2399.5, 1633.24], 1.54, quay, 'ramp'),
  segment([2752.23, 1698.3], [2744.2, 1727], 1.56, quay, 'ramp'),
]
for (const e of gangways) register(e, docks)

export function at(edge, u, v) {
  return [edge.x + edge.c * u - edge.s * v, edge.z + edge.s * u + edge.c * v]
}
export function inHarbour(x, z) {
  return x > 1907 && x < 3042 && z > 1380 && z < 2012
}
export function deckHeight(x, z) {
  if (!inHarbour(x, z)) return
  const bank = westBankHeight(x, z)
  if (bank != null) return bank
  const board = boardHeight(x, z)
  if (board != null) return board
  const items = lookup.get(key(x, z))
  if (!items) return
  for (const e of items) {
    const u = (x - e.x) * e.c + (z - e.z) * e.s
    if (u < -0.57 || u > e.length + 0.57) continue
    if (Math.abs((z - e.z) * e.c - (x - e.x) * e.s) > e.half) continue
    if (e.kind === 'quay') {
      const inland = e.half + (z - e.z) * e.c - (x - e.x) * e.s
      if (inland < 3.05) return quay - 1.11 + (1.11 * inland) / 3.05
    }
    if (e.kind === 'ramp') return quay + (pontoonLevel - quay) * Math.min(1, Math.max(0, u / e.length))
    return e.y
  }
}
export function dredge(xs, zs, h) {
  for (let i = 0; i < xs.length; i++) {
    if (xs[i] < 1892 || xs[i] > 3042) continue
    for (let j = 0; j < zs.length; j++) {
      const x = xs[i],
        z = zs[j]
      if (z < 1480 || z > 2016) continue
      for (const e of seaWalls) {
        const u = (x - e.x) * e.c + (z - e.z) * e.s
        if (u < (e.start ? 25 : -9) || u > e.length + 11) continue
        const v = (z - e.z) * e.c - (x - e.x) * e.s
        if (Math.abs(v) > 12.5) continue
        const k = i + j * xs.length
        h[k] = Math.min(-10.21, h[k])
        break
      }
    }
  }
}
// Berth neighbours and gangways have a clear envelope. Generate only
// within the two basins, with full bow and stern over water.
function overlaps(x, z, r) {
  for (const p of lookup.get(key(x, z)) || []) {
    const u = Math.max(0, Math.min(p.length, (x - p.x) * p.c + (z - p.z) * p.s))
    if ((x - p.x - u * p.c) ** 2 + (z - p.z - u * p.s) ** 2 < (r + p.half) ** 2) return true
  }
  return false
}
let occupied = false
export function moorings(relief) {
  if (occupied) return berths
  occupied = true
  let i = 0
  for (const p of docks) {
    if (p.kind !== 'dock' || p.length < 29 || Math.abs(p.s) > 0.63 || p.z < 1568) continue
    const count = Math.floor((p.length - 5) / 5.69)
    for (let j = 0; j < count; j++)
      for (const side of [-1, 1]) {
        const id = ++i
        if (id % 7 === 0 || id % 11 === 1 || id % 29 === 3) continue
        const u = 2.5 + ((j + 0.5) * (p.length - 5)) / count
        const type = [0, 1, 0, 2, 0, 1, 3, 0, 2][(id + (id % 7) * 3) % 9]
        const length = (type === 1 ? 10.72 : type === 3 ? 6.98 : 8.23) + 1.91 * Math.sin(0.82 * id)
        const width = (type === 1 ? 3.85 : type === 3 ? 2.63 : 3.06) + 0.22 * Math.sin(3.1 * id)
        const [x, z] = at(p, u, side * (p.half + 0.614 + length * 0.5))
        const a = p.a + (side === 1 ? 0 : Math.PI)
        const s = Math.sin(a),
          c = Math.cos(a)
        let ok = true
        for (let t = -0.339; t < 0.43; t += 0.373) {
          const X = x - s * length * t,
            Z = z + c * length * t
          if (relief(X, Z) > -9.56 || overlaps(X, Z, width * 0.52)) {
            ok = false
            break
          }
        }
        if (
          !ok ||
          berths.some(
            (q) =>
              Math.abs(q.x - x) < 13 &&
              Math.abs(q.z - z) < 13 &&
              Math.abs((q.x - x) * c + (q.z - z) * s) < (q.width + width) * 0.5 + 0.61 &&
              Math.abs((q.z - z) * c - (q.x - x) * s) < (q.length + length) * 0.5 + 1.07,
          )
        )
          continue
        berths.push({ x, z, a, s, c, length, width, id, type, side, u, p })
      }
  }
  return berths
}

function smooth(t) {
  const v = Math.max(0, Math.min(1, t))
  return v * v * (3 - 2 * v)
}
export function shelter(x, z) {
  if (x <= 1960 || x >= 3060 || z <= 1440 || z >= 2020) return 0
  return (
    smooth((x - 1960) / 90) * smooth((3060 - x) / 140) * smooth((z - 1440) / 150) * smooth((2020 - z) / 120)
  )
}
