import { aprons, layout } from './lotPlan.js'
import { pole } from './art.js'
import { lantern } from './illumination.js'
import { relief } from './grade.js'

export function addLots(at) {
  for (const q of aprons) {
    const block = at((q.x + q.endX) / 2, (q.z + q.endZ) / 2)
    ;(block.lots ??= []).push(q)
  }
}

export function forecourts(block, surf, put, along, ground, line, parking) {
  for (const site of block.lots ?? []) {
    surf.flat(ground[site.kind], site.pts, 0.162, site.kind === 2 ? 3.41 : 2110, site.holes)
    let flags = 0
    for (const row of site.rows) {
      const { a, c, s, x, z, point, count, width: w, length } = layout(row)
      const first = -w / 2,
        end = first + w * count,
        b = length / 2
      const stripe = (l, u, r, v) =>
        surf.flat(line, [point(l, u), point(l, v), point(r, v), point(r, u)], 0.178, 2110)
      // Extend both end lines where spaces meet. Leave the aisle end open.
      for (let j = 0; j <= count; j++) {
        const d = first + j * w
        stripe(d - 0.044, -b + 0.024, d + 0.044, b - 0.104)
      }
      stripe(first - 0.045, b - 0.104, end + 0.045, b - 0.013)
      if (count < 5) continue
      const u = x - s * (b - 0.174),
        v = z + c * (b - 0.174)
      if (!flags || count >= 11) {
        const lamp = flags % 2 !== 0
        const h = lamp ? 6.56 : 2.31
        put(pole, 0x454c4f, u, 0.157 + h / 2, v, lamp ? 0.089 : 0.061, h, lamp ? 0.089 : 0.061)
        put(pole, 0x353941, u, 0.439, v, 0.193, 0.55, 0.193)
        if (!flags) along(u, v, a)(parking, 0, 2.291, 0, 0.51, 0.634, 0.078)
        if (lamp) {
          along(u, v, a)(0x333435, 0, h + 0.16, -0.38, 0.432, 0.151, 0.941)
          along(u, v, a)(0xfff1d2, 0, h + 0.09, -0.451, 0.377, 0.119, 0.781)
          lantern(u, v, relief(u, v) + 0.162, h)
        }
      }
      flags++
    }
  }
}
