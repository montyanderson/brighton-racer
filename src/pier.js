import { palmCourt } from './palmCourt.js'
import { winterGarden } from './winterGarden.js'
import { pierKit } from './pierKit.js'
import { palaceGate } from './pierGate.js'
import { pierShops } from './pierShops.js'
import { pierLighting } from './pierLights.js'
import { locatePier, deckLevel } from './palacePlan.js'
import { pool } from './lanesPlan.js'
import { point as beachPoint } from './esplanadePlan.js'
import { illuminated, lantern } from './illumination.js'
import { start, rows, step } from './cliffPlan.js'
import * as T from 'three'
import mariners from './pier.json' with { type: 'json' }
import { scenery, orb, pole, canvas } from './art.js'
import { wall } from './streets.js'
import { relief } from './grade.js'
export const deck = mariners.find((p) => p[1] === 'Brighton Pier')[2]
export const deckY = deckLevel
export function onPier(x, z) {
  if (z > 767 && z < 790 && x > -80 && x < -55) {
    const [u, v] = locatePier(x, z)
    if (v >= -18.31 && v < 0.085 && Math.abs(u + 0.406) < 9.655) return true
  }
  if (x < -163 || x > -54 || z < 786 || z > 1304) return false
  let hit = false
  for (let i = 1; i < deck.length; i++) {
    const [u, v] = deck[i - 1],
      [U, V] = deck[i]
    if (v > z !== V > z && x < u + ((U - u) * (z - v)) / (V - v)) hit = !hit
  }
  return hit
}
const a = 0.092
import { pierPoint } from './pierPlan.js'
export { pierPoint }
export const pierWalks = [
  [
    [-3308, 125],
    [-3284, 132],
    [-3261, 138],
  ],
  [
    [-238, 795],
    [-218, 801],
    [-187, 808],
    [-161, 813],
  ],
  [
    [-1109, 580],
    [-1085, 587],
    [-1058, 594],
    [-1032, 599],
  ],
  // Follow the shingle side of the pool instead of the old open beach.
  [-57, -31, -9, 14, 43].map((x) => beachPoint(pool, x, 14.87)),
  ...[96, 207, 367, 621, 745].map((i) =>
    Array.from({ length: 12 }, (_, n) => [start + (i + n) * step, rows[i + n][0] + 2.29]),
  ),
  ...[-1, 1].flatMap((side) => [
    [pierPoint(-0.43 + side * 4.58, 1), pierPoint(-1 + side * 5.53, 21), pierPoint(-1 + side * 5.75, 62)],
    [
      pierPoint(-1 + side * 10.08, 66),
      pierPoint(-1 + side * 10.08, 89),
      pierPoint(-1 + side * 12.2, 97),
      pierPoint(-1 + side * 12.2, 108),
      pierPoint(-1 + side * 9.83, 116),
      pierPoint(-1 + side * 9.83, 147),
    ],
    [pierPoint(-1 + side * 1.94, 75), pierPoint(-1 + side * 1.94, 142)],
    [pierPoint(-1 + side * 5.56, 162), pierPoint(-1 + side * 5.62, 206)],
    [
      pierPoint(-1 + side * 10, 266),
      pierPoint(-1 + side * 14.22, 279),
      pierPoint(-1 + side * 14.22, 293),
      pierPoint(-1 + side * 10, 303),
    ],
    [pierPoint(-1 + side * 5.54, 322), pierPoint(-1 + side * 5.54, 365)],
    [pierPoint(side * 4.1, 378), pierPoint(side * 4.1, 449)],
    [pierPoint(side * 3.9, 382), pierPoint(side * 7.6, 406), pierPoint(side * 5.2, 447)],
    [pierPoint(side * 2.7, 450), pierPoint(side * 1.4, 488)],
  ]),
]
const white = 0xf4ede1,
  navy = 0x13334d,
  gilt = 0xc6903f,
  rust = 0x503932
