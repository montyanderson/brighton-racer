import * as T from 'three'
import { canvas } from './art.js'
import { dice } from './gardnerArt.js'
import { nearest } from './streets.js'
import { mobile } from './device.js'

// Work at the actual canvas resolution, including the reduced phone atlas.
function aggregate(g, rand, contrast) {
  const image = g.getImageData(0, 0, g.canvas.width, g.canvas.height)
  const p = image.data
  for (let i = 0; i < p.length; i += 4) {
    const d = (rand() + rand() - 1) * contrast
    for (let j = 0; j < 3; j++) p[i + j] += d
  }
  g.putImageData(image, 0, 0)
}
let stone
export function pavement() {
  if (stone) return stone
  const rand = dice(2213)
  const map = canvas(1024, 1024, (g) => {
    g.fillStyle = '#635f56'
    g.fillRect(0, 0, 1024, 1024)
    const h = 1024 / 8
    for (let j = 0; j < 8; j++)
      for (let i = -1; i < 6; i++) {
        const w = 1024 / 6,
          x = w * (i + (j % 2) * 0.5),
          y = h * j
        const v = 154 + rand() * 28
        const grad = g.createLinearGradient(x, y, x + w * 0.13, y + h)
        grad.addColorStop(0, `rgb(${v + 6},${v + 3},${v - 5})`)
        grad.addColorStop(1, `rgb(${v},${v - 3},${v - 11})`)
        g.fillStyle = grad
        g.fillRect(x + 1.4, y + 1.4, w - 2.8, h - 2.8)
        g.fillStyle = '#fff2d88c'
        g.fillRect(x + 2, y + 2, w - 4, 1.5)
        g.fillRect(x + 2, y + 3, 1.7, h - 5)
        g.fillStyle = '#34281c57'
        g.fillRect(x + 2, y + h - 3, w - 3, 1.6)
        g.fillRect(x + w - 3, y + 2, 1.8, h - 5)
        for (let k = 0; k < 13; k++)
          g.fillRect(x + w * rand(), y + h - 2 - rand() * 2, rand() * 4, rand() * 2)
        if (rand() < 0.08) {
          let u = x + w * rand()
          g.strokeStyle = '#322a223b'
          g.lineWidth = 1.45
          g.beginPath()
          g.moveTo(u, y)
          for (let k = 0; k < 11; k++) {
            u += (rand() - 0.56) * 28
            g.lineTo(u, y + (h * (k + 1)) / 11)
          }
          g.stroke()
        }
      }
    for (let i = 0; i < 472; i++) {
      const x = rand() * 1024,
        y = rand() * 1024,
        r = 5 + rand() * 85
      const stain = g.createRadialGradient(x, y, 1, x, y, r)
      stain.addColorStop(0, i % 3 ? '#2f252012' : '#fff9db21')
      stain.addColorStop(1, '#30221a00')
      g.fillStyle = stain
      g.fillRect(x - r, y - r, 2 * r, 2 * r)
    }
    aggregate(g, rand, 42)
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  const m = mobile
    ? new T.MeshLambertMaterial({ map })
    : new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.017, roughness: 0.88 })
  m.side = T.DoubleSide
  m.userData.floor = true
  stone = m
  return m
}

// Bridge a shop forecourt to the footway even when the survey sets
// buildings well back from the road. Do not lay paving across a junction.
export function forecourt(surf, x, z, a, w) {
  if (!surf.paving) return
  const c = Math.cos(a),
    s = Math.sin(a)
  const edge = (u) => {
    const X = x + c * u,
      Z = z + s * u
    const r = nearest(X, Z, true)
    if (!isFinite(r.distance) || r.distance > 26) return 0
    const depth = (r.z - Z) * c - (r.x - X) * s
    if (depth < r.distance * 0.78) return 0
    return Math.max(0, depth - r.width * 0.5 + 0.025)
  }
  const span = w * 0.5
  const left = edge(-span),
    right = edge(span)
  if (left + right < 0.3) return
  const p = (u, v) => [x + c * u - s * v, z + s * u + c * v]
  surf.flat(surf.paving, [p(-span, 0), p(span, 0), p(span, right), p(-span, left)], 0.082, 3.41)
}

let kerb
function granite() {
  const rand = dice(646)
  const map = canvas(1024, 128, (g) => {
    // Recessed gutter, vertical lip and bevel. V=0 is the asphalt edge.
    const grad = g.createLinearGradient(0, 128, 0, 0)
    for (const [h, color] of [
      [0, '#35303200'],
      [0.21, '#2924269e'],
      [0.37, '#191819dc'],
      [0.38, '#514d47'],
      [0.56, '#716a64'],
      [0.58, '#dfd7c4'],
      [0.62, '#bab5ab'],
      [0.91, '#a6a29b'],
      [0.95, '#5e5b54'],
      [1, '#4f453500'],
    ])
      grad.addColorStop(h, color)
    g.fillStyle = grad
    g.fillRect(0, 0, 1024, 128)
    for (let j = 0; j < 4; j++) {
      g.fillStyle = '#34302aba'
      g.fillRect(j * 256, 5, 3, 76)
      g.fillStyle = '#eee9cd86'
      g.fillRect(j * 256 + 3, 6, 2, 49)
    }
    aggregate(g, rand, 39)
  })
  map.wrapS = T.RepeatWrapping
  kerb = new T.MeshLambertMaterial({ map, transparent: true, depthWrite: false })
  kerb.userData.floor = true
  return kerb
}
export function edging(surf, { x, z, a, len, w }) {
  const c = Math.cos(a),
    s = Math.sin(a)
  const n = Math.ceil(len / 1.6)
  const p = (u, v) => [x + c * u - s * v, z + s * u + c * v]
  for (const side of [-1, 1]) {
    const edge = w * 0.5
    const uv = (X, Z) => [(X * c + Z * s) / 3.6, (side * ((Z - z) * c - (X - x) * s) - edge + 0.143) / 0.39]
    let start
    for (let i = 0; i <= n; i++) {
      const u = len * (i / n - 0.5)
      let clear = false
      if (i < n) {
        const r = nearest(...p(u + len / (2 * n), side * (edge + 0.13)), true)
        clear = r.distance >= Math.max(edge, r.width * 0.5) - 0.091 && Math.abs(Math.sin(r.angle - a)) > 0.84
      }
      if (clear) start ??= u
      else if (start !== undefined) {
        surf.flat(
          kerb || granite(),
          [
            p(start, side * (edge - 0.143)),
            p(u, side * (edge - 0.143)),
            p(u, side * (edge + 0.247)),
            p(start, side * (edge + 0.247)),
          ],
          0.107,
          1,
          [],
          true,
          uv,
        )
        start = undefined
      }
    }
  }
}
