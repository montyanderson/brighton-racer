import * as T from 'three'
import { canvas } from '../art.js'
import { paintMark } from '../frontage.js'
import { mobile } from '../device.js'
import { illuminated } from '../illumination.js'
import { storage } from '../centre/plan.js'

export function randomSequence(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
function surface(w, h, draw, finish = {}) {
  const map = canvas(w, h, draw)
  map.wrapS = map.wrapT = T.RepeatWrapping
  return new T.MeshLambertMaterial({ map, side: T.DoubleSide, ...finish })
}

function cladding(g, w, h) {
  const random = randomSequence(277)
  g.fillStyle = '#bbc0c0'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 12; i++) {
    const x = (i * w) / 12
    const l = g.createLinearGradient(x, 0, x + w / 12, 0)
    for (const [t, c] of [
      [0, '#9b9f9e'],
      [0.076, '#e9ece8'],
      [0.162, '#d6d8d7'],
      [0.235, '#898b8c'],
      [0.265, '#acb0ae'],
      [0.363, '#c5c7c6'],
      [0.913, '#cdceca'],
      [1, '#b8bcb9'],
    ])
      l.addColorStop(t, c)
    g.fillStyle = l
    g.fillRect(x, 0, w / 12, h)
    for (let j = 0; j < 18; j++) {
      g.fillStyle = random() > 0.34 ? '#47412b11' : '#f3eac612'
      g.fillRect(x + (random() * w) / 12, random() * h, 1 + random() * 9, 16 + random() * 175)
    }
  }
  for (let i = 0; i < 3; i++) {
    const y = (i * h) / 3
    g.fillStyle = '#46484698'
    g.fillRect(0, y, w, 2.8)
    g.fillStyle = '#d7d9d5'
    g.fillRect(0, y + 2, w, 2.1)
    for (let j = 0; j < 6; j++) {
      const x = ((2 * j + 0.11) * w) / 12
      g.fillStyle = '#414239'
      g.fillRect(x, y + 11, 4, 5)
      g.fillStyle = '#efefe8'
      g.fillRect(x, y + 10, 3, 2)
    }
  }
}
function concrete(g, w, h) {
  const random = randomSequence(917)
  g.fillStyle = '#aaa392'
  g.fillRect(0, 0, w, h)
  for (let j = 0; j < 70; j++) {
    const x = random() * w,
      y = random() * h
    const a = g.createRadialGradient(x, y, 0, x, y, random() * 133 + 12)
    a.addColorStop(0, j % 7 ? '#4e473525' : '#f1d59436')
    a.addColorStop(1, '#4a4b4500')
    g.fillStyle = a
    g.fillRect(x - 150, y - 150, 300, 300)
  }
  for (let i = 0; i < (mobile ? 7100 : 35833); i++) {
    g.fillStyle = random() < 0.5 ? '#352e2855' : '#ede4d66a'
    g.fillRect(w * random(), h * random(), 0.55 + random() * 2.3, 0.87 + random() * 1.9)
  }
  g.fillStyle = '#565043'
  g.fillRect(0, 0, w, 2)
  g.fillRect(0, 0, 2, h)
  g.fillStyle = '#e8e5d5'
  g.fillRect(0, 2, w, 1)
  g.fillRect(2, 0, 1, h)
}
// A single floor map carries the contact darkening, light pools and
// trolley tracks. No shadow pass is needed for the interior on phones.
function warehouseLighting(g, w, h) {
  const r = randomSequence(359)
  g.scale(w / 27, h / 40)
  g.translate(1, 0)
  g.fillStyle = '#bdbcb6'
  g.fillRect(-1, 0, 27, 40)
  function pool(u, v, x, z, color) {
    g.save()
    g.translate(u, v)
    g.scale(x, z)
    const glow = g.createRadialGradient(0, 0, 0, 0, 0, 1)
    glow.addColorStop(0, color)
    glow.addColorStop(1, '#6a675e00')
    g.fillStyle = glow
    g.fillRect(-1, -1, 2, 2)
    g.restore()
  }
  for (const u of [3.45, 12.51, 21.31])
    for (let i = 0; i < 10; i++) {
      const v = 1.922 + 3.94 * i
      pool(u, v, 3.8, 4.4, '#fffadb89')
      pool(u, v, 0.51, 1.79, '#ffffff6a')
    }
  for (const [u, v, x, z] of [
    [3.45, 0, 3.2, 4],
    [21.31, 0, 3.2, 4],
  ])
    pool(u, v, x, z, '#fffbee8a')
  for (let j = 0; j < 57; j++) pool(r() * 27 - 1, r() * 40, 0.41 + r() * 1.7, 0.7 + r() * 1.3, '#4b44331b')
  for (const u of [3.45, 21.31]) {
    for (let i = 0; i < 25; i++) {
      g.strokeStyle = i % 2 ? '#4938240e' : '#56554d0d'
      g.lineWidth = 0.066 + r() * 0.143
      const x = u + (i % 2 ? 1 : -1) * (0.46 + r() * 0.61)
      const z = r() * 16
      g.beginPath()
      g.moveTo(x, z)
      g.bezierCurveTo(x + 0.58 * r(), 18, x - 0.172, 25, 12.2, 31 + 2 * r())
      g.stroke()
    }
  }
  for (let i = 0; i < 13; i++) {
    g.fillStyle = '#37383054'
    g.fillRect(-1, 1.94 + i * 3.94, 27, 0.044)
  }
  for (const u of [3.45, 8.8, 15.45, 21.31]) {
    g.fillStyle = '#736e652d'
    g.fillRect(u, 0, 0.043, 40)
  }
  const rnd = mobile ? 4300 : 26300
  for (let i = 0; i < rnd; i++) {
    g.fillStyle = i % 2 ? '#302f2a2d' : '#fffaf437'
    g.fillRect(r() * 27 - 1, r() * 40, 0.031 + r() * 0.119, 0.041 + r() * 0.09)
  }
  // Parquet visible through the shop glazing.
  for (let i = 0; i < 28; i++)
    for (let j = -1; j < 9; j++) {
      g.fillStyle = ['#a8764d', '#9f7049', '#7a5337', '#ab7651', '#916442'][Math.floor(r() * 5)]
      const x = 7.56 + (j + 0.5 * (i % 2)) * 1.116
      g.fillRect(Math.max(7.56, x), i * 0.254, Math.min(17.51, x + 1.103) - Math.max(7.56, x), 0.245)
    }
  function edge(x, z, w, h) {
    g.fillStyle = '#232322'
    g.shadowColor = '#1e1916d9'
    g.shadowBlur = mobile ? 7 : 23
    g.fillRect(x, z, w, h)
    g.shadowBlur = mobile ? 2 : 7
    g.fillRect(x, z, w, h)
    g.shadowBlur = 0
  }
  edge(-2, 0, 1.18, 41)
  edge(25.85, 0, 1.18, 41)
  edge(7.51, 6.996, 10.08, 17.47)
  edge(7.47, 0, 0.128, 7.25)
  edge(17.458, 0, 0.131, 7.25)
  edge(-1, 39.736, 27, 1)
  edge(10.237, 3.77, 4.84, 0.811)
  edge(8.96, 3.98, 0.42, 0.537)
  edge(15.14, 3.63, 1.884, 0.61)
  edge(19.31, 36.96, 3.988, 2.352)
  edge(23.66, 37.81, 1.803, 1.41)
  for (const [u, v] of [
    [25.063, 9.175],
    [6.756, 18.524],
  ])
    pool(u, v, 0.821, 1.474, '#221908c4')
}

