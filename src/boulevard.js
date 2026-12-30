// Public access from Marina Way onto the western roundabout and
// the loop of service roads around the leisure park.
import * as T from 'three'
import { angle, parkPoint } from './deckPlan.js'
import { leisureY, loop } from './leisurePlan.js'
import { scenery, pole, orb, blob, tile } from './art.js'
import { relief } from './grade.js'
import { lantern } from './illumination.js'
import { mixedCar, roadTint } from './vehicleMix.js'
import { safe } from './device.js'

const rows = [
    [147, 65.3, 15],
    [147, 77.04, 13],
  ],
  pitch = 2.64
export function plazaFleet(spawn) {
  for (const i of [0, 2, 5, 6])
    spawn(-1, ...parkPoint(200.3 + i * 4.54, 135.65), angle + 0.718 + (i === 5 ? Math.PI : 0), 0)
  for (const [base, v, n] of rows) {
    for (let i = 0; i < n; i++) {
      if ((i * 79 + n) % 11 < 4) continue
      const [x, z] = parkPoint(base + pitch * i, v),
        seed = 4317 + 33 * i + n
      const m = mixedCar(seed)
      const t = spawn(m, x, z, angle + Math.PI * Number((n === 15) !== (seed % 4 !== 0)), 0)
      t.tint = roadTint(seed, m)
    }
  }
}

export function boulevardPaving(at) {
  const paint = (kind, pts) => {
    const points = pts.map((a) => parkPoint(...a))
    ;(at(...points[0]).boulevard ??= []).push([points, kind])
  }
  const slab = (kind, u, v, w, h) =>
    paint(kind, [
      [u, v],
      [u + w, v],
      [u + w, v + h],
      [u, v + h],
    ])
  function strip(kind, path, width) {
    const w = width * 0.5
    for (let j = 1; j < path.length; j++) {
      const [u, v] = path[j - 1],
        [x, z] = path[j]
      const len = Math.hypot(x - u, z - v),
        a = (x - u) / len,
        b = (z - v) / len
      const p = (d, r) => [u + d * a - r * b, v + d * b + r * a]
      const end = kind === 1 ? w * 0.39 : 0
      paint(kind, [p(-end, -w), p(len + end, -w), p(len + end, w), p(-end, w)])
    }
  }
  // Relief, UVs and wet-weather response are shared with the city surface.
  for (let u = 4; u < 245; u += 40) {
    slab(0, u, 47.14, Math.min(40, 245 - u), 47.86)
    slab(0, u, 95, Math.min(40, 245 - u), 49)
  }
  slab(0, 245, 66, 20, 35)
  slab(0, 245, 101, 18.5, 23)
  slab(0, 245, 124, 3.41, 26.21)
  slab(0, 8, 144, 236, 6.2)
  slab(1, 198.36, 124.46, 49.73, 5.55)
  paint(1, [
    [191.74, 142.48],
    [203.31, 129.14],
    [240.34, 129.16],
    [228.18, 142.52],
  ])
  for (let i = 0; i <= 8; i++) {
    const x = 192.11 + i * 4.54
    strip(
      2,
      [
        [x, 142.16],
        [x + 11.11, 129.59],
      ],
      0.131,
    )
  }
  const street = [
    [246, 54],
    [210, 55],
    [140.9, 57.16],
    [86.9, 56.6],
    [78.9, 53.9],
    [33.7, 53.5],
    [25.87, 56.3],
    [20, 61.1],
    [12.18, 69.25],
    [9.1, 76.2],
    [11.5, 129],
    [13.54, 139],
    [19, 146],
    [110, 144.4],
    [244, 142.1],
    [248, 128],
    [248, 72],
    [244, 54],
  ]
  strip(1, street, 6.46)
  for (const [w, p] of [
    [
      5.63,
      [
        [11.5, 46],
        [12.7, 51],
        [15.2, 54.6],
        [17.1, 56.4],
        [20, 61.1],
      ],
    ],
    [
      5.2,
      [
        [18, 63.2],
        [12.7, 61.3],
        [9.3, 58.2],
        [6.8, 55.2],
        [4.9, 51.2],
        [4.2, 46.6],
      ],
    ],
    [
      8.84,
      [
        [164.1, 46.8],
        [164.2, 59],
      ],
    ],
    [
      5.72,
      [
        [202.8, 55],
        [203, 77.2],
        [202.3, 105.1],
        [202.4, 110.1],
        [203.7, 112.7],
        [206.2, 114],
        [209.3, 114.3],
        [246.8, 113.25],
      ],
    ],
    [4.62, loop],
  ])
    strip(1, p, w)
  paint(1, [
    [139, 56.6],
    [196, 56],
    [192.7, 61],
    [192.7, 80.2],
    [190.5, 83.56],
    [155, 83.75],
    [148, 83.15],
    [143, 80.6],
    [142.2, 62],
  ])
  for (const [u, v, n] of rows) {
    for (let i = 0; i <= n; i++) slab(2, u + (i - 0.5) * pitch, v - 2.5, 0.098, 5.03)
    slab(2, u - pitch * 0.5, v + (n === 15 ? -2.5 : 2.5), pitch * n, 0.097)
  }
  // Painted give-way bars at the three accesses and zebra crossings.
  for (const [u, v, w] of [
    [164, 51, 7],
    [202.9, 60.26, 5],
    [143.9, 62, 4.4],
    [191.14, 61.1, 4],
  ]) {
    for (let i = 0; i < w - 0.35; i += 0.87) slab(2, u - w * 0.5 + i, v, 0.54, 0.173)
  }
  for (const [u, v] of [
    [43, 53.55],
    [97, 56.77],
    [128.7, 57.19],
    [197.1, 55.54],
    [238.4, 54.27],
  ]) {
    for (let i = 0; i < 7; i++) slab(2, u - 1.91, v - 2.96 + 0.911 * i, 3.82, 0.409)
  }
  for (const [u, v, d] of [
    [224, 54.83, 1],
    [179, 56, 1],
    [151, 56.83, 1],
    [114, 56.84, 1],
    [64, 53.78, 1],
    [29, 56, 1],
    [171, 71.5, -1],
    [217.6, 114.12, -1],
    [229, 140.6, -1],
    [85, 143, -1],
    [59, 145.91, 1],
  ]) {
    slab(2, u - 1.21, v - 0.11, 2.42, 0.22)
    paint(2, [
      [u - d * 1.84, v],
      [u - 0.48 * d, v - 0.71],
      [u - 0.48 * d, v + 0.71],
    ])
  }
  for (const [u, v, d] of [
    [235, 79, 1],
    [235.5, 95, 1],
    [213.18, 93, -1],
    [203, 83, 1],
    [202.55, 102, 1],
    [9.87, 99, 1],
    [11, 120, 1],
    [247.5, 84, -1],
  ]) {
    slab(2, u - 0.111, v - 1.04, 0.222, 2.08)
    paint(2, [
      [u, v + 1.68 * d],
      [u - 0.66, v + 0.41 * d],
      [u + 0.66, v + 0.41 * d],
    ])
  }
  for (const [u, v] of [
    [235.64, 86.33],
    [213.23, 94.04],
  ])
    slab(2, u - 2, v, 4, 0.23)
}

