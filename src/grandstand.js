// Race Hill. Dimensions in the local axes of the stand, elevations in
// world space. The rake, steps and barriers share the plan used on foot.
import * as T from 'three'
import { thoroughbred } from './thoroughbred.js'
import { tempo } from './stride.js'
import { pole, cube, orb, shadow } from './art.js'
import { visitor } from './leisureArt.js'
import { safe, mobile } from './device.js'
import {
  inStand,
  stand,
  rowCount,
  rise,
  tread,
  front,
  apron,
  upper,
  aisles,
  stableSheds,
  gateHouses,
  parade,
} from './turfPlan.js'
import { relief, drape } from './grade.js'
import { point } from './esplanadePlan.js'
import { white, beam, rail, board, palm, barrier, shell } from './esplanadeKit.js'
import { sides } from './siteKit.js'
import { frame, bond, gable, pediment } from './masonry.js'
import { curtain, panel, side } from './curtainWall.js'

const green = 0x14816c,
  shade = 0x163b35,
  silver = 0xb0bdbb,
  zinc = 0xdbded7,
  ink = 0x293542,
  dark = 0x162839,
  slab = 0xbfc2b9
const navy = '#172740'
const level = (x, z) => relief(...point(stand, x, z))
const name = (f, s, x, y, z, w, h = 1.05, back = navy, ink = '#fdf9ed') =>
  panel(f, board(s, back, ink, 'bold 82px Arial', Math.round((128 * w) / h)), x, y, z, w, h)

export function raceBuildings() {
  shell(stand, -1.5, -17.65, 97.8, 12.22, 19)
  shell(stand, -45.32, -3.77, 10.51, 15.83, 12)
  shell(stand, 43.91, -6.51, 7.57, 10.39, 15)
  shell(stand, -13.04, -24.19, 7.8, 3.33, 19)
  shell(stand, 28.4, -24.19, 7.8, 3.33, 19)
  for (const s of sides) barrier(stand, s * 40.04, -11.6, s * 40.04, 3.34, 8.43)
  barrier(stand, -40.1, 4.76, 40.16, 4.76, 10, true)
  // Six banks of seats with a walkable cross passage behind them.
  for (let i = 0; i < 6; i++) shell(stand, aisles[i] + 6.5, front - 8 * tread, 10.91, 16 * tread, 9.9)
  for (const [u, v, w, d, , lateral] of stableSheds) shell(stand, u, v, lateral ? d : w, lateral ? w : d, 6.8)
  for (const [u, v, w, d] of gateHouses) shell(stand, u, v, w, d, 8.1)
  shell(stand, -85.72, -1.26, 7.89, 15.9, 7.45)
  ringEdges((x, z, X, Z) => barrier(stand, x, z, X, Z, 1.23))
}

