import * as T from 'three'
import { pole, orb } from './art.js'
import { mobile, safe } from './device.js'
import { fixedWall } from './streets.js'
import { lantern } from './illumination.js'
import { board, beam, palm, smoked, white, ink } from './esplanadeKit.js'
import { sides, brass, cream, drum } from './siteKit.js'
import { stoneRail } from './terraces.js'
import { courtPoint, courtY, stairY, flights, kiosk, stairHeight } from './aquariumPlan.js'

const stone = 0xcfc5af,
  bath = 0xe6deca,
  dark = 0xa69c89
const moss = 0x334739,
  blue = 0x034578,
  sea = 0x367473
const walk = -1.077
const arch = new T.TorusGeometry(0.5, 0.0445, 5, mobile ? 12 : 24, Math.PI)
const disc = new T.CircleGeometry(0.5, mobile ? 12 : 24, 0, Math.PI)
const band = new T.TorusGeometry(0.5, 0.032, 4, mobile ? 10 : 20)
const bulb = new T.CylinderGeometry(0.5, 0.33, 1, 6)
const leaves = new T.IcosahedronGeometry(0.5, 0)
const awning = new T.MeshLambertMaterial({ color: 0xf0eedc, side: T.DoubleSide })
const west = -Math.PI / 2
const lanternLight = new T.MeshBasicMaterial({ color: 0xffeca7 })
let bunting

export function courtWalls() {
  function wall(u, v, U, V, top = walk + 1.14) {
    fixedWall(courtPoint(u, v), courtPoint(U, V), -6.83, top)
  }
  for (const [a, b] of [
    [-2.78, -7.12],
    [3.94, 8.94],
  ]) {
    wall(-1, a, 17.28, a)
    wall(17.28, a, 17.28, b)
    wall(17.28, b, 30, b)
    wall(-1, b, 17.28, b)
    wall(-0.62, a, -0.62, b)
  }
  wall(30, -7.12, 30, 8.94, 4.43)
  const [x, z] = kiosk
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      b = a + Math.PI / 4
    wall(
      x + Math.cos(a) * 0.943,
      z + Math.sin(a) * 0.943,
      x + Math.cos(b) * 0.943,
      z + Math.sin(b) * 0.943,
      courtY + 0.98,
    )
  }
}

function lamp(f, x, z, y, high) {
  const { put, b } = f
  if (high) {
    put(pole, ink, x, y + 0.98, z, 0.114, 2, 0.114)
    put(pole, ink, x, y + 0.214, z, 0.215, 0.428, 0.215)
    y += 1.96
  }
  put(bulb, lanternLight, x, y + 0.339, z, 0.381, 0.633, 0.381)
  for (const h of [0, 0.63]) put(pole, ink, x, y + h, z, h ? 0.472 : 0.296, 0.06, h ? 0.472 : 0.296)
  put(orb, ink, x, y + 0.724, z, 0.412, 0.168, 0.412)
  put(orb, brass, x, y + 0.87, z, 0.089, 0.168, 0.089)
  if (!safe)
    for (const i of sides)
      for (const j of sides)
        b(ink, x + i * 0.122, y + 0.315, z + j * 0.122, 0.031, 0.649, 0.032, 0, i * -0.096, j * 0.096)
  lantern(...courtPoint(x, z), y - 1.96, 2.32, 2)
}

function planter(f, x, z, y, k) {
  const { put } = f
  put(drum, stone, x, y + 0.28, z, 1.391, 0.56, 1.391)
  put(drum, cream, x, y + 0.599, z, 1.513, 0.124, 1.513)
  put(drum, 0x503d26, x, y + 0.665, z, 1.341, 0.061, 1.341)
  for (let i = 0; i < (mobile ? 5 : 12); i++) {
    const a = i * 2.399 + k,
      dx = Math.sin(a),
      dz = Math.cos(a)
    put(
      leaves,
      [0x34502a, 0x76834d, 0x506634][i % 3],
      x + 0.35 * dx,
      y + 0.923,
      z + 0.35 * dz,
      0.447,
      0.855,
      0.45,
      a,
      0.45,
    )
    if (!mobile)
      put(
        leaves,
        [0xff9970, 0xf9e8cc, 0xb06998][i % 3],
        x + 0.573 * dx,
        y + 0.94,
        z + 0.573 * dz,
        0.224,
        0.236,
        0.224,
      )
  }
}

