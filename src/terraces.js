import { entranceRoof } from './aquariumArch.js'
import { paintMark } from './frontage.js'
import { beachHouse } from './beachHouse.js'
import * as T from 'three'
import { cube, pole, orb, canvas } from './art.js'
import { sides, iron, brass, cream } from './siteKit.js'
import { board, beam, barrier, shell, rail, smoked, zinc, palm, glow, ink } from './esplanadeKit.js'
import { shoreSites, point } from './esplanadePlan.js'
import { mobile, safe } from './device.js'
import { relief } from './grade.js'
const bath = 0xddc6a5,
  shadow = 0xa48d71,
  ashlar = 0xe7d4b6,
  border = 0xb39c82
const roof = new T.LatheGeometry(
  [
    [0, 1],
    [0.051, 0.823],
    [0.158, 0.477],
    [0.28, 0.242],
    [0.434, 0.081],
    [0.5, 0.053],
    [0.513, 0.068],
    [0.5, 0],
    [0, 0],
  ]
    .reverse()
    .map(([r, h]) => new T.Vector2(r, h)),
  4,
  Math.PI / 4,
).scale(1.382, 1, 1.382)
const posterShape = new T.PlaneGeometry(1, 1)
const lintel = new T.TorusGeometry(0.5, 0.051, 6, mobile ? 12 : 25, Math.PI)
let posters
function school() {
  if (posters) return posters
  // Commemorative illustrated panels, arranged in the blind arcading.
  posters = ['TURTLES', 'SHARKS', 'RAYS', 'REEFS'].map((s, i) => {
    const map = canvas(256, 416, (g, w, h) => {
      const fill = g.createLinearGradient(0, 0, 0, h)
      fill.addColorStop(0, ['#1890a4', '#3878cc', '#56c4d0', '#1481b6'][i])
      fill.addColorStop(0.49, '#004992')
      fill.addColorStop(1, '#052759')
      g.fillStyle = fill
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#8bf1fe25'
      for (let k = 0; k < 12; k++) {
        g.beginPath()
        g.moveTo(k * 40, -20)
        g.lineTo(k * 21 - 82, 278)
        g.lineTo(k * 21 - 67, 278)
        g.lineTo(k * 40 + 24, 0)
        g.fill()
      }
      const oval = (x, y, a, b, c, t = 0) => {
        g.beginPath()
        g.ellipse(x, y, a, b, t, 0, 2 * Math.PI)
        g.fillStyle = c
        g.fill()
      }
      for (let k = 0; k < 54; k++) {
        const r = 2 + (k % 7)
        oval((k * 89) % 252, 33 + ((k * 47) % 280), r, r, '#c4f8ff39')
      }
      g.save()
      g.translate(128, 183)
      g.rotate(-0.24)
      if (i === 0) {
        for (const a of sides) for (const d of sides) oval(43 * d, 54 * a, 37, 13, '#dda447', a * d * 0.67)
        oval(71, 0, 25, 23, '#e6ca72')
        oval(0, 0, 69, 56, '#75bf6c')
        for (let k = -1; k <= 1; k++) oval(k * 34, 0, 14, 41, '#367f50')
      } else if (i === 2) {
        for (const a of sides) oval(0, 41 * a, 31, 68, '#94c3d3', a * 0.54)
        oval(-29, 0, 86, 5, '#bccedc')
        oval(21, 0, 48, 41, '#cbecde')
      } else {
        g.beginPath()
        g.moveTo(-45, 0)
        g.lineTo(-106, -61)
        g.lineTo(-102, 61)
        g.closePath()
        g.fillStyle = i === 1 ? '#709ab4' : '#f68826'
        g.fill()
        oval(0, -28, 17, 48, g.fillStyle, -0.39)
        oval(11, 0, 86, 49, g.fillStyle)
        oval(22, 18, 71, 28, '#fff2b9')
        if (i === 3) for (const x of [-32, 29]) oval(x, 0, 9, 46, 'white', 0.09)
      }
      oval(62, -7, 6, 6, '#162742')
      g.restore()
      g.textAlign = 'center'
      for (const [line, y, size] of [
        ['SEA LIFE', 66, 36],
        [s, 334, 47],
        ['B R I G H T O N', 381, 21],
      ]) {
        g.font = '900 ' + size + 'px Arial'
        g.fillStyle = '#fff7d9'
        g.fillText(line, 128, y, 221)
      }
    })
    return new T.MeshLambertMaterial({ map })
  })
  return posters
}
function wroughtLamp(f, x, y, z, h = 4.98) {
  f.put(pole, ink, x, y + h * 0.5, z, 0.108, h, 0.108)
  f.put(pole, ink, x, y + 0.501, z, 0.22, 1.034, 0.22)
  for (const v of [0.136, 0.94, h - 0.27, h - 0.09]) f.put(pole, iron, x, y + v, z, 0.263, 0.091, 0.263)
  f.put(orb, glow, x, y + h + 0.336, z, 0.412, 0.673, 0.412)
  f.put(pole, ink, x, y + h + 0.682, z, 0.611, 0.113, 0.611)
  f.put(orb, ink, x, y + h + 0.768, z, 0.371, 0.319, 0.371)
  for (const c of sides) f.b(ink, x + 0.192 * c, y + h + 0.32, z, 0.04, 0.63, 0.036)
}
function courses(f, start, x2, z, y, h) {
  const w = x2 - start,
    x = start + w / 2
  for (const [dy, d, depth, c] of [
    [0.52, 0.273, 0.24, border],
    [h - 1.037, 0.124, 0.166, shadow],
    [h - 0.881, 0.173, 0.205, ashlar],
    [h - 0.343, 0.116, 0.14, border],
    [h - 0.116, 0.16, 0.341, cream],
    [h + 0.069, 0.139, 0.337, bath],
  ]) {
    f.b(c, x, y + dy, z + depth * 0.452, w, d, depth)
  }
  if (!safe) {
    for (let k = 0.94; k < h - 1.18; k += 0.423) f.b(border, x, y + k, z + 0.012, w, 0.022, 0.03)
    if (!mobile)
      for (let i = 0; i < w; i += 1.46)
        for (let k = 0; k < 10; k++)
          f.b(border, start + i + (k % 2) * 0.681, y + 1.159 + k * 0.423, z + 0.013, 0.021, 0.41, 0.03)
  }
}
// A bell profile reads as turned stone, with 48 triangles per spindle.
// The rail caps hide the open ends.
const spindle = new T.LatheGeometry(
  [
    [0.089, -0.433],
    [0.117, -0.237],
    [0.073, -0.059],
    [0.054, 0.236],
    [0.096, 0.42],
  ].map(([r, h]) => new T.Vector2(r, h)),
  6,
)
export function stoneRail(f, x, z, X, Z, y) {
  const spans = Math.max(1, Math.round(Math.hypot(X - x, Z - z) / 3.65))
  const a = -Math.atan2(Z - z, X - x),
    L = Math.hypot(X - x, Z - z)
  for (const h of [0.094, 1.037]) f.b(ashlar, (x + X) / 2, y + h, (z + Z) / 2, L, 0.165, 0.373, a)
  for (let i = 0; i <= spans; i++) {
    const d = i / spans,
      u = x + (X - x) * d,
      v = z + (Z - z) * d
    f.b(bath, u, y + 0.58, v, 0.398, 1.16, 0.406, a)
    f.b(cream, u, y + 1.161, v, 0.474, 0.122, 0.481, a)
  }
  const n = Math.ceil(L / (safe ? 0.683 : mobile ? 0.411 : 0.263))
  for (let j = 0; j < n; j++) {
    const t = (j + 0.5) / n,
      u = x + (X - x) * t,
      v = z + (Z - z) * t
    if (mobile) f.b(bath, u, y + 0.58, v, 0.132, 0.837, 0.149, a)
    else f.put(spindle, bath, u, y + 0.571, v, 1, 1, 1, a)
  }
}

