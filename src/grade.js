import { gradeQuay } from './quayPlan.js'
import { gradeBank } from './bankPlan.js'
import { leisureGrade } from './leisurePlan.js'
import { parkingGrade } from './deckPlan.js'
import { prepareCrossings } from './viaductPlan.js'
import { dredge } from './harbourPlan.js'
import { bisect } from './terrainCuts.js'
import { cutTile } from './skatePlan.js'
import { trimCoast } from './cliffPlan.js'
import { levelLido } from './lidoPlan.js'
import { triHeight, terrainDetail, refinedHeight, refineTile } from './terrainDetail.js'
import { gradeStadium } from './falmerPlan.js'
import { gradeStation } from './stationPlan.js'
import { mobile } from './device.js'
import { nearSea, cityReach, seaReach } from './visibility.js'
import * as T from 'three'
import terrain from './terrain.json?raw'
const { xs, zs, values: h } = JSON.parse(terrain)
gradeStation(xs, zs, h)
gradeStadium(xs, zs, h)
levelLido(xs, zs, h)
trimCoast(xs, zs, h)
dredge(xs, zs, h)
parkingGrade(xs, zs, h)
leisureGrade(xs, zs, h)
gradeBank(xs, zs, h)
gradeQuay(xs, zs, h)
const terrainCells = terrainDetail(xs, zs, h)
// Index only tiles that contain a refined cell. Adding new survey data
// must update both relief() and the visible road mesh in the same frame.
const detailedTiles = new Set()
for (const k of terrainCells.keys()) {
  const i = k % xs.length,
    j = Math.floor(k / xs.length)
  detailedTiles.add(i - (i % 32) + (j - (j % 40)) * xs.length)
}
prepareCrossings(xs, zs, h, relief)