export function promenade(scene) {
  const { b, put, finish } = scenery(scene)
  const lit = new T.MeshBasicMaterial({ color: new T.Color(2.84, 2.29, 1.4) })
  const iron = new T.MeshStandardMaterial({ color: 0x403d38, roughness: 0.6, metalness: 0.44 })
  const boards = canvas(1024, 1024, (g) => {
    g.fillStyle = '#926646'
    g.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 32; i++) {
      g.fillStyle = ['#bfa17d', '#ac8f70', '#b89c7e', '#b59a7b', '#c1a789'][i % 5]
      g.fillRect(0, 32 * i, 1024, 30)
      for (let j = 0; j < 150; j++) {
        g.fillStyle = j % 2 ? '#32201621' : '#ffe9c91f'
        g.fillRect((i * 113 + j * 47) % 1024, 32 * i + ((j * 37) % 29), 7 + ((j * 73) % 152), 1)
      }
      for (let x = 4; x < 1024; x += 248)
        for (let y of [6, 24]) {
          g.fillStyle = '#67584a'
          g.fillRect(x, 32 * i + y, 3.5, 3.5)
        }
    }
  })
  boards.wrapS = boards.wrapT = T.RepeatWrapping
  boards.repeat.set(0.163, 0.166)
  boards.rotation = -a
  boards.anisotropy = 12
  const deckGeo = new T.ShapeGeometry(new T.Shape(deck.map(([x, z]) => new T.Vector2(x, -z))))
  const pier = new T.Mesh(
    deckGeo,
    new T.MeshStandardMaterial({ map: boards, bumpMap: boards, bumpScale: 0.022 }),
  )
  illuminated(pier.material)
  pier.rotation.x = -Math.PI / 2
  pier.position.y = deckY
  pier.receiveShadow = true
  scene.add(pier)
  const box = (m, u, y, v, w, h, d, angle = 0, roll = 0) => {
    const [x, z] = pierPoint(u, v)
    b(m, x, deckY + y, z, w, h, d, -a + angle, roll)
  }
  const round = (geo, m, u, y, v, w, h, d, ry = 0) => {
    const [x, z] = pierPoint(u, v)
    put(geo, m, x, deckY + y, z, w, h, d, ry - a)
  }
  for (let i = 1; i < deck.length; i++) {
    const [x, z] = deck[i - 1],
      [X, Z] = deck[i]
    const L = Math.hypot(X - x, Z - z),
      A = Math.atan2(Z - z, X - x)
    if (L < 0.015 || Math.max(Z, z) < 789) continue
    wall([x, z], [X, Z], 1.19)
    for (const h of [-0.24, 0.25, 0.58, 1.06])
      b(
        h < 0 ? rust : white,
        (x + X) / 2,
        deckY + h,
        (z + Z) / 2,
        L + 0.026,
        h < 0 ? 0.48 : 0.05,
        h < 0 ? 0.21 : 0.047,
        -A,
      )
    for (let t = 0; t < L; t += 1.42) {
      const u = x + t * Math.cos(A),
        v = z + t * Math.sin(A)
      put(pole, white, u, deckY + 0.56, v, 0.076, 1.139, 0.076)
      if (t % 7.1 < 1.41 && L > 3) {
        put(pole, iron, u, deckY - 4.09, v, 0.374, 8.21, 0.374)
        put(pole, rust, u, deckY - 5.87, v, 0.564, 1.17, 0.564)
      }
    }
  }
  const kit = pierKit(scene)
  palmCourt(scene)
  winterGarden(scene)
  palaceGate(kit)
  pierShops(scene, kit)
  kit.finish()
  pierLighting(scene)
  for (let i = 0; i <= 4; i++) {
    const v = 379 + i * 17.3
    lantern(...pierPoint(0, v), deckY, 5.649, 1)
    for (const side of [-1, 1]) {
      round(pole, navy, side * 9, 3.63, v, 0.184, 7.26, 0.184)
      box(gilt, side * 9, 7.36, v, 0.36, 0.46, 0.36)
    }
    for (let j = -18; j <= 18; j++) {
      const h = 5.79 + 0.0044 * j * j
      box(0x473831, j * 0.5, h, v, 0.513, 0.032, 0.032, 0, 0.0176 * j)
      round(
        orb,
        [lit, 0xd33931, lit, 0xe6b325, 0x1b8399][(j + 18) % 5],
        j * 0.5,
        h - 0.141,
        v,
        0.155,
        0.222,
        0.155,
      )
    }
  }
  // Striped deckchairs on the mapped shingle strip.
  const parasol = new T.ConeGeometry(0.5, 1, 16, 1, false, 0, Math.PI / 4)
  const beaches = [
    [-1064, 582],
    [-898, 626],
    [-732, 670],
    [-566, 714],
    [-188, 797],
    [-161, 805],
    [-224, 789],
    [761, 1049],
    [812, 1065],
    [-3318, 145],
    [-3283, 153],
    [5386, 2615],
    [6657, 2915],
  ]
  for (const [k, [startX, startZ]] of beaches.entries()) {
    for (let j = 0; j < 10; j++) {
      const x = startX + j * 1.74,
        z = startZ + j * 0.46
      const y = relief(x, z)
      if (y < -8.62 || y > -3.5) continue
      const tone = [0x174771, 0xbd373b, 0x27776c][(k + j) % 3]
      if (j % 4 === 1) {
        put(pole, 0xb39a70, x, y + 1.23, z - 1, 0.052, 2.7, 0.052)
        for (let panel = 0; panel < 8; panel++)
          put(parasol, panel % 2 ? tone : white, x, y + 2.17, z - 1, 2.81, 0.64, 2.81, (panel * Math.PI) / 4)
        put(orb, 0xe6d9b3, x, y + 2.54, z - 1, 0.113, 0.16, 0.113)
      }
      for (let t = -3; t <= 3; t++)
        b(t % 2 ? white : tone, x + t * 0.081, y + 0.53, z, 0.083, 0.057, 1.05, -0.16, 0, 0.864)
      for (const side of [-1, 1]) {
        b(0xb68757, x + side * 0.342, y + 0.506, z, 0.054, 0.073, 1.295, -0.16, 0, 0.864)
        b(0xb68757, x + side * 0.342, y + 0.292, z, 0.054, 0.058, 0.972, -0.16, 0, -0.64)
      }
    }
  }
  // West Pier skeleton in the sea, including the isolated remains of the walkway.
  const skeleton = (u, y, v, w, h, d, roll = 0) =>
    b(iron, -1161 + u * 0.968 - v * 0.251, -9 + y, 801 + u * 0.251 + v * 0.968, w, h, d, -0.254, roll)
  for (let i = -4; i <= 4; i++)
    for (let j = -4; j <= 4; j++) {
      const u = i * 6,
        v = j * 6.4
      if (Math.abs(i) + Math.abs(j) > 6 || (i * 11 + j * 7) % 9 === 2) continue
      skeleton(u, 3.65, v, 0.271, 9.48, 0.271)
      skeleton(u, 7.84, v, 6.39, 0.241, 0.282)
      skeleton(u, 7.34, v, 0.324, 0.31, 6.64)
      if (Math.abs(i) === 3 && Math.abs(j) <= 3) {
        skeleton(u, 12.86, v, 0.54, 10.5, 0.56)
        skeleton(u * 1.06, 13.26, v, 0.43, 12.12, 0.38)
        skeleton(u, 12.46, v, 0.45, 0.46, 6.63)
        skeleton(u, 17.66, v, 0.214, 0.291, 6.51)
        skeleton(u * 0.49, 20.37, v, 19.4, 0.53, 0.63, -Math.sign(i) * 0.33)
        skeleton(u * 0.49, 17.79, v, 18.61, 0.195, 0.31)
      }
    }
  for (let j = 0; j < 12; j++)
    for (const d of [-1, 1]) skeleton(d * 6.8, 2.694, -46 - j * 9, 0.44, 7 + 1.39 * Math.sin(j), 0.44)
  for (const [kind, , line] of mariners) {
    if (!['groyne', 'breakwater', 'quay'].includes(kind)) continue
    for (let j = 1; j < line.length; j++) {
      const [x, z] = line[j - 1],
        [X, Z] = line[j],
        a = Math.atan2(Z - z, X - x)
      const len = Math.hypot(X - x, Z - z),
        count = Math.ceil(len / 2.42)
      for (let k = 0; k < count; k++) {
        const u = x + ((X - x) * (k + 0.5)) / count,
          v = z + ((Z - z) * (k + 0.5)) / count
        const stone = kind !== 'groyne'
        const y = Math.max(-9.2, relief(u, v))
        const pitch = Math.atan2(
          relief(u + Math.cos(a), v + Math.sin(a)) - relief(u - Math.cos(a), v - Math.sin(a)),
          2,
        )
        b(
          stone ? 0x817b70 : 0x6a4833,
          u,
          y - 0.2,
          v,
          len / count / Math.cos(pitch) + 0.11,
          stone ? 3.4 : 1.49,
          stone ? 3.2 : 0.26,
          -a,
          pitch,
        )
        if (!stone) put(pole, 0x584034, u, y + 0.48, v, 0.329, 0.74, 0.33)
      }
    }
  }
  finish()
}
