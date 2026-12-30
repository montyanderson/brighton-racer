// Five OSM sections form three concrete boxes beneath Marine Drive. The
// middle one splits underground into the marina descent and west slip.
import * as T from 'three'
import { fixedWall } from './streets.js'
import { lantern } from './illumination.js'
import { tunnels, approaches } from './viaductPlan.js'
import { safe } from './device.js'

const tubes = 0xd9eee4
const light = new T.MeshBasicMaterial({ color: tubes })
const marker = new T.MeshBasicMaterial({ color: 0xffdb85 })
const side = (n, t) => [n.x + n.nx * t, n.z + n.nz * t]
const forks = new Set([953003083, 238556535])
const entrance = 953003084
function edges({ path, a, b }) {
  if (path.id === 953003083 && a.d < 18) return [-1]
  if (path.id === 238556535 && a.d < 21) return [1]
  return [-1, 1]
}
export function borePlan() {
  for (const path of tunnels) {
    let next = 2.5
    for (const r of path.segments) {
      const { a, b } = r
      for (const s of edges(r)) {
        const t = s * (path.half + 0.02)
        fixedWall(side(a, t), side(b, t), Math.min(a.base, b.base) - 0.62, Math.max(a.y, b.y) + 0.23)
      }
      if (a.d >= next) {
        r.lit = true
        lantern(a.x, a.z, a.base, 4.76)
        next += 7.6
      }
    }
  }
}

export function lineBores(b) {
  const stone = 0x8b8b80
  for (const path of tunnels) {
    const w = path.half
    for (const [i, r] of path.segments.entries()) {
      const { a, b: end, c, s, length } = r
      const yaw = -Math.atan2(s, c)
      const pitch = Math.atan2(end.base - a.base, length)
      const beam = (col, h, thick, width, offset = 0, cast = true) => {
        const [x, z] = side(a, offset),
          [X, Z] = side(end, offset)
        const dy = end.base - a.base
        const d = Math.hypot(X - x, Z - z)
        b(
          col,
          (x + X) * 0.5,
          (a.base + end.base) * 0.5 + h,
          (z + Z) * 0.5,
          Math.hypot(d, dy) + 0.115,
          thick,
          width,
          -Math.atan2(Z - z, X - x),
          Math.atan2(dy, d),
          0,
          cast,
        )
      }
      const across = (u, col, h, len, height, width, t = 0, cast = true) => {
        b(
          col,
          a.x + c * u - s * t,
          a.base + u * Math.tan(pitch) + h,
          a.z + s * u + c * t,
          len,
          height,
          width,
          yaw,
          pitch,
          0,
          cast,
        )
      }
      const branch = forks.has(path.id)
      const flare = (branch && a.d < 7) || (path.id === entrance && end.d >= path.length - 6)
      beam(0x53524c, 5.32, 0.52, 2 * w + (flare ? 3.61 : 2.15))
      beam(0x353b3c, 5.034, 0.07, w * 1.81)
      for (const dir of edges(r)) {
        const edge = dir * w
        beam(i % 3 ? stone : 0x85867e, 2.36, 6.11, 1.025, edge + dir * 0.51)
        beam(0x666962, 1.136, 1.08, 0.07, edge - dir * 0.031)
        beam(0x575a55, 0.43, 0.53, 0.11, edge - dir * 0.05)
        beam(0x827d73, 0.141, 0.274, 0.68, edge - dir * 0.335)
        beam(0xc3b792, 0.254, 0.072, 0.094, edge - dir * 0.665, false)
        if (!safe) {
          across(0.02, 0x50534f, 2.808, 0.053, 4.4, 0.05, edge - dir * 0.062, false)
          beam(0x555955, 4.507, 0.16, 0.17, edge - dir * 0.116, false)
          beam(0x494d4c, 4.733, 0.058, 0.1, edge - dir * 0.075, false)
          across(1, marker, 0.719, 0.155, 0.088, 0.07, edge - dir * 0.1, false)
        }
        if (!flare) beam(0x4b4c48, 4.96, 0.23, 0.48, dir * w * 0.636, false)
        if (r.lit) across(0.91, light, 4.816, 1.73, 0.08, 0.266, dir * w * 0.634, false)
      }
      if (!safe) across(0.12, 0x42413a, 4.98, 0.146, 0.114, w * 1.76, 0, false)
      if ((i === 0 && !branch) || (i === path.segments.length - 1 && path.id !== entrance)) {
        const u = i === 0 ? 0 : length,
          front = i === 0 ? -1 : 1
        // Deep lintel, shuttered concrete and vertical expansion joints.
        const span = w + 0.94
        const h = (path.id === 61640497 && u > 0) || path.id === entrance ? 1.87 : 0.96
        across(u, stone, 5.02 + h * 0.5, 0.82, h, span * 2)
        across(u, 0x777870, 5.08 + h, 0.94, 0.14, span * 2 + 0.12)
        across(u, 0x434842, 5.012, 0.85, 0.13, span * 2)
        for (let j = -2; j <= 2; j++) {
          across(u + front * 0.426, 0x595954, 5.02 + h * 0.5, 0.04, h, 0.043, (j * span) / 2.58, false)
        }
        for (const dir of [-1, 1]) {
          across(u, 0x969588, 2.52, 0.91, 5.14, 0.95, dir * (w + 0.45))
          across(u + front * 0.491, 0x242924, 1.15, 0.09, 0.67, 0.414, dir * (w + 0.4))
          for (const dy of [0.975, 1.288])
            across(u + front * 0.54, marker, dy, 0.041, 0.113, 0.303, dir * (w + 0.4), false)
        }
      }
    }
  }
}

// Drape the driving strip over the actual terrain triangles. At the
// entrances the road markings above the tunnel belong on the upper span.
export function tunnelPaving(at) {
  for (const [w, pts] of approaches) {
    for (let i = 1; i < pts.length; i++) {
      const [x, z] = pts[i - 1],
        [X, Z] = pts[i]
      const L = Math.hypot(X - x, Z - z),
        c = (X - x) / L,
        s = (Z - z) / L
      const p = (u, v) => [x + u * c - v * s, z + u * s + v * c]
      ;(at(x, z).bores ??= []).push([[p(-1, -w), p(L + 1, -w), p(L + 1, w), p(-1, w)], false])
    }
  }
  for (const path of tunnels) {
    const w = path.half - 0.34
    for (const { a, b, c, s } of path.segments) {
      const start = a.d === 0 ? 3.19 : 0,
        end = b.d === path.length ? 3.19 : 0
      const A = { ...a, x: a.x - c * start, z: a.z - s * start }
      const B = { ...b, x: b.x + c * end, z: b.z + s * end }
      const strip = (x, X) => [side(A, x), side(B, x), side(B, X), side(A, X)]
      const lines = (at(a.x, a.z).bores ??= [])
      lines.push([strip(-w, w), false])
      if (!forks.has(path.id) && a.d > 1 && end === 0) {
        for (const dir of [-1, 1]) lines.push([strip((w - 0.65) * dir, (w - 0.54) * dir), true])
      }
    }
  }
}