export function terraceWalls() {
  const [door, building] = shoreSites
  for (const d of [-1, 1]) {
    barrier(building, 54.129 + d * 4.176, 0.09, 54.129 + d * 4.176, 1.423, 5.7)
  }
  barrier(building, 52.374, 1.504, 55.885, 1.504, 5.51)
  barrier(building, -31.9, 1.92, -17.39, 1.92, 6.3)
  for (const s of sides) {
    shell(door, 0, s * 7.038, 4.66, 4.67, 6.35)
    barrier(door, -2.44, 2.245 * s, 1.56, 2.245 * s, 1.52)
    barrier(door, -0.92, 2.41 * s, -0.92, 4.98 * s, 1.29)
  }
  barrier(door, 0.533, -2.421, 0.533, 2.42, 4.65, true)
  for (const [x, d, X, D] of [
    [-57.12, -23.9, -57.12, -3.28],
    [-57.12, -3.28, -32, -3.28],
    [-32, -3.28, -32, 0.04],
    [-32, 0.04, -16.62, 0.04],
    [-16.62, 0.04, -16.62, -1.86],
    [-16.62, -1.86, -14.62, -3.58],
    [-14.62, -3.58, -1.59, -3.58],
    [-1.59, -3.58, 0, -1.981],
    [0, -1.981, 0, 0.12],
    [0, 0.12, 116.25, 0.12],
    [116.25, 0.12, 116.25, -10.09],
    [116.25, -10.09, 125.5, -10.09],
    [125.5, -10.09, 124.211, -16.116],
    [124.211, -16.116, 40, -31.64],
    [40, -31.64, -11.41, -33.67],
    [-11.41, -33.67, -55, -27.24],
    [-55, -27.24, -57.12, -23.9],
  ])
    barrier(building, x, d, X, D, 7.13)
}

