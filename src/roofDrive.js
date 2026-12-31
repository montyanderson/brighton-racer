// The roof mesh, the wall contacts and the moving chassis share world
// coordinates. Keep only the live districts in this index. In particular,
// dropping a phone tile must release the decoded outline and the slopes.
import { profile } from './jumps.js'
const cell = (x) => Math.floor(x / 24)
const key = (i, j) => i * 1000 + j

function contains(pts, x, z) {
  let inside = false
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [a, b] = pts[j],
      [c, d] = pts[i]
    if (b > z !== d > z && x < a + ((z - b) * (c - a)) / (d - b)) inside = !inside
  }
  return inside
}
function covers(r, x, z) {
  if (x < r.x || x > r.X || z < r.z || z > r.Z || !contains(r.outline, x, z)) return false
  if (r.holes) for (const h of r.holes) if (contains(h, x, z)) return false
  return true
}

// A gable is the lower of two planes, a hip the lower of four. Project
// the renderer's actual planes once. Do not retain its drawing closures.
export function roofPatch(id, outline, y, profile, holes) {
  let x = Infinity,
    z = Infinity,
    X = -Infinity,
    Z = -Infinity
  for (const [u, v] of outline) {
    x = Math.min(x, u)
    X = Math.max(X, u)
    z = Math.min(z, v)
    Z = Math.max(Z, v)
  }
  let planes
  if (profile) {
    planes = new Float64Array(profile.slopes.length * 3)
    let i = 0
    for (const h of profile.slopes) {
      const a = h([x, z]) * profile.rise
      planes[i++] = h([x + 1, z]) * profile.rise - a
      planes[i++] = h([x, z + 1]) * profile.rise - a
      planes[i++] = a
    }
  }
  return { id, x, z, X, Z, y, outline, holes: holes?.length ? holes : null, planes }
}

export function roofHeight(r, x, z) {
  const j = r.ramp
  if (j) {
    const dx = x - j.x,
      dz = z - j.z
    return r.y + profile(j, dx * j.c + dz * j.s, dx * j.s - dz * j.c)
  }
  if (r.contour) return r.contour(x, z)
  const p = r.planes
  if (!p) return r.y
  x -= r.x
  z -= r.z
  let rise = Infinity
  for (let k = 0; k < p.length; k += 3) rise = Math.min(rise, x * p[k] + z * p[k + 1] + p[k + 2])
  return r.y + Math.max(0, rise)
}

export function roofField() {
  const tiles = new Map(),
    plots = new Map()
  function visit(r, op) {
    for (let i = cell(r.x); i <= cell(r.X); i++) for (let j = cell(r.z); j <= cell(r.Z); j++) op(key(i, j), r)
  }
  function insert(k, r) {
    let rows = tiles.get(k)
    if (!rows) tiles.set(k, (rows = []))
    rows.push(r)
  }
  function erase(k, r) {
    const rows = tiles.get(k)
    const i = rows.indexOf(r)
    if (i >= 0) {
      rows[i] = rows.at(-1)
      rows.pop()
    }
    if (!rows.length) tiles.delete(k)
  }
  function district() {
    const members = []
    return {
      add(id, outline, height, profile, holes) {
        if (outline.length < 3 || !Number.isFinite(height)) return
        const r = roofPatch(id, outline, height, profile, holes)
        members.push(r)
        // One plot can also have an upper lantern or a separate wing.
        if (!plots.has(id)) plots.set(id, r)
        visit(r, insert)
        return r
      },
      release() {
        for (const r of members) {
          if (plots.get(r.id) === r) plots.delete(r.id)
          visit(r, erase)
        }
        members.length = 0
      },
    }
  }
  function at(x, z, ceiling = Infinity, own = null, prevX, prevZ) {
    const list = tiles.get(key(cell(x), cell(z)))
    if (!list) return null
    let best = null,
      level = -Infinity
    for (const r of list) {
      if ((r !== own && r.y > ceiling) || !covers(r, x, z)) continue
      const y = roofHeight(r, x, z)
      // Check both ends of this physics step. On a steep upslope the
      // surface can pass the floorpan between two samples.
      if (
        r !== own &&
        y > ceiling &&
        !(
          (r.planes || r.ramp || r.contour) &&
          prevX != null &&
          covers(r, prevX, prevZ) &&
          roofHeight(r, prevX, prevZ) <= ceiling
        )
      )
        continue
      if (y > level) {
        best = r
        level = y
      }
    }
    return best
  }
  // Only a car already flying or riding a roof can acquire support.
  // A roof above a covered street, doorway or underpass is never a step.
  function support(p, dt = 0) {
    if (!p.roof && !p.air) return null
    return at(p.x, p.z, p.y + (p.roof ? 0.27 : 0.025), p.roof, p.x - p.vx * dt, p.z - p.vz * dt)
  }
  return {
    district,
    at,
    support,
    plot: (id) => plots.get(id),
    get size() {
      return plots.size
    },
    get cells() {
      return tiles.size
    },
  }
}

