import { brandLabel } from './frontage.js'
import * as T from 'three'
import { canvas, label, pole, orb } from './art.js'
import { mobile, safe } from './device.js'
import { drum, cream, sides } from './siteKit.js'
const stone = 0xeee5cb,
  pale = 0xf9f9ec,
  rail = 0xb7c2c9,
  navy = 0x26496a
const glass = new T.MeshStandardMaterial({ color: 0x39627b, metalness: 0.57, roughness: 0.174 })
const seat = new T.CylinderGeometry(0.16, 0.5, 1, 10)
const ring = new T.TorusGeometry(0.36, 0.084, 6, 20)
let water, name, lanes
function reflections() {
  const map = canvas(1024, 512, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#5de2ed')
    sky.addColorStop(0.61, '#50cfef')
    sky.addColorStop(1, '#3994c8')
    g.fillStyle = sky
    g.fillRect(0, 0, w, h)
    for (let y = 0; y < h; y += 4) {
      for (let x = 0; x < w; x += 12) {
        const n = Math.sin(x * 17 + y * 24.55)
        g.fillStyle = n < 0 ? 'rgba(41,125,167,.32)' : 'rgba(229,255,255,.48)'
        g.fillRect(x + n * 5, y + 3 * n, 18 * n, 1.7 + n)
      }
    }
  })
  return new T.MeshStandardMaterial({
    map,
    bumpMap: mobile ? null : map,
    bumpScale: 0.03,
    metalness: 0.29,
    roughness: 0.165,
  })
}
export function lido({ b, put }) {
  water ??= reflections()
  name ??= brandLabel('Saltdean Lido', 'SALTDEAN  LIDO', '#eee6cd', '#1d2e3a', 'bold 86px Arial', 984, 140, 6.46 / 0.873)
  lanes ??= label('S W I M', '#174266', '#faf7ef', '500 64px Arial', 384, 118)
  // Match the return edges and the arc of the mapped wings, in local metres.
  const X = -1.93
  const path = [
    [-29.97, 3.95],
    [-26.07, 3.45],
    [-20.06, -3.27],
    [-13.36, -7.28],
    [-9.95, -8.48],
  ]
  const east = [
    [5.6, -8.27],
    [14.13, -4.49],
    [22.78, 3.39],
    [25.4, 3.54],
  ]
  for (const points of [path, east])
    for (let i = 1; i < points.length; i++) {
      const [u, v] = points[i - 1],
        [U, V] = points[i]
      const a = Math.atan2(V - v, U - u),
        l = Math.hypot(U - u, V - v)
      const part = (col, t, y, w, dx, dy, dz) =>
        b(col, u + (U - u) * t - Math.sin(a) * w, y, v + (V - v) * t + Math.cos(a) * w, dx, dy, dz, -a)
      part(stone, 0.5, 3, 0.12, l + 0.18, 6.15, 0.29)
      part(0xd3c7b1, 0.5, 0.29, 0.23, l, 0.37, 0.21)
      part(cream, 0.5, 3.2, 0.97, l + 0.66, 0.38, 2.282)
      part(pale, 0.5, 6.19, 0.32, l + 0.45, 0.263, 0.78)
      const n = Math.ceil(l / 1.69)
      for (const y of [2.16, 4.19]) {
        part(glass, 0.5, y, 0.294, l - 0.09, 0.57, 0.102)
        part(pale, 0.5, y - 0.307, 0.369, l, 0.073, 0.209)
        for (let j = 0; j <= n; j++) part(cream, j / n, y, 0.358, 0.091, 0.64, 0.094)
      }
      for (const y of [3.55, 3.92, 4.27]) part(rail, 0.5, y, 1.952, l + 0.7, 0.062, 0.077)
      for (let j = 0; j <= n; j++) part(pale, j / n, 3.786, 1.952, 0.061, 1, 0.078)
      if (i === 2 || i === 3) {
        part(pale, 0.5, 1.34, 0.371, 1.88, 2.52, 0.1)
        for (const d of sides) part(navy, 0.5 + (d * 0.44) / l, 1.32, 0.429, 0.807, 2.411, 0.105)
        part(rail, 0.5, 1.21, 0.49, 0.65, 0.084, 0.104)
      }
    }
  // Rotunda with a wraparound glazed solarium, divided lights and roof parapet.
  put(drum, stone, X, 3.36, -7.62, 16.42, 6.94, 16.42)
  put(drum, pale, X, 3.21, -7.62, 18.2, 0.327, 18.2)
  put(drum, cream, X, 6.816, -7.62, 16.874, 0.21, 16.874)
  for (let i = -11; i <= 11; i++) {
    const a = i * 0.137
    const panel = (col, y, r, w, h, d) => b(col, X + r * Math.sin(a), y, -7.62 + r * Math.cos(a), w, h, d, a)
    panel(glass, 4.624, 8.222, 1.157, 2.541, 0.12)
    panel(pale, 4.644, 8.336, 0.122, 2.615, 0.15)
    for (const y of [3.626, 4.484, 5.276, 5.76]) panel(cream, y, 8.326, 1.17, 0.055, 0.071)
    panel(i % 3 ? glass : cream, 1.537, 8.212, 1.153, 2.911, 0.117)
    for (const y of [3.551, 3.898, 4.229, 7.917]) panel(rail, y, 9 - (y > 6 ? 0.91 : 0), 1.27, 0.05, 0.051)
    panel(pale, 3.804, 9, 0.068, 0.96, 0.062)
    panel(rail, 7.381, 8.09, 0.061, 1.091, 0.06)
  }
  b(name, X, 6.291, 0.709, 6.46, 0.873, 0.093)
  b(lanes, X, 2.578, 0.664, 2.312, 0.579, 0.084)
  b(cream, X, 7.567, -19.33, 12, 2.614, 10.373)
  b(pale, X, 8.82, -19.33, 12.77, 0.265, 11.212)
  for (let i = -4; i <= 4; i++) b(glass, X + i * 1.24, 7.618, -14.07, 1.12, 1.204, 0.25)
  b(0xc7c3b8, X, 0.076, 15.7, 54, 0.144, 24.32)
  // Use one continuous surface for the swimming lanes, then taper the north edge.
  b(water, X, 0.1517, 17.402, 40, 0.031, 13.21)
  for (let i = 0; i < 50; i++) {
    const x = (i - 24.5) * 0.8,
      z = 7 + 0.009 * x * x
    b(water, X + x, 0.151, (z + 10.8) / 2, 0.8, 0.031, 10.81 - z)
    b(pale, X + x, 0.177, z, 0.821, 0.044, 0.271, -Math.atan(0.018 * x))
  }
  for (const d of sides) {
    b(pale, X + 20.08 * d, 0.168, 17.38, 0.208, 0.054, 13.5)
    for (const z of [11.36, 22.53]) {
      for (const t of sides) {
        put(pole, rail, X + 20.38 * d, 0.59, z + t * 0.296, 0.063, 0.843, 0.063)
        b(rail, X + 19.98 * d, 0.97, z + t * 0.296, 0.81, 0.064, 0.06)
      }
      put(ring, 0xdf422f, X + 20.452 * d, 0.771, z, 1, 1, 1, Math.PI / 2)
    }
    for (const z of [6.18, 14.32, 23.58]) {
      const x = X + 24.03 * d
      put(pole, pale, x, 1.29, z, 0.069, 2.53, 0.069)
      put(seat, d < 0 ? 0x61a1ab : 0xf0ad59, x, 2.312, z, 3.675, 0.832, 3.675)
      put(orb, pale, x, 2.746, z, 0.184, 0.201, 0.184)
      for (const r of sides) {
        b(pale, x, 0.439, z + r * 1.71, 2.13, 0.136, 0.862)
        for (const s of sides) b(rail, x + s * 0.68, 0.286, z + r * 1.71, 0.084, 0.35, 0.766)
        b(d < 0 ? 0x359ba4 : 0xe2a352, x + 0.734 * d, 0.767, z + r * 1.71, 0.878, 0.126, 0.781, 0, d * 0.816)
      }
    }
  }
  if (!safe)
    for (const z of [13.2, 15.86, 18.52, 21.18]) {
      b(0xb1d6db, X, 0.19, z, 40, 0.034, 0.051)
      for (let i = 0; i < 40; i++)
        b(i % 3 === 0 ? 0xf64831 : pale, X + i - 19.5, 0.202, z, 0.687, 0.064, 0.091)
    }
  b(pale, X, 0.17, 24.13, 40.49, 0.047, 0.24)
  put(pole, rail, X - 7.783, 6.5, 4.82, 0.133, 13, 0.133)
  put(orb, cream, X - 7.783, 13.04, 4.82, 0.235, 0.235, 0.235)
}