function steps(f) {
  const { b, put } = f
  for (const [u, v, Y, y, n] of flights) {
    const stride = (v - u) / n,
      fall = (Y - y) / n
    for (let i = 0; i < n; i++) {
      const t = Y - (i + 0.5) * fall
      b(
        i % 3 === 0 ? 0xc9bba9 : 0xdad1c4,
        u + stride * (i + 0.5),
        t - 0.247,
        0.557,
        stride + 0.015,
        0.494,
        6.83,
      )
      if (!safe) b(cream, u + stride * (i + 0.84), t + 0.003, 0.557, 0.055, 0.01, 6.672)
    }
  }
  b(bath, -0.46, stairY - 0.231, 0.557, 1.16, 0.46, 6.72)
  b(stone, 8.685, flights[1][2] - 0.292, 0.557, 4.06, 0.584, 6.827)
  for (const v of [-2.88, 4.07]) {
    b(stone, 8.5, (walk + courtY) * 0.5, v, 18, walk - courtY + 0.65, 0.615)
    b(dark, 8.5, walk + 0.128, v, 18, 0.147, 0.657)
    for (let i = 0; i < 17; i++) {
      const h = stairHeight(i)
      if (!mobile) b(dark, i + 0.117, (h + walk) * 0.5, v, 0.011, Math.max(0.125, walk - h), 0.642)
    }
    stoneRail(f, -0.46, v, 17.18, v, walk + 0.293)
    for (const x of [2.03, 10.69, 17.05]) lamp(f, x, v, walk + 1.39, true)
  }
  for (const v of [-2.385, 3.582]) {
    for (const [u, U, h, H] of [...flights, [6.66, 10.71, flights[0][3], flights[1][2]]]) {
      beam(f, sea, u, h + 0.866, v, U, H + 0.866, v, 0.071)
      for (let j = 0; j <= 3; j++) {
        const x = u + ((U - u) * j) / 3,
          y = h + ((H - h) * j) / 3
        put(pole, sea, x, y + 0.407, v, 0.051, 0.973, 0.051)
        put(pole, ink, x, y + 0.041, v, 0.12, 0.119, 0.12)
      }
    }
  }
  for (const v of [-5.168, 6.647]) {
    b(stone, 8.62, -1.83, v, 17.87, 1.446, 4.377)
    b(0x5d593b, 8.145, -0.993, v, 16.25, 0.222, 3.52)
    for (let i = 0; i < 4; i++) {
      if (!safe || !(i % 2)) palm(f, 2.32 + 4.064 * i, -1, v, 1.99 + (i % 3) * 0.41, i)
      for (let j = 0; j < 4; j++) {
        put(
          leaves,
          [0x365324, 0x507c39, 0x476329, 0x64713f][j],
          1.6 + 4.01 * i + j * 0.963,
          -0.56,
          v + Math.sin(i + j) * 0.745,
          1.736,
          1.32,
          1.914,
          0.31 * i,
        )
      }
    }
    b(bath, 8.589, -1.786, v < 0 ? -7.55 : 9.119, 17.228, 1.594, 0.478)
    stoneRail(f, 0.11, v < 0 ? -7.55 : 9.119, 17.061, v < 0 ? -7.55 : 9.119, walk + 0.028)
  }
}

