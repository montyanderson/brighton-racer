import * as T from 'three'
import { canvas, pole } from './art.js'
import { frame, bond } from './masonry.js'
import { safe, mobile } from './device.js'
import { sides } from './siteKit.js'
import { board, rail, smoked } from './esplanadeKit.js'
import { bays, curtain, panel, side } from './curtainWall.js'

const chalk = 0xeee8da,
  slab = 0xd6d1c7,
  zinc = 0xb6b3aa,
  amber = 0xf9b126,
  brass = 0xb89958,
  gun = 0x36414b,
  flat = 0x70777b
let lettering
function hospitalName() {
  return (lettering ??= new T.MeshLambertMaterial({
    alphaTest: 0.39,
    map: canvas(1536, 900, (g) => {
      g.fillStyle = '#075bb0'
      g.fillRect(64, 79, 251, 102)
      g.font = 'italic 1000 106px Arial'
      g.fillStyle = '#fff'
      g.fillText('NHS', 78, 168, 219)
      g.fillStyle = '#273443'
      g.font = 'bold 45px Arial'
      g.fillText('University Hospitals Sussex', 61, 243)
      g.font = 'bold 34px Arial'
      g.fillText('NHS Foundation Trust', 65, 292)
      g.font = 'bold 174px Arial'
      g.fillText('Royal Sussex', 55, 576, 1330)
      g.fillText('County Hospital', 55, 773, 1414)
    }),
  }))
}
function parapet(f, x, y, z, w, d) {
  f.b(gun, x, y, z, w + 0.27, 0.19, d + 0.27)
  f.b(flat, x, y + 0.186, z, w - 0.217, 0.192, d - 0.226)
  if (!safe)
    for (const s of sides) {
      f.b(slab, x + w * 0.492 * s, y + 0.239, z, 0.185, 0.479, d)
      f.b(slab, x, y + 0.239, z + d * 0.492 * s, w, 0.479, 0.185)
    }
}
function roofPlant(f, x, z, y, w, d) {
  const b = f.b
  b(0x6e7d80, x, y + 1.547, z, w, 3.104, d)
  b(0x999e9a, x, y + 3.188, z, w + 0.335, 0.183, d + 0.24)
  if (mobile) return
  for (const s of sides) {
    for (let i = 0; i < 6; i++)
      b(0x3b4b4f, x, y + 0.221 + i * 0.454, z + s * (d * 0.5 + 0.034), w - 0.1, 0.17, 0.115)
    for (let j = 1; j <= 4; j++)
      b(zinc, x + w * (j / 5 - 0.5), y + 1.49, z + s * (d * 0.5 + 0.131), 0.09, 2.79, 0.09)
  }
}
// Above the shared plinth three fingers have separate plant rooms, deep
// cheeks and two unequal banks of windows facing the sea.
function ward(f, x, z, w, d, y, levels, n) {
  const { b } = f,
    base = 45.46
  const dy = (y - base) / levels
  b(chalk, x, (base + y) * 0.5, z - d * 0.5, w, y - base, d)
  const edge = x - w * 0.5
  const split = edge + w * 0.521
  b(zinc, split, 0.5 * (y + base), z + 0.035, 0.654, y - base, 0.349)
  for (let i = 0; i < levels; i++) {
    const yy = base + (i + 0.516) * dy
    for (const s of sides) {
      const q = split + s * (w * (s > 0 ? 0.222 : 0.244))
      const over = i === (n === 0 ? 1 : n === 1 ? 3 : 2) && s === -1
      const kind = over ? 1 : i === 0 ? 0 : 2
      const span = w * (s > 0 ? 0.412 : 0.464)
      const reveal = over ? 1.225 : 0.173
      b(gun, q, yy, z + reveal * 0.45, span + 0.249, dy * 0.716, reveal)
      curtain(f, q, yy, z + reveal, span, dy * 0.664, mobile ? 4 : 6, 1, 0x9eaeb1, kind)
      if (!over)
        b(
          i % 4 === 2 || i === 0 ? amber : 0xe6d3a0,
          q + s * span * (i % 3 ? -0.107 : 0.282),
          yy,
          z + reveal + 0.154,
          span * 0.183,
          dy * 0.65,
          0.119,
        )
      if (!mobile)
        for (const sign of sides) b(chalk, q + sign * span * 0.486, yy, z + 0.335, 0.176, dy * 0.812, 0.346)
      b(chalk, q, yy - 0.396 * dy, z + reveal + 0.095, span + 0.324, 0.193, 0.476)
    }
    for (const s of sides) {
      const outside = (n === 2 && s === 1) || (n === 0 && s === -1)
      const sideWall = side(f, x + s * w * 0.5, z - d * 0.412, s)
      bays(
        sideWall,
        0,
        yy,
        0,
        d * 0.736,
        dy * 0.437,
        Math.max(5, Math.round(d / 4.7)),
        zinc,
        2,
        !outside && !mobile,
      )
      if (outside) {
        for (let k = 0; k < 3; k++)
          sideWall.b(
            k === 0 && i === levels - 1 ? gun : brass,
            0.126 * d + k * 3.481 - 6,
            yy,
            0.11,
            1.056,
            dy - 0.086,
            0.188,
          )
        sideWall.b(chalk, 0, yy - dy * 0.39, 0.131, d * 0.756, 0.361, 0.147)
      }
    }
  }
  const cheek = frame(f, edge - 1.735, z - 4.67)
  cheek.b(bond(0xccc6b9, 'render'), 0, (base + y) * 0.5, 0, 3.472, y - base, 9.28)
  if (!safe)
    for (let i = 0; i < 6; i++)
      cheek.b(zinc, -1.38 + 0.551 * i, (base + y) * 0.5, 4.675, 0.048, y - base, 0.061)
  parapet(f, x, y, z - d * 0.5, w + 0.173, d)
  roofPlant(f, x, z - d * 0.65, y + 0.291, w * 0.78, d * 0.467)
  curtain(f, x, y - 1.042, z + 0.066, w - 0.713, 1.655, 8, 1, 0x34465b, 1)
}
function podium(f) {
  const { b } = f
  // The colonnade drops back one bay at the main entrance, giving the
  // glass lobby, drum doors and the street-facing fins real depth.
  b(slab, -57.29, 35.21, -10.5, 114.58, 19.642, 10.98)
  b(chalk, -65.345, 35.15, -2.57, 98.47, 19.28, 5.12)
  b(chalk, -6.617, 35.176, -4.39, 13.178, 19.566, 2.5)
  b(amber, -6.48, 36.983, -3.024, 12.908, 13.57, 0.287)
  b(flat, -57.311, 44.917, -7.231, 115.312, 0.394, 17.482)
  b(chalk, -57.311, 45.177, -7.381, 115.83, 0.424, 17.632)
  b(0x70828b, -57.311, 45.506, -7.47, 115.677, 0.153, 17.541)
  const sign = side(f, -0.013, -8, 1)
  sign.b(chalk, 0.002, 37.117, 0.171, 15.98, 15.193, 0.345)
  sign.b(0x797f81, 0, 44.47, 0.521, 16.04, 0.189, 0.793)
  panel(sign, hospitalName(), -0.917, 39.126, 0.359, 12.573, 7.367)
  if (!mobile) {
    for (let i = 0; i < 4; i++) sign.b(0xb9b7b0, 0, 32.546 + i * 2.794, 0.348, 15.938, 0.025, 0.015)
    for (let i = 0; i < 6; i++) sign.b(zinc, -7.609 + i * 3.167, 37.54, 0.347, 0.019, 13.884, 0.019)
  }
  for (let j = 0; j < 18; j++) {
    const x = -111.803 + j * 5.524
    const glazed = j !== 2 && j !== 8 && j !== 16
    curtain(f, x, 37.01, 0, 5.257, 11.961, mobile ? 2 : 4, 3, 0x49545c, glazed ? 0 : 1)
    b(j % 3 === 1 ? 0xc2bdaf : slab, x - 2.741, 37.433, 0.483, 0.392, 14.682, 1.124)
    b(0xb4afa1, x - 2.817, 37.433, 1.044, 0.074, 14.659, 0.08)
    for (let i = 0; i < (mobile ? 6 : 11); i++) {
      const yy = 33.583 + i * (mobile ? 1.359 : 0.722)
      b(i % 4 ? 0xddd3bd : 0xa69e8b, x, yy, 0.566, 5.249, 0.199, 0.697, 0, 0, -0.134)
    }
    b(chalk, x, 32.899, 0.252, 5.218, 0.317, 0.36)
    b(chalk, x, 42.571, 0.367, 5.211, 0.223, 0.527)
  }
  b(slab, -16.05, 37.414, 0.317, 0.427, 14.796, 1.47)
  curtain(f, -13.087, 37.705, -2.997, 5.032, 12.863, 4, 4, gun, 1)
  curtain(f, -7.406, 33.056, -2.776, 5.914, 4.87, 4, 1, gun, 1)
  panel(
    f,
    board('Main entrance', '#005caa', '#ffffff', 'bold 83px Arial', 592),
    -7.467,
    35.785,
    -2.317,
    6.01,
    1.259,
  )
  panel(
    f,
    board('↑  Helipad lift', '#073961', '#fbfdff', 'bold 87px Arial', 719),
    -7.467,
    34.7,
    -2.31,
    3.32,
    0.632,
  )
  b(0x6b7273, -9.368, 36.811, -0.774, 13.62, 0.353, 5.901)
  b(0xefdfbb, -9.368, 36.64, -0.774, 13.635, 0.109, 5.927)
  b(amber, -3.485, 38.013, -0.617, 1.958, 13.83, 0.637)
  for (const x of [-14.98, -10.06, -4.956]) {
    f.put(pole, 0xb1b6b1, x, 33.473, 1.017, 0.254, 6.558, 0.254)
    f.put(pole, 0x656e6b, x, 31.562, 1.017, 0.43, 1.343, 0.43)
  }
  const west = side(f, -114.666, -16.37, -1)
  for (let n = 0; n < 3; n++) curtain(west, 0.832, 34.146 + 3.65 * n, 0, 24.582, 2.603, 9, 1, zinc, 1)
  west.b(chalk, -7.907, 37.531, 0.321, 3.686, 14.891, 0.803)
  panel(
    west,
    board('Royal Sussex County Hospital', '#f5f1ea', '#1e3441', 'bold 87px Arial', 1500),
    1.74,
    41.013,
    0.631,
    13.508,
    1.318,
  )
  // A continuous ledge in front of the ward blocks.
  if (!mobile) rail(f, 0x778899, -114.655, 1.061, -0.427, 1.061, 45.436, 1.084, 1.761, true)
  else b(smoked, -57.611, 45.982, 1.066, 114.255, 1.071, 0.101, 0, 0, 0, false)
  for (const x of [-107.3, -91.2, -61.5, -32.2]) {
    b(0x777f7f, x, 31.377, 1.131, 3.733, 0.552, 0.841)
    b(0x596e39, x, 31.912, 1.139, 3.642, 0.778, 0.779)
  }
}
export function martindale(batch, node) {
  const f = frame(batch, 0, 0, 0, -node.position.y),
    { b } = f
  podium(f)
  // Rear spine with the two raised glass crossing galleries.
  b(slab, -77.132, 51.82, -53.501, 79.02, 54.083, 25.72, 0.069)
  b(chalk, -43.712, 50.51, -57.3, 22.249, 49.85, 25.52, 0.067)
  roofPlant(f, -91.1, -60, 78.892, 39.841, 10.325)
  for (let j = 0; j < 2; j++) {
    const x = j ? -51.68 : -88.754
    b(0xacb7b0, x, 48.339, -18.019, 20.364, 5.417, 5.742)
    curtain(f, x, 48.647, -15.101, 20.101, 4.193, 11, 1, gun, 1)
    b(slab, x, 51.175, -17.985, 20.488, 0.602, 6.221)
    curtain(f, x, 62.64, -40.489, 18.343, 28.86, mobile ? 5 : 10, 7, zinc, 1)
  }
  ward(f, -104.129, -2.573, 20.891, 43.162, 78.617, 7, 0)
  ward(f, -70.433, -4.227, 21.609, 40.54, 78.726, 7, 1)
  ward(f, -32.411, -9.332, 22.751, 41.06, 73.649, 6, 2)
  b(amber, -29.561, 56.582, -37.477, 10.638, 28.72, 19.291)
  const east = side(f, -24.199, -37.249)
  for (let i = 0; i < 6; i++) bays(east, 0, 45.811 + i * 4.327, 0.044, 15.366, 1.679, 5, gun, 2)
}