// Twin square pavilions, copper finials and the inverted, ribbed canopy
// at the street entrance face Old Steine.
export function seaLife(f) {
  const { put, b } = f
  const teal = 0x577e79,
    rust = 0xb8553c
  for (const s of sides) {
    const z = s * 7.033
    b(bath, 0, 1.996, z, 4.561, 5.839, 4.513)
    for (const y of [0.353, 3.857, 4.84, 5.164]) b(y === 4.84 ? teal : ashlar, 0, y, z, 4.877, 0.181, 4.887)
    for (const u of sides)
      for (const d of sides) {
        b(ashlar, u * 2.183, 2.052, z + 2.162 * d, 0.49, 5.422, 0.497)
        put(orb, brass, u * 2.236, 5.497, z + 2.253 * d, 0.23, 0.231, 0.23)
      }
    for (const i of sides) {
      const x = i * 2.31
      b(smoked, x, 1.805, z, 0.092, 2.882, 1.767)
      b(cream, x, 1.792, z, 0.188, 2.874, 0.103)
      for (let k = 0; k < 3; k++) b(cream, x, 1.074 + k * 0.929, z, 0.176, 0.079, 1.84)
      put(lintel, ashlar, x, 3.241, z, 2.161, 1.491, 1.541, Math.PI / 2)
      b(smoked, 0, 1.805, z + i * 2.274, 1.751, 2.882, 0.096)
      b(ashlar, 0, 1.799, z + i * 2.317, 0.118, 2.94, 0.124)
      put(lintel, cream, 0, 3.24, z + i * 2.325, 2.11, 1.469, 1.625)
      for (const u of sides) {
        b(cream, x, 1.787, z + u * 0.961, 0.27, 2.903, 0.196)
        b(cream, u * 0.948, 1.787, z + i * 2.317, 0.188, 2.904, 0.181)
        let prev
        for (const [r, h] of [
          [0.012, 0.976],
          [0.051, 0.823],
          [0.158, 0.477],
          [0.28, 0.242],
          [0.434, 0.081],
          [0.515, 0.052],
        ]) {
          const p = [u * r * 5.024, 5.262 + h * 3.34, z + i * r * 5.024]
          if (prev) beam(f, rust, ...prev, ...p, 0.129, cube)
          prev = p
        }
      }
    }
    put(roof, 0x263950, 0, 5.262, z, 4.994, 3.34, 4.994)
    b(rust, 0, 5.391, z, 5.06, 0.15, 5.06)
    b(0x285373, 0, 4.821, z, 4.711, 0.489, 4.707)
    if (!safe)
      for (let i = 0; i < 9; i++) {
        const y = 0.367 + i * 0.448
        for (const s of sides) {
          b(border, s * 2.274, y, z, 0.029, 0.021, 4.446)
          b(border, 0, y, z + s * 2.251, 4.515, 0.021, 0.033)
        }
      }
    put(pole, teal, 0, 8.431, z, 0.139, 1.577, 0.139)
    put(orb, brass, 0, 8.277, z, 0.391, 0.372, 0.391)
    put(orb, brass, 0, 9.208, z, 0.182, 0.21, 0.182)
    stoneRail(f, -2.167, 2.161 * s, -2.167, 5.475 * s, 0.041)
    b(ashlar, 1.52, 0.202, 3.347 * s, 3.598, 1.682, 2.438)
    wroughtLamp(f, -3.45, 0.01, s * 3.64, 4.46)
    b(iron, -1.042, 1.622, s * 2.047, 0.178, 3.52, 0.187)
  }
  entranceRoof(f, posterShape)
  // The gates fold back into the entrance. Leave the sightline through
  // both pavilions and down to the ticket office clear.
  for (const s of sides) {
    const z = s * 2.227
    for (const y of [0.23, 1.049, 2.846]) b(iron, -1.245, y, z, 3.47, 0.083, 0.077)
    const n = mobile ? 9 : 19
    for (let i = 0; i < n; i++) {
      const x = -2.94 + (3.34 * i) / (n - 1)
      b(iron, x, 1.611, z, 0.043, 2.913, 0.043)
      if (!safe) put(orb, brass, x, 3.101, z, 0.082, 0.153, 0.082)
    }
  }
  for (const d of [-1, 1]) rail(f, iron, -4.31, 2.035 * d, 0.412, 2.035 * d, 0.092, 0.989, 1.28)
}

