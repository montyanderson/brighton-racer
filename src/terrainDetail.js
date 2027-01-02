// Refine individual terrain cells in the surveyed areas. The tyre contacts,
// the visible mesh and draped OSM polygons all use the same diagonals.
import cutting from './freshfield/cutting.json' with { type: 'json' }
import { levelYard } from './valet/plan.js'
import { piazzaCut } from './piazzaPlan.js'
import { excavation } from './aquariumPlan.js'
import { bayGrade } from './hospitalPlan.js'
import downs from './racecourse.json' with { type: 'json' }
import inserts from './downland.json' with { type: 'json' }
import { BufferAttribute } from 'three'
import { eastAxis, marineProfile, campusProfile } from './marinePlan.js'
import { lowerRoad, madeiraProfile } from './terracePlan.js'

export function triHeight(data, w, i, u, v) {
  const a = data[i],
    b = data[i + 1],
    c = data[i + w],
    d = data[i + w + 1]
  return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v)
}
function axis(a, b, n) {
  return Array.from({ length: n + 1 }, (_, j) => a + ((b - a) * j) / n)
}
function downlandHeight(site, x, z, ground) {
  const { left, top, right, bottom, values } = site
  const blend = Math.min(1, (x - left) / 16, (z - top) / 12, (right - x) / 16, (bottom - z) / 12)
  if (blend <= 0) return ground
  const j = ((z - top) / 3) * ((right - left) / 4 + 1) + (x - left) / 4
  return ground + (values[j] * 0.01 - ground) * blend * blend * (3 - 2 * blend)
}
export function terrainDetail(xs, zs, h) {
  const patches = new Map()
  // The racecourse straddles the 48 m to 16 m grid transition. Preserve
  // the four-metre sample spacing on both sides, including shared edges.
  for (const [key, samples] of downs.cells) {
    const i = key % xs.length,
      j = Math.floor(key / xs.length)
    const w = (xs[i + 1] - xs[i]) / 4,
      d = (zs[j + 1] - zs[j]) / 4
    const data = Float32Array.from(samples, (index, n) => {
      const cm = downs.heights[index]
      return cm ? cm * 0.01 : triHeight(h, xs.length, key, (n % (w + 1)) / w, Math.floor(n / (w + 1)) / d)
    })
    patches.set(key, { u: axis(xs[i], xs[i + 1], w), v: axis(zs[j], zs[j + 1], d), w, d, data })
  }
  for (let i = 0; i < xs.length - 1; i++) {
    const x = xs[i],
      X = xs[i + 1]
    const coastal = X >= 3060 && x <= 6996
    if (!coastal && (X < 171 || x > 1424)) continue
    const courts = X >= 3690 && x <= 3930,
      campus = (X >= 3435 && x <= 3680) || courts
    const north = coastal ? eastAxis(x) - 45 : lowerRoad(x) - 53
    const south = coastal ? eastAxis(X) + 45 : lowerRoad(X) + 30
    for (let j = 0; j < zs.length - 1; j++) {
      const z = zs[j],
        Z = zs[j + 1]
      const hospital = X >= 1349 && x <= 1424 && Z >= 738 && z <= 799
      if (!coastal && !hospital && x > 1382) continue
      const downland =
        coastal && inserts.find((q) => x >= q.left && X <= q.right && z >= q.top && Z <= q.bottom)
      if (
        !hospital &&
        !downland &&
        (Z < north || z > south) &&
        !(campus && Z >= (courts ? 1590 : 1440) && z < (courts ? 1810 : 1660))
      )
        continue
      const k = j * xs.length + i
      const w = 4,
        d = coastal ? 4 : 8
      const u = axis(x, X, w),
        v = axis(z, Z, d)
      const data = new Float32Array((w + 1) * (d + 1))
      for (let row = 0; row <= d; row++)
        for (let col = 0; col <= w; col++) {
          let ground = triHeight(h, xs.length, k, col / w, row / d)
          if (hospital) ground = bayGrade(u[col], v[row], ground)
          if (downland) ground = downlandHeight(downland, u[col], v[row], ground)
          data[col + row * (w + 1)] = coastal
            ? marineProfile(u[col], v[row], campus ? campusProfile(u[col], v[row], ground) : ground)
            : madeiraProfile(u[col], v[row], ground)
        }
      patches.set(k, { u, v, data, w, d })
    }
  }
  // Retain the level service yard below the chalk bank. The public
  // road, paint, shadows and suspension all use the same triangles.
  const { left, right, top, bottom, values } = cutting
  const columns = (right - left) / 2 + 1
  for (let i = xs.indexOf(left); i >= 0 && xs[i + 1] <= right; i++) {
    for (let j = zs.indexOf(top); j >= 0 && zs[j + 1] <= bottom; j++) {
      const w = (xs[i + 1] - xs[i]) / 2,
        d = (zs[j + 1] - zs[j]) / 2
      const k = j * xs.length + i
      const u = axis(xs[i], xs[i + 1], w),
        v = axis(zs[j], zs[j + 1], d)
      const data = new Float32Array((w + 1) * (d + 1))
      let changed = false
      for (let row = 0; row <= d; row++)
        for (let col = 0; col <= w; col++) {
          const sample = values[((v[row] - top) / 2) * columns + (u[col] - left) / 2]
          let y = triHeight(h, xs.length, k, col / w, row / d)
          if (sample & 255) {
            y += (((sample >>> 8) * 0.01 - y) * (sample & 255)) / 255
            changed = true
          }
          data[row * (w + 1) + col] = y
        }
      if (changed) patches.set(k, { u, v, w, d, data })
    }
  }
  // Both lower promenades run below the main road. Refine the draped
  // paving around the stairwells, open arches and sloped vehicle access.
  function detailPatch(left, top, right, bottom, sample) {
    for (let i = xs.indexOf(left); i >= 0 && xs[i] < right; i++) {
      for (let j = zs.indexOf(top); j >= 0 && zs[j] < bottom; j++) {
        const k = i + j * xs.length
        const w = xs[i + 1] - xs[i],
          d = zs[j + 1] - zs[j]
        const u = axis(xs[i], xs[i + 1], w),
          v = axis(zs[j], zs[j + 1], d)
        const data = new Float32Array((w + 1) * (d + 1))
        let changed = false
        for (let a = 0; a <= d; a++)
          for (let b = 0; b <= w; b++) {
            const y = triHeight(h, xs.length, k, b / w, a / d)
            const cut = sample(u[b], v[a], y)
            if (cut !== y) changed = true
            data[a * (w + 1) + b] = cut
          }
        if (changed) patches.set(k, { u, v, w, d, data })
      }
    }
  }
  // The valeting pads are level across each lane. Blend into the
  // forecourt before the main road and keep the existing bridge above.
  detailPatch(1600, 960, 1664, 1016, levelYard)
  detailPatch(1952, 1392, 2032, 1448, levelYard)
  detailPatch(-48, 720, 0, 752, excavation)
  detailPatch(-1072, 512, -768, 664, piazzaCut)
  return patches
}
export function refinedHeight(p, u, v) {
  const x = u * p.w,
    z = v * p.d,
    c = Math.min(p.w - 1, x | 0),
    r = Math.min(p.d - 1, z | 0)
  return triHeight(p.data, p.w + 1, r * (p.w + 1) + c, x - c, z - r)
}
// Include adjacent patches when estimating edge slopes, even across
// streaming tile boundaries. Both tiles then light the join identically.
function gradient(patches, columns, key, a, b) {
  let { w, d } = patches.get(key)
  // Four cells can meet at a corner. Pick the same available neighbour
  // regardless of load order at the edge of the refined region.
  if ((a === 0 || a === d) && (b === 0 || b === w)) {
    const nw = key - (a === 0 ? columns : 0) - (b === 0 ? 1 : 0)
    key = [nw, nw + 1, nw + columns, nw + columns + 1].find((k) => patches.has(k))
    // The neighbouring tile may use shorter cells at the grid transition.
    w = patches.get(key).w
    d = patches.get(key).d
    a = key - nw < columns ? d : 0
    b = (key - nw) % columns === 0 ? w : 0
  }
  const { u, v, data } = patches.get(key)
  const k = a * (w + 1) + b,
    n = w + 1
  const left = b > 0 ? data[k - 1] : patches.get(key - 1)?.data[k + w - 1]
  const right = b < w ? data[k + 1] : patches.get(key + 1)?.data[k - w + 1]
  const above = a > 0 ? data[k - n] : patches.get(key - columns)?.data.at(-2 * n + b)
  const below = a < d ? data[k + n] : patches.get(key + columns)?.data[n + b]
  const dx =
    ((right ?? data[k]) - (left ?? data[k])) / ((u[1] - u[0]) * (left != null && right != null ? 2 : 1))
  const dz =
    ((below ?? data[k]) - (above ?? data[k])) / ((v[1] - v[0]) * (above != null && below != null ? 2 : 1))
  const len = Math.hypot(dx, dz, 1)
  return [-dx / len, dz / len, 1 / len]
}
export function refineTile(g, patches, columns, i, j, nx, nz) {
  const cells = new Map()
  for (let a = 0; a < nx; a++)
    for (let b = 0; b < nz; b++) {
      const key = (j + b) * columns + i + a
      if (patches.has(key)) cells.set(a + b * nx, key)
    }
  if (!cells.size) return
  const { position: p, uv: t, normal } = g.attributes
  const pos = Array.from(p.array),
    uv = Array.from(t.array),
    norms = Array.from(normal.array)
  const index = [],
    existing = g.index.array,
    vertices = new Map()
  for (let slot = 0; slot < nx * nz; slot++) {
    const key = cells.get(slot)
    if (key == null) {
      for (let k = slot * 6; k < slot * 6 + 6; k++) index.push(existing[k])
      continue
    }
    const { u, v, data, w, d } = patches.get(key),
      row = []
    for (let a = 0; a <= d; a++)
      for (let b = 0; b <= w; b++) {
        // Rows on the northern hills can have three times as many cuts
        // as rows in the same tile below them. Key by exact world vertex
        // instead of a per-row stride. Coordinates are on a half-metre grid.
        const loc = v[a] * 65536 + u[b]
        let id = vertices.get(loc)
        const k = a * (w + 1) + b
        if (id == null) {
          id = pos.length / 3
          vertices.set(loc, id)
          pos.push(u[b], -v[a], data[k])
          uv.push(u[b] / 2300 + 0.5, 0.5 - v[a] / 2300)
          norms.push(...gradient(patches, columns, key, a, b))
        }
        row.push(id)
        if (a > 0 && b > 0) {
          const l = row[k - w - 2],
            r = row[k - w - 1],
            m = row[k - 1]
          index.push(l, m, r, m, id, r)
        }
      }
  }
  g.setIndex(index)
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2))
  g.setAttribute('normal', new BufferAttribute(new Float32Array(norms), 3))
}

// Return the local depth required below a building's level floor. Sampling
// along each face catches hollow lanes and drops between the two corners.
export function footing(x, z, X, Z, datum, relief) {
  const n = Math.max(1, Math.ceil(Math.hypot(X - x, Z - z) / 4))
  let depth = 4
  for (let i = 0; i <= n; i++) {
    const t = i / n
    depth = Math.max(depth, datum - relief(x + (X - x) * t, z + (Z - z) * t) + 0.56)
  }
  return depth
}