export const roofscape = roofField()

// Test the actual point beneath each bumper, including vertical gable
// ends. Keep the trailing bumper clear while dropping past the old eave.
export function clearsEdge(p, patch, x, z) {
  if (p.roof?.id === patch.id) return true
  if (p.departed?.id === patch.id && !covers(patch, p.x, p.z)) {
    // In a courtyard the wall across the gap can belong to this plot too.
    if (!p.eave || (x - p.eave.x) * p.eave.nx + (z - p.eave.z) * p.eave.nz < 0.09) return true
  }
  return p.y >= roofHeight(patch, x, z) - (p.roof ? 0.27 : 0.025)
}

// Find the exact lip we crossed once, rather than letting a trailing
// bumper collide with the inside face as the body falls past it.
function nearestEave(r, x, z) {
  let best = Infinity,
    X,
    Z
  function project(ring) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [a, b] = ring[j],
        [c, d] = ring[i]
      const u = c - a,
        v = d - b
      const length = u * u + v * v
      if (!length) continue
      const t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / length))
      const A = a + t * u,
        B = b + t * v
      const distance = (A - x) ** 2 + (B - z) ** 2
      if (distance < best) {
        X = A
        Z = B
        best = distance
      }
    }
  }
  project(r.outline)
  if (r.holes) for (const hole of r.holes) project(hole)
  if (best < 1e-10 || !Number.isFinite(best)) return null
  const d = Math.sqrt(best)
  return { x: X, z: Z, y: roofHeight(r, X, Z), nx: (x - X) / d, nz: (z - Z) / d }
}

// On a very slow departure, gravity rolls the overhang away from the
// edge. Resolve the overlap progressively through the drop. A fast jump
// has already cleared the rear wheels and receives no correction.
export function clearOverhang(p, dt) {
  const r = p.departed
  if (!r) return
  if (!p.eave) {
    if (covers(r, p.x, p.z)) return
    p.eave = nearestEave(r, p.x, p.z)
    if (!p.eave) return
  }
  const { x, z, y, nx, nz } = p.eave
  const forward = Math.sin(p.angle) * nx - Math.cos(p.angle) * nz
  const spec = p.spec
  const length = spec?.bus ? 4.68 : (spec?.halfLength ?? 2.31)
  const width = spec?.bus ? 1.23 : (spec?.halfWidth ?? 1.04)
  const reach = width + Math.abs(forward) * (length - width) + 0.09
  const dist = (p.x - x) * nx + (p.z - z) * nz
  if (dist > reach) {
    p.departed = p.eave = null
    return
  }
  const falling = y - (p.y + (p.vy - 7.5 * dt) * dt)
  if (falling <= 0) return
  const progress = Math.min(1, falling / Math.min(3.1, Math.max(0.25, y - p.ground)))
  const push = reach * progress - dist
  if (push > 0) {
    p.x += nx * push
    p.z += nz * push
  }
}

// Trace from the car, including the ridge between the car and lens.
// Looking up only the ground beneath the camera misses this occlusion.
export function roofSight(field, focus, ax, az, boom, height) {
  const { x, y, z } = focus
  const count = Math.ceil((Math.hypot(ax, az) * boom) / 0.51)
  let rise = 0
  for (let k = 1; k <= count; k++) {
    const a = k / count
    const u = x + ax * boom * a,
      v = z + az * boom * a
    const r = field.at(u, v)
    if (!r) continue
    const top = roofHeight(r, u, v) - y
    if (top < 0.12) continue
    const extra = 0.26 + (top + 0.22) / Math.max(0.18, a) - height
    if (extra > 4.82) return { boom: Math.max(0.04, (boom * (k - 1)) / count), rise }
    rise = Math.max(rise, extra)
  }
  return { boom, rise }
}
