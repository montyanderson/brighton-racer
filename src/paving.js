import * as T from 'three'
import { canvas } from './art.js'
import { dice } from './gardnerArt.js'
import { nearest } from './streets.js'
import { flagstones } from './streetFinish.js'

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
  stone ??= flagstones()
  return stone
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
