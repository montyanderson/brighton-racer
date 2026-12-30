// Whitehawk Hill above Manor Way. Square lattice with a tapered upper
// frame, offset trays, broadcast shroud and a row of utility buildings.
import * as T from 'three'
import { pole, cube, orb } from './art.js'
import { safe, mobile } from './device.js'
import { beam, barrier, white } from './esplanadeKit.js'
import { frame, bond } from './masonry.js'
import { relief } from './grade.js'
import { point } from './esplanadePlan.js'
import { sides } from './siteKit.js'
import { transmitter } from './turfPlan.js'

const steel = 0x58636a,
  galvanised = 0x98a3a7,
  metal = 0x39454e,
  pale = 0xcdccc2
const beacon = new T.MeshBasicMaterial({ color: 0xff3124 })
const yard = [
  [-8.69, -5.06],
  [20.66, -5.09],
  [19.12, 24.13],
  [16.8, 36.34],
  [-9.19, 35.9],
  [-9.05, 24.93],
]
export function broadcastWalls() {
  for (let i = 0; i < yard.length; i++)
    barrier(transmitter, ...yard[i], ...yard[(i + 1) % yard.length], 2.654)
}
function halls(f, ground) {
  const brick = bond(0x995b44)
  const facade = bond(0xccbdaa, 'render')
  for (const [x, z, w, d, h] of [
    [12.77, 0.04, 13.661, 4.413, 4],
    [-3.13, 14.325, 6.86, 14.29, 6],
    [10.88, 19.27, 5.657, 21.61, 4],
    [5.89, 27.41, 5.08, 4.516, 4],
    [-6.037, 2.05, 3.151, 4.095, 4],
  ]) {
    const a = frame(f, x, z, 0, ground(x, z))
    a.b(facade, 0, h * 0.5 - 0.64, 0, w, h + 1.28, d)
    a.b(brick, 0, h - 0.688, 0, w + 0.081, 1.398, d + 0.085)
    a.b(metal, 0, h + 0.082, 0, w + 0.365, 0.218, d + 0.35)
    for (const s of sides) {
      for (let j = 0; j < Math.ceil(d / 3.5); j++)
        a.b(steel, s * w * 0.5, h * 0.336, -d * 0.5 + j * 3.5 + 0.8, 0.102, h * 0.675, 0.18)
      a.b(steel, 0, 1.21, s * d * 0.5, 1.921, 2.382, 0.119)
      a.b(galvanised, 0, 2.46, s * d * 0.5, 2.178, 0.128, 0.701)
    }
    if (!safe) for (let i = 0; i < 5; i++) a.b(metal, -1.25, 0.91 + i * 0.186, -d * 0.5, 0.425, 0.093, 0.115)
  }
  for (let i = 0; i < yard.length; i++) {
    const [x, z] = yard[i],
      [X, Z] = yard[(i + 1) % yard.length]
    const n = Math.ceil(Math.hypot(X - x, Z - z) / (safe ? 0.425 : 0.217))
    const y = ground(x, z),
      Y = ground(X, Z)
    for (const h of [0.661, 2.145]) beam(f, steel, x, y + h, z, X, Y + h, Z, 0.117, cube)
    for (let j = 0; j < n; j++) {
      const t = j / n,
        u = x + (X - x) * t,
        v = z + (Z - z) * t
      f.b(j % 8 === 0 ? steel : galvanised, u, ground(u, v) + 1.172, v, safe ? 0.318 : 0.121, 2.645, 0.131)
    }
  }
}
function steelwork(f) {
  const { b, put } = f
  const width = (y) => 3.747 - y * 0.06176
  for (const x of sides)
    for (const z of sides) {
      b(0x8d9089, x * width(0), -0.16, z * width(0), 1.284, 1.921, 1.253)
      beam(f, steel, x * width(0), 0, z * width(0), x * width(47), 47, z * width(47), 0.279, cube)
    }
  for (let j = 0; j < 12; j++) {
    const y = (j * 47) / 12,
      Y = y + 47 / 12,
      d = width(y),
      D = width(Y)
    for (const s of sides) {
      b(metal, 0, y + 0.081, s * d, d * 2 + 0.162, 0.173, 0.159)
      b(metal, s * d, y + 0.081, 0, 0.154, 0.179, d * 2 + 0.163)
      for (const k of sides) {
        beam(f, steel, k * d, y, s * d, -k * D, Y, s * D, 0.133, cube)
        beam(f, steel, s * d, y, k * d, s * D, Y, -k * D, 0.129, cube)
      }
    }
    if (j > 4 && j % 2 === 1) {
      const l = d + 0.923
      b(steel, 0, y, 0, l * 2, 0.223, l * 2)
      for (const s of sides) {
        b(galvanised, 0, y + 0.959, s * l, l * 2, 0.074, 0.071)
        b(galvanised, s * l, y + 0.959, 0, 0.074, 0.074, l * 2)
        for (const i of sides) {
          b(galvanised, s * l, y + 0.501, i * l, 0.064, 1.079, 0.069)
          if (!safe) b(galvanised, s * l, y + 0.501, i * l * 0.32, 0.067, 1.11, 0.069)
        }
        b(steel, s * l, y + 0.103, 0, 0.161, 4.77, 0.139)
        b(pale, s * (l + 0.233), y + 0.614, -0.203, 0.175, 2.259, 0.481)
      }
    }
  }
  // Caged service ladder and two cable risers.
  for (const s of sides) {
    b(steel, s * 0.419, 23.635, 0.129, 0.117, 47.27, 0.148)
    put(pole, metal, s * 0.311, 23.635, -0.499, 0.255, 47.22, 0.242)
  }
  if (!mobile) for (let j = 0; j < 120; j++) b(galvanised, 0, 0.391 * j, 0.172, 0.821, 0.051, 0.091)
  for (const [h, a, r] of [
    [7.8, 1.007, 1.602],
    [11.36, -0.27, 1.95],
    [17, 0.13, 1.367],
    [21.221, 1.152, 1.544],
    [26.2, 3.047, 0.986],
    [33.6, 1.178, 0.847],
    [37.214, -0.64, 1.083],
    [42.21, -0.84, 0.742],
  ]) {
    const o = frame(f, 0, 0, a, h),
      d = width(h) + 1.286
    o.b(metal, 0, 0, d * 0.52, 0.225, 0.231, d)
    o.put(pole, steel, 0, 0, d - 0.21, r * 1.13, 0.224, r * 1.13, 0, 0, Math.PI / 2)
    o.put(orb, pale, 0, 0, d, r, r, 0.52)
    if (!safe) {
      o.b(steel, 0, -0.11, d + 0.45, 0.075, 0.076, 0.76)
      o.b(galvanised, 0, -0.073, d + 0.848, 0.23, 0.235, 0.178)
    }
  }
  b(steel, 0, 46.56, 0, 2.479, 1.14, 2.501)
  put(pole, white, 0, 50.805, 0, 0.558, 8.278, 0.551)
  put(orb, beacon, 0, 55.014, 0, 0.309, 0.301, 0.309)
}
export function relay(f, node) {
  const ground = (u, v) => relief(...point(transmitter, u, v)) - node.position.y
  halls(f, ground)
  steelwork(f)
}