const outline = [
  [-32, -0.31],
  [-16.6, -0.31],
  [-16.6, -1.9],
  [-14.6, -3.8],
  [-1.5, -3.8],
  [-0.2, -2],
  [0, 0],
  [116.1, 0],
  [115.6, -10.2],
  [125.9, -11.1],
  [124.4, -16.2],
  [40.2, -31.8],
  [25.5, -33.6],
  [-11.6, -34],
  [-34.7, -31.5],
  [-55.1, -27.2],
  [-57.2, -23.9],
  [-57.5, -5.1],
  [-55.7, -3.3],
  [-32, -3.3],
]
const hall = new T.ExtrudeGeometry(new T.Shape(outline.map(([u, d]) => new T.Vector2(u, -d))), {
  depth: 1,
  bevelEnabled: false,
}).rotateX(-Math.PI / 2)
let gym
function gymEntrance(f, x, y) {
  const { b, put } = f
  if (!gym) {
    // The branch uses the cyan and lime mark, set high on the central tablet.
    const map = canvas(264, 355, (g, w, h) => {
      g.fillStyle = '#3299ee'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#ffffff'
      g.font = 'bold 32px Arial'
      g.fillText('the gym group', 18, 197, 226)
    })
    paintMark('The Gym Group', map.image.getContext('2d'), map, '#3299ee', 132, 179, 226, 124)
    gym = new T.MeshLambertMaterial({ map })
  }
  const pale = 0xedeadd,
    lime = 0xdbd7c6,
    soot = 0x777469
  b(border, x, y - 0.157, 0.709, 9.45, 0.358, 1.687)
  b(lime, x, y + 1.792, 0.754, 2.63, 3.623, 1.316)
  b(soot, x, y + 2.381, 1.418, 1.301, 1.775, 0.092)
  b(pale, x, y + 2.41, 1.463, 1.251, 1.754, 0.093)
  put(posterShape, gym, x, y + 2.413, 1.523, 1.188, 1.678, 1)
  for (const s of sides) {
    const u = x + s * 2.646
    b(ink, u, y + 1.791, 0.102, 2.495, 3.582, 0.163)
    b(0x394348, u, y + 2.937, 0.249, 2.143, 0.835, 0.148)
    b(glow, u, y + 3.398, 0.884, 0.841, 0.025, 0.216)
    for (const j of sides) {
      b(smoked, u + j * 0.535, y + 1.259, 0.271, 1.016, 2.417, 0.116)
      b(ink, u + j * 0.056, y + 1.322, 0.334, 0.043, 2.526, 0.112)
      b(zinc, u + j * 0.208, y + 1.173, 0.463, 0.036, 0.41, 0.038)
      b(iron, u + j * 0.536, y + 0.11, 0.357, 1.038, 0.172, 0.038)
      if (!safe)
        for (const t of sides) b(zinc, u + j * 0.206, y + 1.172 + t * 0.208, 0.395, 0.037, 0.039, 0.172)
    }
    b(ink, u, y + 2.494, 0.324, 2.154, 0.119, 0.148)
    if (s < 0) {
      b(0x1284bb, u - 0.755, y + 1.277, 0.395, 0.392, 2.089, 0.025)
      for (let j = 0; j < 6; j++)
        b(
          j === 0 ? 0xbcf422 : cream,
          u - 0.755,
          y + 1.487 + j * 0.118,
          0.412,
          0.254 - (j % 2) * 0.069,
          0.042,
          0.018,
        )
    }
    for (const pillar of [1.312, 4.185]) {
      const v = x + s * pillar
      b(lime, v, y + 1.814, 0.788, 0.734, 3.74, 1.554)
      for (const [h, H, w, d, c] of [
        [0.11, 0.26, 0.879, 1.691, shadow],
        [0.28, 0.116, 0.817, 1.62, pale],
        [3.207, 0.085, 0.821, 1.61, pale],
        [3.384, 0.254, 0.891, 1.68, lime],
        [3.554, 0.133, 1.021, 1.751, pale],
      ])
        b(c, v, y + h, d * 0.499, w, H, d)
      if (!mobile)
        for (let j = -3; j <= 3; j++) b(shadow, v + j * 0.102, y + 3.412, 1.679, 0.041, 0.188, 0.022)
    }
    if (!safe)
      for (let j = 0; j < 7; j++) b(border, u + s * 1.169, y + 0.335 + j * 0.444, 0.716, 0.119, 0.016, 1.424)
  }
  b(lime, x, y + 3.911, 0.814, 9.201, 0.668, 1.714)
  b(pale, x, y + 4.278, 0.826, 9.535, 0.178, 1.833)
  b(border, x, y + 4.436, 0.799, 9.738, 0.129, 2.017)
  b(pale, x, y + 4.597, 0.798, 9.889, 0.242, 2.105)
  b(lime, x, y + 4.995, 0.732, 9.392, 0.571, 1.844)
  b(pale, x, y + 5.419, 0.731, 9.631, 0.267, 1.953)
  b(shadow, x, y + 5.588, 0.728, 9.847, 0.112, 1.994)
  for (let j = -4; j <= 4; j++) {
    const u = x + j
    put(pole, border, u, y + 3.939, 1.683, 0.246, 0.063, 0.246, 0, 0, Math.PI / 2)
    put(pole, pale, u, y + 3.939, 1.713, 0.191, 0.046, 0.191, 0, 0, Math.PI / 2)
    if (!mobile)
      for (let i = 0; i < 6; i++) {
        b(
          lime,
          u + 0.059 * Math.cos(i * 1.0472),
          y + 3.939 + 0.059 * Math.sin(i * 1.0472),
          1.745,
          0.081,
          0.047,
          0.061,
          0,
          i * 1.0472,
        )
      }
  }
}

