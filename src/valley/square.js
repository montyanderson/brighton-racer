import * as T from 'three'
import { canvas, pole } from '../art.js'
import { safe, mobile } from '../device.js'
import { meadow } from '../outdoors.js'
import { relief } from '../grade.js'
import { illuminated } from '../illumination.js'
import { corners, seats, bins, hoops, lawn, onSite, peters, squareOutline } from './plan.js'
let resin
export function aggregate() {
  if (resin) return resin
  const map = canvas(512, 512, (g, w, h) => {
    let seed = 101103
    const rand = () => (seed = Math.imul(48271, seed) >>> 0) / 4294967296
    g.fillStyle = '#d7b88b'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < (mobile ? 2600 : 14800); i++) {
      const n = rand(),
        s = 1 + rand() * 2.1
      g.fillStyle = n > 0.65 ? '#eee3d374' : n > 0.12 ? '#92735859' : '#6b553f72'
      g.fillRect(rand() * w, rand() * h, s, s * 0.72)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  resin = illuminated(new T.MeshLambertMaterial({ map, side: T.DoubleSide }))
  resin.userData.floor = true
  return resin
}
export function valleyGround(surf) {
  const world = (path) => path.map((point) => onSite(...point))
  surf.flat(aggregate(), world(squareOutline), 0.159, 5.34)
  surf.flat(meadow, world(lawn), 0.148, 3)
  // Leave a separate strip of paving at the side and rear entrances.
  surf.flat(
    meadow,
    world([
      [12.88, -56.37],
      [16.11, -55.68],
      [16.13, -15.34],
      [12.229, -15.34],
      [12.223, -44.739],
      [13.342, -45.019],
      [13.372, -49.766],
      [12.884, -50.034],
    ]),
    0.139,
    3,
  )
}
// Furniture shares the church's single instance batch, and each piece
// takes its own ground sample. Opposite ends of the plaza differ by 30 cm.
export function streetFurniture({ b, put }) {
  const y0 = relief(peters.x, peters.z)
  const level = (x, z) => relief(...onSite(x, z)) - y0 + 0.157
  const iron = 0x242e32,
    steel = 0x62696b
  for (const [x, z] of seats) {
    const y = level(x, z),
      dir = Math.sign(x)
    for (const s of corners) {
      b(iron, x, y + 0.22, z + s * 0.897, 0.47, 0.446, 0.079)
      b(iron, x, y + 0.696, z + s * 0.897, 0.54, 0.06, 0.042)
      b(iron, x + 0.231 * dir, y + 0.62, z + s * 0.897, 0.064, 0.563, 0.092, 0, -dir * 0.14)
      b(iron, x - 0.23 * dir, y + 0.54, z + s * 0.897, 0.051, 0.363, 0.05)
      b(steel, x, y + 0.036, z + s * 0.897, 0.52, 0.069, 0.133)
    }
    for (let i = 0; i < 5; i++)
      b(i % 2 ? 0x94633e : 0x805331, x + (i - 2) * 0.1, y + 0.449, z, 0.092, 0.07, 2.281)
    for (let i = 0; i < 3; i++)
      b(
        0x80543a,
        x + dir * (0.22 + i * 0.019),
        y + 0.592 + i * 0.117,
        z,
        0.066,
        0.102,
        2.281,
        0,
        -dir * 0.161,
      )
  }
  for (const [x, z] of bins) {
    const y = level(x, z)
    b(iron, x, y + 0.49, z, 0.631, 0.981, 0.61)
    b(0x141a20, x, y + 0.957, z, 0.598, 0.212, 0.64)
    b(steel, x, y + 1.1, z, 0.676, 0.074, 0.669)
    b(iron, x, y + 1.142, z, 0.63, 0.041, 0.61)
    for (const s of corners) {
      b(0xb3a46a, x, y + 0.745, z + 0.31 * s, 0.271, 0.054, 0.016)
      b(0x0f1519, x, y + 0.403, z + s * 0.314, 0.435, 0.511, 0.02)
    }
  }
  for (const [x, z] of hoops) {
    const y = level(x, z)
    for (const side of corners) {
      put(pole, steel, x + side * 0.46, y + 0.392, z, 0.059, 0.801, 0.059)
      put(pole, steel, x + side * 0.425, y + 0.811, z, 0.059, 0.118, 0.059, 0, side * 0.789)
    }
    put(pole, steel, x, y + 0.85, z, 0.058, 0.817, 0.059, 0, Math.PI / 2)
  }
  // Narrow tree grilles follow the existing surveyed stems. Keep the
  // accessible path through the middle of the square clear.
  for (const [X, Z] of [
    [37.6, -155],
    [43.8, -179],
    [47, -175.2],
    [45.8, -199],
    [49.4, -192.2],
    [47.6, -181.8],
  ]) {
    const x = (X - peters.x) * Math.cos(peters.a) + (Z - peters.z) * Math.sin(peters.a)
    const z = (Z - peters.z) * Math.cos(peters.a) - (X - peters.x) * Math.sin(peters.a)
    const y = level(x, z)
    b(0x665746, x, y - 0.046, z, 1.444, 0.126, 1.461)
    if (!safe)
      for (const s of corners)
        for (let j = 0; j < 6; j++) {
          const k = s * (0.308 + j * 0.077)
          b(iron, x + k, y + 0.024, z, 0.038, 0.028, 1.405)
          b(iron, x, y + 0.024, z + k, 0.589, 0.028, 0.048)
        }
    for (const s of corners) {
      b(steel, x + s * 0.72, y + 0.027, z, 0.049, 0.064, 1.485)
      b(steel, x, y + 0.027, z + s * 0.72, 1.485, 0.064, 0.049)
    }
  }
}
