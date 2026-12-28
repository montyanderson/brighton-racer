import * as T from 'three'
import mariners from './pier.json'
import { scenery, label, orb, pole, canvas, tau } from './art.js'
import { wall } from './streets.js'
import { relief } from './grade.js'
export const deck = mariners.find((p) => p[1] === 'Brighton Pier')[2]
export const deckY = -2.45
export function onPier(x, z) {
  if (x < -163 || x > -54 || z < 786 || z > 1304) return false
  let hit = false
  for (let i = 1; i < deck.length; i++) {
    const [u, v] = deck[i - 1],
      [U, V] = deck[i]
    if (v > z !== V > z && x < u + ((U - u) * (z - v)) / (V - v)) hit = !hit
  }
  return hit
}
const a = 0.092,
  c = Math.cos(a),
  s = Math.sin(a)
export const pierPoint = (u, v) => [-68 + c * u - s * v, 787.5 + s * u + c * v]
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
  [
    [766, 1008],
    [789, 1016],
    [816, 1025],
    [844, 1034],
    [861, 1039],
  ],
  [
    [4513, 2216],
    [4535, 2225],
    [4555, 2234],
  ],
  -1,
  1,
].flatMap((side) => [
  [pierPoint(side * 4, 10), pierPoint(side * 4, 52)],
  [pierPoint(side * 9.6, 65), pierPoint(side * 9.6, 145)],
  [pierPoint(side * 4, 154), pierPoint(side * 4, 231)],
  [pierPoint(side * 11, 267), pierPoint(side * 11, 307)],
  [pierPoint(side * 4, 322), pierPoint(side * 4, 365)],
  [pierPoint(side * 12, 382), pierPoint(side * 12, 475)],
])
const white = 0xf4ede1,
  navy = 0x13334d,
  gilt = 0xc6903f,
  red = 0xb22b29,
  rust = 0x503932
