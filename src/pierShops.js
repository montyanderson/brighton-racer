import * as T from 'three'
import { canvas, pole, tau } from './art.js'
import { mobile, safe } from './device.js'
import { pierPoint } from './pierPlan.js'
import { lantern } from './illumination.js'
import { deckLevel, forecourtHeight, boothRow, stands } from './palacePlan.js'
import {
  pierKit,
  porcelain,
  navy,
  night,
  green,
  ivory,
  gold,
  scarlet,
  light,
  ring,
  lamps,
  taper,
  lettering,
  fence,
  enclose,
  eight,
  shadow,
} from './pierKit.js'
import { pavilion } from './pierGate.js'
const zinc = 0x908e8b,
  rib = 0xbac3c6,
  slate = 0x303a47
const colourways = {
  ice: [0xffc65e, '#963335', 'Vanilla · Mint · Strawberry'],
  fish: [0x224972, '#fff2c8', 'Chips · Cod · Haddock'],
  shellfish: [0x25587a, '#fffae3', 'Whelks · Cockles · Prawns'],
  shake: [0xce3a63, '#ffefcc', 'Shakes · Sundaes · Smoothies'],
  dogs: [0xbd2c20, '#ffdd96', 'Hot dogs · Fries · Drinks'],
  coffee: [0x25504a, '#ffe7c6', 'Flat white · Latte · Tea'],
  jewels: [0x226772, '#f2e8c7', 'Anklets · Charms · Necklaces'],
  duck: [0x235891, '#ffee88', 'Pick a duck'],
  rock: [0xf4debd, '#9e293e', 'Peppermint · Rhubarb · Lemon'],
  sweet: [0xeea34e, '#78281c', 'Toffee · Chocolate · Fudge'],
  waffles: [0x65362e, '#ffe8ce', 'Sugar · Lemon · Chocolate'],
  donuts: [0xf5dbb1, '#943422', 'Donuts · Cinnamon · Sugar'],
}
const inks = [0xe34943, 0x82caca, 0xf0ce3b, 0xe8719f, 0x7cb264, 0x687fad]
const flyer = new Map()
const corrugated = 0xebe5da
function placard(type) {
  if (flyer.has(type)) return flyer.get(type)
  const [col, text, words] = colourways[type]
  const map = canvas(440, 281, (g, w, h) => {
    g.fillStyle = '#' + col.toString(16)
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#ffffff32'
    g.save()
    g.translate(w / 2, h * 0.64)
    for (let i = 0; i < 22; i++) {
      g.beginPath()
      g.moveTo(0, 0)
      g.lineTo(373, 0)
      g.lineTo(373, 51)
      g.fill()
      g.rotate(tau / 22)
    }
    g.restore()
    g.fillStyle = text
    g.font = 'italic bold 41px Georgia'
    g.textAlign = 'center'
    g.fillText(words, w / 2, 48, w - 31)
    g.strokeStyle = text
    g.lineWidth = 4
    g.strokeRect(9, 9, w - 18, h - 18)
    for (let j = -1; j <= 1; j++) {
      g.save()
      g.translate(217 + 109 * j, 180 + j * j * 7)
      g.rotate(0.22 * j)
      g.shadowColor = '#230c1f63'
      g.shadowBlur = 7
      g.shadowOffsetY = 5
      g.fillStyle = ['#e1a356', '#faf2dd', '#ca4d43'][j + 1]
      if (['donuts', 'jewels', 'waffles'].includes(type)) {
        g.beginPath()
        g.arc(0, 0, 65, 0, tau)
        g.arc(0, 0, 22, 0, tau, true)
        g.fill()
        g.shadowBlur = g.shadowOffsetY = 0
        for (let t = 0; t < 31; t++) {
          g.rotate(1.03)
          g.fillStyle = ['#fff2ce', '#add9df', '#e28141'][t % 3]
          g.fillRect(0, 27 + ((17 * t) % 30), 11, 4)
        }
      } else if (type === 'dogs') {
        g.fillStyle = '#e7b173'
        g.beginPath()
        g.roundRect(-38, -78, 76, 149, 34)
        g.fill()
        g.fillStyle = '#af4128'
        g.beginPath()
        g.roundRect(-19, -86, 38, 165, 30)
        g.fill()
        g.strokeStyle = '#f8cf4f'
        g.lineWidth = 8
        g.beginPath()
        g.moveTo(0, -70)
        for (let i = 0; i < 12; i++) g.lineTo(i % 2 ? 12 : -12, i * 11 - 67)
        g.stroke()
      } else {
        if (type !== 'coffee') {
          g.fillStyle = ['#fbca82', '#fff0da', '#faabc0'][j + 1]
          g.beginPath()
          g.arc(0, -29, 48, 0, tau)
          g.fill()
        }
        g.fillStyle = ['#b8322c', '#185d76', '#ac3057'][j + 1]
        g.beginPath()
        g.moveTo(-55, -28)
        g.lineTo(55, -28)
        g.lineTo(37, 73)
        g.lineTo(-37, 73)
        g.fill()
        g.fillStyle = '#fff3d4'
        g.font = 'bold 30px Georgia'
        g.fillText('Pier', 0, 31, 68)
      }
      g.restore()
    }
  })
  const mat = new T.MeshBasicMaterial({ map })
  flyer.set(type, mat)
  return mat
}
const ash = 0x493127
function vendor(f, x, col, j) {
  const skin = [0xce9270, 0x945838, 0xe7bd9b][j % 3]
  f.b(col, x, 1.265, -0.64, 0.428, 0.536, 0.271)
  f.b(0x313238, x, 1.156, -0.485, 0.326, 0.442, 0.044)
  f.b(skin, x, 1.53, -0.64, 0.113, 0.124, 0.121)
  f.m(lamps, skin, x, 1.671, -0.623, 0.253, 0.325, 0.273)
  f.m(lamps, ash, x, 1.72, -0.674, 0.281, 0.294, 0.227)
  f.m(pole, col, x, 1.816, -0.631, 0.288, 0.09, 0.303)
  f.b(col, x, 1.773, -0.5, 0.276, 0.025, 0.192)
  for (const side of [-1, 1]) {
    f.b(night, x + side * 0.05, 1.694, -0.493, 0.023, 0.021, 0.018)
    f.b(col, x + side * 0.249, 1.346, -0.609, 0.136, 0.24, 0.163, 0, side * 0.085)
    f.b(skin, x + side * 0.235, 1.193, -0.458, 0.103, 0.106, 0.416, 0, 0, 0.265)
  }
}

