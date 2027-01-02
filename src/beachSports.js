import * as T from 'three'
import { paintMark } from './frontage.js'
import { pickup } from './beachPlayers.js'
import { canvas, pole, label, orb, tile } from './art.js'
import { sides } from './siteKit.js'
import { safe, mobile } from './device.js'
import { point } from './esplanadePlan.js'
import { clubs, boundaries } from './volleyPlan.js'
import { illuminated, lantern } from './illumination.js'
import { fixedWall } from './streets.js'

export const yellow = 0xfac72a,
  oak = 0x967756,
  edge = 0x62513e
const pitchBlue = 0x2467ba
const steel = 0x8c979d,
  lamp = new T.MeshBasicMaterial({ color: 0xfaf6d9 })
const panel = new T.PlaneGeometry(1, 1)
const shopSigns = new Map()
export function lettering(text, bg = '#283330', fg = '#ffda38') {
  if (!shopSigns.has(text)) shopSigns.set(text, label(text, bg, fg, 'italic 900 85px Arial', 512, 114))
  return shopSigns.get(text)
}
let board
export function wave() {
  if (board) return board
  const map = canvas(1024, 222, (g, w, h) => {
    g.fillStyle = '#253130'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#ffda39'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = 'italic 900 174px Georgia'
    g.lineJoin = 'round'
    g.strokeStyle = '#ffda39'
    g.lineWidth = 6
    g.strokeText('Yellowave', 605, 115, 770)
    g.fillText('Yellowave', 605, 115, 770)
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(231, 183)
    g.bezierCurveTo(271, 160, 457, 215, 787, 189)
    g.stroke()
  })
  paintMark('Yellowave Beach Cafe', map.image.getContext('2d'), map, '#253130', 116, 111, 181, 181)
  board = new T.MeshStandardMaterial({ map, emissive: 0x514d35, emissiveMap: map })
  return board
}
let sand, net, boundary
function surfaces() {
  if (sand) return
  let seed = 8791983
  const rng = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const map = canvas(1536, 896, (g, w, h) => {
    g.fillStyle = '#ecd1a1'
    g.fillRect(0, 0, w, h)
    // Two rake passes, churned sand and paired footprints. Seed these
    // locally so revisiting a court never changes the world's traffic.
    for (let i = 0; i < 1482; i++) {
      const x = rng() * w,
        y = rng() * h
      g.fillStyle = i % 2 ? '#76522f0b' : '#fff7d91e'
      g.beginPath()
      g.ellipse(x, y, 14 + rng() * 104, 3 + rng() * 19, rng() * 1.2 - 0.6, 0, Math.PI * 2)
      g.fill()
    }
    for (let i = 0; i < 110000; i++) {
      g.fillStyle = i % 2 ? '#66422927' : '#fffce279'
      g.fillRect(rng() * w, rng() * h, 0.86 + rng() * 3.86, 0.94 + rng() * 1.79)
    }
    for (let i = 0; i < h; i += 6) {
      g.strokeStyle = '#97612f16'
      g.beginPath()
      g.moveTo(0, i)
      g.bezierCurveTo(317, i + 24, 1207, i - 23, w, i)
      g.stroke()
    }
    for (let i = 0; i < 37; i++) {
      g.save()
      g.translate(rng() * w, rng() * h)
      g.rotate(rng() * Math.PI * 2)
      for (let j = 0; j < 11; j++) {
        const x = j * 27.3,
          y = j % 2 ? -6 : 6
        for (const shade of [1, 0]) {
          g.fillStyle = shade ? '#fff4ce57' : '#6e481e31'
          g.beginPath()
          g.ellipse(x, y + shade * 2.87, 8.7, 3.62, 0, 0, Math.PI * 2)
          g.fill()
        }
      }
      g.restore()
    }
  })
  map.anisotropy = mobile ? 2 : 8
  sand = new T.MeshStandardMaterial({
    map,
    roughness: 1,
    ...(safe ? {} : { bumpMap: map, bumpScale: 0.023 }),
  })
  illuminated(sand)
  function mesh(size, color, repeatX, repeatY) {
    const grid = canvas(192, 192, (g, w, h) => {
      g.strokeStyle = color
      g.lineWidth = size
      g.strokeRect(0, 0, w, h)
    })
    grid.wrapS = grid.wrapT = T.RepeatWrapping
    grid.repeat.set(repeatX, repeatY)
    return new T.MeshLambertMaterial({
      map: grid,
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      opacity: 0.87,
    })
  }
  net = mesh(14, '#2b221b', 82, 10)
  boundary = mesh(7, '#454331', 93, 17)
}
function floodlight({ b, put }, x, z, angle, site) {
  const [X, Z] = point(site, x, z)
  const h = site.hove ? 7.84 : 8.34
  lantern(X, Z, site.y, h, 1)
  put(pole, steel, x, h * 0.5, z, 0.133, h, 0.133)
  put(pole, 0x676c70, x, 0.82, z, 0.194, 1.64, 0.194)
  b(0x43494d, x, h, z, 1.41, 0.13, 0.128, angle)
  for (const s of sides) {
    const u = x + 0.396 * s * Math.cos(angle),
      v = z - 0.396 * s * Math.sin(angle)
    b(0x323942, u, h + 0.271, v, 0.597, 0.438, 0.255, angle, 0, 0.73)
    b(
      lamp,
      u + 0.114 * Math.sin(angle),
      h + 0.175,
      v + 0.114 * Math.cos(angle),
      0.542,
      0.377,
      0.026,
      angle,
      0,
      0.73,
    )
  }
}
function barrier({ b, put }, { x, z, X, Z, h }) {
  const d = Math.hypot(X - x, Z - z),
    a = Math.atan2(z - Z, X - x)
  const n = Math.max(1, Math.ceil(d / 3.6))
  for (let i = 0; i <= n; i++) {
    const u = x + ((X - x) * i) / n,
      v = z + ((Z - z) * i) / n
    b(oak, u, h / 2 - 0.191, v, 0.137, h + 0.74, 0.137, a)
    b(0xbba67e, u, h + 0.192, v, 0.15, 0.064, 0.15, a)
    b(edge, u, 0.29, v, 0.156, 0.664, 0.155, a)
  }
  for (let k = 0; k < 3; k++)
    b(k % 2 ? 0x977051 : 0xb69166, (x + X) / 2, k * 0.163 - 0.121, (z + Z) / 2, d, 0.155, 0.114, a)
  b(edge, (x + X) / 2, -0.562, (z + Z) / 2, d, 0.752, 0.142, a)
  b(steel, (x + X) / 2, h, (z + Z) / 2, d, 0.038, 0.038, a)
  if (!safe)
    for (let i = 0; i < Math.ceil(n / 4); i++) {
      const steps = Math.ceil(n / 4),
        r = (i + 0.5) / steps
      put(
        panel,
        boundary,
        x + (X - x) * r,
        h / 2 + 0.12,
        z + (Z - z) * r,
        d / steps,
        h - 0.248,
        1,
        a,
        0,
        0,
        false,
      )
    }
}
function mark({ b, put }, court) {
  const { u, v, number } = court
  for (const s of sides) {
    b(pitchBlue, u, 0.018, v + s * 4, 16.074, 0.026, 0.065)
    b(pitchBlue, u + s * 8, 0.018, v, 0.065, 0.026, 8.042)
    const z = v + s * 4.79
    put(pole, steel, u, 1.336, z, 0.089, 2.671, 0.089)
    put(pole, yellow, u, 0.974, z, 0.262, 1.948, 0.262)
    b(0xc99023, u, 0.159, z, 0.194, 0.061, 0.213)
    b(0x163946, u, 1.203, z, 0.204, 0.396, 0.204)
    if (!shopSigns.has(number))
      shopSigns.set(number, label(String(number), '#143348', '#fffce1', '900 91px Arial', 96, 114))
    for (const q of sides)
      b(shopSigns.get(number), u + q * 0.138, 1.219, z, 0.174, 0.246, 0.012, (q * Math.PI) / 2)
    for (let i = 0; i < 7; i++)
      put(pole, i % 2 ? 0xf9f3dc : 0xee5539, u, 2.433 + i * 0.109, v + s * 4.098, 0.028, 0.109, 0.028)
  }
  for (const h of [1.372, 2.336]) b(yellow, u, h, v, 0.044, 0.075, 9.58)
  put(panel, net, u, 1.858, v, 8.347, 0.92, 1, Math.PI / 2, 0, 0, false)
  for (const s of sides) b(0xefe6d1, u, 1.864, v + s * 4.147, 0.048, 0.978, 0.05)
}

