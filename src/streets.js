import rawSurvey from './rooflines.json?raw'
import { indexSurvey } from './roofSurvey.js'
import { planShops } from './shopPlan.js'
import { mobile } from './device.js'
import { fitMarket } from './marketPlan.js'
import centre from './brighton.json'
import districtData from './districts.json?raw'
export const outer = JSON.parse(districtData)
if (outer?.packed && !mobile) {
  for (const [, , text] of outer.packed) for (const [i, b] of JSON.parse(text)) outer.buildings[i] = b
  delete outer.packed
}
export const packedBlocks = outer?.packed || []
export function unpack(text) {
  const rows = JSON.parse(text)
  for (const row of rows) row[0] += data.buildings.length
  return rows
}
export function* footprints(x, z, radius) {
  for (const [, , pts] of data.buildings) {
    if (Math.abs(pts[0][0] - x) <= radius && Math.abs(pts[0][1] - z) <= radius) yield pts
  }
  for (const [i, j, text] of packedBlocks) {
    if (Math.abs((i + 0.5) * 192 - x) > radius + 96 || Math.abs((j + 0.5) * 192 - z) > radius + 96) continue
    for (const [, [, , pts]] of JSON.parse(text)) yield pts
  }
}
const coast = {
  ...centre,
  coreRoads: centre.roads,
  roads: centre.roads.concat(outer.roads),
  buildings: centre.buildings
    .filter(
      (b) =>
        !(b[2][0][0] === -78.8 && b[2][0][1] === 787.4) && !(b[2][0][0] === -1082.2 && b[2][0][1] === 531.1),
    )
    .concat(outer.buildings),
  sites: centre.sites.concat(outer.sites),
  shops: centre.shops.map((s) => (s[4] === 'Brighton Bandstand' ? [...s.slice(0, 3), 0, ...s.slice(4)] : s)),
}
const survey = {
  sites: coast.sites,
  land: coast.land
    .filter((p) => p[0] !== 'sea')
    .concat(outer.land, [['sea', [...outer.shore, [13000, 9000], [-10000, 9000]], []]]),
  walks: coast.paths.filter((p) => p.length > 6),
}
export { data, survey }
const data = fitMarket(coast)
export const rooflines = indexSurvey(JSON.parse(rawSurvey), centre.buildings, data.buildings)
export const shops = planShops(data.shops, outer)
export const streets = [
  "St James's Street",
  'Old Steine',
  'North Street',
  'A23',
  'York Place',
  'Grand Parade',
  'Marine Parade',
  'Freshfield Road',
  'Eastern Road',
  'St Georges Road',
  'Upper St James’s Street',
  'Brunswick Square',
  'Brunswick Terrace',
  'Regency Square',
  'Palmeira Square',
  'Adelaide Crescent',
  'Bedford Square',
  'Marine Square',
  'Sussex Square',
  'Lewes Crescent',
  'Royal Crescent',
  'New Steine',
  'Montpelier Road',
  'Western Road',
  'Kingsway',
]
const cells = new Map(),
  walls = new Map(),
  segments = []