function tiers(f) {
  const { b, put } = f
  const back = front - tread * rowCount
  b(slab, 0, upper - 3.87, back - 0.983, 80.27, 7.74, 2.042)
  for (let i = 0; i < 4; i++) {
    const y = apron - i * 0.159
    b(slab, 0, y - 0.59, front + (i + 0.5) * 0.5125, 80.21, 1.18, 0.514)
    b(white, 0, y - 0.032, front + (i + 1) * 0.5125, 80.23, 0.061, 0.087)
  }
  for (let j = 0; j < rowCount; j++) {
    const z = front - (j + 0.5) * tread,
      y = apron + (j + 1) * rise
    b(j < 7 ? zinc : 0x858c86, 0, y - (j * 0.195 + 1), z, 80.21, j * 0.39 + 1.645, tread + 0.002)
    for (const u of aisles) {
      b(slab, u, y - 0.09, z - tread * 0.25, 2.28, 0.18, tread * 0.5)
      b(0xf3d984, u, y - 0.024, z, 1.89, 0.055, 0.085)
      b(white, u, y - 0.198, z + tread * 0.5, 1.89, 0.044, 0.051)
    }
    for (let k = 0; k < 6; k++) {
      const x = aisles[k] + 6.5
      b(j > 7 ? 0x838b87 : slab, x, y - 0.091, z, 10.84, 0.182, tread)
      b(0x6a716e, x, y - 0.137, z + tread * 0.5, 10.92, 0.099, 0.065)
      if (j < 6) continue
      const pitch = 0.587
      const count = mobile ? 1 : 18
      for (let i = 0; i < count; i++) {
        const u = count === 1 ? x : x + (i - 8.5) * pitch
        const col = (i + j * 3) % 13 ? 0x387a64 : 0x548b74
        b(shade, u, y + 0.257, z, mobile ? 10.48 : 0.413, 0.35, 0.229, 0, 0, 0, false)
        b(green, u, y + 0.431, z + 0.028, mobile ? 10.55 : 0.537, 0.077, 0.411, 0, 0, 0, false)
        b(col, u, y + 0.617, z - 0.176, mobile ? 10.55 : 0.545, 0.484, 0.102, 0, 0, -0.131, false)
      }
      if (j === 6) rail(f, zinc, x - 5.34, z + tread * 0.44, x + 5.34, z + tread * 0.44, y, 0.756, 3.6)
    }
  }
  for (const x of aisles) {
    for (const dir of sides) {
      const u = x + dir * 0.949
      beam(f, white, u, apron + 0.972, front, u, upper + 0.972, back, 0.075)
      for (let j = 0; j <= rowCount; j += 2)
        put(pole, white, u, apron + 0.49 + j * rise, front - j * tread, 0.075, 1.08, 0.075)
    }
  }
  for (let i = 0; i < 6; i++) {
    const x = aisles[i] + 6.5
    // The lower viewing terraces are standing room.
    rail(f, white, x - 5.43, front, x + 5.43, front, apron, 1.206, 1.98)
    b(0x122539, x, apron + 0.63, front + 0.033, 10.8, 0.853, 0.047)
    name(
      f,
      i % 2 ? 'B R I G H T O N   R A C E C O U R S E' : 'R A C E   H I L L     •     E S T   1 7 8 3',
      x,
      apron + 0.63,
      front + 0.059,
      10.67,
      0.84,
    )
  }
}
function crowd(f) {
  // Close spectators use the street character rig. Further up, render
  // jackets, heads, knees and hats in the same instance batches as the seats.
  const colours = [
    0x334460, 0x354646, 0x8b4834, 0xb06061, 0xe6cfac, 0xe9e5d9, 0x282a33, 0x3a3234, 0x8eacb6, 0xa49c87,
  ]
  const skins = [0x8a5e4a, 0xc7977e, 0xeac5a0, 0xb6835d, 0x6f4532]
  for (let i = 0; i < 6; i++) {
    const x = aisles[i] + 6.5
    for (let j = 0; j < (safe ? 4 : mobile ? 7 : 18); j++) {
      const hash = i * 41 + j * 137 + 17
      const row = 6 + ((hash * 7) % 10)
      const u = x + (((j * 11 + i * 5) % 18) - 8.5) * 0.587
      const y = apron + (row + 1) * rise,
        z = front - (row + 0.46) * tread
      const skin = skins[hash % 5],
        hat = colours[(hash >> 2) % 10],
        shirt = colours[(hash >> 5) % 10]
      f.put(orb, skin, u, y + 1.179, z + 0.018, 0.234, 0.288, 0.236, 0, 0, 0, false)
      f.put(orb, hat, u, y + 1.283, z - 0.022, 0.242, 0.128, 0.239, 0, 0, 0, false)
      f.put(pole, shirt, u, y + 0.766, z, 0.433, 0.613, 0.286, 0, 0, -0.083, false)
      f.b(ink, u, y + 0.466, z + 0.248, 0.351, 0.139, 0.448, 0, 0, 0, false)
      if (!mobile)
        for (const s of sides) {
          f.b(shirt, u + s * 0.202, y + 0.862, z + 0.067, 0.117, 0.366, 0.154, 0, 0, -0.357, false)
          f.b(ink, u + s * 0.102, y + 0.252, z + 0.384, 0.143, 0.45, 0.148, 0, 0, 0.26, false)
        }
      if (j % 4 === 0) f.put(pole, hat, u, y + 1.288, z + 0.013, 0.387, 0.038, 0.381, 0, 0, 0, false)
    }
    for (let j = 0; j < (safe ? 1 : mobile ? 2 : 4); j++) {
      const k = (i * 3 + j) % 6
      visitor(
        f,
        x + (j % 2 ? 0.354 : -0.354) + (j >= 2 ? -3.15 : 1.19),
        apron + (1 + k) * rise,
        front - (k + 0.48) * tread,
        Math.PI + (j - 2) * 0.142,
      )
    }
  }
}
function canopy(f) {
  const { b, put } = f
  b(zinc, -1.55, 131.743, -11.4, 99.37, 0.476, 22.41, 0, 0, -0.022)
  b(white, -1.55, 131.939, -0.326, 99.49, 0.876, 0.298)
  b(0x5b665f, -1.55, 131.392, -11.55, 99.01, 0.14, 22.16, 0, 0, -0.022)
  // Slim green columns and deep triangular cantilever trusses.
  for (let i = -7; i < 8; i++) {
    const x = i * 6.5
    if (Math.abs(i) < 7 && i % 2 === 0) {
      put(pole, green, x + 0.979, 126.307, -9.67, 0.231, 10.44, 0.231)
      put(pole, green, x + 0.979, 121.627, -9.67, 0.394, 0.511, 0.394)
    }
    b(silver, x, 131.192, -6.44, 0.18, 0.268, 12.1, 0, 0, -0.021)
    beam(f, silver, x, 129.953, -11.7, x, 131.19, -0.46, 0.161, cube)
    if (!safe)
      for (let j = 0; j < 10; j++) {
        const z = -11.7 + j * 1.108,
          y = 129.953 + j * 0.122
        beam(f, silver, x, j % 2 ? 131.177 : y, z, x, j % 2 ? y + 0.122 : 131.177, z + 1.108, 0.088, cube)
      }
  }
  for (let i = 0; i < 6; i++) b(silver, -1.55, 130.957 + i * 0.048, -11 + i * 2.061, 98.84, 0.124, 0.119)
  for (const x of [-43.6, -37.2, 30.9]) {
    put(pole, silver, x, 134.179, -12, 0.109, 4.42, 0.109)
    for (const s of sides) b(zinc, x + s * 0.34, 134.716, -12, 0.285, 1.62, 0.34)
    for (let j = 0; j < 3; j++) b(ink, x, 133 + j * 0.7, -12, 1.056, 0.058, 0.055)
  }
}

