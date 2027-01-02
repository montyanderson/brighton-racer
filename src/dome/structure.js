import {
  churchPoint,
  onChurch,
  pair,
  entrance,
  gap,
  galleryEdge,
  rail,
  stock,
  volumes,
  porch,
  columns,
  octagon,
  drum,
  copper,
} from './plan.js'

// Profile the pitched and lantern roofs from the same datums as the mesh.
// Rectangles are [left, right, back, front, curb, rise, ridge direction].
export const hips = {
  museum: [
    ...[-46.97, -36.47, -26.04].map((x) => [x - 5.107, x + 5.107, -10.44, -0.229, 11.861, 2.782, 0]),
    [-47.92, -41.59, -45.021, -13.512, 9.713, 2.218, 1],
    [-41.39, -32.651, -44.75, -13.44, 10.64, 2.749, 1],
    [-48.1, -26.832, -55.051, -45.196, 9.715, 2.806, 2],
    ...Array.from({ length: 5 }, (_, i) => [
      -32.38,
      -25.06,
      -44.583 + 6.23 * i,
      -38.53 + 6.23 * i,
      10.013,
      1.877,
      0,
    ]),
  ],
  hall: [
    [-12.89, -0.426, -9.919, -0.275, 11.598, 1.576, 2],
    [6.691, 14.598, -14.024, -0.512, 10.482, 1.731, 1],
    [-19.342, 13.307, -24.306, -16.208, 8.935, 1.425, 2],
    [-12.53, 0.29, -34.072, -25.149, 11.816, 2.795, 0],
    [14.35, 30.702, -53.529, -0.77, 9.415, 3.264, 1],
  ],
  exchange: [[31.462, 37.329, -53.094, -12.83, 9.43, 1.754, 1]],
  studio: [[38.12, 50.392, -48.237, -34.06, 10.251, 2.62, 1]],
}
export function summit([l, r, b, f, y, h, dir], x, z) {
  const dx = Math.min(x - l, r - x),
    dz = Math.min(z - b, f - z)
  if (dx < 0 || dz < 0) return -Infinity
  const slope =
    dir === 1
      ? Math.min(dx, dz) / ((r - l) / 2)
      : dir === 2
        ? Math.min(dx, dz) / ((f - b) / 2)
        : Math.min(dx / (r - l), dz / (f - b)) * 2
  return y + h * Math.max(0, slope)
}
export function ashlars(radius) {
  const t = radius / drum.r
  return drum.eaves + drum.rise * Math.max(0, 1 - t * t) ** 0.623
}
export const cover = {
  hall: [[-20.52, 0], [19.37, 0], ...octagon, [-23.32, -37.31], [-23.32, -14], [-20.52, -14]],
  museum: stock,
}
export const span = ([l, r, b, f]) => [
  [l, b],
  [l, f],
  [r, f],
  [r, b],
]
export function skyline(part, u, v) {
  let h = part === 'hall' ? drum.eaves : part === 'museum' ? 9.687 : volumes[part][4]
  if (part === 'hall') {
    const r = Math.hypot(u - drum.x, v - drum.z)
    if (r < drum.r) h = r < 2.55 ? 19.393 + 2.32 * Math.sqrt(1 - (r / 2.55) ** 2) : ashlars(r)
    if (v > -13.94 && u < 14.35) h = Math.max(h, u > 6.68 ? 10.45 : 11.59)
    for (const x of copper) {
      const d = Math.hypot(x - u, v + 5.002)
      if (d < 3.464) h = Math.max(h, 14.04 + 4.26 * Math.sqrt(1 - (d / 3.464) ** 2))
    }
  }
  if (part === 'museum' && v > -13.912) h = 11.78
  if (part === 'exchange') h = Math.max(h, summit(hips.hall.at(-1), u, v))
  for (const hip of hips[part] || []) h = Math.max(h, summit(hip, u, v))
  return h
}
export function domeWalls(part, { fixedWall, roofs, index, base }) {
  const point = (p) => churchPoint(...p)
  function line(a, b, y, lo = -32) {
    const edge = fixedWall?.(point(a), point(b), base + lo, base + y)
    if (edge) edge.plot = index
  }
  function path(pts, h, lo, loop = false) {
    for (let j = 1; j < pts.length; j++) line(pts[j - 1], pts[j], h, lo)
    if (loop) line(pts.at(-1), pts[0], h, lo)
  }
  const outline = cover[part] ?? span(volumes[part])
  const height = part === 'hall' ? 9.415 : part === 'museum' ? 9.687 : volumes[part][4]
  const r = roofs?.add(index, outline.map(point), base + height)
  if (r) r.contour = (x, z) => base + skyline(part, ...onChurch(x, z))
  if (part === 'hall') {
    // The stalls have no fixed seating in standing configuration. Leave
    // the foyer, its curved central passage and the stage apron connected.
    path(outline.slice(1), 9.61)
    line(outline[0], [entrance - gap, 0], 11.61)
    line([entrance + gap, 0], outline[1], 10.52)
    line([entrance - gap, 0], [entrance + gap, 0], 10.61, 4.662)
    for (const side of pair) {
      const u = entrance + side * gap
      path(
        [
          [u, 0],
          [u, -13.9],
          [side < 0 ? -22.18 : 14.052, -13.9],
        ],
        5.04,
      )
      const row = galleryEdge(side)
      path(row, 8.43)
      line(row[0], [side < 0 ? -22.18 : 14.052, -29.02], 8.43)
      line(row.at(-1), [row.at(-1)[0], rail], 8.43)
    }
    path(
      [
        [-13.455, -13.914],
        [-13.455, -17.218],
        [6.298, -17.218],
        [6.298, -13.914],
      ],
      1.746,
    )
    const left = galleryEdge(-1).at(-1),
      right = galleryEdge(1).at(-1)
    line([left[0], rail], [right[0], rail], 1.69)
    line([-22.18, -13.9], [-22.18, -29.02], 8.13)
    line([14.052, -13.9], [14.052, -29.02], 8.13)
  } else {
    path(outline, height, undefined, true)
    if (part === 'studio') {
      const ledge = span(volumes.terrace)
      path(ledge, volumes.terrace[4], undefined, true)
      roofs?.add(index, ledge.map(point), base + volumes.terrace[4])
    }
    if (part === 'museum') {
      const roof = span(porch)
      path(roof, porch[4], 3.908, true)
      for (const z of columns) line([-52.737, z - 0.212], [-52.737, z + 0.212], 4.07)
      roofs?.add(index, roof.map(point), base + porch[4])
    }
  }
}
