import { hove, roedean } from './firePlan.js'
import { fixedWall, wall } from './streets.js'

// Carve a full-height opening in the surveyed envelope. Preserve
// party walls and roofs over the lower office wings either side.
export function stationShell(site, pts, surf, finish, roof, tint, register) {
  const { bay, h } = site
  const { room, edge, lintel, at, width } = bay
  if (site === roedean) {
    for (const corners of [
      [0, 1, 10, 11, 12, 13],
      [2, 3, 4, 5, 6, 7, 8, 9],
    ]) {
      surf.flat(
        roof,
        corners.map((i) => pts[i]),
        h,
        3.8,
      )
    }
  } else surf.flat(roof, pts, h, 3.8)
  for (let i = 0; i < pts.length; i++) {
    const left = pts[i],
      right = pts[(i + 1) % pts.length]
    const L = Math.hypot(right[0] - left[0], right[1] - left[1])
    const rise = site === roedean && (i === edge || i === 1) ? 5.38 : h
    const segment = (a, b, u, v, y = 0) => {
      if (register) {
        if (y > 0) fixedWall(a, b, surf.datum + y, surf.datum + rise)
        else wall(a, b, rise).plot = surf.plot
      }
      surf.quad(finish, ...a, ...b, y, rise - y, u / 3.8, (y || -4) / 3.8, v / 3.8, rise / 3.8, tint)
    }
    if (i !== edge) segment(left, right, 0, L)
    else {
      segment(left, room[3], 0, at - width / 2)
      segment(room[3], room[2], at - width / 2, at + width / 2, lintel)
      segment(room[2], right, at + width / 2, L)
    }
  }
  if (register) {
    for (const k of [3, 0, 1]) wall(room[k], room[(k + 1) % 4], lintel)
    if (site === hove) wall([-3916.34, -1447.35], [-3916.4, -1457.2], 5.65)
  }
}
