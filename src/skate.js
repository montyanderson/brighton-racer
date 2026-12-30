import * as T from 'three'
import { mobile, safe } from './device.js'
import { canvas } from './art.js'
import { meadow } from './outdoors.js'
import { relief } from './grade.js'
import { samples } from './skatePlan.js'
import { plaque, iron, cream } from './siteKit.js'

function finish(park, s) {
  let seed = 7456
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const size = park.level ? 1536 : 768
  const map = canvas(size, size, (g, w, h) => {
    const cols = (s.w - 1) / s.scale,
      rows = (s.h - 1) / s.scale
    g.scale(w / cols, h / rows)
    g.translate(-s.x, -s.z)
    function line(p) {
      g.beginPath()
      for (let i = 0; i < p.length; i++) g.lineTo(...p[i])
      g.closePath()
    }
    line(park.p)
    g.clip()
    g.fillStyle = park.lagoon ? '#abbcc2' : '#cfbba7'
    g.fillRect(s.x, s.z, cols, rows)
    for (let x = 0; x < cols; x += 3.84)
      for (let z = 0; z < rows; z += 3.84) {
        g.fillStyle = rand() > 0.5 ? '#fff6e618' : '#6f4d3c0a'
        g.fillRect(s.x + x, s.z + z, 3.84, 3.84)
        g.strokeStyle = '#5c483647'
        g.lineWidth = 0.016
        g.strokeRect(s.x + x, s.z + z, 3.84, 3.84)
      }
    for (let i = 0; i < 25000; i++) {
      g.fillStyle = rand() < 0.43 ? '#71685f2c' : '#fff7ee3f'
      g.fillRect(s.x + cols * rand(), s.z + rows * rand(), 0.03 + rand() * 0.065, 0.05)
    }
    for (let i = 0; i < 220; i++) {
      g.strokeStyle = i % 2 ? '#47505a24' : '#46352918'
      g.lineWidth = 0.023 + rand() * 0.056
      g.beginPath()
      g.arc(s.x + cols * rand(), s.z + rows * rand(), 2 + rand() * 9, rand() * 4.8, rand() * 6)
      g.stroke()
    }
    for (const { name, p } of park.parts) {
      line(p)
      g.fillStyle = name === 'bowl' ? '#94a3ad88' : '#b9a4978a'
      g.fill()
      for (const [d, t] of [
        [0.66, '#3e3026a1'],
        [0.485, '#f1e3ca'],
        [0.273, '#3f7884'],
        [0.065, '#ffffff'],
      ]) {
        g.strokeStyle = t
        g.lineWidth = d
        g.stroke()
      }
    }
    line(park.p)
    g.lineWidth = 0.61
    g.strokeStyle = '#2d393a'
    g.stroke()
    g.lineWidth = 0.4
    g.strokeStyle = '#e3d8b7'
    g.stroke()
  })
  map.flipY = false
  return new T.MeshStandardMaterial({
    map,
    alphaTest: 0.5,
    vertexColors: true,
    roughness: 0.81,
    bumpMap: mobile ? null : map,
    bumpScale: 0.014,
  })
}

export function skate(f, node, park) {
  const s = samples(park)
  const { w, h, data, x, z, scale } = s
  const base = node.position.y
  const surface = finish(park, s)
  surface.userData.local = true
  function draw(concrete) {
    const xyz = [],
      uv = [],
      colors = [],
      ix = []
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const X = x + i / scale,
          Z = z + j / scale,
          k = j * w + i
        const lift = data[k]
        xyz.push(X - park.x, relief(X, Z) - base + lift + (concrete ? 0.179 : 0.147), Z - park.z)
        const tone = 1 + Math.min(0, lift) * 0.156
        colors.push(tone, tone, tone)
        if (concrete) uv.push(i / (w - 1), j / (h - 1))
        else uv.push(X / 3, Z / 3)
        if (!i || !j) continue
        if (!concrete && (X <= 144 || X > 176 || Z <= -528 || Z > -496)) continue
        ix.push(k - 1 - w, k - 1, k - w, k - 1, k, k - w)
      }
    const g = new T.BufferGeometry()
    g.setIndex(ix)
    g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    if (concrete) g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    g.userData.local = true
    g.computeVertexNormals()
    const m = new T.Mesh(g, concrete ? surface : meadow)
    m.receiveShadow = true
    node.add(m)
  }
  if (park.level) draw(false)
  draw(true)
  if (!park.level) return
  const b = (t, x, y, z, w, h, d, a = 0) =>
    f.b(t, x - park.x, relief(x, z) + y - base, z - park.z, w, h, d, a)
  // Low coping and a grind rail on the street-course side of the bowl.
  const r = 0.385
  const half = 2.17
  b(iron, 145.31, 0.919, -510.4, 2 * half, 0.079, 0.077, -r)
  for (const s of [-1, 1])
    b(iron, 145.31 + s * half * Math.cos(r), 0.577, -510.4 + s * half * Math.sin(r), 0.068, 0.684, 0.068)
  for (let i = 0; i < 3; i++) {
    b(0x938377, 180.03 - i * 0.42, 0.363 + i * 0.093, -497.8 + i * 0.2, 0.431, 0.231 + i * 0.19, 3.44, 0.456)
  }
  const green = 0x1f5146
  for (const s of [-1, 1]) b(green, 136.38 + s * 1.43, 1.51, -509.07 + s * 0.646, 0.105, 2.74, 0.105)
  b(
    plaque('THE LEVEL  /  SKATEPARK', '#1f5146', '#f5f6ee'),
    136.38,
    2.461,
    -509.07,
    3.174,
    0.529,
    0.109,
    -0.424,
  )
  b(cream, 136.38, 2.751, -509.07, 3.28, 0.068, 0.18, -0.424)
}
