import * as T from 'three'
import { cube, orb, pole, canvas, tau } from './art.js'
import { drum, iron, cream, sides } from './siteKit.js'
import { mobile, safe } from './device.js'
import { deckY, deck, cableY, span, zipSites } from './esplanadePlan.js'
import {
  board,
  barrier,
  shell,
  beam,
  rail,
  festoon,
  picnic,
  white,
  ink,
  marigold,
  zinc,
  glow,
  smoked,
  acacia,
} from './esplanadeKit.js'
const blue = 0x487c87,
  sea = 0x81bfb4,
  sand = 0xd5c099

export function zipWalls() {
  shell(deck, -7.72, 8.38, 10.46, 4.5)
  shell(deck, 8.39, 6.82, 9.11, 3.91)
  for (const side of sides) barrier(deck, side * 13.06, 0.03, side * 13.06, 19.64)
  barrier(deck, -13.06, 19.64, 13.06, 19.64)
  barrier(deck, -13, 0, 13, 0, 1.4, true)
  shell(zipSites[1], -3.45, 0, 2.7, 2.6, 27)
  for (const side of sides) barrier(zipSites[1], 1.18, side * 2.49, 1.53, side * 2.49, 25)
  shell(zipSites[3], 0.81, 0, 11.53, 6.02, 3.46)
}
function stall(f, x, z, w, name, c) {
  const { put, b } = f
  b(c, x, 1.59, z, w, 3.18, 3.94)
  b(ink, x, 1.738, z - 1.99, w - 0.72, 1.566, 0.052)
  b(iron, x, 0.988, z - 2.241, w - 0.48, 0.128, 0.684)
  b(acacia, x, 1.065, z - 2.24, w - 0.43, 0.061, 0.694)
  b(white, x, 2.535, z - 2.59, w - 0.25, 0.109, 1.352, 0, 0, -0.164)
  b(ink, x, 3.07, z - 1.99, w - 0.14, 0.662, 0.11)
  b(
    board(name, '#20343c', '#fff5cf', 'bold 85px Georgia'),
    x,
    3.07,
    z - 2.052,
    w * 0.655,
    0.575,
    0.046,
    Math.PI,
  )
  for (const s of sides) {
    b(zinc, x + s * w * 0.488, 1.61, z, 0.094, 3.216, 4.14)
    b(white, x + s * w * 0.258, 1.81, z - 2.011, 0.066, 1.46, 0.091)
    b(smoked, x + s * w * 0.427, 1.81, z - 2.014, 0.093 * w, 1.196, 0.086)
  }
  for (let k = 0; k < 2; k++) {
    const y = 1.419 + k * 0.537
    b(sand, x, y, z - 2.032, w * 0.361, 0.057, 0.119)
    if (!safe)
      for (let i = -7; i <= 7; i++) {
        const px = x + i * 0.211
        const tone = [0x8d542e, 0x315d3c, 0xbb8d35, 0x9f4c28][(i + k + 7) % 4]
        put(pole, tone, px, y + 0.156, z - 2.069, 0.096, 0.251, 0.097)
        put(pole, cream, px, y + 0.137, z - 2.07, 0.104, 0.096, 0.104)
        put(pole, tone, px, y + 0.317, z - 2.07, 0.042, 0.091, 0.042)
      }
  }
  for (let i = -w / 2; i < w / 2; i += mobile ? 0.364 : 0.192) {
    b(c, x + i, 0.451, z - 1.99, 0.056, 0.723, 0.067)
    b(c, x + i, 1.593, z + 1.99, 0.061, 3.167, 0.059)
  }
}
export function zipDeck(f, node) {
  node.position.y = deckY
  const { put, b } = f
  b(0x665046, 0, -1.057, 9.83, 26.21, 2.026, 19.66)
  b(0xa28264, 0, -0.071, 9.83, 26.2, 0.141, 19.66)
  if (!mobile) for (let i = 0.04; i < 19.61; i += 0.189) b(0x735442, 0, 0.001, i, 26.19, 0.009, 0.013)
  for (let i = 0; i < 3; i++)
    b(i === 2 ? 0x486737 : 0x587640, -0.02, -0.39 + i * 0.132, -0.37 + i * 0.135, 26.1, 0.136, 0.351)
  stall(f, -7.71, 8.14, 10.49, 'FISH  &  CHIPS', sea)
  stall(f, 8.39, 6.82, 9.24, 'BAR    /    KITCHEN', blue)
  for (const s of sides) {
    rail(f, zinc, s * 13, 0.02, s * 13, 19.61, 0, 1.26, 1.395, true)
    rail(f, zinc, s * 2.59, 0.051, s * 12.984, 0.051, 0, 1.26, 1.46, true)
    for (const u of [2.61, 12.98]) {
      const x = s * u
      b(zinc, x, 2.185, 0.045, 0.102, 4.37, 0.102)
      b(zinc, x, 4.32, 6.89, 0.118, 0.114, 13.83)
      b(iron, x, 2.16, 13.78, 0.136, 4.32, 0.128)
      if (!safe) festoon(f, x, 0.09, x, 13.8, 4.28)
    }
  }
  rail(f, zinc, -13, 19.61, 13, 19.61, 0, 1.26, 1.51, true)
  b(zinc, 0, 4.33, 0.038, 26.14, 0.093, 0.103)
  for (const z of [13.77, 3.96]) {
    b(iron, 0, 4.27, z, 26.21, 0.109, 0.147)
    for (const s of sides) festoon(f, 0, z, 12.98 * s, z, 4.21, 0.622)
  }
  for (const x of [-8.87, 8.94]) {
    b(sea, x, 1.081, 0.027, 7.88, 1.864, 0.108)
    b(
      board(x < 0 ? 'BRIGHTON    ZIP' : 'BAR   /   KITCHEN', '#91d4c9', '#18282c', '900 86px Arial'),
      x,
      1.041,
      -0.039,
      6.81,
      1.041,
      0.041,
      Math.PI,
    )
    b(ink, x, 2.065, 0.009, 8.19, 0.084, 0.174)
  }
  b(
    board('THE   ZIP   DECK', '#1c2129', '#f5efe7', 'bold 94px Arial'),
    0,
    3.681,
    0.012,
    5.323,
    1.186,
    0.135,
    Math.PI,
  )
  b(board('ZIP   ↗', '#fcb82c', '#19232c'), 0.99, 2.73, 4.21, 3.592, 0.746, 0.107, Math.PI)
  for (const s of sides) b(iron, 0.99 + 1.695 * s, 1.371, 4.279, 0.084, 2.742, 0.089)
  for (const i of [-10.72, -7.71, -4.7, 5.89, 9.82]) picnic(f, i, 0, 2.66, i < 0 ? acacia : sand)
  for (let i = -11; i < 0; i += 3.444) for (const d of [12.32, 16.461]) picnic(f, i, 0, d, sand)
  for (const i of [-9.291, -1.82]) {
    put(pole, white, i, 1.317, 15.37, 0.063, 2.64, 0.063)
    put(parasol, i === -1.82 ? blue : 0xd29b55, i, 2.72, 15.37, 3.73, 0.806, 3.73)
  }
  // The black-painted music bar sits below the terrace facing the water.
  b(ink, 0, -1.022, 19.67, 26.13, 1.899, 0.11)
  b(board('D A L T O N S'), 0, -0.711, 19.761, 6.761, 1.17, 0.117)
  for (const s of sides)
    for (let i = 0; i < 3; i++) {
      b(smoked, s * (4.81 + i * 2.94), -0.968, 19.756, 2.603, 1.782, 0.095)
      b(iron, s * (4.81 + i * 2.94), -0.968, 19.805, 0.059, 1.782, 0.065)
    }
}
const parasol = new T.ConeGeometry(0.5, 1, 10)

