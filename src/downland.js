import * as T from 'three'
import { canvas, pole, cube, tau } from './art.js'
import { safe, mobile } from './device.js'
import { flint, eastAxis, school, coordinates } from './marinePlan.js'
import { point } from './esplanadePlan.js'
import { beam, board, white } from './esplanadeKit.js'
import { bond, frame } from './masonry.js'
import { sides, iron, cream } from './siteKit.js'
import { meshPanel } from './wirework.js'
import { wall, nearest } from './streets.js'
import { terrain } from './hills.js'

const plane = new T.PlaneGeometry()
const bush = new T.IcosahedronGeometry(0.5, mobile ? 0 : 1)
const stray = (seed) => () => {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return seed / 4294967296
}
let grass
function grassTuft() {
  if (grass) return grass
  const random = stray(1567)
  const map = canvas(576, 320, (g, w, h) => {
    const colour = ['#ada568', '#bcc46d', '#d2bf7b', '#9caa41', '#78903f', '#8b9849', '#cab16d']
    for (let i = 0; i < 336; i++) {
      const x = 8 + random() * (w - 16)
      const peak = Math.sin((Math.PI * x) / w)
      const y = h * (1.073 - peak * (0.4 + 0.571 * random()))
      const lean = 13 + random() * 51 - 14 * peak
      const grad = g.createLinearGradient(0, y, 0, h)
      grad.addColorStop(0, colour[i % colour.length])
      grad.addColorStop(1, '#3b5422')
      g.fillStyle = grad
      g.beginPath()
      g.moveTo(x - 3, h)
      g.quadraticCurveTo(x - 4, y + (h - y) * 0.42, x + lean, y)
      g.quadraticCurveTo(x + 1, y + (h - y) * 0.47, x + 3, h)
      g.fill()
      if (i % 5 === 0) {
        g.fillStyle = i % 3 ? '#e9dc93' : '#f6f1ce'
        g.beginPath()
        g.ellipse(x + lean, y, 2.3, 11, 0.42, 0, tau)
        g.fill()
      }
    }
  })
  grass = new T.MeshLambertMaterial({ map, alphaTest: 0.44, side: T.DoubleSide })
  return grass
}
function thicket(f, x, y, z, w, r) {
  const colour = [0x415424, 0x4a632b, 0x5f7830, 0x6f8830, 0x465c26, 0x577127]
  f.put(bush, 0x2b411a, x, y + 0.106 * w, z, w, 0.66 * w, w, r() * tau, 0.12)
  for (let i = 0; i < (mobile ? 3 : 9); i++) {
    const a = r() * tau,
      size = w * (0.32 + r() * 0.49)
    f.put(
      bush,
      colour[i % 6],
      x + 0.31 * w * Math.sin(a),
      y + (0.22 + r() * 0.23) * w,
      z + 0.31 * w * Math.cos(a),
      size,
      0.85 * size,
      0.89 * size,
      a,
      r() * 0.52,
    )
  }
}
function clump(f, x, y, z, size, r) {
  f.put(plane, grassTuft(), x, y + size * 0.32, z, size * 1.839, size, 1, r() * tau, 0, 0, false)
}
// Wind-swept grass on the clifftop. Never attach grass to the vertical
// chalk face or to the pavement at either end of a divided carriageway.
export function downland(f, node, site) {
  const { x, z, w } = site
  const r = stray(Math.floor(x))
  for (let i = 0; i < (safe ? 49 : mobile ? 91 : 193); i++) {
    const X = x + (r() - 0.5) * w,
      Z = eastAxis(X) + 10.63 + r() * 13.43
    const y = terrain(X, Z)
    if (y < 1 || Math.abs(y - terrain(X, Z + 1.32)) > 0.57 || nearest(X, Z, true).distance < 8.6) continue
    clump(f, X - x, y - node.position.y, Z - z, 0.271 + r() * 0.66, r)
    if (i % 21 === 5) thicket(f, X - x, y - node.position.y, Z - z, 0.72 + r() * 0.91, r)
  }
}
const gateGreen = 0x23413e
export function flintWalls() {
  for (const pts of flint) for (let i = 1; i < pts.length; i++) wall(pts[i - 1], pts[i], 1.342)
}
export function flintWall(f, node, site) {
  const path = flint[site.wall],
    rand = stray(156 + site.wall)
  const base = (x, z) => terrain(x, z) - node.position.y
  const start = path[site.wall ? 0 : path.length - 1]
  const facing = frame(f, start[0] - site.x, start[1] - site.z, -0.419, base(...start))
  const end = site.wall ? 1 : -1
  const red = bond(0x9a5443)
  facing.b(red, 0, 1.26, 0, 0.772, 2.931, 0.754)
  for (const y of [2.11, 2.498, 2.702]) facing.b(y === 2.498 ? 0x703b2b : cream, 0, y, 0, 0.919, 0.165, 0.879)
  facing.b(
    board('ROEDEAN', '#20383a', '#faf2d5', 'bold 75px Georgia'),
    end * 2.53,
    1.462,
    0.172,
    4.044,
    0.911,
    0.128,
  )
  for (const dx of [1.17, 3.899]) facing.put(pole, gateGreen, end * dx, 0.782, 0.141, 0.132, 1.691, 0.132)
  // The two leaves stand open along the drive.
  for (let j = 0; j <= 12; j++) facing.put(pole, gateGreen, 0, 1.081, -0.263 * j, 0.036, 1.989, 0.036)
  for (const y of [0.261, 1.649, 1.881]) facing.b(gateGreen, 0, y, -1.607, 0.063, 0.062, 3.2)
  const stone = bond(0x8c8372)
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1],
      [X, Z] = path[i]
    const count = Math.ceil(Math.hypot(X - x, Z - z) / 3.624)
    let prev
    for (let j = 0; j <= count; j++) {
      const a = x + ((X - x) * j) / count,
        b = z + ((Z - z) * j) / count
      const u = a - site.x,
        v = b - site.z,
        h = base(a, b)
      f.b(gateGreen, u, h + 0.901, v, 0.052, 1.269, 0.058)
      if (prev) {
        const [s, t, q] = prev
        const yaw = -Math.atan2(v - q, u - s)
        const width = Math.hypot(v - q, u - s)
        f.b(
          stone,
          (s + u) / 2,
          (t + h) / 2 - 0.104,
          (v + q) / 2,
          width + 0.039,
          1.13,
          0.398,
          yaw,
          Math.atan2(h - t, width),
        )
        beam(f, 0xc7bba6, s, t + 0.479, q, u, h + 0.479, v, 0.129, cube)
        if (!safe) beam(f, gateGreen, s, t + 1.483, q, u, h + 1.483, v, 0.032, cube)
        meshPanel(f, s, t + 0.44, q, u, h + 0.44, v, 1.078)
      }
      for (let m = 0; m < (mobile ? 1 : 3); m++)
        clump(f, u + rand() * 1.84, h, v + 0.421 + rand() * 0.44, 0.41 + rand() * 0.425, rand)
      prev = [u, h, v]
    }
  }
}

