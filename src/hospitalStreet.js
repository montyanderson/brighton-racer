import { frame, bond } from './masonry.js'
import { fixedWall } from './streets.js'
import { panel, bays, curtain, side } from './curtainWall.js'
import { drum, sides } from './siteKit.js'
import { point } from './esplanadePlan.js'
import { board, rail } from './esplanadeKit.js'
import { county, eye as eyeSite, horizon as horizonSite, martindale } from './hospitalPlan.js'

const white = 0xf3eedd,
  ink = 0x24383e,
  silver = 0xadb3aa,
  wood = 0xb88552
export function hospitalWalls() {
  function edged(site, top, points, bottom = 11) {
    const ring = points.map(([u, v]) => point(site, u, v))
    for (let i = 0; i < ring.length; i++) fixedWall(ring[i], ring[(i + 1) % ring.length], bottom, top)
  }
  edged(martindale, 45.5, [
    [-114.8, 0.27],
    [-16.19, 0.27],
    [-16.19, -2.94],
    [-3.82, -2.94],
    [-3.82, -0.2],
    [0.26, -0.2],
    [0.26, -16],
    [-20, -16],
    [-34, -73],
    [-118, -67],
    [-118, -51],
    [-114.8, -36],
  ])
  for (const [x, z, w, d, h] of [
    [-104.129, -2.573, 20.891, 43.162, 78.617],
    [-70.433, -4.227, 21.609, 40.54, 78.726],
    [-32.411, -9.332, 22.751, 41.06, 73.649],
  ]) {
    edged(
      martindale,
      h,
      [
        [x - w / 2, z],
        [x + w / 2, z],
        [x + w / 2, z - d],
        [x - w / 2, z - d],
      ],
      45,
    )
  }
  edged(county, 48.54, [
    [18.9, 22.81],
    [23.53, 22.81],
    [23.53, 30.935],
    [18.9, 30.935],
  ])
  edged(county, 55, [
    [-45, -11],
    [-45, 22.4],
    [-10.4, 22.4],
    [-10.4, 34.9],
    [12.2, 34.9],
    [14.1, -16.7],
    [-23.7, -16.7],
    [-23.7, -11],
  ])
  edged(
    county,
    108.1,
    [
      [-14, -16],
      [-14, 25],
      [13, 25],
      [13, -16],
    ],
    54,
  )
  edged(county, 79, [
    [-45, -10],
    [-104, -10],
    [-106, -6],
    [-106, 21],
    [-100, 23],
    [-48, 24],
    [-45, 21],
  ])
  edged(county, 64, [
    [14, -17],
    [14, 23.04],
    [82.77, 23.04],
    [92.12, 10.97],
    [81.43, -1.51],
    [81.43, -21.247],
    [15, -21.247],
  ])
  edged(
    county,
    45.36,
    [
      [38, 22.6],
      [64, 22.6],
      [64, 31.1],
      [38, 31.1],
    ],
    44.4,
  )
  for (const u of [38.486, 63.514])
    edged(county, 44.8, [
      [u - 0.19, 30.6],
      [u + 0.19, 30.6],
      [u + 0.19, 30.99],
      [u - 0.19, 30.99],
    ])
  edged(county, 75, [
    [-101, -57],
    [-101, -24],
    [-40, -24],
    [-40, -57],
  ])
  edged(county, 75, [
    [-29, -55],
    [-29, -26.39],
    [32.5, -26.39],
    [32.5, -55],
  ])
  edged(county, 53, [
    [22, 30.715],
    [60.2, 30.715],
    [60.2, 44.37],
    [64.575, 46.38],
    [64.575, 59.915],
    [55.63, 59.915],
    [55.63, 86.084],
    [35.15, 86.084],
    [35.15, 44.37],
    [22, 44.37],
  ])
  edged(eyeSite, 45, [
    [-23.332, -10.572],
    [-19.1, -12.769],
    [-6.1, -13.946],
    [14.35, -11.915],
    [23.502, -11.436],
    [23.5, 10.747],
    [-23.032, 10.402],
  ])
  edged(horizonSite, 47, [
    [-19.2, 9.7],
    [-15, -2],
    [-10, -10],
    [-6, -14.6],
    [1, -15.6],
    [7.9, -13.6],
    [13, -7.7],
    [16.8, 2],
    [17.6, 11.1],
  ])
}
export function eye(batch, node) {
  // The stepped red brick blocks face northwest across Eastern Road.
  const f = frame(batch, 0, 0, Math.PI, -node.position.y)
  const c = bond(0xac7350),
    dark = bond(0x955d42)
  const { b } = f
  b(c, 0, 33.454, -1.4, 46.336, 17.416, 18.621)
  b(ink, 0, 42.336, -1.363, 46.711, 0.431, 19.147)
  b(0x978276, 0, 42.797, -1.5, 43, 0.502, 17.014)
  for (const [x, w, d] of [
    [-18.442, 9.731, 10.894],
    [-8.025, 8.865, 12.016],
    [3.721, 10.63, 12.302],
    [12.675, 8.629, 13.357],
    [19.734, 6.709, 10.513],
  ]) {
    const a = frame(f, x, d)
    a.b(c, 0, 34.895, -3.124, w, 15.342, 6.251)
    a.b(dark, 0, 42.71, -3.107, w + 0.19, 0.686, 6.556)
    a.b(white, 0, 43.129, -3.109, w + 0.202, 0.166, 6.575)
    a.b(silver, 0, 31.487, 0.118, w, 0.142, 0.295)
    for (let i = 0; i < 3; i++) bays(a, 0, 33.322 + 3.307 * i, 0, w * 0.879, 2.147, 3, white, 0)
    for (const s of sides) a.b(c, s * w * 0.461, 36.805, 0.19, 0.641, 11.64, 0.432)
  }
  const corner = frame(f, -15.78, 10.741)
  corner.put(drum, dark, 0, 35.107, 0, 5.971, 17.69, 5.971)
  corner.put(drum, white, 0, 44.003, 0, 6.137, 0.295, 6.137)
  corner.put(drum, ink, 0, 44.243, 0, 6.116, 0.215, 6.116)
  curtain(corner, 0, 37.482, 3.008, 0.947, 7.71, 1, 3, white, 0)
  const door = frame(f, -0.892, 12.573)
  door.b(0xeae6d8, 0, 30.73, 0.076, 9.194, 4.815, 0.921)
  curtain(door, 0, 30.831, 0.564, 4.008, 3.487, 4, 1, ink, 2)
  door.b(white, 0, 32.702, 0.874, 9.257, 0.395, 1.694)
  panel(door, board('Sussex Eye Hospital', '#075faa', '#fff'), 0, 33.381, 0.559, 7.169, 0.991)
  for (const s of sides) {
    const sideWall = side(f, s * 23.246, 0, s)
    for (let i = 0; i < 4; i++) bays(sideWall, 0, 30.18 + i * 3.293, 0.106, 18.683, 1.952, 6, white, 0)
  }
  const back = frame(f, 0, -10.841, Math.PI)
  for (let i = 0; i < 4; i++) bays(back, 0, 30.234 + i * 3.308, 0, 43.542, 1.936, 12, white, 0)
}
// White walls underneath an arcing zinc roof and a timber-lined courtyard.
export function horizon(batch, node) {
  const f = frame(batch, 0, 0, Math.PI, -node.position.y)
  f.b(white, 0, 38.464, -5.496, 32.608, 10.753, 10.716)
  const r = 15.323
  for (let i = 0; i < 22; i++) {
    const p = frame(f, 0, 0, Math.PI * ((i + 0.5) / 22 - 0.5))
    p.b(i % 5 ? white : wood, 0, 39.134, r * 0.734, 2.277, 9.83, r * 0.511)
    p.b(0x7d8284, 0, 44.201, r * 0.478, 2.431, 0.369, r * 1.197)
    p.b(silver, 0, 44.406, r * 1.073, 2.465, 0.262, 0.151)
    if (i % 4 !== 3) curtain(p, 0, 41.016, r * 0.996, 1.892, 2.628, 1, 1, ink, 1)
    if (i < 13) p.b(wood, 0, 39.524, r + 1.178, 0.241, 9.27, 0.242)
  }
  f.put(drum, white, 0, 40.069, 0, 25.889, 8.137, 25.889)
  f.put(drum, white, 1.013, 44.162, 1.365, 17.735, 4.92, 17.735)
  f.put(drum, 0x586167, 1.013, 46.707, 1.365, 17.881, 0.351, 17.881)
  const entrance = side(f, 16.478, -2.047)
  entrance.b(white, 0, 39.605, -0.424, 16.184, 9.271, 0.858)
  curtain(entrance, 0, 41.288, 0.036, 12.287, 3.381, 7, 1, ink, 0)
  panel(
    frame(f, 0, 0, -0.588),
    board('Macmillan Horizon Centre', '#f4f2eb', '#006339', 'bold 85px Arial', 1194),
    0,
    44.184,
    16.57,
    11.366,
    1.159,
  )
  panel(
    entrance,
    board('Macmillan Horizon Centre', '#f4f2eb', '#006339', 'bold 86px Arial', 1048),
    0,
    44.119,
    0.067,
    13.598,
    1.411,
  )
  rail(f, ink, -16.52, -11.421, 16.52, -11.421, 42.341, 1.163, 1.821, true)
}