export function tower(f, node) {
  node.position.y = deckY
  const { b, put } = f
  const top = cableY(0) - deckY,
    platform = top - 2.82
  const x = -3.461
  put(drum, white, x, platform / 2, 0, 0.925, platform, 0.925)
  // Helical steel stair with a solid outer ribbon and tubular handrail.
  const n = safe ? 94 : mobile ? 127 : 164
  for (let k = 0; k < n; k++) {
    const angle = (k * 6.23 * tau) / n,
      a = angle + (tau * 6.23) / n
    const sx = Math.sin(angle),
      cz = Math.cos(angle),
      y = (platform * k) / n
    b(zinc, x + sx * 0.943, y, cz * 0.943, (8.31 * 6.23) / n, 0.106, 1.19, angle)
    const px = x + sx * 1.485,
      pz = cz * 1.485,
      qx = x + Math.sin(a) * 1.485,
      qz = Math.cos(a) * 1.485
    beam(f, white, px, y + 1.09, pz, qx, y + 1.09 + platform / n, qz, 0.072, cube)
    if (!safe || k % 2 === 0) b(white, px, y + 0.562, pz, 0.057, 1.102, 0.057)
    b(white, x + 1.494 * sx, y + 0.317, 1.494 * cz, (9.782 * 6.23) / n, 0.942, 0.073, angle, 0.426)
  }
  for (const s of sides) {
    beam(f, white, 1.45, 0, 2.51 * s, -1.411, platform, 2.08 * s, 0.247)
    beam(f, white, -4.37, 0, s * 1.87, -4.37, platform, s * 1.87, 0.14)
    for (const h of [5.452, 16.523, platform - 0.401]) {
      const u = 1.45 - (2.861 * h) / platform
      b(white, (u + x) * 0.5, h, s * 2.121, u - x + 0.372, 0.155, 0.185)
      b(zinc, u, h + 0.018, 0, 0.24, 0.218, 4.29)
    }
    beam(f, white, -0.732, 17.51, 2.06 * s, -4.36, platform, 1.98 * s, 0.121)
    beam(f, white, -0.794, 17.51, 2.06 * s, 1.019, platform - 1.686, 1.98 * s, 0.126)
    beam(f, white, 1.019, platform - 1.686, 1.98 * s, -2.58, platform, 1.98 * s, 0.126)
    rail(f, zinc, -5, 2.396 * s, -0.34, 2.396 * s, platform, 1.25, 1.1, true)
    b(ink, -2.476, platform - 0.164, s * 2.432, 5.321, 0.346, 0.124)
    b(board('BRIGHTON  ZIP'), -2.476, platform + 0.616, s * 2.46, 4.112, 0.901, 0.121, s < 0 ? Math.PI : 0)
    for (const u of [-4.52, -1.05]) {
      b(white, u, platform + 2.083, s * 2.18, 0.163, 4.17, 0.182)
      beam(f, white, u, platform + 2.519, s * 2.18, u + 0.961, platform + 3.869, s * 2.18, 0.133)
    }
    b(white, -1.531, top + 0.211, s * 1.47, 4.663, 0.179, 0.176)
    b(white, -2.112, top + 1.229, s * 1.384, 7.52, 0.207, 2.992, 0, 0, s * 0.327)
    for (let j = 0; j < 7; j++)
      b(zinc, -5.345 + j * 1.067, top + 1.367, s * 1.384, 0.081, 0.088, 2.993, 0, 0, s * 0.327)
    for (const dz of [-0.9, 0.9]) b(zinc, -0.59, platform + 0.56, s * 1.47 + dz, 0.066, 1.12, 0.06)
  }
  b(iron, -2.57, platform - 0.173, 0, 5.33, 0.352, 4.86)
  b(zinc, -2.567, platform - 0.032, 0, 5.312, 0.071, 4.836)
  b(white, -1.167, top + 0.349, 0, 0.29, 0.233, 4.876)
  rail(f, zinc, -5.12, -2.33, -5.12, 2.33, platform, 1.223)
  b(iron, -5.11, platform + 1.41, 0, 0.082, 1.98, 3.95)
}
export function cables(f, node) {
  node.position.y = 0
  const n = mobile ? 22 : 56
  for (const s of sides)
    for (let i = 0; i < n; i++) {
      const a = i / n,
        b = (i + 1) / n
      const x = span * (a - 0.5),
        u = span * (b - 0.5)
      for (const h of [0, 0.221])
        beam(
          f,
          h ? zinc : iron,
          x,
          cableY(a) + h,
          s * 1.47,
          u,
          cableY(b) + h,
          s * 1.47,
          h ? 0.049 : 0.062,
          cube,
        )
      if (i > n - 4) f.b(iron, x, cableY(a) + 0.117, s * 1.47, 0.083, 0.29, 0.088)
    }
}
const rusty = [0x713927, 0x8b4023, 0xa35733, 0x6c3b2e]
let wheel
function motif() {
  if (wheel) return wheel
  const map = canvas(256, 256, (g) => {
    g.fillStyle = '#fce2bf'
    g.strokeStyle = '#fce2bf'
    g.lineWidth = 9
    g.translate(128, 128)
    for (let i = 0; i < 9; i++) {
      g.rotate(tau / 9)
      g.fillRect(-4, 0, 8, 116)
      g.fillRect(-8, 98, 16, 18)
    }
    for (const r of [29, 82, 93]) {
      g.beginPath()
      g.arc(0, 0, r, 0, tau)
      g.stroke()
    }
  })
  wheel = new T.MeshLambertMaterial({ map, alphaTest: 0.4, side: T.DoubleSide })
  return wheel
}
const badge = new T.PlaneGeometry()
export function ship(f, node) {
  const { put, b } = f
  const y = cableY(1) - node.position.y - 2.824
  b(0x512c24, 0.786, y * 0.51, 0, 11.434, y + 1.151, 5.737)
  b(sand, 0.191, y - 0.047, 0, 8.943, 0.087, 5.68)
  for (const s of sides) {
    for (let i = 0; i < 9; i++) {
      const u = -4.519 + 1.34 * i,
        v = (i - 4) / 4,
        d = 3.367 - v * v * 0.847
      b(rusty[i % 4], u, 1.273, s * d, 1.561, 4.236, 0.241, s * v * 0.319, 0, s * 0.135)
      b(0xb5673c, u, 3.314, s * (d + 0.283), 1.561, 0.071, 0.233, s * v * 0.319)
      if (!safe) {
        b(0x693726, u - 0.433, 1.391, s * (d + 0.157), 0.096, 3.81, 0.091, s * v * 0.319, 0, s * 0.135)
        for (let k = 0; k < 5; k++)
          put(orb, iron, u - 0.442, 2.991 - k * 0.544, s * (d + 0.418 - k * 0.075), 0.11, 0.105, 0.104)
      }
    }
    for (const i of [-1, 1])
      put(
        badge,
        motif(),
        0.83 + i * 1.29,
        1.816,
        s * 3.609,
        1.925,
        1.925,
        1,
        s < 0 ? Math.PI : 0,
        0,
        0.126 * s,
      )
    b(rusty[2], 0.824 + s * 5.91, 1.29, 0, 0.316, 4.176, 5.37, 0, -s * 0.172)
    for (const i of sides) {
      beam(f, zinc, 3.12 * i, y, s * 2.57, 0.211, y + 4.24, s * 2.43, 0.162)
      beam(f, white, 1.997 * i, y, s * 2.341, 0.211, y + 4.24, s * 2.43, 0.134)
    }
    b(iron, 1.4, y + 2.83, s * 1.47, 3.162, 0.169, 0.162)
    b(marigold, -4.16, y + 0.21, 2.43 * s, 0.341, 0.664, 0.341)
    rail(f, white, -3.822, s * 2.45, 3.822, s * 2.45, y, 1.169)
    for (let i = 0; i < 9; i++) b(zinc, 4.862 - i * 0.218, (y * (i + 1)) / 9, s * 1.517, 0.331, 0.101, 1.02)
  }
  b(white, 0.21, y + 4.28, 0, 0.237, 0.227, 5.224)
  b(white, 0.223, y + 2.914, 0, 0.311, 0.219, 4.914)
  for (const s of sides) b(glow, 0.211, y + 2.715, s * 2.14, 0.325, 0.212, 0.158)
}