// Five ticket and exit arches facing the stairs, with the historic upper
// restaurant and its taller row of six arched windows over the court.
function arches(f) {
  const { put, b } = f
  const centre = 0.811
  const floor = courtY
  b(stone, 32.428, (walk + floor) / 2, centre, 4.851, walk - floor + 0.165, 16.87)
  b(0x9e988b, 32.65, walk - 0.245, centre, 5.964, 0.462, 17.629)
  for (let j = -2; j <= 2; j++) {
    const v = centre + j * 3.317
    const ticket = j === -1 || j === 1
    b(0x5a5243, 29.942, floor + 1.421, v, 0.147, 2.962, 2.418)
    b(smoked, 29.824, floor + 1.41, v, 0.066, 2.788, 2.164)
    put(disc, ticket ? blue : 0x296891, 29.784, floor + 2.816, v, 2.223, 2.183, 1, west)
    put(arch, bath, 29.715, floor + 2.816, v, 2.386, 2.345, 1.99, west)
    if (!safe) put(arch, dark, 29.758, floor + 2.816, v, 2.71, 2.663, 1.61, west)
    for (const s of sides) {
      b(bath, 29.753, floor + 1.409, v + s * 1.211, 0.497, 2.824, 0.251)
      b(cream, 29.698, floor + 2.78, v + s * 1.211, 0.569, 0.177, 0.335)
      b(white, 29.76, floor + 1.393, v + s * 1.049, 0.092, 2.791, 0.091)
      b(white, 29.752, floor + 1.24, v + s * 0.052, 0.071, 2.454, 0.064)
      b(white, 29.709, floor + 0.483, v + s * 0.563, 0.085, 0.062, 1.021)
      b(white, 29.709, floor + 2.438, v + s * 0.563, 0.085, 0.105, 1.012)
      b(brass, 29.636, floor + 1.154, v + s * 0.147, 0.072, 0.393, 0.055)
    }
    b(cream, 29.664, floor + 4.011, v, 0.288, 0.417, 0.229)
    if (ticket || !j) {
      b(
        board(ticket ? 'T I C K E T S' : 'SEA  LIFE', '#093678', '#f3ffff', '900 84px Arial', 456),
        29.718,
        floor + 3.157,
        v,
        1.659,
        0.319,
        0.063,
        west,
      )
    }
    if (j !== 2) lamp(f, 29.409, v + 1.664, floor + 2.413, false)
  }
  for (const y of [-1.29, -0.99, -0.8]) b(bath, 29.811, y, centre, 0.684, 0.14, 17.501)
  stoneRail(f, 29.674, -7.304, 29.674, 9.027, walk + 0.32)
  // Dressed limestone retaining walls, inset panels, oval vents and lights.
  for (const s of sides) {
    const v = centre + s * 8.307
    b(stone, 23.67, (walk + floor) / 2, v, 13.7, walk - floor + 0.256, 0.742)
    stoneRail(f, 16.994, v, 29.89, v, walk + 0.076)
    for (let j = 0; j < 4; j++) {
      const x = 18.952 + j * 3.11
      b(dark, x, floor + 2.179, v - 0.364 * s, 2.326, 3.14, 0.12)
      b(bath, x, floor + 2.199, v - 0.42 * s, 2.172, 2.978, 0.123)
      put(band, bath, x, floor + 3.467, v - s * 0.487, 0.889, 0.889, 1.66)
      put(drum, ink, x, floor + 3.467, v - s * 0.471, 0.779, 0.093, 0.779, 0, 0, Math.PI / 2)
      if (!safe)
        for (let k = -2; k <= 2; k++)
          b(zincTone, x, floor + 3.465 + k * 0.116, v - s * 0.557, 0.63, 0.037, 0.076)
      if (j === 0 || j === 2)
        b(
          board(j ? 'O C E A N' : 'S E A   L I F E', '#0b5984', '#e5fcff', 'bold 90px Arial', 488),
          x,
          floor + 1.971,
          v - s * 0.533,
          1.912,
          0.482,
          0.096,
        )
    }
    b(bath, 23.671, walk - 0.17, v, 13.67, 0.384, 0.887)
    lamp(f, 22.117, v - s * 0.55, walk + 1.067, true)
    planter(f, 27.869, v - s * 1.296, floor, s)
    const edge = s < 0 ? -2.91 : 4.082
    b(stone, 17.056, (walk + floor) * 0.5, (edge + v) * 0.5, 0.637, walk - floor + 0.29, Math.abs(edge - v))
    stoneRail(f, 17.068, edge, 17.068, v, walk + 0.104)
    palm(f, 18.978, floor, v - s * 1.755, 3.264, 1 + s)
  }
}
const zincTone = 0xb3b2a5

function courtStone(f) {
  const { b, put } = f
  b(0xb49a82, 23.991, courtY - 0.226, 0.848, 14.651, 0.45, 16.626)
  if (!safe) {
    for (let i = 0; i < 14; i++) b(0xddc5a6, 17.719 + i * 0.916, courtY + 0.003, 0.837, 0.025, 0.006, 15.937)
    for (let i = 0; i < 19; i++) b(0x9c8677, 23.553, courtY + 0.007, -6.54 + i * 0.821, 13.241, 0.006, 0.018)
  }
  const [x, v] = kiosk
  put(drum, bath, x, courtY + 0.25, v, 2.172, 0.484, 2.172)
  put(drum, stone, x, courtY + 0.52, v, 2.317, 0.137, 2.317)
  put(drum, 0x2697a2, x, courtY + 0.584, v, 2.057, 0.045, 2.057)
  put(drum, sea, x, courtY + 0.979, v, 0.365, 0.85, 0.365)
  put(drum, bath, x, courtY + 1.354, v, 1.16, 0.157, 1.16)
  put(orb, 0x6ed8f0, x, courtY + 1.554, v, 0.617, 0.466, 0.617)
  for (const side of sides) planter(f, 19.372, v + side * 4.046, courtY, side * 2)
}