export function streetFurniture(parent) {
  const { b, put, finish } = scenery(parent, true)
  const steel = 0x44474a,
    yellow = 0xfec04a,
    light = new T.MeshBasicMaterial({ color: 0xffecd0 })
  const h = (u, v) => relief(...parkPoint(u, v)) - leisureY + 0.213
  for (const [u, v] of [
    [23, 52],
    [34, 59],
    [56, 49],
    [73, 49],
    [88, 62],
    [112, 50],
    [133.6, 62],
    [150, 51],
    [182, 51],
    [196, 67],
    [217, 50],
    [240, 62],
    [240, 91],
    [205, 108],
    [186, 85],
    [141, 85],
    [121, 81],
    [77, 80],
    [46, 81],
    [16, 92],
    [17, 125],
  ]) {
    const y = h(u, v)
    put(pole, 0xddd8c9, u, y + 3.42, v, 0.127, 7.12, 0.127)
    put(pole, steel, u, y + 0.51, v, 0.228, 1.18, 0.228)
    for (const d of [-1, 1]) {
      const x = u + d * 0.8
      b(0xe4e3d9, u + 0.409 * d, y + 6.83, v, 0.9, 0.068, 0.068, 0, -0.14 * d)
      put(pole, steel, x, y + 6.65, v, 0.442, 0.17, 0.44)
      put(orb, light, x, y + 6.562, v, 0.401, 0.176, 0.401, 0, 0, 0, false)
    }
    lantern(...parkPoint(u, v), y + leisureY, 6.54)
  }
  for (const [start, end, v] of [
    [33, 40, 58.44],
    [52, 72, 58.44],
    [83, 94, 61.4],
    [101, 126, 61.62],
    [131, 138, 61.75],
    [80, 149, 51.79],
    [176, 194, 51.16],
    [147, 185, 84.58],
    [220, 231, 63.6],
    [92, 109, 82.25],
    [21, 43, 83.69],
  ]) {
    for (let u = start; u < end; u += 2.74) {
      if (v > 81 && v < 83 && u > 97.8 && u < 104) continue
      const y = h(u, v)
      put(pole, steel, u, y + 0.44, v, 0.119, 1.01, 0.119)
      put(pole, 0x191d20, u, y + 0.091, v, 0.174, 0.202, 0.174)
      put(pole, yellow, u, y + 0.793, v, 0.125, 0.054, 0.125)
      if (!safe) put(tile, blob, u, y + 0.009, v, 0.52, 1, 0.49, 0, 0, 0, false)
    }
  }
  for (const [u, v] of [
    [20, 83],
    [49, 82],
    [56, 82],
    [88, 81],
    [120, 82],
    [152, 85.83],
    [177, 85.77],
    [196, 85.8],
    [211, 61],
    [225, 62],
  ]) {
    const y = h(u, v)
    b(0x68635a, u, y + 0.228, v, 2.89, 0.54, 0.991)
    b(0x9d8e79, u, y + 0.521, v, 2.98, 0.132, 1.09)
    b(0x524638, u, y + 0.593, v, 2.74, 0.037, 0.89)
    for (let i = 0; i < 7; i++)
      put(
        orb,
        i % 2 ? 0x41552d : 0x586e39,
        u + i * 0.38 - 1.1,
        y + 0.823,
        v + 0.106 * Math.sin(i * 3),
        0.75,
        0.711 + 0.271 * Math.cos(i * 4),
        0.81,
      )
    if (!safe) {
      for (let i = 0; i < 12; i++) {
        const a = i * 2.4
        b(
          i % 3 === 2 ? 0x8f9845 : 0x5b713b,
          u + 0.35 * Math.sin(a),
          y + 1.32,
          v + 0.27 * Math.cos(a),
          0.137,
          1.49,
          0.047,
          a,
          0.47 + 0.5 * Math.sin(i * 4.27),
        )
      }
      put(tile, blob, u, y + 0.014, v, 5, 1, 2.07, 0, 0, 0, false)
    }
  }
  finish()
}
