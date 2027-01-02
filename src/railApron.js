import * as T from 'three'
import { bend, level, point } from './stationPlan.js'
import { fixedWall } from './streets.js'

export const tracks = [-33.45, -23, -15.8, -1.8, 2, 12, 16, 38]
const islands = [
  [-31.4, -25],
  [-13.8, -3.8],
  [4, 10],
  [18, 36],
]

export function railApron(root, b, map) {
  const positions = [],
    uv = [],
    faces = [],
    colors = []
  const color = new T.Color()
  // A shared edge at each station chainage keeps the wide platforms
  // watertight around the bend. Rotated box sections leave large gaps.
  function strip(v, l, r, lo, hi, u, U, c = 0xffffff) {
    const n = positions.length / 3
    const a = bend(v),
      z = v - 8,
      d = bend(z)
    positions.push(l + a, lo, v, r + a, hi, v, r + d, hi, z, l + d, lo, z)
    uv.push(u, 0, U, 0, U, 1, u, 1)
    color.set(c)
    for (let k = 0; k < 4; k++) colors.push(color.r, color.g, color.b)
    faces.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  for (let j = 0; j < 23; j++) {
    const v = -41 - 8 * j
    const a = bend(v),
      d = bend(v - 8),
      angle = Math.atan2(a - d, 8)
    const length = Math.hypot(8, a - d)
    strip(v, -38.5, 49, -0.82, -0.82, 0.003, 0.04, 0xb5b5b5)
    if (j < 17)
      for (const [l, r] of islands) {
        const n = Math.ceil((r - l - 1.62) / 3.4)
        const w = (r - l - 1.62) / n
        for (let i = 0; i < n; i++) strip(v, l + 0.81 + i * w, l + 0.81 + (i + 1) * w, 0, 0, 0.501, 0.749)
        for (const side of [-1, 1]) {
          const x = side < 0 ? l : r
          strip(v, x - side * 0.81, x, 0, 0, 0.75, 0.96)
          strip(v, x, x, 0, -0.97, 0.959, 0.997, 0x87827c)
          fixedWall(point(x + a, v), point(x + d, v - 8), level - 1.2, level + 1)
        }
      }
    for (const x of tracks) {
      // Beyond the buffer at the end of the platform the westbound
      // running rails are already drawn by the moving train's route.
      if (x === -23 && j >= 18) continue
      strip(v, x - 1.8, x + 1.8, -0.64, -0.64, 0.001, 0.499)
      for (const offset of [-0.72, 0.72])
        b(0x959796, x + offset + (a + d) * 0.5, -0.54, v - 4, 0.113, 0.205, length + 0.059, angle)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  const ground = new T.Mesh(geo, new T.MeshLambertMaterial({ map, side: T.DoubleSide, vertexColors: true }))
  ground.name = 'Platforms and permanent way'
  ground.receiveShadow = true
  root.add(ground)
  // Paired stop lamps, timber buffers and rear platform signals.
  const lamp = new T.MeshBasicMaterial({ color: 0xff5537 })
  for (const x of tracks) {
    for (const k of [-1, 1]) {
      const u = x + bend(-42) + k * 0.759
      b(0x3d4241, u, -0.18, -42, 0.205, 1.09, 0.21)
      b(0x4f544e, u, -0.22, -42.75, 0.226, 0.16, 1.76, 0, 0, -0.51)
      b(lamp, u, 0.41, -41.83, 0.13, 0.13, 0.055)
    }
    const X = x + bend(-173) - 1.56
    b(0x505456, X, 1.09, -173, 0.125, 3.67, 0.13)
    b(0x252932, X, 2.78, -173, 0.47, 1.29, 0.35)
    b(lamp, X, 3.1, -172.81, 0.21, 0.209, 0.04)
  }
}
