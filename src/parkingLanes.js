import { workshops } from './workshopPlan.js'
import { halls } from './firePlan.js'
import { aprons, layout } from './lotPlan.js'
import { pole } from './art.js'
import { lantern } from './illumination.js'
import { relief } from './grade.js'

export function addLots(at) {
  for (const { x, z, bay } of [...halls, ...workshops]) at(x, z).serviceBay = bay
  for (const q of aprons) {
    const block = at((q.x + q.endX) / 2, (q.z + q.endZ) / 2)
    ;(block.lots ??= []).push(q)
  }
}

export function forecourts(block, surf, put, along, ground, line, parking) {
  if (block.serviceBay) {
    const { room, front, rect, depth, width, apron } = block.serviceBay
    surf.flat(ground[2], room, 0.172, 4.5)
    surf.flat(ground[0], front, 0.172, 2110)
    for (const side of [-1, 1]) {
      const u = side * (width / 2 - 0.31)
      surf.flat(line, rect(u - 0.05, -depth + 0.63, u + 0.05, Math.min(apron[3] - 0.13, 5.7)), 0.18, 2110)
    }
    surf.flat(line, rect(-width / 2 + 0.26, -depth + 0.63, width / 2 - 0.26, -depth + 0.72), 0.18, 2110)
  }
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