function lounges(f) {
  const { b } = f
  const clinker = bond(0x925d4c),
    outer = bond(0xd1d3ca, 'render')
  // Behind the terrace, a projecting press gallery and hospitality boxes.
  b(outer, -1.56, 122.16, -17.8, 98.17, 18.71, 12.27)
  curtain(f, 0, 122.887, -11.581, 80.04, 2.984, 54, 1, green, 0)
  curtain(f, 0, 126.609, -11.581, 80.05, 2.61, 49, 1, green, 3)
  curtain(f, 0, 129.731, -11.579, 80.05, 2.15, 53, 1, zinc, 0)
  b(zinc, 0, 124.943, -10.958, 80.313, 0.545, 2.66)
  rail(f, green, -39.95, -9.796, 39.95, -9.796, 125.209, 1.046, 1.649, true)
  b(ink, 0, 128.26, -11.076, 81.066, 0.241, 1.612)
  for (const x of [-32.5, 0, 32.5]) {
    b(green, x, 122.535, -11.383, 3.425, 2.546, 0.266)
    curtain(f, x, 122.583, -11.208, 2.884, 2.093, 2, 1, zinc, 0)
    name(f, 'S I L K S', x, 124.134, -11.407, 3.343, 0.577)
  }
  for (const i of sides) {
    const j = i < 0 ? -45.39 : 43.826,
      w = i < 0 ? 10.586 : 7.438
    const z = i < 0 ? 4.08 : -1.297
    b(clinker, j, 118.01, (z - 15) / 2, w, 9.265, z + 15)
    b(zinc, j, 120.278, (z - 13) / 2, w + 0.089, 4.072, z + 13)
    curtain(f, j, 120.256, z + 0.045, w - 0.251, 2.322, 8, 1, green, 1)
    curtain(f, j, 116.875, z + 0.035, w - 0.251, 1.77, 7, 1, green, 0)
    b(green, j, 122.372, (z - 13) / 2, w + 0.274, 0.222, z + 13.31)
    b(clinker, j, 124.921, -14.52, w, 7.473, 17.82)
    b(zinc, j, 126.161, -14.52, w + 0.058, 5.293, 17.901)
    curtain(f, j, 124.596, -5.49, w - 0.219, 2.18, 8, 1, green, 0)
    curtain(f, j, 129.238, -5.461, w - 0.306, 3.82, 6, 2, zinc, 1)
    const out = side(f, j + i * w * 0.5, 0, i)
    out.b(zinc, i * 6.89, 120.126, 0.018, z + 13.7, 4.217, 0.18)
    curtain(out, (-i * (z - 16)) / 2, 120.314, 0.197, z + 15.6, 2.178, 14, 1, green, 1)
    curtain(out, (-i * (z - 16)) / 2, 116.769, 0.136, z + 15.58, 1.515, 14, 1, green, 0)
    curtain(out, i * 12.253, 124.27, 0.202, 13.337, 2.111, 10, 1, green, 0)
    curtain(out, i * 11.887, 129.358, 0.212, 12.357, 3.971, 9, 2, zinc, 0)
    b(clinker, j + i * (w * 0.5 - 0.689), 122.335, -20.186, 1.615, 18.217, 7.64)
    for (let k = 0; k < 6; k++)
      b(zinc, j + i * (w * 0.5 + 0.078), 118.149, -16.07 + k * 3.242, 0.111, 0.203, 0.26)
  }
  const rear = frame(f, 0, -24, Math.PI)
  for (const y of [117.924, 121.671, 125.552, 129.134]) {
    curtain(rear, 1.561, y, 0.031, 96.692, y > 129 ? 1.074 : 2.246, 61, 1, green, y === 125.552 ? 1 : 0)
  }
  for (const u of [-28.42, 13.03]) {
    rear.b(outer, u, 123.26, 1.068, 7.82, 18.921, 2.777)
    rear.b(green, u, 132.859, 1.114, 8.145, 0.215, 3.078)
    rear.b(white, u, 124.618, 2.45, 7.716, 4.224, 0.178)
    rear.b(ink, u, 124.595, 2.564, 7.294, 3.78, 0.132)
    name(rear, 'B R I G H T O N', u, 125.316, 2.652, 6.809, 1.155)
    name(rear, 'R A C E C O U R S E', u, 124.242, 2.652, 6.809, 0.987)
    name(rear, 'E S T   1 7 8 3', u, 123.309, 2.652, 4.362, 0.612)
  }
  // Brown tiled roof and twin entrances set below the upper concrete floors.
  const wing = frame(rear, -3.21, 3.027)
  const roof = bond(0x955b44, 'roof')
  wing.b(outer, 0, 116.139, -0.331, 63.274, 5.034, 1.991)
  curtain(wing, 0, 117.287, 0.703, 62.99, 1.694, 35, 1, green, 0)
  wing.b(green, 0, 118.644, 0.608, 63.434, 0.345, 1.638)
  wing.b(roof, 0, 119.602, 0.114, 63.27, 0.238, 3.787, 0, 0, 0.615)
  for (const i of sides) {
    const x = i * 17.042
    wing.b(green, x, 117.08, 1.012, 9.814, 3.376, 1.811)
    curtain(wing, x, 117.044, 1.984, 9.313, 2.983, 6, 1, green, 0)
    pediment(wing, x, 118.824, 2.263, 10.521, 2.861, dark, white)
    name(wing, i < 0 ? 'PREMIER ENCLOSURE' : 'GRANDSTAND & PADDOCK', x, 119.607, 2.287, 6.169, 0.867)
    for (const s of sides) {
      wing.put(pole, green, x + s * 4.87, 117.063, 2.218, 0.264, 3.583, 0.264)
      for (let j = 0; j < 3; j++)
        wing.b(silver, x + s * (0.42 + 1.512 * j), 116.925, 2.207, 0.064, 0.798, 0.206)
    }
  }
}
export function grandstand(batch, node) {
  const f = frame(batch, 0, 0, 0, -node.position.y)
  tiers(f)
  lounges(f)
  canopy(f)
  crowd(f)
}
function ringPoint(i, add = 0) {
  const [x, z, a, b] = parade,
    angle = (i * Math.PI) / 20
  // slightly squared ends around the winners’ enclosure
  const curved = (t) => Math.sign(t) * Math.abs(t) ** 0.75
  return [x + (a + add) * curved(Math.cos(angle)), z + (b + add) * curved(Math.sin(angle))]
}
function ringEdges(visit) {
  for (let i = 0; i < 40; i++) {
    if (i === 8 || i === 9 || i === 19 || i === 20 || i === 30) continue
    visit(...ringPoint(i), ...ringPoint(i + 1))
  }
}

