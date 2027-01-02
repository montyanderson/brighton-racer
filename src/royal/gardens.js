import { gardenPoint, arrival, sides, southGate } from './plan.js'
import { aggregate } from '../valley/square.js'
import { tile } from '../streetFinish.js'
import { illuminated } from '../illumination.js'
import { mobile } from '../device.js'
import * as T from 'three'

// The paths are draped on the same triangles as the front wheels. In
// particular, the south end of the drive falls below the porch.
let coping
export function walks(surf) {
  const gravel = aggregate()
  if (!coping) {
    const map = tile(mobile ? 'flags-small' : 'flags', 3.41 / 2.43, false)
    coping = illuminated(new T.MeshLambertMaterial({ map, side: T.DoubleSide, color: 0xeedfc4 }))
    coping.userData.floor = true
  }
  const area = (path, mat = gravel, y = 0.171) =>
    surf.flat(
      mat,
      path.map(([u, v]) => gardenPoint(u, v)),
      y,
      mat === gravel ? 5.34 : 3.41,
    )
  const ring = (n, edge, lo, hi, mat = gravel, y = 0.171) => {
    let a, b
    for (let i = 0; i <= n; i++) {
      const c = edge(i / n, lo),
        d = edge(i / n, hi)
      if (i) area([a, b, d, c], mat, y)
      a = c
      b = d
    }
  }
  // Turning ellipse at the carriage entrance. The arch faces a short
  // straight section carried up from Pavilion Buildings.
  const lane = (t, w) => {
    const a = t * 2 * Math.PI
    const x = Math.sin(a),
      z = Math.cos(a)
    return [arrival[0] + (13.56 + w) * x, -32.79 + (7.23 + w) * z - 1.54 * Math.max(0, z - 0.415) ** 2]
  }
  ring(52, lane, -1.977, 2.097)
  for (const side of sides) ring(52, lane, side * 1.952, side * 2.152, coping, 0.176)
  const z = southGate[1]
  area(
    [
      [-36.83, z - 1.728],
      [-18.874, z - 1.847],
      [-18.74, z + 1.83],
      [-36.81, z + 1.767],
    ],
    gravel,
    0.179,
  )
  area(
    [
      [-10.29, -29.08],
      [-1.159, -29.08],
      [-1.159, -21.76],
      [-10.29, -21.76],
    ],
    coping,
    0.182,
  )
  area(
    [
      [-1.19, -29.42],
      [-0.88, -23.79],
      [2.41, -23.816],
      [5.304, -24.791],
      [7.72, -26.58],
      [9.52, -29.38],
      [9.68, -31.81],
      [5.021, -31.73],
      [4.43, -30.37],
      [2.549, -29.238],
      [-0.131, -28.173],
    ],
    gravel,
    0.175,
  )
  area(
    [
      [-10.25, -28.31],
      [-10.28, -23.405],
      [-14.441, -24.036],
      [-17.051, -25.049],
      [-19.09, -26.918],
      [-20.66, -29.832],
      [-16.702, -31.21],
      [-15.036, -29.558],
      [-12.44, -28.817],
    ],
    gravel,
    0.175,
  )
  // Two routes join the oval on the west side.
  area(
    [
      [-17.081, -38.723],
      [-13.33, -43.75],
      [-12.784, -46.42],
      [-10.618, -45.89],
      [-11.111, -42.431],
      [-12.927, -39.29],
    ],
    gravel,
    0.179,
  )
  area(
    [
      [1.018, -40.669],
      [3.591, -43.897],
      [6.041, -47.69],
      [8.358, -46.69],
      [5.483, -41.94],
      [5.923, -38.07],
    ],
    gravel,
    0.18,
  )
  area(
    [
      [16.713, -21.356],
      [40.001, -21.56],
      [40.1, -17.43],
      [16.8, -17.31],
    ],
    coping,
    0.171,
  )
  area(
    [
      [46.92, -14.706],
      [51.29, -14.706],
      [51.29, 1.28],
      [46.92, 1.28],
    ],
    coping,
    0.171,
  )
  // The pale walk between the lily pond and the retaining wall.
  const bow = (t, w) => {
    const a = (0.5 - t) * 1.897
    return [-5.349 + Math.sin(a) * (8.038 + w), 50.038 + Math.cos(a) * (7.765 + w)]
  }
  ring(23, bow, -1.084, 1.384)
  ring(23, bow, -1.242, -1.079, coping, 0.18)
  for (const s of sides) {
    const x = -5.46 + s * 5.555
    area(
      [
        [x, 51.663],
        [x + 2.9 * s, 51.631],
        [x + 2.911 * s, 56.65],
        [x - 0.338 * s, 56.943],
      ],
      gravel,
      0.18,
    )
  }
}