export function promenade(scene) {
  const { b, put, finish } = scenery(scene)
  const lit = new T.MeshBasicMaterial({ color: new T.Color(2.84, 2.29, 1.4) })
  const iron = new T.MeshStandardMaterial({ color: 0x403d38, roughness: 0.6, metalness: 0.44 })
  const panes = new T.MeshStandardMaterial({ color: 0x40616e, roughness: 0.16, metalness: 0.65 })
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
  // Paired kiosks, decorative onion roofs and the illuminated entrance sign.
  const cap = new T.LatheGeometry(
    [
      [0.16, 0],
      [1, 0.04],
      [0.92, 0.27],
      [0.7, 0.49],
      [0.34, 0.74],
      [0.18, 0.92],
      [0, 1.48],
    ].map((v) => new T.Vector2(...v)),
    12,
  )
  function barrier(u, v, r, height) {
    const at = (k) => pierPoint(u + r * Math.cos((k * tau) / 16), v + r * Math.sin((k * tau) / 16))
    for (let j = 0; j < 16; j++) wall(at(j), at(j + 1), height)
  }
  barrier(-24, 454, 4.92, 17)
  function turret(u, v) {
    barrier(u, v, 2.04, 5)
    round(pole, white, u, 2.21, v, 3.92, 4.42, 3.92)
    round(pole, panes, u, 2.35, v, 4.01, 2.38, 4.01)
    round(pole, navy, u, 4.26, v, 4.42, 0.43, 4.42)
    round(cap, 0x416465, u, 4.39, v, 2.36, 2.22, 2.36)
    round(pole, gilt, u, 7.62, v, 0.089, 2.73, 0.089)
    box(red, u + 0.617, 8.52, v, 1.29, 0.627, 0.042)
    for (let j = 0; j < 10; j++)
      round(
        pole,
        white,
        u + 2 * Math.cos((j * tau) / 10),
        2.35,
        v + 2 * Math.sin((j * tau) / 10),
        0.144,
        3.21,
        0.144,
      )
  }
  for (const sign of [-1, 1]) {
    turret(sign * 6.02, 4.96)
    turret(sign * 7.68, 64)
    for (let j = 0; j < 12; j++) round(orb, lit, sign * 4.46, 0.582 + j * 0.32, 3.176, 0.142, 0.142, 0.142)
  }
  box(navy, 0, 5.39, 4.23, 11.19, 2.36, 0.48)
  for (const [title, y, w, h] of [
    ['B R I G H T O N', 5.947, 7.92, 0.794],
    ['PALACE PIER', 4.982, 10.23, 1.31],
  ]) {
    box(label(title, '#123048', '#fff6cf', '900 111px Georgia', 1024, 128), 0, y, 3.952, w, h, 0.066, Math.PI)
  }
  for (let k = -19; k <= 19; k++) {
    const h = 6.71 - 0.0019 * k * k
    round(orb, lit, k * 0.283, h, 3.902, 0.113, 0.113, 0.115)
  }
  for (let v = 12; v < 365; v += 11) {
    for (const side of [-1, 1]) {
      const u = side * (v > 55 && v < 147 ? 10.42 : v > 263 && v < 308 ? 12 : 5.55)
      round(pole, 0x374342, u, 1.783, v, 0.119, 3.56, 0.121)
      round(pole, gilt, u, 3.368, v, 0.322, 0.123, 0.322)
      round(orb, lit, u, 3.644, v, 0.449, 0.553, 0.449)
    }
  }
  for (const [v, len, w, title] of [
    [102, 66, 14, 'PALACE OF FUN'],
    [286, 33, 15, 'PALM COURT'],
  ]) {
    box(white, 0, 2.77, v, w, 5.54, len)
    box(0x517476, 0, 5.91, v, w + 0.74, 0.87, len + 0.72)
    for (let side of [-1, 1]) {
      box(0x779091, side * w * 0.244, 7.22, v, w * 0.56, 0.242, len + 0.36, 0, -side * 0.314)
      box(panes, 0, 2.149, v + side * len * 0.5, w - 0.43, 3.48, 0.194)
      box(
        label(title, '#132e40', '#fff1cb', 'bold 94px Georgia', 1024, 128),
        0,
        4.74,
        v + side * (len * 0.5 + 0.151),
        w * 0.9,
        1.23,
        0.147,
        side < 0 ? Math.PI : 0,
      )
      for (let k = -len / 2 + 1.5; k < len / 2; k += 3) {
        box(panes, side * w * 0.5, 2.2, v + k, 0.165, 2.96, 2.68)
        box(gilt, side * (w * 0.5 + 0.104), 4.46, v + k, 0.12, 0.18, 3.02)
        box(white, side * (w * 0.5 + 0.092), 2.146, v + k, 0.14, 3.4, 0.052)
      }
      wall(pierPoint(side * w * 0.5, v - len * 0.5), pierPoint(side * w * 0.5, v + len * 0.5), 8)
      wall(pierPoint(-w * 0.5, v + side * len * 0.5), pierPoint(w * 0.5, v + side * len * 0.5), 8)
    }
  }
  // Victorian helter skelter and the fairground at the pier head.
  const cone = new T.ConeGeometry(0.5, 1, 32)
  for (const [u, v, r] of [
    [-26, 404, 7],
    [26, 445, 6],
    [22, 392, 4],
  ]) {
    round(pole, gilt, u, 0.381, v, r * 2, 0.762, r * 2)
    round(cone, red, u, 6.58, v, r * 2.32, 3.96, r * 2.32)
    for (let j = 0; j < 18; j++) {
      const A = (j * tau) / 18,
        U = u + Math.cos(A) * r * 0.832,
        V = v + Math.sin(A) * r * 0.832
      round(pole, gilt, U, 2.676, V, 0.134, 4.273, 0.135)
      round(orb, j % 2 ? white : navy, U, 1.66, V, 1.36, 0.72, 0.7, A)
      round(orb, lit, U, 4.51, V, 0.314, 0.314, 0.314)
      wall(
        pierPoint(u + r * Math.cos(A), v + r * Math.sin(A)),
        pierPoint(u + r * Math.cos(A + tau / 18), v + r * Math.sin(A + tau / 18)),
        5,
      )
    }
  }
  for (let k = 0; k < 14; k++)
    round(pole, k % 2 ? red : white, -24, 1 + k, 454, 8 - k * 0.24, 1, 8 - k * 0.24)
  round(cone, red, -24, 15.9, 454, 6.4, 4, 6.4)
  const slide = []
  for (let i = 0; i < 213; i++) {
    const r = 4.97 - i * 0.0086
    const [x, z] = pierPoint(-24 + r * Math.cos(i * 0.104), 454 + r * Math.sin(i * 0.104))
    slide.push(new T.Vector3(x, deckY + 0.633 + i * 0.056, z))
  }
  scene.add(
    new T.Mesh(
      new T.TubeGeometry(new T.CatmullRomCurve3(slide), 240, 0.52, 12),
      new T.MeshStandardMaterial({ color: 0xf0af29 }),
    ),
  )
  // Pairs of painted seafront kiosks and festoon lamps between the larger halls.
  const stalls = [
    'FISH & CHIPS',
    'HOT DONUTS',
    'ARCADE',
    'ICE CREAM',
    'CANDY FLOSS',
    'SOUVENIRS',
    'HOT DOGS',
    'CHURROS',
  ]
  for (let i = 0; i < 16; i++) {
    const side = i % 2 ? 1 : -1,
      u = side * (i < 8 ? 4.99 : 26.5),
      v = i < 8 ? 163 + Math.floor(i / 2) * 17 : 387 + Math.floor((i - 8) / 2) * 27
    if (i >= 8 && [8, 9, 12, 13].includes(i)) continue
    const tone = [red, navy, 0x067067, 0xb94034][i % 4]
    box(white, u, 1.57, v, 2.95, 3.14, 6.36)
    box(tone, u, 3.28, v, 3.09, 0.39, 6.5)
    box(navy, u - side * 1.516, 1.926, v, 0.083, 1.44, 5.94)
    box(white, u - side * 1.719, 1.17, v, 0.647, 0.147, 6.37)
    for (let k = -6; k <= 6; k++) {
      box(k % 2 ? white : tone, u - side * 1.664, 2.712, v + k * 0.469, 1.79, 0.18, 0.474, 0, side * 0.196)
      box(k % 2 ? white : tone, u - side * 2.494, 2.443, v + k * 0.469, 0.17, 0.266, 0.474)
      box(
        [0xdc8127, 0xfbd158, 0xa73432][(k + 6) % 3],
        u - side * 1.67,
        1.352,
        v + k * 0.443,
        0.221,
        0.226,
        0.362,
      )
    }
    box(
      label(stalls[i % 8], '#10293d', '#fff5da', 'bold 88px Georgia', 768, 128),
      u - side * 1.58,
      3.278,
      v,
      5.84,
      0.761,
      0.072,
      (-side * Math.PI) / 2,
    )
    const corners = [
      [-1.51, -3.17],
      [1.51, -3.17],
      [1.51, 3.17],
      [-1.51, 3.17],
    ]
    for (let j = 0; j < 4; j++) {
      const point = ([x, z]) => pierPoint(x + u, z + v)
      wall(point(corners[j]), point(corners[(j + 1) % 4]), 3.6)
    }
  }
  for (let i = 0; i <= 6; i++) {
    const v = 379 + i * 17.3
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
  // Railings keep the player and pedestrians clear of the moving cars.
  for (let j = 0; j < 64; j++) {
    const A = (j * tau) / 64,
      B = ((j + 1) * tau) / 64
    const u = 31.6 * Math.cos(A),
      v = 477 + 19.5 * Math.sin(A)
    const U = 31.6 * Math.cos(B),
      V = 477 + 19.5 * Math.sin(B)
    wall(pierPoint(u, v), pierPoint(U, V), 1.24)
    round(pole, navy, u, 0.68, v, 0.102, 1.35, 0.102)
    for (const h of [0.32, 0.71, 1.13])
      box(
        white,
        (u + U) / 2,
        h,
        (v + V) / 2,
        Math.hypot(U - u, V - v),
        0.074,
        0.071,
        -Math.atan2(V - v, U - u),
      )
  }
  const track = []
  for (let i = 0; i < 72; i++) {
    const A = (i * tau) / 72
    const u = 29 * Math.cos(A),
      v = 477 + 17 * Math.sin(A),
      h = 6.5 + 5.1 * Math.sin(A * 2)
    const [x, z] = pierPoint(u, v)
    track.push(new T.Vector3(x, deckY + h, z))
    if (i % 3 === 0) {
      round(pole, 0x245077, u, h / 2, v, 0.279, h, 0.279)
      box(0xe9b939, u, h - 0.299, v, 2.33, 0.21, 0.189, -A)
    }
  }
  const curve = new T.CatmullRomCurve3(track, true)
  const rail = new T.MeshStandardMaterial({ color: 0xc83e29, metalness: 0.36 })
  for (const offset of [-0.78, 0.78]) {
    const railPath = new T.CatmullRomCurve3(
      track.map((p, i) =>
        p.clone().add(new T.Vector3(offset * Math.cos((i * tau) / 72), 0, offset * Math.sin((i * tau) / 72))),
      ),
      true,
    )
    scene.add(new T.Mesh(new T.TubeGeometry(railPath, 264, 0.117, 9, true), rail))
  }
  const train = Array.from({ length: 5 }, (_, i) => {
    const carriage = new T.Group()
    for (const [color, y, w, h, d] of [
      [0x316a8f, 0.25, 1.76, 0.55, 2.1],
      [0xeab026, 0.61, 1.83, 0.26, 2.23],
      [0x373132, 1.05, 1.44, 0.76, 0.37],
    ]) {
      const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color }))
      m.position.set(0, y, h > 0.6 ? -0.69 : 0)
      carriage.add(m)
    }
    scene.add(carriage)
    return carriage
  })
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
    [786, 1038],
    [812, 1041],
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
  const mast = new T.CylinderGeometry(0.5, 0.5, 1, 48)
  const x = -1085.3,
    z = 539.6
  put(mast, 0x989e9f, x, 77.4, z, 3.92, 162, 3.92)
  put(mast, white, x, 1.1, z, 17.9, 7.87, 17.9)
  put(mast, panes, x, 3.94, z, 18.14, 2.19, 18.14)
  const pod = new T.Group()
  const shell = new T.Mesh(new T.SphereGeometry(1, 56, 22), panes)
  shell.scale.set(9, 3.28, 9)
  pod.add(shell)
  for (const h of [-1.92, 1.92]) {
    const rim = new T.Mesh(new T.TorusGeometry(7.34, 0.237, 8, 58), iron)
    rim.rotation.x = Math.PI / 2
    rim.position.y = h
    pod.add(rim)
  }
  scene.add(pod)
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
  return (t) => {
    pod.position.set(x, 83 - 72 * Math.cos(t * 0.017), z)
    train.forEach((car, i) => {
      const f = (1 + t * 0.056 - i * 0.014) % 1
      car.position.copy(curve.getPointAt(f))
      car.lookAt(curve.getPointAt((f + 0.005) % 1))
    })
  }
}