function sheds(f) {
  const flint = bond(0x935e4d),
    roof = bond(0x905a41, 'roof')
  let number = 1
  for (const [x, z, w, d, h, lateral] of stableSheds) {
    const o = frame(f, x, z, lateral ? Math.PI * 0.5 : 0, level(x, z) + h)
    o.b(flint, 0, -h * 0.5 - 0.81, 0, w, h + 1.61, d)
    gable(o, 0, 0, 0, w, d, Math.min(1.59, w * 0.164), flint, roof, zinc)
    const stalls = Math.max(3, Math.round(d / 3.59))
    for (const sign of sides) {
      const p = side(o, (sign * w) / 2, 0, sign)
      p.b(shade, 0, -0.289, 0.407, d + 0.336, 0.171, 1.193, 0, 0, 0.166)
      p.b(white, 0, -0.303, 1.002, d + 0.43, 0.237, 0.121)
      for (let i = 0; i < stalls; i++) {
        const u = d * ((i + 0.5) / stalls - 0.5)
        p.b(0x182323, u, -1.631, 0.073, 1.718, 2.493, 0.119)
        p.b(0x285446, u, -2.201, 0.155, 1.593, 1.28, 0.095)
        for (const s of sides) p.b(zinc, u + s * 0.844, -1.636, 0.162, 0.079, 2.614, 0.138)
        p.b(0xabb6ad, u, -1.583, 0.22, 1.692, 0.079, 0.123)
        if (!mobile) {
          p.b(zinc, u, -2.203, 0.218, 1.924, 0.088, 0.055, 0, 0.645)
          p.b(ink, u + 0.736, -1.84, 0.234, 0.415, 0.103, 0.064)
          p.b(dark, u + 1.141, -0.961, 0.089, 0.352, 0.342, 0.116)
          p.b(white, u + 1.141, -0.945, 0.161, 0.239, 0.203, 0.032)
        }
        if (number++ % 7 === 0) p.b(green, u, -1.031, 0.152, 1.602, 1.02, 0.146)
      }
    }
  }
  const bar = frame(f, -85.72, -1.26, 0, 113.11)
  bar.b(flint, 0, 2.442, 0, 7.89, 6.614, 15.9)
  gable(bar, 0, 5.74, 0, 7.89, 15.9, 1.334, flint, roof)
  for (const s of sides) {
    const outside = side(bar, 3.946 * s, 0, s)
    for (let i = -2; i <= 2; i++) curtain(outside, i * 3.048, 3.9, 0, 1.382, 1.214, 2, 1, green, 0)
  }
  curtain(bar, 0, 1.3, 7.972, 6.641, 2.362, 6, 1, green, 0)
  name(bar, 'ANNUAL MEMBERS', 0, 3.31, 8.061, 6.23, 0.89)
}
function yard(f) {
  const roof = bond(0xb97050, 'roof'),
    flint = bond(0xa16650)
  for (const [j, [x, z, w, d]] of gateHouses.entries()) {
    const y = level(x, z)
    const o = frame(f, x, z, 0, y)
    const h = j === 2 ? 5.703 : 2.967
    o.b(flint, 0, h * 0.5 - 0.655, 0, w, h + 1.31, d)
    gable(frame(o, 0, 0, Math.PI * 0.5), 0, h, 0, d, w, 1.68, flint, roof)
    const bays = Math.ceil(w / 4.954)
    for (const s of sides) {
      const side = frame(o, 0, (d * s) / 2, s < 0 ? Math.PI : 0)
      side.b(green, 0, h, 0.161, w + 0.629, 0.221, 0.351)
      for (let i = 0; i < bays; i++) {
        const u = w * ((i + 0.5) / bays - 0.5)
        const door = i % 4 === 1
        curtain(side, u, door ? 1.119 : 1.612, 0.09, (w / bays) * 0.726, door ? 2.224 : 1.166, 3, 1, zinc, 0)
        if (h > 4) curtain(side, u, 4.166, 0.042, 2.225, 1.311, 2, 1, zinc, 1)
      }
    }
    const nameplate = ['OWNERS & TRAINERS', 'WEIGHING ROOM', 'BRIGHTON RACECOURSE', 'RACE DAY TICKETS'][j]
    name(o, nameplate, 0, h - 0.019, d / 2 + 0.39, Math.min(w - 1, 13.66), 1.109)
    if (j === 2) name(frame(o, 0, 0, Math.PI), nameplate, 0, 3.186, d / 2 + 0.383, 19.213, 1.22)
  }
  for (const x of [20.741, 63.222]) {
    const z = x < 40 ? -47 : -44
    const y = level(x, z)
    for (const s of sides) {
      f.b(flint, x + s * 3.852, y + 1.67, z, 1.063, 4.31, 1.075)
      f.b(zinc, x + s * 3.852, y + 3.761, z, 1.273, 0.252, 1.357)
    }
    f.b(ink, x, y + 3.542, z, 7.44, 0.905, 0.352)
    name(f, 'ADMISSION', x, y + 3.523, z + 0.196, 6.23, 0.843)
    name(frame(f, x, z, Math.PI), 'ENTRANCE', 0, y + 3.523, 0.196, 6.67, 0.843)
  }
}