// The rear counter and stock are only drawn within one shop row.
function goods(f, w, type, j) {
  const n = Math.max(3, Math.round(w / 0.274)),
    spacing = (w - 0.283) / n
  const iced = ['ice', 'shake', 'coffee'].includes(type)
  if (type === 'jewels') {
    for (let i = -1; i <= 1; i++) {
      const x = i * w * 0.28
      f.b(0x3b3436, x, 1.277, -0.01, 0.223, 0.333, 0.095)
      f.m(ring, i === 0 ? 0xe7ddd7 : gold, x, 1.311, 0.042, 0.182, 0.241, 1)
      f.bulb(x, 1.207, 0.044, 0.054, inks[(i + j + 7) % 6])
    }
  }
  if (iced || type === 'dogs') {
    f.b(0xc1c8c7, -w * 0.27, 1.581, -0.43, 0.58, 0.961, 0.477)
    f.b(slate, -w * 0.27, 1.496, -0.199, 0.476, 0.512, 0.104)
    f.sign(placard(type), -w * 0.27, 1.864, -0.164, 0.539, 0.285)
    for (let i = -1; i < 2; i++) f.b(0xb7af9d, -w * 0.27 + 0.147 * i, 1.671, -0.107, 0.068, 0.162, 0.126)
  }
  const count = mobile ? 3 : Math.round(w * 2)
  if (type === 'donuts') {
    f.b(rib, 0, 1.152, -0.029, w * 0.34, 0.035, 0.247)
    for (let i = 0; i < count; i++) {
      f.m(
        ring,
        0xd6934e,
        ((i % 4) - 1.5) * 0.173,
        1.232 + Math.floor(i / 4) * 0.083,
        0.012,
        0.134,
        0.136,
        1.69,
      )
    }
  }
  if (type === 'rock' || type === 'sweet') {
    for (let i = -1; i <= 1; i++) {
      f.m(taper, inks[(i + j + 7) % 6], 0.237 * i, 1.222, 0.024, 0.182, 0.215, 0.182, 0, 0, Math.PI)
      for (let a = -1; a <= 1; a++) {
        f.b(
          a === 0 ? 0xffcac6 : inks[(a + i + 8) % 6],
          0.237 * i + 0.049 * a,
          1.394,
          0.024,
          0.023,
          0.289,
          0.023,
          0,
          -a * 0.29,
        )
        f.bulb(0.237 * i + 0.083 * a, 1.526, 0.026, 0.089, inks[(a + i + 8) % 6])
      }
    }
  }
  for (let k = 0; k < (safe ? 1 : 2); k++) {
    const h = 1.597 + k * 0.49
    f.b(corrugated, 0, h, -0.948, w - 0.129, 0.052, 0.266)
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) * 0.5) * spacing
      const tint = inks[(i + j * 2 + k * 3) % 6]
      const H = 0.184 + ((j * 7 + i + 4 * k) % 3) * 0.054
      f.b(type === 'jewels' ? slate : tint, x, h + 0.015 + H / 2, -0.914, spacing * 0.781, H, 0.118)
      f.b(type === 'jewels' ? gold : ivory, x, h + H * 0.782, -0.844, spacing * 0.61, 0.041, 0.021)
    }
  }
  f.b(slate, w * 0.284, 1.236, -0.112, 0.343, 0.193, 0.158)
  f.b(night, w * 0.284, 1.384, -0.066, 0.273, 0.185, 0.055, 0, 0, -0.211)
  f.b(light, w * 0.284, 1.401, -0.036, 0.214, 0.065, 0.012, 0, 0, -0.211, false)
  if (type !== 'jewels') vendor(f, w * 0.104, [scarlet, navy, green, 0x932d4b][j % 4], j)
}
function banner(name, type) {
  const [col, text] = colourways[type]
  return lettering(
    name,
    '#' + col.toString(16),
    text,
    646,
    110,
    type === 'ice'
      ? 'italic bold 99px Georgia'
      : type === 'coffee'
        ? 'bold 86px Georgia'
        : '900 97px "Barlow Condensed", Arial',
  )
}
function counter(base, f, w, name, type, j, forecourt = false) {
  const [col] = colourways[type]
  base.b(col, 0, 1.564, -1.153, w, 3.464, 0.124)
  base.b(slate, 0, 1.743, -1.081, w - 0.122, 1.712, 0.074)
  base.b(porcelain, 0, 0.366, -0.315, w, 1.464, 0.706)
  base.b(0xc0b098, 0, 0.063, -0.269, w, 0.127, 0.698)
  base.b(0xada699, 0, 1.071, 0.122, w, 0.091, 0.469)
  base.b(ivory, 0, 1.118, 0.123, w - 0.064, 0.038, 0.469)
  base.b(col, 0, 2.955, -0.208, w, 0.632, 0.588)
  base.b(night, 0, 3.241, 0.054, w, 0.077, 0.159)
  base.b(0xbfb3a8, 0, 2.672, 0.034, w, 0.064, 0.171)
  f.sign(banner(name, type), 0, 2.94, 0.112, w - 0.18, 0.485)
  f.sign(placard(type), 0, 0.564, 0.055, Math.min(w * 0.664, 1.393), 0.762)
  for (const t of [-1, 1]) {
    const x = t * (w / 2 - 0.092)
    base.b(porcelain, x, 1.61, -0.038, 0.17, 3.317, 0.233)
    if (!forecourt) base.b(corrugated, x, 1.592, -0.626, 0.093, 2.944, 1.114)
    f.b(col, x, 1.889, 0.088, 0.104, 0.941, 0.015)
    f.b(porcelain, x - 0.11 * t, 2.488, -0.036, 0.424, 0.183, 0.139, 0, t * 0.897)
    f.b(0xbbad98, x, 0.957, 0.082, 0.168, 0.079, 0.046)
    if (!safe) f.sign(placard(type), t * (w * 0.5 - 0.336), 1.937, 0.086, 0.424, 0.637)
    f.b(rib, x, 2.654, 0.151, 0.163, 0.083, 0.288)
    f.bulb(x, 2.583, 0.21, 0.15)
  }
  f.b(light, 0, 2.641, -0.426, w * 0.734, 0.028, 0.075, 0, 0, 0, false)
  goods(f, w, type, j)
}
function overhang(f, w, col) {
  const n = Math.ceil(w / 0.38)
  for (let i = 0; i < n; i++) {
    const x = ((i - (n - 1) * 0.5) * w) / n,
      tone = i % 2 ? porcelain : col
    f.b(tone, x, 2.589, 0.417, w / n + 0.004, 0.084, 0.923, 0, 0, 0.244)
    f.b(tone, x, 2.414, 0.858, w / n + 0.005, 0.166, 0.051)
  }
}
function booth(kit, details, [name, u, v, w, d, type], index) {
  const { b, form, front } = kit
  const [col] = colourways[type]
  const middle = Math.abs(u) < 3
  if (type === 'duck') {
    // The open pond faces the deck between two prize displays.
    b(0x174981, u + 1.375, 1.472, v, w - 2.65, 2.983, d)
    b(0x2278ae, u, 3.063, v, w + 0.223, 0.146, d + 0.153)
    for (const t of [-1, 1]) {
      const f = front(u - w * 0.5, v + t * 3.411, Math.PI / 2)
      f.b(navy, 0, 1.395, -1.617, 3.081, 2.81, 2.113)
      f.b(0x1d63a3, 0, 0.492, -0.336, 3.102, 0.991, 0.675)
      f.b(gold, 0, 0.961, 0, 3.098, 0.142, 0.21)
      f.sign(banner(name, type), 0, 2.738, -0.111, 3.112, 0.45)
      for (let row = 0; row < 3; row++) {
        const h = 1.252 + row * 0.443
        f.b(ivory, 0, h - 0.204, -0.342, 3.089, 0.055, 0.561)
        for (let i = -3; i <= 3; i++) {
          const c = inks[(row + i + 9) % 6]
          f.bulb(i * 0.417, h, -0.272, 0.354, c)
          f.bulb(i * 0.417, h - 0.031, -0.101, 0.15, porcelain)
          for (const s of [-1, 1]) {
            f.bulb(i * 0.417 + s * 0.119, h + 0.139, -0.246, 0.12, c)
            f.bulb(i * 0.417 + s * 0.061, h + 0.034, -0.111, 0.036, night)
          }
        }
      }
    }
    return
  }
  const sides = middle ? [-1, 1] : [-Math.sign(u)]
  if (middle) b(porcelain, u, 1.487, v, w - 2.39, 3.447, d - 0.152)
  else b(porcelain, u + Math.sign(u) * 0.62, 1.487, v, w - 1.24, 3.447, d - 0.152)
  b(rib, u, 3.276, v, w + 0.312, 0.155, d + 0.226)
  enclose(u, v, w + 0.255, d, 4.278)
  const width = Math.min(2.44, w * 0.565 + 0.28)
  for (const t of [-1, 1]) {
    const f = front(u, v + (t * d) / 2, t < 0 ? Math.PI : 0)
    f.b(porcelain, 0, 1.511, 0, w, 3.441, 0.216)
    f.b(col, 0, 2.552, 0.112, w - 0.19, 0.631, 0.146)
    f.sign(banner(name, type), 0, 2.556, 0.19, w - 0.388, 0.529)
    f.b(col, 0, 1.154, 0.108, width + 0.059, 1.316, 0.053)
    f.sign(placard(type), 0, 1.154, 0.144, width, 1.263)
    for (const s of [-1, 1]) {
      f.b(rib, s * (w / 2 - 0.038), 1.368, 0.075, 0.142, 3.632, 0.181)
      f.bulb(s * (w / 2 - 0.038), 2.713, 0.209, 0.191)
    }
  }
  if (!middle) b(porcelain, u + Math.sign(u) * (w / 2 - 0.07), 1.603, v, 0.144, 3.306, d)
  if (name === 'Koh Surf') {
    pavilion(kit, u, v, w + 0.397, 3.37, 2.035)
  } else if (!middle || v > 64) {
    const hip = new T.CylinderGeometry(0.396, 0.7071, 1, 4).rotateY(Math.PI * 0.25)
    form(hip, zinc, u, 3.798, v, w + 0.324, 1.022, d + 0.35)
    b(rib, u, 4.319, v, w * 0.576, 0.112, d * 0.583)
  }
  for (const t of sides) {
    const x = u + (t * w) / 2,
      a = (-t * Math.PI) / 2
    const bays = Math.max(1, Math.round(d / 3.511))
    const length = (d - 0.031) / bays
    for (let j = 0; j < bays; j++) {
      const z = v + (j - (bays - 1) * 0.5) * length
      const f = details.front(x, z, a)
      counter(front(x, z, a), f, length, name, type, index + j)
      if (!middle) overhang(f, length, col)
    }
    details.b(shadow, x, 0.026, v, 1.53, 0.006, d + 0.301, 0, 0, 0, false)
    lantern(...pierPoint(x + t * 0.57, v), deckLevel, 3.11, 2)
  }
}

