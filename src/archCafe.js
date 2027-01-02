import * as T from 'three'
import { pole, orb } from './art.js'
import { safe, mobile } from './device.js'
import { fixedWall } from './streets.js'
import { archTenants, bayU, edgePoint, terraceY } from './piazzaPlan.js'

const cream = 0xfff3d8,
  iron = 0x212a2d,
  brass = 0xb28443,
  oak = 0xaf7341
const glass = new T.MeshPhongMaterial({
  color: 0xc1d5d4,
  transparent: true,
  opacity: 0.428,
  depthWrite: false,
  shininess: 32,
})
const drinks = new T.CylinderGeometry(0.451, 0.358, 1, 7)
const parasol = new T.CylinderGeometry(0.027, 0.5, 0.835, 8, 1, true)
const cloth = [0xf8e9cf, 0x191e21, 0xddd2b3].map(
  (color) => new T.MeshLambertMaterial({ color, side: T.DoubleSide }),
)
const courts = [
  { idx: 0, u: bayU(74), tables: 2, shade: 1 },
  { idx: 2, u: bayU(87.5), tables: 3, shade: 0 },
  { idx: 3, u: bayU(93.5), tables: 3, shade: 2 },
]
const pitch = 2.956,
  front = 4.288,
  back = 7.653,
  depth = (front + back) / 2
const outline = ({ tables, u }) => [u - (tables * pitch) / 2, u + (tables * pitch) / 2]
const booth = (c, i) => c.u + (i - (c.tables - 1) / 2) * pitch

export function cafeWalls() {
  function wall(u, d, U, D) {
    const y = terraceY(u, d)
    fixedWall(edgePoint(u, d), edgePoint(U, D), y - 0.419, y + 1.113)
  }
  for (const c of courts) {
    const [a, b] = outline(c)
    wall(a, front, b, front)
    wall(a, front, a, back)
    wall(b, back, b, front)
    for (let i = 0; i < c.tables; i++) {
      const u = booth(c, i)
      wall(u - 1.09, depth, u + 1.09, depth)
    }
  }
  wall(bayU(79) - 3.1, front, bayU(79) + 3.1, front)
  for (const t of archTenants) {
    const a = bayU(t.first) - 1.09,
      b = bayU(t.last) + 1.09
    wall(a, -2.397, b, -2.397)
    if (t.first === 76 || t.first === 103) continue
    for (const n of [t.first, t.last]) {
      const u = bayU(n)
      wall(u - 0.674, -1.176, u + 0.687, -1.176)
    }
  }
}

function shade(f, u, y, color) {
  const cap = y + 2.833
  f.make(pole, 0x6c5141, u, depth, y + 1.436, 0.068, 2.911, 0.068)
  f.make(pole, 0x393d3e, u, depth, y + 0.055, 0.596, 0.094, 0.596)
  f.make(parasol, cloth[color], u, depth, cap - 0.244, 2.839, 0.592, 2.839)
  f.make(orb, brass, u, depth, cap + 0.017, 0.132, 0.113, 0.132)
  if (mobile) return
  for (let i = 0; i < 8; i++) {
    const q = (i * Math.PI) / 4,
      co = Math.cos(q),
      si = Math.sin(q)
    const [x, z] = edgePoint(u + 0.711 * co, depth + 0.711 * si)
    f.b(0x755d43, x, cap - 0.288, z, 1.49, 0.034, 0.027, -0.2786 - q, -0.329)
  }
}

function cup(f, u, d, y, colour) {
  f.make(drinks, colour, u, d, y + 0.079, 0.114, 0.153, 0.114)
  f.make(pole, 0x613f22, u, d, y + 0.156, 0.087, 0.008, 0.087)
}

function table(f, u, d, y, bar) {
  if (bar) {
    for (let j = -3; j <= 3; j++) f.block(oak, u, d + j * 0.117, y + 0.79, 1.538, 0.078, 0.105)
    for (const side of [-1, 1]) {
      f.block(0x804f31, u, d + side * 0.682, y + 0.451, 1.563, 0.08, 0.302)
      f.block(iron, u + side * 0.541, d, y + 0.381, 0.093, 0.782, 1.373)
    }
  } else {
    f.make(pole, iron, u, d, y + 0.077, 0.449, 0.079, 0.449)
    f.make(pole, iron, u, d, y + 0.408, 0.067, 0.768, 0.067)
    f.make(pole, 0xd2ad7d, u, d, y + 0.772, 0.837, 0.065, 0.837)
    for (const s of [-1, 1]) {
      const a = u + s * 0.723
      f.block(iron, a, d, y + 0.475, 0.459, 0.076, 0.462)
      f.block(0x916240, a + s * 0.223, d, y + 0.826, 0.05, 0.225, 0.431, s * -0.128)
      for (const side of [-1, 1]) {
        f.block(iron, a, d + side * 0.189, y + 0.223, 0.053, 0.461, 0.052)
        f.block(iron, a + s * 0.206, d + side * 0.189, y + 0.585, 0.043, 0.621, 0.045)
      }
    }
  }
  if (!mobile) {
    cup(f, u + 0.206, d - 0.117, y + 0.811, cream)
    cup(f, u - 0.197, d + 0.115, y + 0.811, 0xe2bc85)
    f.make(pole, cream, u + 0.046, d + 0.192, y + 0.813, 0.186, 0.027, 0.186)
  }
}

function screen(f, signs, idx, a, b, n) {
  for (let j = 0; j <= n; j++) {
    const u = a + ((b - a) * j) / n,
      y = terraceY(u, front)
    f.make(pole, 0x817c74, u, front, y + 0.612, 0.059, 1.233, 0.059)
    f.make(pole, 0x675e54, u, front, y + 0.047, 0.389, 0.084, 0.389)
    f.make(orb, 0xa69a7e, u, front, y + 1.231, 0.084, 0.094, 0.079)
    if (j === n) break
    const w = (b - a) / n,
      x = u + w * 0.5
    if (idx === 3 && j % 2) f.block(glass, x, front, y + 0.7, w - 0.055, 1.014, 0.041, 0, 0, false)
    else {
      f.block(idx === 1 ? 0x1a3f6a : iron, x, front, y + 0.67, w - 0.068, 0.923, 0.05)
      signs.banner(idx, x, front + 0.031, y + 0.67, w - 0.105, 0.907)
      if (idx === 1 || idx === 2) signs.banner(idx, x, front - 0.03, y + 0.67, w - 0.105, 0.907, true)
    }
    f.block(0xb5b3a6, x, front, y + 1.189, w, 0.033, 0.044)
  }
}

export function openAir(f, signs) {
  for (const c of courts) {
    const [a, b] = outline(c)
    for (let j = 0; j < c.tables; j++) {
      const u = booth(c, j),
        y = terraceY(u, depth)
      table(f, u, depth, y, c.idx === 0)
      shade(f, u, y, c.shade)
    }
    screen(f, signs, c.idx, a, b, c.tables * 2)
    for (const u of [a, b]) {
      const y = terraceY(u, depth)
      f.block(iron, u, depth, y + 0.052, 0.058, 0.12, back - front)
      f.block(c.idx === 3 ? glass : 0x4b4a47, u, depth, y + 0.633, 0.05, 1.093, back - front)
      f.block(0x777069, u, depth, y + 1.185, 0.061, 0.057, back - front)
      f.make(pole, iron, u, back, y + 0.61, 0.066, 1.231, 0.066)
    }
  }
  screen(f, signs, 1, bayU(79) - 3.1, bayU(79) + 3.1, 4)
}