function ring(f) {
  const pos = [],
    col = []
  const [x, z] = parade
  const centre = [x, z]
  const paint = (poly, colour) => {
    const tint = new T.Color(colour)
    for (const p of drape(poly.map((t) => point(stand, ...t)))) {
      for (let j = 1; j < p.length - 1; j++)
        for (const k of [0, j, j + 1]) {
          const [X, Z] = p[k]
          const [u, v] = inStand(X, Z)
          pos.push(u, relief(X, Z) + 0.128, v)
          col.push(tint.r, tint.g, tint.b)
        }
    }
  }
  for (let i = 0; i < 40; i++) {
    const a = ringPoint(i),
      b = ringPoint(i + 1),
      c = ringPoint(i + 1, -4.08),
      d = ringPoint(i, -4.08)
    paint([b, a, d, c], i % 2 ? 0x4c4b48 : 0x514d48)
    paint([c, d, centre], i >= 21 && i < 30 ? 0x75963f : 0x7c9f47)
    const [u, v] = d,
      [U, V] = c
    const y = level(u, v)
    if (i > 5 && i < 10) continue
    if (i % 3 === 1) f.put(orb, i % 2 ? 0x5f7827 : 0x94932c, u, y + 0.471, v, 1.361, 0.998, 1.379)
    beam(f, white, u, y + 0.164, v, U, level(U, V) + 0.166, V, 0.148, cube)
  }
  const lawn = new T.BufferGeometry()
  lawn.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  lawn.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  lawn.computeVertexNormals()
  lawn.userData.local = true
  f.put(lawn, sod, 0, 0, 0, 1, 1, 1, 0, 0, 0, false)
  ringEdges((x, z, X, Z) => {
    const y = level(x, z),
      Y = level(X, Z)
    f.put(pole, white, x, y + 0.648, z, 0.125, 1.307, 0.125)
    beam(f, white, x, y + 1.231, z, X, Y + 1.231, Z, 0.137)
    beam(f, 0x194757, x, y + 1.269, z, X, Y + 1.269, Z, 0.116)
    beam(f, white, x, y + 0.552, z, X, Y + 0.552, Z, 0.053)
  })
  for (let i = 0; i < (mobile ? 4 : 14); i++) {
    const k = (i * 7 + 1) % 40
    if ([8, 9, 19, 20, 30].includes(k)) continue
    const [u, v] = ringPoint(k, 1.73)
    visitor(f, u, level(u, v) + 0.081, v, Math.atan2(x - u, v - z))
  }
}
const sod = new T.MeshLambertMaterial({ vertexColors: true })
function paradeHorses(node) {
  // Arc-length samples keep the walking speed constant at the squared ends.
  const circuit = [{ s: 0, p: ringPoint(0, -2) }]
  for (let i = 1; i <= 200; i++) {
    const p = ringPoint(i / 5, -2),
      prev = circuit.at(-1)
    circuit.push({ p, s: prev.s + Math.hypot(p[0] - prev.p[0], p[1] - prev.p[1]) })
  }
  const length = circuit.at(-1).s
  function at(d) {
    const t = (d + length) % length
    let lo = 0,
      hi = circuit.length - 1
    while (hi - lo > 1) {
      const i = (lo + hi) >> 1
      if (circuit[i].s <= t) lo = i
      else hi = i
    }
    const a = circuit[lo],
      b = circuit[hi],
      f = (t - a.s) / (b.s - a.s)
    return a.p.map((v, k) => v + f * (b.p[k] - v))
  }
  const horses = (safe ? [1, 2] : [1, 2, 4, 6]).map((i, k) => {
    const horse = thoroughbred(i, true, true)
    const shade = shadow(node, 1.64, 3.75)
    node.add(horse)
    return { horse, shade, d: (k * length) / (safe ? 2 : 4) }
  })
  const [x, z] = point(stand, ...parade)
  let last = -1
  node.userData.update = (f) => {
    const time = performance.now() * 0.001
    const dist = Math.hypot(f.x - x, f.z - z)
    if (dist > 94 && time - last < 0.125) return
    last = time
    for (const { horse, shade, d } of horses) {
      horse.visible = shade.visible = dist < (mobile ? 96 : 221)
      if (!horse.visible) continue
      const speed = 1.741,
        s = d + time * speed
      const [x, z] = at(s),
        [a, b] = at(s - 0.744),
        [c, e] = at(s + 0.744)
      horse.position.set(x, level(x, z) - node.position.y + 0.142, z)
      horse.rotation.set(Math.atan2(level(c, e) - level(a, b), 1.488), -Math.atan2(c - a, b - e), 0, 'YXZ')
      shade.position.copy(horse.position)
      shade.position.y += 0.014
      shade.rotation.copy(horse.rotation)
      horse.stride((time / tempo(speed) + d * 0.397) % 1, speed, time)
    }
  }
  node.userData.update({ x, z })
}
export function paddock(batch, node) {
  paradeHorses(node)
  const f = frame(batch, 0, 0, 0, -node.position.y)
  sheds(f)
  yard(f)
  ring(f)
  for (let i = 0; i < 7; i++) {
    const x = -78.5 + i * 3.103,
      z = 4.612 + Math.cos(i * 6.18)
    f.put(orb, i % 2 ? 0x668433 : 0x757a2d, x, level(x, z) + 0.522, z, 2.86, 1.27, 1.663)
    if (i % 3 === 0) palm(f, x, level(x, z), z - 1.185, 3.226 + i * 0.158, i)
  }
}
