import { buildingGrid, nearbyFootprints } from './cityGrid.js'
import { placeEntrances } from './entrances.js'
import { circulate, throughLane } from './trafficPlan.js'
import { roadEdgeIndex } from './roadEdge.js'
import rawSurvey from './rooflines.json?raw'
import { indexSurvey } from './roofSurvey.js'
import { driveStart } from './centre/storePlan.js'
import { planShops } from './shopPlan.js'
import { mobile } from './device.js'
import { fitMarket } from './marketPlan.js'
import centre from './brighton.json'
import districtData from './districts.json?raw'
import links from './links.json'
export const outer = JSON.parse(districtData)
outer.roads.push(...links.roads)
if (outer?.packed && !mobile) {
  for (const [, , text] of outer.packed) for (const [i, b] of JSON.parse(text)) outer.buildings[i] = b
  delete outer.packed
}
const packedBlocks = outer?.packed || []
export function unpack(text) {
  const rows = JSON.parse(text)
  for (const row of rows) row[0] += data.buildings.length
  return rows
}
const coast = {
  ...centre,
  // The old sport polygons cover both the acrylic basketball court
  // and the sand next door. Neither is a grass verge.
  land: centre.land.filter(
    ([kind, [[x, z]]]) =>
      kind !== 'grass' || !((x === -857.9 && z === 592.7) || (x === -899.6 && z === 585.4)),
  ),
  coreRoads: centre.roads,
  roads: centre.roads.concat(outer.roads),
  buildings: centre.buildings
    .filter(
      (b) =>
        !(b[2][0][0] === -78.8 && b[2][0][1] === 787.4) && !(b[2][0][0] === -1082.2 && b[2][0][1] === 531.1),
    )
    .concat(outer.buildings),
  sites: centre.sites.concat(outer.sites),
  shops: placeEntrances(centre.shops),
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
export const houseBlocks = buildingGrid(data.buildings, packedBlocks)
export const footprints = (x, z, radius) => nearbyFootprints(houseBlocks, x, z, radius)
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
// A district can take several frames to build. Capture only walls from
// its own work, never a landmark or activity built between two slices.
let owner
export function wallBatch() {
  const group = { entries: new Set(), keys: new Set() }
  return {
    run(build) {
      const previous = owner
      owner = group
      try {
        return build()
      } finally {
        owner = previous
      }
    },
    release() {
      for (const key of group.keys) {
        const keep = walls.get(key).filter((w) => !group.entries.has(w))
        if (keep.length) walls.set(key, keep)
        else walls.delete(key)
      }
    },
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
// Use world heights for elevated barriers. The lower carriageway can
// slope independently of the bridge and its high parapets.
export function fixedWall(a, b, lo, hi, vehicleOnly = false) {
  const edge = wall(a, b, hi, false, lo, vehicleOnly)
  edge.min = lo
  edge.fixed = true
  return edge
}
export function localRoads(x, z) {
  return cells.get(key(x, z)) || []
}
const streetIndex = roadEdgeIndex(localRoads)
export const roadMargin = streetIndex.margin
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
  for (const r of streetIndex.nearby(x, z)) test(r)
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
  // The crowd and lane traffic sample these same polylines at every
  // physics tick. Find the next segment without walking the entire street.
  function at(d, out) {
    let lo = 0,
      hi = lines.length - 1
    while (lo < hi) {
      const mid = (lo + hi) >>> 1
      if (lines[mid].from + lines[mid].length > d) hi = mid
      else lo = mid + 1
    }
    const l = lines[lo]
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
export const starts = data.starts.map((start, i) =>
  i === 5 ? driveStart(data.shops[5], 7.52) : i === 6 ? driveStart(data.shops[4], 7.52) : start,
)
export function cityTraffic(spawn) {
  let i = circulate(spawn, starts, data.parking)
  for (let [x, z, a] of data.parking) {
    const isStop = x === 179.27 || x === 13.18
    if (!throughLane(x, z, isStop ? 5.22 : 3.46)) spawn(isStop ? -1 : i++, x, z, a + Math.PI / 2, 0)
  }
}
