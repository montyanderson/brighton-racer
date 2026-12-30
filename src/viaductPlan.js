import levels from './elevated.json' with { type: 'json' }

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
function ease(t) {
  const u = clamp(t)
  return u * u * (3 - 2 * u)
}
const cell = (v) => Math.floor(v / 32)
const index = (x, z) => x * 1024 + z
const cells = new Map()
export const bridges = [],
  tunnels = []

// Only cut the lower carriageways. The spans above them are separate
// meshes. Returning the lower level here also keeps trees, the landscape,
// the road shader and ground shadows on the correct side of a bridge.
function excavate(xs, zs, y) {
  const ramps = []
  for (const line of levels.portals) {
    for (let i = 1; i < line.length; i++) {
      const [x, z, h] = line[i - 1],
        [X, Z, H] = line[i]
      const u = X - x,
        v = Z - z
      ramps.push({ x, z, h, u, v, w: H - h, t: 1 / (u * u + v * v) })
    }
  }
  for (let j = 0; j < zs.length; j++) {
    const z = zs[j]
    if (z > 1430 || (z < 1040 && z > -3320) || z < -5140) continue
    for (let i = 0; i < xs.length; i++) {
      const x = xs[i],
        k = i + xs.length * j
      if (z < 0) {
        let cut = 0
        for (const [a, b, depth, width] of levels.cuts) {
          if (Math.abs(b - z) > width * 3 || Math.abs(a - x) > width * 3) continue
          cut = Math.max(cut, depth * Math.exp((-0.5 * ((x - a) ** 2 + (z - b) ** 2)) / (width * width)))
        }
        y[k] -= cut
      } else if (x >= 1904 && x <= 1952 && z >= 1304 && z <= 1336) {
        const w = ease((25 - Math.abs(x - 1928)) / 14) * ease((18 - Math.abs(z - 1316)) / 8)
        y[k] += w * (Math.min(y[k], 5.69) - y[k])
      } else if (x > 1978 && x < 2446) {
        // The two portals have different gradients. Use the lower one
        // where a coarse cell touches both channels.
        let h = y[k]
        for (const r of ramps) {
          const dx = x - r.x,
            dz = z - r.z
          const t = clamp((dx * r.u + dz * r.v) * r.t)
          const d = Math.hypot(dx - r.u * t, dz - r.v * t)
          if (d >= 29) continue
          const w = ease((29 - d) / 18)
          h = Math.min(h, y[k] + (r.h + t * r.w - y[k]) * w)
        }
        y[k] = h
      }
    }
  }
}
function segment(path, a, b) {
  const u = b.x - a.x,
    v = b.z - a.z
  const length = Math.hypot(u, v)
  const s = { a, b, c: u / length, s: v / length, length, path }
  const r = path.half + 5
  for (let i = cell(Math.min(a.x, b.x) - r); i <= cell(Math.max(a.x, b.x) + r); i++) {
    for (let j = cell(Math.min(a.z, b.z) - r); j <= cell(Math.max(a.z, b.z) + r); j++) {
      const k = index(i, j)
      if (!cells.has(k)) cells.set(k, [])
      cells.get(k).push(s)
    }
  }
  return s
}

function normals(path) {
  const { nodes } = path
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i],
      a = path.segments[Math.max(0, i - 1)],
      b = path.segments[Math.min(i, path.segments.length - 1)]
    const f = 1 / Math.max(1.51, 1 + a.c * b.c + a.s * b.s)
    node.nx = -(a.s + b.s) * f
    node.nz = (a.c + b.c) * f
  }
}