// The centre uses 16m cells. Wider cells near the Downs keep the mesh compact.
function cell(edges, t) {
  let lo = 0,
    hi = edges.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (t < edges[mid]) hi = mid
    else lo = mid
  }
  return lo
}
function fraction(edges, i, v) {
  return Math.max(0, Math.min(1, (v - edges[i]) / (edges[i + 1] - edges[i])))
}
export function relief(x, z) {
  const i = cell(xs, x),
    j = cell(zs, z),
    k = j * xs.length + i
  const u = fraction(xs, i, x),
    v = fraction(zs, j, z)
  const patch = terrainCells.get(k)
  return patch ? refinedHeight(patch, u, v) : triHeight(h, xs.length, k, u, v)
}
export function roadGrid(material) {
  const group = new T.Group()

  // Phones build only the visible tiles. Read one extra height on each
  // side for matching edge normals even when the next tile is unloaded.
  if (mobile) {
    const loaded = new Map()
    let lastX = Infinity,
      lastZ = Infinity
    let previousReach = 0
    group.userData.stream = (focus) => {
      const { x, z } = focus
      const far = nearSea(focus) ? seaReach : cityReach
      if (previousReach === far && Math.hypot(x - lastX, z - lastZ) < 36) return
      previousReach = far
      lastX = x
      lastZ = z
      for (let j = 0; j < zs.length - 1; j += 40)
        for (let i = 0; i < xs.length - 1; i += 32) {
          const nx = Math.min(32, xs.length - 1 - i),
            nz = Math.min(40, zs.length - 1 - j)

          const key = j * xs.length + i
          const d = Math.max(xs[i] - x, x - xs[i + nx], zs[j] - z, z - zs[j + nz])
          const tile = loaded.get(key)
          if (tile && d > far + 120) {
            group.remove(tile)
            tile.geometry.dispose()
            loaded.delete(key)
          } else if (!tile && d < far + 65) {
            const next = makeTile(i, j, nx, nz)
            group.add(next)
            loaded.set(key, next)
          }
        }
    }
    return group
  }
  // Use identical border normals on adjacent tiles.
  const all = new T.PlaneGeometry(1, 1, xs.length - 1, zs.length - 1)
  for (let j = 0; j < zs.length; j++)
    for (let i = 0; i < xs.length; i++) {
      const n = j * xs.length + i
      all.attributes.position.setXYZ(n, xs[i], -zs[j], h[n])
    }
  all.computeVertexNormals()
  const normals = all.attributes.normal
  for (let j = 0; j < zs.length - 1; j += 40)
    for (let i = 0; i < xs.length - 1; i += 32) {
      const nx = Math.min(32, xs.length - 1 - i),
        nz = Math.min(40, zs.length - 1 - j)

      group.add(makeTile(i, j, nx, nz, normals))
    }
  all.dispose()
  return group
  function makeTile(i, j, nx, nz, normals) {
    const g = new T.PlaneGeometry(1, 1, nx, nz)
    const { position, normal, uv } = g.attributes
    let p = 0
    for (let b = j; b <= j + nz; b++)
      for (let a = i; a <= i + nx; a++) {
        const k = b * xs.length + a
        position.setXYZ(p, xs[a], -zs[b], h[k])
        uv.setXY(p, xs[a] / 2300 + 0.5, 0.5 - zs[b] / 2300)
        if (normals) normal.setXYZ(p++, normals.getX(k), normals.getY(k), normals.getZ(k))
        else {
          const l = Math.max(0, a - 1),
            r = Math.min(xs.length - 1, a + 1),
            u = Math.max(0, b - 1),
            v = Math.min(zs.length - 1, b + 1)
          const dx = (h[k + r - a] - h[k + l - a]) / (xs[r] - xs[l])
          const dz = (h[v * xs.length + a] - h[u * xs.length + a]) / (zs[v] - zs[u])
          const inv = 1 / Math.hypot(dx, dz, 1)
          normal.setXYZ(p++, -dx * inv, dz * inv, inv)
        }
      }
    if (xs[i] <= 176 && xs[i + nx] >= 144 && zs[j] <= -496 && zs[j + nz] >= -528) cutTile(g, nx, nz)
    if (detailedTiles.has(i + j * xs.length)) refineTile(g, terrainCells, xs.length, i, j, nx, nz)
    const tile = new T.Mesh(g, material)
    // The road's rotation is constant. New streamed tiles still need to
    // inherit it once, even when the parent matrix hasn't changed.
    tile.matrixAutoUpdate = false
    tile.matrixWorldNeedsUpdate = true
    tile.receiveShadow = true
    return tile
  }
}
// Clip markings and paving at the same edges as the asphalt, so even long,
// narrow polygons stay exactly on the surface at a change of gradient.
function strips(poly, edges, axis, visit) {
  let low = Infinity,
    high = -Infinity
  for (const p of poly) {
    low = Math.min(low, p[axis])
    high = Math.max(high, p[axis])
  }
  let i = cell(edges, low)
  while (i < edges.length - 2 && edges[i + 1] < high) {
    const t = edges[i + 1]
    const [a, b] = bisect(poly, (p) => p[axis] - t)
    if (!b) break
    visit(a, i++)
    poly = b
  }
  visit(poly, i)
}
export function drape(tri) {
  const parts = []
  strips(tri, xs, 0, (strip, i) =>
    strips(strip, zs, 1, (poly, j) => {
      const k = i + j * xs.length
      const patch = terrainCells.get(k)
      if (patch) {
        return strips(poly, patch.u, 0, (slice, a) =>
          strips(slice, patch.v, 1, (p, b) => {
            parts.push(...bisect(p, ([x, z]) => fraction(patch.u, a, x) + fraction(patch.v, b, z) - 1))
          }),
        )
      }
      if (Math.abs(h[k] + h[k + xs.length + 1] - h[k + 1] - h[k + xs.length]) < 1e-8) parts.push(poly)
      else parts.push(...bisect(poly, ([x, z]) => fraction(xs, i, x) + fraction(zs, j, z) - 1))
    }),
  )
  return parts
}