// Three tensioned sails over the restaurant. Knit concentric loops from
// the open oculus out to each of the four cable anchor points.
function tensile() {
  const n = mobile ? 24 : 64,
    bands = mobile ? 4 : 8
  const vertices = [],
    indices = []
  for (let i = 0; i <= bands; i++)
    for (let j = 0; j < n; j++) {
      const a = (2 * Math.PI * j) / n + Math.PI / 4
      const x = Math.cos(a),
        z = Math.sin(a),
        t = i / bands
      const k = 1 / Math.max(Math.abs(x), Math.abs(z))
      const f = 0.142 + t * (k - 0.142)
      const u = x * f,
        v = z * f
      vertices.push(
        u * (0.71 + 0.29 * v * v) * 2.041,
        1.235 * u * v - 0.126 * (1 - u * u) * (1 - v * v),
        v * (0.756 + 0.244 * u * u) * 2.513,
      )
      if (i) {
        const p = n * (i - 1) + j,
          q = n * (i - 1) + ((j + 1) % n)
        indices.push(p, q, p + n, q, q + n, p + n)
      }
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
function upperCourt(f) {
  const { put, b } = f
  // Fill the end of the mapped main building, then add the limestone
  // window surrounds at the measured angle to the entrance stair.
  b(stone, 33.313, 1.526, -1.821, 2.45, 5.264, 20.11)
  b(0xb0a18c, 32.38, 4.196, -1.833, 2.768, 0.209, 20.652)
  b(cream, 32.38, 4.385, -1.833, 2.901, 0.178, 20.724)
  b(bath, 32.327, -0.629, -1.828, 4.997, 0.463, 20.12)
  for (let j = 0; j < 6; j++) {
    const v = -10.186 + j * 3.076
    b(moss, 32.082, 0.929, v, 0.284, 2.849, 2.189)
    b(smoked, 31.932, 1.106, v, 0.075, 2.401, 2.033)
    put(disc, moss, 31.931, 2.246, v, 2.13, 2.067, 1, west)
    put(arch, bath, 31.823, 2.274, v, 2.379, 2.337, 2.71, west)
    for (const s of sides) b(bath, 31.883, 0.891, v + s * 1.199, 0.38, 2.786, 0.193)
    for (const bY of [0.013, 0.704, 2.276]) b(cream, 31.876, bY, v, 0.113, 0.091, 2.185)
    b(white, 31.874, 0.971, v, 0.118, 2.578, 0.087)
    b(dark, 31.996, 1.848, v + 1.547, 0.292, 4.617, 0.316)
    b(cream, 31.943, 3.894, v + 1.547, 0.531, 0.249, 0.5)
    if (!mobile)
      for (let i = 1; i < 6; i++) {
        const a = (Math.PI * i) / 6
        beam(f, 0x639697, 31.874, 2.29, v, 31.874, 2.29 + 0.98 * Math.sin(a), v + 0.98 * Math.cos(a), 0.032)
      }
  }
  b(
    board('Harvester', '#143522', '#f6edbe', '88px Georgia', 552),
    31.021,
    5.007,
    -1.118,
    4.909,
    0.815,
    0.189,
    west,
  )
  for (const v of [-2.981, 0.76]) b(ink, 31.122, 4.643, v, 0.123, 0.873, 0.11)
  for (let i = 0; i < 3; i++) {
    const v = -7.309 + i * 5.367
    put((bunting ??= tensile()), awning, 30.11, 7.109, v, 1, 1, 1)
    for (const s of sides)
      for (const t of sides) {
        const x = 30.11 + 2.041 * s,
          z = v + 2.513 * t,
          y = 7.109 + 1.235 * s * t
        const poleX = x + (s === -1 ? -0.25 : 0.195),
          poleZ = z + t * 0.111
        if (s === 1) {
          b(zincTone, poleX, 4.686, poleZ, 0.135, 10.726, 0.135)
          put(orb, brass, poleX, 10.167, poleZ, 0.185, 0.185, 0.185)
        }
        beam(f, zincTone, x, y, z, 32.346, 10.057, poleZ, 0.03)
        if (!safe) beam(f, zincTone, x, y, z, 32.346, 4.383, poleZ, 0.023)
      }
  }
  // Corner that faces Madeira Drive next to the parade.
  for (let j = 0; j < 3; j++) {
    const x = 33.517 + j * 3.39
    b(smoked, x, 1.081, 8.279, 2.181, 2.698, 0.152)
    put(disc, 0x32545a, x, 2.391, 8.398, 2.163, 2.083, 1)
    put(arch, cream, x, 2.391, 8.489, 2.347, 2.318, 1.76)
    for (const s of sides) b(bath, x + s * 1.162, 0.976, 8.437, 0.18, 2.833, 0.321)
    b(white, x, 1.184, 8.451, 0.091, 2.407, 0.116)
    for (const y of [0.677, 2.387]) b(white, x, y, 8.469, 2.126, 0.079, 0.096)
  }
  b(bath, 37.014, 1.594, 8.17, 9.229, 5.291, 0.22)
  b(stone, 37.018, 3.971, 8.365, 9.58, 0.364, 0.526)
  b(cream, 37.014, 4.177, 8.429, 9.786, 0.129, 0.632)
  b(stone, 36.637, -1.173, 8.129, 13.711, 1.879, 0.76)
  lamp(f, 32.349, 8.638, -0.759, true)
}

export function ticketCourt(f, node) {
  // Use absolute heights here. The kit's usual origin is the street level
  // under the centre of the model, which is excavated on this footprint.
  node.position.y = 0
  steps(f)
  courtStone(f)
  arches(f)
  upperCourt(f)
}