const key = (x, z) => Math.floor(x / 32) * 10000 + Math.floor(z / 32)
// A streamed block owns only the wall entries created during its build.
let owner
export function captureWalls(build) {
  const entries = new Set(),
    keys = new Set()
  owner = {
    entries,
    keys,
  }
  try {
    build()
  } finally {
    owner = null
  }
  return () => {
    for (const key of keys) {
      const keep = walls.get(key).filter((w) => !entries.has(w))
      if (keep.length) walls.set(key, keep)
      else walls.delete(key)
    }
  }
}
function index(map, obj, margin) {
  const { x, z, X, Z } = obj
  for (
    let i = Math.floor((Math.min(x, X) - margin) / 32);
    i <= Math.floor((Math.max(x, X) + margin) / 32);
    i++
  )
    for (
      let j = Math.floor((Math.min(z, Z) - margin) / 32);
      j <= Math.floor((Math.max(z, Z) + margin) / 32);
      j++
    ) {
      const k = i * 10000 + j
      if (!map.has(k)) map.set(k, [])
      map.get(k).push(obj)
      if (owner && map === walls) owner.keys.add(k)
    }
}
function edge([x, z], [X, Z]) {
  const dx = X - x,
    dz = Z - z,
    length = Math.hypot(dx, dz) || 0.001
  return {
    x,
    z,
    X,
    Z,
    length,
    c: dx / length,
    s: dz / length,
  }
}
export function wall(a, b, h, cameraOnly = false, min = 0, vehicleOnly = false) {
  const l = edge(a, b)
  l.vehicleOnly = vehicleOnly
  l.min = min === 0 ? -Infinity : min
  l.h = h
  l.cameraOnly = cameraOnly
  index(walls, l, 14)
  owner?.entries.add(l)
  return l
}
export function localWalls(pos) {
  return walls.get(key(pos.x, pos.z)) || []
}
for (const [name, width, points] of data.roads) {
  for (let i = 1; i < points.length; i++) {
    const r = edge(points[i - 1], points[i])
    r.name = name
    r.width = width
    index(cells, r, 45)
    segments.push(r)
  }
}
export function nearest(x, z, localOnly = false) {
  let best = Infinity,
    section,
    X,
    Z
  function test(r) {
    const u = Math.min(r.length, Math.max(0, (x - r.x) * r.c + (z - r.z) * r.s))
    const a = r.x + u * r.c,
      b = r.z + u * r.s
    const d = (a - x) ** 2 + (b - z) ** 2
    if (d < best) {
      best = d
      section = r
      X = a
      Z = b
    }
  }
  for (const r of cells.get(key(x, z)) || []) test(r)
  if (!section && !localOnly) for (const r of segments) test(r)
  return {
    x: X,
    z: Z,
    name: section?.name || 'Brighton',
    width: section?.width || 0,
    angle: Math.atan2(section?.c, -section?.s),
    distance: Math.sqrt(best),
  }
}
export function polyline(points, offset = 0) {
  const lines = []
  let length = 0
  for (let i = 1; i < points.length; i++) {
    const l = edge(points[i - 1], points[i])
    l.from = length
    length += l.length
    lines.push(l)
  }
  function at(d, out) {
    const l = lines.find((l) => l.from + l.length > d) || lines.at(-1)
    const t = Math.min(l.length, Math.max(0, d - l.from))
    out.x = l.x + t * l.c + offset * l.s
    out.z = l.z + t * l.s - offset * l.c
    out.dx = l.c
    out.dz = l.s
    return out
  }
  return {
    length,
    position(d, out) {
      const sign = d > length ? -1 : 1
      at(sign === 1 ? d : 2 * length - d, out)
      out.dx *= sign
      out.dz *= sign
    },
    at,
  }
}
export const starts = data.starts
export function cityTraffic(spawn) {
  let i = 0
  for (const [offset, pts, name] of data.lanes.slice(0, -1)) {
    if (name === 'Gardner Street') continue
    for (let sign of [-1, 1]) {
      if (sign === -1 && name === streets[0]) continue
      const lane = polyline(sign > 0 ? pts : pts.slice().reverse(), offset)
      const spacing = offset > 2 ? 38 : 51
      for (let d = 35; d < lane.length - 5; d += spacing) {
        const p = lane.at(d, {})
        if (starts.slice(4).some(([x, z]) => Math.hypot(p.x - x, p.z - z) < 28)) continue
        if (Math.hypot(p.x - starts[0][0], p.z - starts[0][1]) < 55) continue
        const bus =
          offset > 2.31 && ['Marine Parade', 'Grand Parade'].includes(name) && ((d - 35) / spacing) % 7 === 1
        const t = spawn(
          bus ? -1 : i++,
          p.x,
          p.z,
          Math.atan2(p.dx, -p.dz),
          bus ? 6.2 : offset < 1.8 ? 5.7 : 8.5,
        )
        t.lane = lane
        t.progress = d
      }
    }
  }
  for (let [x, z, a] of data.parking) {
    const isStop = x === 179.27 || x === 13.18
    spawn(isStop ? -1 : i++, x, z, a + Math.PI / 2, 0)
  }
}