export function terraces(f, node, site) {
  const { put, b } = f
  const top = 6.16
  put(hall, bath, 0, -1.43, 0, 1, top + 1.431, 1)
  b(0x837871, 12, top + 0.035, -15.45, 124, 0.068, 22.781)
  beachHouse(f, top)
  // Long limestone face. The roof walk follows each return in the mapped outline.
  for (let i = 0; i < 8; i++) {
    const [x, z] = outline[i],
      [X, Z] = outline[i + 1]
    if (i === 6) stoneRail(f, x, z, X, Z, top + 0.137)
    else stoneRail(f, x, z, X, Z, top + 0.036)
  }
  for (const [u, X, z] of [
    [-55.7, -32, -3.28],
    [-32, -16.6, -0.28],
    [-14.61, -1.41, -3.762],
    [0, 116.1, 0],
  ]) {
    courses(f, u, X, z, 0, top)
    for (let i = 0; i <= Math.round((X - u) / 11); i++) {
      const x = u + (i * (X - u)) / Math.round((X - u) / 11)
      if (
        (u === 0 && (Math.abs(x - 54.129) < 5.26 || Math.abs(x - 92.31) < 5.68)) ||
        (u < 0 && (Math.abs(x + 43) < 5.11 || Math.abs(x + 8.34) < 3.83))
      )
        continue
      b(ashlar, x, 2.372, z + 0.117, 0.626, 6.88, 0.325)
      b(border, x, 4.956, z + 0.156, 0.845, 0.19, 0.431)
      b(cream, x, 5.196, z + 0.147, 0.98, 0.291, 0.486)
      b(shadow, x, 0.478, z + 0.126, 0.892, 0.69, 0.453)
    }
  }
  gymEntrance(f, 54.129, relief(...point(site, 54.129, 1.422)) - node.position.y + 0.092)
  for (const [x, z, w, name] of [
    [-43, -3.3, 10, 'SEA LIFE  •  BRIGHTON'],
    [-8.34, -3.8, 6.4, 'AQUARIUM'],
    [92.31, 0, 10.7, 'T E R R A C E S'],
  ]) {
    b(iron, x, 1.866, z + 0.211, w, 4.669, 0.132)
    for (let i = 0; i < 6; i++) {
      const u = x - w * 0.5 + ((i + 0.5) * w) / 6
      b(smoked, u, 1.692, z + 0.313, w / 6 - 0.083, 3.794, 0.094)
      b(zinc, u, 2.562, z + 0.386, w / 6 - 0.075, 0.068, 0.058)
      if (i === 2 || i === 3)
        b(brass, u + (i === 2 ? 1 : -1) * (w / 12 - 0.145), 1.151, z + 0.493, 0.055, 0.78, 0.058)
    }
    const sign = board(name, x < 0 ? '#076598' : '#38393b', '#f5e9cf', 'bold 84px Arial')
    b(sign, x, 4.304, z + 0.528, w + 0.233, 0.842, 0.187)
    b(iron, x, 3.29, z + 0.658, w + 0.357, 0.143, 1.176)
    for (const i of [-1, 0, 1]) b(glow, x + i * w * 0.345, 3.202, z + 0.827, 0.797, 0.055, 0.086)
  }
  for (let j = 0; j < 21; j++) {
    const x = 2.722 + j * 5.524
    if (Math.abs(x - 53.89) < 6.09 || Math.abs(x - 92.31) < 6.498) continue
    const z = 0.12
    b(shadow, x, 2.497, z, 2.429, 2.788, 0.186)
    put(lintel, ashlar, x, 3.715, z + 0.19, 2.407, 2.238, 1.78)
    b(cream, x, 2.463, z + 0.121, 2.238, 2.642, 0.126)
    put(posterShape, school()[j % 4], x, 2.613, z + 0.199, 2.024, 3.042, 1)
    b(ashlar, x, 1.084, z + 0.194, 2.657, 0.216, 0.539)
    for (const s of sides) b(cream, x + s * 1.169, 2.41, z + 0.102, 0.161, 2.689, 0.328)
  }
  // Stone flying staircase on the seaward side. Rail height follows the treads.
  for (let j = 0; j < 31; j++) {
    const x = -31.78 + j * 0.468,
      h = (j + 1) * 0.201
    b(bath, x, h * 0.5, 0.854, 0.479, h, 2.25)
    b(cream, x, h, 1.001, 0.531, 0.068, 1.781)
    b(ashlar, x, h + 0.464, 1.912, 0.251, 1.02, 0.238)
  }
  beam(f, ashlar, -32, 1.032, 1.92, -17.345, top + 1.118, 1.92, 0.313, cube)

  for (const u of [-36, -13, 4, 25, 46, 68, 86, 107]) {
    const d = u < 0 ? 2.319 : 2.01,
      y = relief(...point(site, u, d)) - node.position.y
    if (u === 25 || u === 46 || u === 68 || u === 86) palm(f, u, y, d, 4.4 + (u % 3) * 0.218, u)
    else wroughtLamp(f, u, y, d, 5.231)
  }
}