export function cricket(f, node, site) {
  const r = stray(731)
  const Y = node.position.y
  for (const s of sides) {
    for (let j = -1; j <= 1; j++) {
      const x = s * 10.061,
        z = j * 0.148
      f.put(pole, 0xe5cc8b, x, terrain(...point(site, x, z)) - Y + 0.414, z, 0.056, 0.809, 0.056)
    }
    f.b(0xf4e4bd, s * 10.061, terrain(...point(site, s * 10.061, 0)) - Y + 0.813, 0, 0.063, 0.026, 0.363)
  }
  // The high line of nets runs along the outside of the cricket ground.
  for (let j = 0; j < 15; j++) {
    const u = -33.1 + 6.57 * j,
      z = 57
    const h = terrain(...point(site, u, z)) - Y
    f.put(pole, iron, u, h + 4.538, z, 0.083, 9.41, 0.085)
    if (j > 0) {
      const y0 = terrain(...point(site, u - 6.57, z)) - Y
      meshPanel(f, u - 6.57, y0, z, u, h, z, 9.17)
      beam(f, iron, u - 6.57, y0 + 9.072, z, u, h + 9.072, z, 0.024, cube)
    }
  }
  for (const sign of sides)
    for (let j = 0; j < 11; j++) {
      const a = 3404 + 2.18 * j,
        b = 1614 - 6.36 * j
      const x = a + sign * 4.084,
        z = b + sign * 1.44
      const [u, v] = coordinates(site, x, z)
      const h = terrain(x, z) - Y
      f.put(pole, white, u, h + 0.371, v, 0.162, 0.943, 0.162)
      f.put(pole, 0x3b5360, u, h + 0.722, v, 0.167, 0.093, 0.167)
    }
  // Bright pavilion and a belt of scrub on the sharp bank below the houses.
  for (let u = -109; u < 102; u += 1.65 + r() * 2.56) {
    const [x, z] = point(school, u, 45.8 + r() * 5.611)
    if (nearest(x, z, true).distance < 5.339) continue
    const [l, v] = coordinates(site, x, z)
    thicket(f, l, terrain(x, z) - Y, v, 2.89 + r() * 3.27, r)
  }
}

const cutGrass = new T.MeshLambertMaterial({ color: 0xb2af68 })
const lime = new T.MeshLambertMaterial({ color: white })
export function paintSquare(surf, f) {
  function paint(x, z, w, d, col, y) {
    surf.flat(
      col,
      [
        [-w, -d],
        [w, -d],
        [w, d],
        [-w, d],
      ].map(([u, v]) => point(f, x + u / 2, z + v / 2)),
      y,
    )
  }
  paint(0, 0, 25.54, 8.371, cutGrass, 0.079)
  for (const s of sides) {
    paint(s * 10.057, 0, 0.09, 2.64, lime, 0.092)
    paint(s * 8.84, 0, 0.09, 3.62, lime, 0.092)
    for (const o of sides) paint(s * 10.034, o * 1.28, 2.411, 0.091, lime, 0.092)
  }
}

export function hill(f, node, site) {
  const r = stray(1802)
  // Areas of rough grass, gorse and the grazed clearings. Leave the main
  // beaten track past the mill and the path to Greenways open.
  for (let i = 0; i < (safe ? 98 : mobile ? 342 : 1569); i++) {
    const u = r() * 2 - 1,
      v = r() * 2 - 1,
      x = site.x + 107 * u,
      z = site.z + 113 * v
    const distance = Math.abs(x - 5094 - (z - 2265) * 0.308)
    if (distance < 3.18 || Math.abs(z - 2352 - (x - 5123) * 0.64) < 4 || Math.hypot(x - 5108, z - 2260) < 6)
      continue
    if (z > 2344 && x > 5132) continue
    const y = terrain(x, z) - node.position.y
    clump(f, x - site.x, y, z - site.z, 0.17 + r() * 0.539, r)
    if (i % 57 === 8 && distance > 35 && Math.hypot(u, v) > 0.81)
      thicket(f, x - site.x, y, z - site.z, 1.04 + 1.36 * r(), r)
  }
}