export function prepareCrossings(xs, zs, y, ground) {
  excavate(xs, zs, y)
  cells.clear()
  bridges.length = 0
  for (const [id, name, width, oneway, pts] of levels.decks) {
    const path = { id, name, half: width / 2, oneway, nodes: [], segments: [], length: 0 }
    const nodes = path.nodes
    let total = 0
    for (let i = 1; i < pts.length; i++)
      total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
    for (let i = 1; i < pts.length; i++) {
      const [a, b, h] = pts[i - 1],
        [X, Z, H] = pts[i]
      const L = Math.hypot(X - a, Z - b)
      const steps = Math.ceil(L / 4.2)
      for (let j = i === 1 ? 0 : 1; j <= steps; j++) {
        const f = j / steps
        const x = a + (X - a) * f,
          z = b + (Z - b) * f
        const d = path.length + L * f
        const base = ground(x, z) + 0.17
        const join = Math.min(
          id === 5051843 || id === 14
            ? 1
            : ease(d / (id === 13 ? 36 : id === 12 || id === 330673951 ? 5 : 19)),
          id === 13 || id === 14 ? 1 : ease((total - d) / (id === 11 ? 53 : 19)),
        )
        const y = base + Math.max(0, h + (H - h) * f - base) * join
        const node = { x, z, y, d, base }
        if (nodes.length) path.segments.push(segment(path, nodes.at(-1), node))
        nodes.push(node)
      }
      path.length += L
    }
    normals(path)
    bridges.push(path)
  }
  // The covered approaches are absent from the laser surface. Follow
  // the same lower road that the wheels use, including both exits of
  // the fork. Store the soffit only, never use it as another road.
  tunnels.length = 0
  for (const [id, width, pts] of levels.tunnels) {
    const path = { id, half: width * 0.5, cover: true, nodes: [], segments: [], length: 0 }
    let previous
    for (let i = 1; i < pts.length; i++) {
      const [x, z] = pts[i - 1],
        [u, v] = pts[i]
      const length = Math.hypot(u - x, v - z)
      const steps = Math.ceil(length / 3.8)
      for (let j = i === 1 ? 0 : 1; j <= steps; j++) {
        const t = j / steps
        const X = x + t * (u - x),
          Z = z + t * (v - z)
        const deck = sample(X, Z, previous, Math.atan2(u - x, z - v), false)
        const base = (previous = Math.max(ground(X, Z) + 0.02, deck ?? -Infinity))
        const point = { x: X, z: Z, base, y: base + 5.06, d: path.length + t * length }
        const last = path.nodes.at(-1)
        if (last) path.segments.push(segment(path, last, point))
        path.nodes.push(point)
      }
      path.length += length
    }
    normals(path)
    tunnels.push(path)
  }
}

function sample(x, z, prior, heading, above) {
  const possible = cells.get(index(cell(x), cell(z)))
  if (!possible) return
  let best,
    bestRoad,
    score = Infinity
  for (const r of possible) {
    const { a, b, path } = r
    if (path.cover && !above) continue
    const u = x - a.x,
      v = z - a.z
    const d = clamp(u * r.c + v * r.s, 0, r.length)
    const side = (u - d * r.c) ** 2 + (v - d * r.s) ** 2
    if (side > (path.half + 0.53) ** 2) continue
    const level = a.y + ((b.y - a.y) * d) / r.length
    if (above) {
      if (level > prior + 1.34 && (best == null || level < best)) best = level
      continue
    }
    if (prior != null && level > prior + 1.12) continue
    if (heading != null) {
      const same = Math.sin(heading) * r.c - Math.cos(heading) * r.s
      if (Math.abs(same) < 0.77) continue
    }
    const split = bestRoad && path !== bestRoad && Math.abs(level - best) > 0.52
    if (split ? level > best : side < score) {
      bestRoad = path
      score = side
      best = level
    }
  }
  return best
}
// Prior height selects the current storey. Traffic entering the visible
// area instead matches its route heading so it can start on either deck.
export const bridgeHeight = (x, z, prior, heading) => sample(x, z, prior, heading, false)
export const ceiling = (x, z, prior) => sample(x, z, prior, undefined, true)

export const approaches = [
  [
    4.74,
    [
      [2124, 1250.5],
      [2104, 1251.6],
      [2098, 1253],
      [2086, 1259],
      [2076.3, 1269.8],
    ],
  ],
  [
    3.17,
    [
      [2061, 1250],
      [2067, 1252.8],
      [2073.1, 1258.6],
      [2075.7, 1264.5],
      [2076.3, 1269.8],
    ],
  ],
  [
    4.09,
    [
      [2210.5, 1297.9],
      [2220, 1298.91],
      [2243.4, 1301.2],
    ],
  ],
  [
    3.86,
    [
      [2144.5, 1259.2],
      [2141.4, 1253.1],
      [2139.4, 1244],
    ],
  ],
]

// Do not put lights, street furniture or trees through the tunnel walls.
// This shares the bridge index, bounding the work outside East Brighton.
export function inTunnel(x, z, pad = 0) {
  if (x < 2013 || x > 2255 || z < 1236 || z > 1348) return false
  if (z < 1311)
    for (const [w, pts] of approaches) {
      for (let i = 1; i < pts.length; i++) {
        const [a, b] = pts[i - 1],
          [u, v] = pts[i],
          dx = u - a,
          dz = v - b
        const t = clamp(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))
        if ((x - a - t * dx) ** 2 + (z - b - t * dz) ** 2 < (w + pad) ** 2) return true
      }
    }
  const possible = cells.get(index(cell(x), cell(z)))
  if (possible)
    for (const { a, path, c, s, length } of possible) {
      if (!path.cover) continue
      const u = x - a.x,
        v = z - a.z,
        d = clamp(u * c + v * s, 0, length)
      if ((u - d * c) ** 2 + (v - d * s) ** 2 < (path.half + pad) ** 2) return true
    }
  return false
}
