import * as T from 'three'
import { roadInk, stripeUV } from './roadPaint.js'
import { roadGrain } from './streetFinish.js'
import { illuminated } from './illumination.js'

let green
const half = 1.715
const part = (p, v) => [p.x + p.nx * v, p.z + p.nz * v]

export function cycleStrip(surf, { left, right, len, c, s, distance, cross }) {
  if (!green) {
    green = illuminated(
      new T.MeshLambertMaterial({
        map: roadGrain(),
        color: new T.Color(0xa4d9bd).multiplyScalar(1.714),
        side: T.DoubleSide,
      }),
    )
    green.userData.floor = true
  }
  const { x, z } = left
  const strip = (a, b) => [part(left, a), part(right, a), part(right, b), part(left, b)]
  const run = (X, Z) => (X - x) * c + (Z - z) * s
  const side = (X, Z) => (Z - z) * c - (X - x) * s
  const ink = roadInk()
  const edge = (row, v, w, period = 6) => {
    surf.flat(ink, strip(v - w * 0.5, v + w * 0.5), 0.144, 1, [], true, (X, Z) => [
      (run(X, Z) + distance) / period,
      stripeUV(row, Math.max(-0.499, Math.min(0.499, (side(X, Z) - v) / w))),
    ])
  }
  surf.flat(green, strip(-half, half), 0.132, 2300)
  edge(8, -half + 0.091, 0.144)
  edge(9, half - 0.107, 0.139)
  edge(6, 0, 0.142, 6.44)
  const p = (u, v) => [x + u * c - v * s, z + u * s + v * c]
  function decal(row, u, length, width, y) {
    const a = u - 0.5 * length,
      b = u + 0.5 * length
    surf.flat(
      ink,
      [p(a, -width * 0.5), p(b, -width * 0.5), p(b, width * 0.5), p(a, width * 0.5)],
      y,
      1,
      [],
      true,
      (X, Z) => [(run(X, Z) - a) / length, stripeUV(row, side(X, Z) / width)],
    )
  }
  const next = Math.floor((distance + 24) / 43) * 43 + 19.001 - distance
  if (next >= 0 && next < len) decal(20, next, 5.747, 3.091, 0.147)
  // Two rows of give-way blocks at each mapped crossing.
  if (cross)
    for (const d of [-1, 1]) {
      const u = len + 1.391 * d
      surf.flat(
        ink,
        [p(u - 0.168, -1.59), p(u - 0.168, 1.59), p(u + 0.168, 1.59), p(u + 0.168, -1.59)],
        0.152,
        1,
        [],
        true,
        (X, Z) => [0.5 + side(X, Z) / 3.18, stripeUV(21, (run(X, Z) - u) / 0.336)],
      )
    }
}
