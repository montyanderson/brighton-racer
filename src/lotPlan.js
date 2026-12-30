// Surveyed open car park outlines, then the measured and inferred rows
// inside them. Decode once. Geometry and parked cars stream with the district.
import records from './carparks.json' with { type: 'json' }
const cells = new Map()
const inMetres = (ring) => ring.map(([x, z]) => [x / 10, z / 10])
export const aprons = records.map(([id, kind, ring, holes, rows]) => {
  const pts = inMetres(ring)
  const xs = pts.map((p) => p[0]),
    zs = pts.map((p) => p[1])
  const x = Math.min(...xs),
    z = Math.min(...zs),
    endX = Math.max(...xs),
    endZ = Math.max(...zs)
  const group = { id, kind, pts, holes: holes.map(inMetres), rows, x, z, endX, endZ }
  for (let i = Math.floor(x / 48); i <= Math.floor(endX / 48); i++)
    for (let j = Math.floor(z / 48); j <= Math.floor(endZ / 48); j++) {
      const k = i * 1024 + j
      if (!cells.has(k)) cells.set(k, [])
      cells.get(k).push(group)
    }
  return group
})
function inside(pts, x, z) {
  let hit = false
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[j],
      b = pts[i]
    if (a[1] > z !== b[1] > z && x < a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1])) hit = !hit
  }
  return hit
}
export function parkingArea(x, z) {
  const group = cells.get(Math.floor(x / 48) * 1024 + Math.floor(z / 48))
  if (!group) return
  for (const q of group) {
    if (x < q.x || x > q.endX || z < q.z || z > q.endZ || !inside(q.pts, x, z)) continue
    let hole = false
    for (const r of q.holes)
      if (inside(r, x, z)) {
        hole = true
        break
      }
    if (!hole) return q
  }
}
export function layout([u, v, heading, count, step, depth]) {
  const x = u / 10,
    z = v / 10,
    a = heading / 1000,
    c = Math.cos(a),
    s = Math.sin(a)
  const point = (d, h) => [x + d * c - h * s, z + d * s + h * c]
  return { x, z, a, c, s, count, width: step / 100, length: depth / 100, point }
}
export function carParkSpaces(site, visit) {
  for (const row of site.rows) {
    const { count, c, s, point, width, length } = layout(row)
    for (let i = 0; i < count; i++) {
      const [x, z] = point(i * width, 0)
      const code = Math.imul(site.id + row[0] * 317 - row[1] * 929 + i * 17, 2654435761) >>> 0
      const direction = code % 5 === 1 ? 1 : -1
      visit(x, z, -s * direction, c * direction, code, width, length)
    }
  }
}

// Each bank of cars may face a different direction. A radial spacing
// check either rejects adjacent bays or admits intersecting ends. Project
// both cars on their own four axes before reserving a space.
export function separateBays(spot, other) {
  const x = other.x - spot.x,
    z = other.z - spot.z
  if (Math.abs(x) > 7 || Math.abs(z) > 7) return true
  const a = spot.dx,
    b = spot.dz,
    c = Math.sin(other.angle),
    d = -Math.cos(other.angle)
  const dot = Math.abs(a * c + b * d),
    cross = Math.abs(a * d - b * c)
  const body = other.g.userData.spec
  const w = (body?.halfWidth ?? 1.037) + 0.068,
    l = (body?.halfLength ?? 2.31) + 0.08
  const W = spot.w,
    L = spot.l
  return (
    Math.abs(a * x + b * z) > L + l * dot + w * cross ||
    Math.abs(a * z - b * x) > W + w * dot + l * cross ||
    Math.abs(c * x + d * z) > l + L * dot + W * cross ||
    Math.abs(c * z - d * x) > w + W * dot + L * cross
  )
}