function forecourt(kit) {
  const map = canvas(768, 768, (g) => {
    g.fillStyle = '#71514a'
    g.fillRect(0, 0, 768, 768)
    for (let j = -1; j <= 32; j++) {
      for (let i = -1; i < 17; i++) {
        const x = 48 * i + (j % 2) * 24,
          y = 24 * j
        g.fillStyle = ['#a9755b', '#b87960', '#a86c53', '#a77259', '#ae7053'][(i * 41 + j * 37 + 189) % 5]
        g.fillRect(x + 1, y + 1, 46, 22)
        g.fillStyle = '#54271634'
        for (let k = 0; k < 12; k++)
          g.fillRect(x + 2 + ((j * j + i * i + 19 * k) % 38), y + 1 + ((j * j + 7 * k) % 19), 5, 1)
        g.fillStyle = '#f1d8a876'
        g.fillRect(x + 1, y + 1, 46, 1)
      }
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(8.3, 5.45)
  const paving = new T.MeshLambertMaterial({ map })
  const paved = new T.PlaneGeometry(19.31, 18.324, 1, 37).rotateX(-Math.PI * 0.5)
  const pos = paved.attributes.position
  for (let j = 0; j < pos.count; j++) pos.setY(j, forecourtHeight(pos.getZ(j) - 9.145))
  paved.computeVertexNormals()
  kit.form(paved, paving, -0.406, 0.012, -9.145, 1, 1, 1, 0, 0, 0, false)
  for (const t of [-1, 1]) {
    kit.b(slate, -0.406 + t * 9.573, 0.013, -9.131, 0.135, 0.281, 18.292)
    for (let i = 0; i <= 6; i++) kit.b(rib, -0.406 + t * 9.573, 0.158, -1.27 - i * 2.635, 0.142, 0.015, 0.082)
  }
  kit.b(slate, -0.412, -0.107, -0.162, 19.22, 0.276, 0.241)
  for (let j = -42; j <= 42; j++) kit.b(0x737575, -0.41 + 0.227 * j, 0.036, -0.17, 0.114, 0.012, 0.222)
}
function entrance(kit, fine) {
  for (const [j, [name, [x, z], [X, Z], type]] of boothRow.entries()) {
    const u = (x + X) / 2,
      v = (z + Z) / 2,
      a = Math.atan2(Z - z, X - x),
      w = Math.hypot(X - x, Z - z)
    const f = kit.front(u, v, a)
    const h = fine.front(u, v, a)
    counter(f, h, w, name, type, j, true)
    f.b(porcelain, 0, 1.525, -2.74, w + 0.51, 3.549, 3.186)
    f.b(0x92908d, 0, -0.01, -0.47, w + 0.32, 0.132, 1.71)
    f.b(rib, 0, 3.279, -1.987, w + 0.39, 0.126, 4.978)
    f.b(zinc, 0, 3.788, -1.91, w + 0.52, 0.246, 3.168)
    for (const t of [-1, 1]) {
      f.b(0xb1aca0, t * (w / 2), 1.45, -0.542, 0.112, 3.477, 1.19)
      f.b(zinc, 0, 3.589, -1.92 + t * 1.989, w + 0.392, 0.136, 1.085, 0, 0, t * 0.651)
      f.b(slate, 0, 3.288, -1.92 + t * 2.437, w + 0.391, 0.1, 0.091)
    }
    for (let n = 0; n < 4; n++) {
      const x = ((n - 1.5) * w) / 4
      h.b(rib, x, 3.687, 0.11, 0.052, 0.075, 1.228, 0, 0, 0.651)
      for (let t = 0; t < 3; t++) {
        const p = x + ((t - 1) * w) / 12
        h.m(ring, rib, p, 3.399, 0.503, 0.172, 0.176, 0.549)
        h.bulb(p, 3.293, 0.536, 0.054)
      }
    }
    for (const d of [-0.157, -4.14]) {
      const [[A, B], [C, D]] = [f.point(-w * 0.5, d), f.point(w * 0.5, d)]
      fence([A, B], [C, D])
    }
    const [L, F] = f.point(0, 0.428)
    lantern(...pierPoint(L, F), deckLevel, 3.166, 2)
  }
  for (const [x, z, w] of [
    [-15.092, -14.951, 4.251],
    [15.207, -14.952, 4.17],
    [-12.022, -2.274, 3.839],
    [11.689, -2.36, 3.832],
  ]) {
    kit.form(eight, porcelain, x, 1.408, z, w, 3.813, w)
    enclose(x, z, w * 0.862, w * 0.899, 4.71)
    pavilion(kit, x, z, w * 1.167, 3.321, 2.261)
    const face = kit.front(x, z, z < -8 ? Math.PI : 0)
    face.b(slate, 0, 1.759, w * 0.463, 1.382, 1.96, 0.068)
    face.sign(placard(x < 0 ? 'ice' : 'shake'), 0, 1.759, w * 0.474, 1.276, 1.84)
    for (let t = 0; t < 8; t++) {
      const f = fine.front(x, z, (t * Math.PI) / 4)
      f.b(rib, w * 0.18, 1.56, w * 0.461, 0.084, 3.311, 0.086)
      for (let k = 0; k < 11; k++) f.b(corrugated, 0, 0.18 + k * 0.294, w * 0.462, 0.382 * w, 0.033, 0.028)
    }
  }
  for (const s of [-1, 1]) {
    const x = s * 10.402,
      z = -6.756
    kit.post(0x363b3c, x, 0.482, z, 0.619, 1.101)
    kit.post(0x433f3c, x, 1.107, z, 0.66, 0.197)
    kit.b(night, x, 1.02, z, 0.641, 0.171, 0.274)
    kit.post(gold, x, 0.867, z, 0.626, 0.049)
    enclose(x, z, 0.556, 0.556, 1.142)
  }
}
function canopy(kit) {
  const x = -0.573,
    z = 37.258
  for (const t of [-1, 1]) {
    kit.b(zinc, x + 0.971 * t, 3.782, z, 2.13, 0.131, 53.63, 0, -t * 0.36)
    kit.b(rib, x + 1.931 * t, 3.424, z, 0.134, 0.197, 53.67)
    for (let j = 0; j < 18; j++) {
      kit.b(rib, x + 0.971 * t, 3.856, 10.68 + 3.13 * j, 2.18, 0.081, 0.065, 0, -t * 0.36)
      kit.globe(light, x + 1.875 * t, 3.269, 10.82 + 3.13 * j, 0.117)
    }
    for (const v of [15, 21.61]) {
      kit.post(porcelain, x + t * 1.7, 1.722, v, 0.14, 3.444)
      kit.post(slate, x + t * 1.7, 0.264, v, 0.182, 0.553)
      enclose(x + t * 1.7, v, 0.129, 0.133, 3.482)
    }
  }
  kit.b(rib, x, 4.214, z, 0.215, 0.169, 53.66)
}
export function pierShops(scene, kit) {
  const first = pierKit(scene, mobile ? 33 : 53)
  forecourt(kit)
  entrance(kit, first)
  canopy(kit)
  first.finish()
  for (const [a, b] of [
    [0, 5],
    [5, 13],
    [13, stands.length],
  ]) {
    const shop = pierKit(scene, mobile ? 83 : 157)
    const fine = pierKit(scene, mobile ? 32 : 68)
    for (let i = a; i < b; i++) booth(shop, fine, stands[i], i)
    shop.finish()
    fine.finish()
  }
}
