import * as T from 'three'
import { mobile, safe } from './device.js'
import { canvas } from './art.js'
import { sheetPlan, signStudy } from './signPlan.js'
import { writeSign } from './signWriting.js'
import beachMarks from './brightonMarks.json'
import localMarks from './shopMarks.json'
import smallLogos from './phone/brighton.png?no-inline'
import largeSheet from './textures/shopmarks.png?no-inline'
import smallSheet from './phone/shopmarks.png?no-inline'

const finishes = {
  "Morley's": ['#700815', 0x5e0c12, '#ffffff'],
  Prowler: ['#fffefa', 0x093b54, '#143448'],
  'The Black Dove': ['#151814', 0x151716, '#f9e9be'],
  'Souvlaki Greekery': ['#102d43', 0x0e2639, '#f5eeda'],
  Poundland: ['#007783', 0x00727f, '#ffffff'],
  "McDonald's": ['#1b332a', 0x303332, '#ffffff'],
  Greggs: ['#076eb4', 0x244458, '#ffffff'],
  "Sainsbury's Local": ['#393e43', 0x373d40, '#ffffff'],
  'Tesco Express': ['#fcfaf5', 0x27364a, '#16334d'],
}
const paints = [
  '#102e28',
  '#30353b',
  '#6a2630',
  '#202224',
  '#153046',
  '#144744',
  '#e4dbc9',
  '#442d26',
  '#29252a',
  '#314341',
  '#384350',
  '#684137',
  '#9d432b',
]

const marks = new Map()
function artwork(url, width, height) {
  const image = new Image()
  const pending = new Set()
  image.onload = () => {
    for (const draw of pending) draw()
    pending.clear()
  }
  image.onerror = () => pending.clear()
  image.src = url
  return { image, width, height, pending }
}
const beach = artwork(mobile ? smallLogos : './brighton.png', 2640, 2808)
const region = artwork(mobile ? smallSheet : largeSheet, 2048, 1634)
for (const [name, [x, y, w, h, dark]] of Object.entries(beachMarks)) {
  marks.set(name, { source: beach, x, y, w, h, base: dark ? '#22292c' : '#f6f1e4' })
}
for (const [name, [x, y, w, h, base, rx, ry]] of Object.entries(localMarks)) {
  marks.set(name, { source: region, x, y, w, h, base: '#' + base, rx, ry })
}

function dark(color) {
  const n = parseInt(color.slice(1), 16)
  return (n >> 16) * 3 + ((n >> 8) & 255) * 6 + (n & 255) < 1400
}

function stamp(ctx, mark, base, cx, cy, w, h) {
  const { source, x, y, w: sw, h: sh, rx, ry } = mark
  const sx = source.image.naturalWidth / source.width
  const sy = source.image.naturalHeight / source.height
  const inverse = rx != null && dark(base)
  ctx.drawImage(
    source.image,
    (inverse ? rx : x) * sx,
    (inverse ? ry : y) * sy,
    sw * sx,
    sh * sy,
    cx - w / 2,
    cy - h / 2,
    w,
    h,
  )
}

// For persistent landmark signs that share the packed regional artwork.
export function paintMark(name, ctx, map, base, cx, cy, width, height) {
  const mark = marks.get(name)
  if (!mark) return
  const draw = () => {
    const k = Math.min(width / mark.w, height / mark.h)
    ctx.fillStyle = base
    ctx.fillRect(cx - width / 2, cy - height / 2, width, height)
    stamp(ctx, mark, base, cx, cy, mark.w * k, mark.h * k)
    map.needsUpdate = true
  }
  if (mark.source.image.naturalWidth) draw()
  else if (!mark.source.image.complete) mark.source.pending.add(draw)
}

export function logoCard(name) {
  const mark = marks.get(name)
  if (!mark) return
  const c = document.createElement('canvas')
  c.width = 152
  c.height = 98
  c.className = 'shopmark'
  const ctx = c.getContext('2d')
  ctx.fillStyle = mark.base
  ctx.fillRect(0, 0, 152, 98)
  const k = Math.min(135 / mark.w, 80 / mark.h)
  const draw = () => stamp(ctx, mark, mark.base, 76, 49, k * mark.w, k * mark.h)
  if (mark.source.image.naturalWidth) draw()
  else if (!mark.source.image.complete) mark.source.pending.add(draw)
  return c
}