export function steps({ b }, site) {
  for (const { u, v, along, step, w, n, rise, sign } of site.steps) {
    for (let j = 1; j <= n; j++) {
      const d = (j - 0.5) * step * sign
      const x = u + (along ? d : 0),
        z = v + (along ? 0 : d),
        y = -j * rise
      const L = along ? step : w,
        D = along ? w : step
      b(0x805638, x, y - 0.428, z, L, 0.783, D)
      b(j % 2 ? 0xba9168 : 0xc09b79, x, y - 0.024, z, L, 0.048, D)
      const lip = sign * (step * 0.5 - 0.039)
      b(
        0xe4c796,
        x + (along ? lip : 0),
        y + 0.002,
        z + (along ? 0 : lip),
        along ? 0.043 : w,
        0.009,
        along ? w : 0.043,
      )
    }
  }
}
export function beachSports(kit, node, site) {
  surfaces()
  steps(kit, site)
  const { b, put } = kit
  node.position.y = site.y
  const { l, half: w, hove } = site
  b(0x9b7958, 0, -0.671, 0, l * 2, 1.317, w * 2)
  const cells = hove ? 2 : 3
  for (let i = 0; i < cells; i++)
    for (let j = 0; j < 2; j++) {
      const sizeX = (l * 2) / cells
      put(tile, sand, (i + 0.5) * sizeX - l, 0, (j - 0.5) * w, sizeX + 0.01, 1, w + 0.01)
    }
  for (const fence of boundaries(site)) barrier(kit, fence)
  for (const court of site.courts) {
    mark(kit, court)
    for (const u of [-5.75, 0, 5.75]) {
      const [x, z] = point(court, u, u === 0 ? -0.52 : 0.496)
      lantern(x, z, site.y, 8, 3)
    }
  }
  pickup(node, site)
  if (site.public) {
    // Low edging around the open sand. The public court has no high fence.
    for (const side of sides) {
      b(0xc1a684, side * l, 0.019, 0, 0.183, 0.14, w * 2)
      b(0xcbad87, 0, 0.019, side * w, l * 2, 0.14, 0.183)
      for (const s of sides) floodlight(kit, side * (l - 0.22), s * (w - 0.27), s > 0 ? Math.PI : 0, site)
    }
    return
  }
  for (const side of sides) {
    for (const x of hove ? [-11, 11] : [-15.74, 1.56, 15.74])
      floodlight(kit, x, side * (w - 0.13), side < 0 ? 0 : Math.PI, site)
    if (hove) {
      for (const x of [-2.58, 2.58]) put(pole, yellow, x, 1.203, side * (w - 0.13), 0.109, 2.43, 0.109)
      b(yellow, 0, 2.394, side * (w - 0.13), 5.241, 0.108, 0.11)
      b(wave(), 0, 2.931, side * w, 4.321, 0.925, 0.139, side < 0 ? Math.PI : 0)
    } else {
      for (const x of [-13.4, 13.4]) b(wave(), x, 1.183, side * w, 4.731, 0.985, 0.12, side < 0 ? Math.PI : 0)
      for (const z of [-12.31, 0, 12.31]) b(0x785e4a, side * l, 0.648, z, 0.18, 0.136, 7.426)
    }
  }
  const sx = hove ? -8.22 : 20.04,
    sz = hove ? -w + 0.89 : w - 1.09
  b(0x244045, sx, 0.31, sz, 1.73, 0.745, 0.846)
  for (let i = 0; i < 6; i++) {
    const x = sx - 0.636 + (i % 3) * 0.41,
      z = sz + Math.floor(i / 3) * 0.317 - 0.168
    put(orb, i % 2 ? yellow : 0xeff0e7, x, 0.702, z, 0.244, 0.244, 0.244)
    put(pole, pitchBlue, x, 0.726, z, 0.235, 0.079, 0.235, 0, i)
  }
  // Pull-down banners mounted on the entry posts.
  const x = hove ? -14.72 : 5.73,
    v = hove ? w : -w
  b(lettering('BEACH SPORTS'), x, 2.007, v, 3.693, 0.692, 0.142, hove ? 0 : Math.PI)
}
export function sportWalls() {
  for (const s of clubs) {
    const rail = (x, z, X, Z, h) => fixedWall(point(s, x, z), point(s, X, Z), s.y - 1.89, s.y + h)
    for (const { x, z, X, Z, h } of boundaries(s)) rail(x, z, X, Z, h)
    for (const { u, v } of s.courts) rail(u, v - 4.813, u, v + 4.813, 2.574)
  }
}
