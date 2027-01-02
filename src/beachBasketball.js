import * as T from 'three'
import { pole } from './art.js'
import { fixedWall } from './streets.js'
import { lantern } from './illumination.js'
import { courtPaint } from './beachPaint.js'
import { boardZ, postZ, court, courtPoint, rimY, rimZ } from './beachCourt.js'
import { mobile, safe } from './device.js'

const floor = new T.PlaneGeometry(16.5, 30).rotateX(-Math.PI / 2)
const paint = new T.MeshPhongMaterial({
  color: 0xc4e3e5,
  transparent: true,
  depthWrite: false,
  opacity: 0.218,
  shininess: 86,
})
const rim = new T.TorusGeometry(0.233, 0.0095, mobile ? 5 : 9, mobile ? 20 : 44).rotateX(-Math.PI / 2)
const net = new T.MeshLambertMaterial({ color: 0xf6f3e9, side: T.DoubleSide })
const padding = 0x142032,
  iron = 0x242a32,
  pale = 0xe5e3df,
  red = 0xdd4117
const lampCorners = [
  [8.66, 14.91],
  [8.66, -14.91],
  [-8.66, 14.91],
  [-8.66, -14.91],
]
const arc = new T.CircleGeometry(1, 26, 0, Math.PI).rotateX(-Math.PI / 2)
const headlight = new T.MeshBasicMaterial({ color: 0xfff3c9 })

// Build a single indexed mesh for the knotted cord instead of one draw
// per strand. The upper loops attach to the inside of the breakaway ring.
function netting() {
  const coords = [],
    index = []
  function cord(a, b) {
    const i = coords.length / 3,
      w = safe ? 0.009 : 0.0056
    for (const p of [a, b])
      for (let j = 0; j < 3; j++) {
        const q = (j * Math.PI * 2) / 3
        coords.push(p[0] + w * Math.sin(q), p[1], p[2] + w * Math.cos(q))
      }
    for (let j = 0; j < 3; j++) {
      const k = (j + 1) % 3
      index.push(i + j, i + k, i + k + 3, i + j, i + k + 3, i + j + 3)
    }
  }
  const rows = [0.225, 0.206, 0.174, 0.141, 0.114, 0.106, 0.135]
  function knot(i, j) {
    const t = ((i + (j % 2) * 0.5) * Math.PI) / 6
    return [rows[j] * Math.sin(t), -j * 0.072, rows[j] * Math.cos(t)]
  }
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 12; i++) {
      const p = knot(i, j)
      cord(p, knot(i, j + 1))
      cord(p, knot(i + 2 * (j % 2) - 1, j + 1))
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
let mesh
export function basketballWalls() {
  for (const [x, z] of [[0, postZ], [0, -postZ], ...lampCorners]) {
    const thick = x ? 0.079 : 0.238
    const hi = court.y + (x ? 7.8 : 3.18)
    fixedWall(courtPoint(x - thick, z), courtPoint(x + thick, z), court.y - 0.23, hi)
    if (x) lantern(...courtPoint(x, z), court.y, 7.8, 1)
  }
  for (const s of [-1, 1])
    fixedWall(
      courtPoint(-0.922, s * boardZ),
      courtPoint(0.922, s * boardZ),
      court.y + 1.54,
      court.y + 3.95,
      true,
    )
}

export function beachBasketball({ b, put }, node) {
  node.position.y = court.y
  // Keep the end run-offs below the painted rectangle.
  for (const s of [-1, 1]) {
    put(arc, 0x49484a, 0, 0.007, s * 14.99, 7.61, 1, 2.39, s === -1 ? 0 : Math.PI, 0, 0, false)
    b(0x8c887d, 8.395, 0.074, s * 7.328, 0.181, 0.17, 14.41)
    b(0xbcb6ac, 8.395, 0.18, s * 7.328, 0.244, 0.071, 14.41)
  }
  put(floor, courtPaint(), 0, 0.018, 0, 1, 1, 1, 0, 0, 0, false)
  mesh ??= netting()
  const nets = []
  for (const s of [-1, 1]) {
    const z = postZ * s,
      board = boardZ * s
    b(padding, 0, 1.061, z, 0.404, 2.073, 0.41)
    b(0x303947, 0, 1.851, z - s * 0.211, 0.327, 0.342, 0.026)
    put(pole, iron, 0, 2.477, z, 0.147, 1.14, 0.147)
    b(iron, 0, 3.191, s * (postZ - 0.292), 0.164, 0.167, 0.935, 0, 0, s * 0.725)
    b(iron, 0, 3.493, s * (boardZ + 1.02), 0.158, 0.162, 2.08)
    for (const j of [-1, 1]) {
      b(iron, j * 0.28, 3.488, board + s * 0.472, 0.073, 0.073, 1, Math.atan(0.626) * j * s)
      b(iron, j * 0.91, 3.434, board + s * 0.055, 0.055, 1.109, 0.112)
      b(iron, 0, 3.434 + j * 0.531, board + s * 0.055, 1.852, 0.052, 0.11)
      b(pale, j * 0.304, rimY + 0.222, board - s * 0.008, 0.046, 0.44, 0.019)
      b(pale, 0, rimY + 0.232 + j * 0.205, board - s * 0.008, 0.627, 0.044, 0.019)
    }
    b(paint, 0, 3.45, board + s * 0.021, 1.805, 1.087, 0.039, 0, 0, false)
    b(red, 0, rimY - 0.076, board - s * 0.075, 0.177, 0.166, 0.171)
    put(rim, red, 0, rimY, rimZ * s, 1, 1, 1)
    const n = new T.Mesh(mesh, net)
    n.position.set(0, rimY, rimZ * s)
    n.receiveShadow = true
    node.add(n)
    nets.push(n)
  }
  node.userData.nets = nets
  for (const [x, z] of lampCorners) {
    const side = Math.sign(x)
    put(pole, 0x777e7f, x, 3.947, z, 0.11, 7.883, 0.11)
    put(pole, iron, x, 0.435, z, 0.181, 0.803, 0.181)
    b(0x596162, x - 0.138 * side, 7.82, z, 0.522, 0.079, 0.09)
    b(iron, x - 0.35 * side, 7.787, z, 0.379, 0.134, 0.697, 0, -0.335 * side)
    b(headlight, x - 0.383 * side, 7.719, z, 0.361, 0.036, 0.649, 0, -0.335 * side, 0, false)
  }
}