export function streetSigns() {
  const blades = new Map()
  const decals = canvas(1536, 1536, () => {})
  const ctx = decals.image.getContext('2d')
  const badges = new T.MeshBasicMaterial({ map: decals })
  for (const [name, mark] of marks) {
    const col = blades.size % 16,
      row = Math.floor(blades.size / 16)
    blades.set(name, [col, row])
    ctx.fillStyle = mark.base
    ctx.fillRect(col * 96, row * 96, 96, 96)
    const draw = () => {
      const k = Math.min(84 / mark.w, 125 / mark.h)
      stamp(ctx, mark, mark.base, col * 96 + 48, row * 96 + 48, mark.w * k, mark.h * k * 0.68)
      decals.needsUpdate = true
    }
    if (mark.source.image.naturalWidth) draw()
    else if (!mark.source.image.complete) mark.source.pending.add(draw)
  }
  return { blades, badges }
}

function emblem(mark, base, name) {
  if (!mark?.source.image.naturalWidth) return
  if (mark.rx == null && dark(mark.base) !== dark(base)) return
  const ratio = mark.w / mark.h
  const small = ratio < 2.45 && name !== "Morley's"
  return (ctx, stretch, height) => {
    const w = Math.min(small ? 102 : 450, height * stretch * ratio)
    const h = w / (stretch * ratio)
    stamp(ctx, mark, base, small ? 74 : 256, 32, w, h)
    return small ? 110 : 512
  }
}

// One material per district, filled incrementally as drawShop yields. A much
// sharper sheet covers just the close streets. Both are freed with their cells.
export function signPage(count, near = false) {
  if (!count) return
  const { width, height, w, h, cols, rows } = sheetPlan(count, near, mobile, safe)
  const c = document.createElement('canvas')
  c.width = width
  c.height = height
  const ctx = c.getContext('2d', { alpha: false })
  if (!ctx) throw new Error('Unable to allocate shop signs')
  ctx.scale(w / 512, h / 64)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = mobile ? 2 : 8
  const material = new T.MeshBasicMaterial({ map })
  material.userData.signs = near ? 'near' : 'district'
  material.userData.floor = true
  let slot = 0
  const waiting = []
  function paint({ id, shop, style }) {
    const col = slot % cols,
      row = Math.floor(slot++ / cols)
    const [, , , , name, kind] = shop
    const mark = marks.get(name)
    const finish = finishes[name]
    if (!style && !mark) style = signStudy(shop)
    const base = style?.board || finish?.[0] || mark?.base || paints[(id * 31 + name.length) % paints.length]
    const ink =
      style?.ink || finish?.[2] || (!dark(base) ? '#282222' : kind === 'pub' ? '#fad18f' : '#fff8e9')
    const trim = style?.paint ?? finish?.[1] ?? parseInt(base.slice(1), 16)
    const draw = () => {
      ctx.save()
      ctx.translate(col * 512, row * 64)
      ctx.beginPath()
      ctx.rect(0, 0, 512, 64)
      ctx.clip()
      writeSign(ctx, shop, style, base, ink, emblem(mark, base, name))
      ctx.restore()
    }
    draw()
    if (mark && !mark.source.image.complete) {
      const repaint = () => {
        draw()
        map.needsUpdate = true
      }
      waiting.push([mark.source, repaint])
      mark.source.pending.add(repaint)
    }
    const u = (col + 0.62 / w) / cols,
      v = (row + 0.59 / h) / rows
    return { trim, material, uv: [u, 1 - (row + 1 - 0.59 / h) / rows, (col + 1 - 0.62 / w) / cols, 1 - v] }
  }
  function dispose() {
    for (const [src, draw] of waiting) src.pending.delete(draw)
    waiting.length = 0
    material.dispose()
    map.dispose()
    c.width = c.height = 1
  }
  return { paint, dispose }
}