// Hand-painted branch lettering, wayfinding and safe clearance markers
// share a single sheet. Avoid pulling external resources during a drive.
function wayfinding() {
  const coords = {}
  const ink = '#141a21',
    gold = '#faba19',
    white = '#f6f6ed'
  const signs = [
    ['shop', 'StorageMart', ink, white],
    ['bay1', 'Loading Bay 1', gold, ink],
    ['bay2', 'Loading Bay 2', gold, ink],
    ['supplies', 'Packing Materials', white, ink],
    ['store', 'Self Storage', white, ink],
    ['reception', 'Reception', white, ink],
    ['exit', '←   WAY OUT', '#06745d', white],
    ['lift', 'GOODS LIFT', '#087862', white],
    ['gate', 'NO ENTRY', '#a4201f', white],
    ['level', 'GROUND FLOOR', '#263b42', white],
    ['cartons', 'FRAGILE', '#b98b59', ink],
    ['one', 'UNIT  9', ink, white],
    ['turn', 'WAY OUT   →', '#06745d', white],
    ['number', '017', '#dededa', '#273131'],
    ['right', 'WAY OUT    ↑', '#06745d', white],
    ['warn', 'KEEP CLEAR', gold, ink],
  ]
  const letters = surface(
    1280,
    1280,
    (g, w, h) => {
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillStyle = '#f0efe7'
      g.fillRect(0, 1024, w, 256)
      g.fillStyle = '#22323b'
      g.font = '900 45px Arial'
      for (let j = 0; j < 40; j++) {
        const x = (j % 10) * 128,
          y = 1024 + Math.floor(j / 10) * 64
        coords['unit' + j] = [(x + 3) / w, 1 - (y + 61) / h, (x + 125) / w, 1 - (y + 3) / h]
        g.fillText(String(j + 101), x + 64, y + 34, 107)
      }
      for (const [i, [id, label, bg, fg]] of signs.entries()) {
        const x = (i % 2) * 640,
          y = Math.floor(i / 2) * 128
        coords[id] = [(x + 3) / w, 1 - (y + 125) / h, (x + 637) / w, 1 - (y + 3) / h]
        g.fillStyle = bg
        g.fillRect(x, y, 640, 128)
        g.fillStyle = fg
        g.font = '900 84px Arial,sans-serif'
        if (id === 'shop') {
          g.font = 'bold 94px Arial,sans-serif'
          g.fillText(label, x + 316, y + 59, 585)
          g.fillStyle = gold
          g.fillRect(x + 45, y + 102, 535, 8)
          g.beginPath()
          g.moveTo(x + 566, y + 87)
          g.lineTo(x + 608, y + 105)
          g.lineTo(x + 566, y + 120)
          g.fill()
        } else g.fillText(label, x + 320, y + 68, 575)
        if (['supplies', 'store', 'reception'].includes(id)) {
          g.fillStyle = gold
          g.fillRect(x, y, 640, 9)
          g.fillRect(x, y + 119, 640, 9)
        }
      }
    },
    { emissive: 0x242423 },
  )
  paintMark('StorageMart', letters.map.image.getContext('2d'), letters.map, ink, 320, 64, 634, 122)
  letters.emissiveMap = letters.map
  return { letters, coords }
}
let cache
export function yardArt() {
  if (cache) return cache
  const floor = illuminated(surface(768, 1152, warehouseLighting, { emissive: 0x5a5750 }))
  floor.emissiveMap = floor.map
  floor.userData.floor = true
  const slab = illuminated(surface(512, 512, concrete))
  slab.userData.floor = true
  const metal = surface(576, 768, cladding, { vertexColors: true })
  const sheet = metal.clone()
  sheet.userData.rooftop = true
  const project = (x, z) => {
    const [u, v] = storage.local(x, z)
    return [v / 3.12, u / 9]
  }
  const skin = { sheet, project, trim: 0x14426d, cap: 0x1d609a }
  const light = new T.MeshBasicMaterial({ color: 0xfff6db })
  cache = { ...wayfinding(), floor, slab, metal, skin, light }
  return cache
}
