import { signFinish } from './shopEffects.js'
import * as T from 'three'
import { mobile, safe } from './device.js'
import { canvas, label } from './art.js'
import { sheetPlan, signStudy } from './signPlan.js'
import { writeSign } from './signWriting.js'
import { shopMark, whenReady } from './signLibrary.js'
import beachMarks from './brightonMarks.json'
import localMarks from './shopMarks.json'
import smallLogos from './phone/brighton.png?no-inline'
import largeSheet from './textures/shopmarks.png?no-inline'
import smallSheet from './phone/shopmarks.png?no-inline'

const finishes = {
  "Morley's": ['#700815', 0x5e0c12, '#ffffff'],
  Prowler: ['#fffefa', 0x093b54, '#143448'],
  'The Black Dove': ['#151814', 0x151716, '#f9e9be'],
  'Souvlaki Greekery': ['#0866b8', 0x18344b, '#f7fcff'],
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

function brightness(color) {
  const n = parseInt(color.slice(1), 16)
  return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.6 + (n & 255) * 0.1
}
function dark(color) {
  return brightness(color) < 140
}
function shopContrast(a, b) {
  return Math.abs(brightness(a) - brightness(b))
}

function resolveMark(shop) {
  const name = typeof shop === 'string' ? shop : shop[4]
  const venue = typeof shop !== 'string' && (shop[6] == null || shop[5] === 'landmark')
  return shopMark(shop) || (venue && shopMark(name)) || marks.get(name)
}

// One small reusable stencil lets painted lettering follow the actual colour
// of the fascia without downloading an inverted copy of each business logo.
let stencil
function stamp(ctx, mark, base, cx, cy, w, h, ink) {
  const { source, x, y, w: sw, h: sh, rx, ry } = mark
  const sx = source.image.naturalWidth / source.width
  const sy = source.height ? source.image.naturalHeight / source.height : sx
  const inverse = rx != null && dark(base)
  const rect = [(inverse ? rx : x) * sx, (inverse ? ry : y) * sy, sw * sx, sh * sy]
  // A phone's close-up sheet has just 22–32 pixels of height per sign.
  // A second ink pass on the small letterforms keeps hairlines visible
  // through mipmapping, without a larger texture or a second material.
  const reinforce = mobile && mark.ink && w < 240 && h <= 54
  if (mark.ink && shopContrast(mark.ink, base) < 78) {
    if (!stencil) {
      const c = document.createElement('canvas')
      c.width = 344
      c.height = 80
      stencil = c.getContext('2d')
    }
    stencil.clearRect(0, 0, sw, sh)
    stencil.drawImage(source.image, ...rect, 0, 0, sw, sh)
    stencil.globalCompositeOperation = 'source-in'
    stencil.fillStyle = ink && shopContrast(ink, base) >= 78 ? ink : dark(base) ? '#fffbea' : '#191a20'
    stencil.fillRect(0, 0, sw, sh)
    stencil.globalCompositeOperation = 'source-over'
    ctx.drawImage(stencil.canvas, 0, 0, sw, sh, cx - w / 2, cy - h / 2, w, h)
    if (reinforce) ctx.drawImage(stencil.canvas, 0, 0, sw, sh, cx - w / 2, cy - h / 2, w, h)
    return
  }
  // Keep a multicolour logo on its own plaque when the branch paint would
  // obscure it. A missing inverse used to suppress the entire logo.
  if (!mark.ink && rx == null && dark(mark.base) !== dark(base)) {
    ctx.fillStyle = mark.base
    ctx.fillRect(cx - w * 0.54, cy - h * 0.56, w * 1.08, h * 1.12)
  }
  ctx.drawImage(source.image, ...rect, cx - w / 2, cy - h / 2, w, h)
  if (reinforce) ctx.drawImage(source.image, ...rect, cx - w / 2, cy - h / 2, w, h)
}

export function paintMark(shop, ctx, map, base, cx, cy, width, height, aspect = width / height) {
  const mark = resolveMark(shop)
  if (!mark) return
  return whenReady(mark.source, () => {
    // Custom buildings often stretch one rectangle of a shared sheet over
    // a different physical aspect ratio. Compensate before sampling it.
    const sx = width / (aspect * height)
    const k = Math.min(width / (mark.w * sx), height / mark.h)
    ctx.save()
    if (base) {
      ctx.fillStyle = base
      ctx.fillRect(cx - width / 2, cy - height / 2, width, height)
    } else ctx.clearRect(cx - width / 2, cy - height / 2, width, height)
    ctx.beginPath()
    ctx.rect(cx - width / 2, cy - height / 2, width, height)
    ctx.clip()
    stamp(ctx, mark, base || '#000000', cx, cy, mark.w * k * sx, mark.h * k)
    ctx.restore()
    map.needsUpdate = true
  })
}

// Fixed signs use the same async compositor as streamed streets. Keep the
// painted text visible until the real lettering is available.
export function brandLabel(shop, text, board, ink, font, w = 512, h = 128, aspect = w / h) {
  const material = label(text, board, ink, font, w, h)
  const mark = resolveMark(shop)
  if (mark?.symbol) {
    venueSign(material.map, shop, { board, ink, title: text }, 0, 0, w, h, aspect)
  } else if (mark) {
    paintMark(shop, material.map.image.getContext('2d'), material.map, board, w / 2, h / 2, w - 4, h - 4, aspect)
  }
  return material
}

export function logoCard(shop, onDraw) {
  const mark = resolveMark(shop)
  if (!mark) return
  const c = document.createElement('canvas')
  c.width = 152
  c.height = 98
  c.className = 'shopmark'
  const ctx = c.getContext('2d')
  const k = Math.min(135 / mark.w, 80 / mark.h)
  // Keep the business name legible if the device is offline or a request fails.
  ctx.fillStyle = mark.base
  ctx.fillRect(0, 0, 152, 98)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = 'bold 22px Arial'
  ctx.fillStyle = dark(mark.base) ? '#fff9f0' : '#171e25'
  const name = typeof shop === 'string' ? shop : shop[4]
  ctx.fillText(name, 76, 50, 138)
  whenReady(mark.source, () => {
    ctx.fillStyle = mark.base
    ctx.fillRect(0, 0, 152, 98)
    stamp(ctx, mark, mark.base, 76, 49, k * mark.w, k * mark.h)
    onDraw?.(c)
  })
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

// These branches pair the corporate artwork with a local service descriptor.
const extensions = new Map([
  ["Sainsbury's Local", ['Local', 2.55, '400 SIZE Arial']],
  ["Sainsbury's Petrol", ['Petrol', 2.6, '400 SIZE Arial']],
  ['Tesco Express', ['express', 3.6, 'italic SIZE Georgia', '#1666a0']],
  ['M&S Simply Food', ['SIMPLY FOOD', 6.15, '500 SIZE Arial']],
  ['Asda Opticians', ['Opticians', 4.6, '500 SIZE Arial']],
  ['Nisa Local', ['Local', 2.5, 'bold SIZE Arial']],
  ['Mace Express', ['Express', 3.5, 'italic bold SIZE Arial', '#006d78']],
  ['Pizza Hut Delivery', ['Delivery', 3.3, 'bold SIZE Arial']],
])
function placement(mark, shop, height) {
  const ratio = mark.w / mark.h
  const symbol = mark.symbol ?? (ratio < 2.45 && shop[4] !== "Morley's")
  const scale = (8 * 0.659) / (shop[3] ? 0.98 * shop[3] : 2.93)
  const extension = extensions.get(shop[4])
  if (extension) {
    const [title, multiplier, font, color] = extension
    const k = Math.min(height, 451 / (scale * (ratio + multiplier + .31)))
    const w = k * scale * ratio
    const gap = k * scale * .31
    const textWidth = k * scale * multiplier
    return { w, h: k, scale, x: 256 - (gap + textWidth) / 2, extension: { title, font, color, textWidth, gap } }
  }
  // A long operator name needs more room than a square badge. Leave at
  // least half the sign for the branch name, including on narrow shop bays.
  const reserve = Math.min(201, Math.max(103, 49 * ratio))
  const w = Math.min(symbol ? reserve : 446, height * scale * ratio)
  const h = w / (scale * ratio)
  return { w, h, x: symbol ? 24 + w / 2 : 256, symbol, scale }
}

function emblem(mark, base, ink, box) {
  if (!box) return
  return (ctx) => {
    stamp(ctx, mark, base, box.x, 32, box.w, box.h, ink)
    if (box.extension) {
      const { title, font, color, textWidth, gap } = box.extension
      ctx.save()
      ctx.translate(256 + (box.w + gap) / 2, 33)
      ctx.scale(box.scale, 1)
      ctx.font = font.replace('SIZE', box.h * .89 + 'px')
      ctx.fillStyle = color || (dark(base) ? '#fff9ed' : '#273749')
      ctx.fillText(title, 0, 0, textWidth / box.scale)
      ctx.restore()
    }
    ctx.fillStyle = ink
    return box.symbol ? Math.ceil(box.x + box.w / 2 + 4) : 512
  }
}

// Also used by fixed architectural sheets, including Gardner Street. Paint
// over the original label only when the actual artwork is ready.
export function venueSign(map, shop, style, x, y, width, height, aspect = width / height) {
  const mark = resolveMark(shop)
  if (!mark) return
  const row = typeof shop === 'string' ? [0, 0, 0, 0, shop, 'shop'] : shop.slice()
  row[3] = aspect * 0.659 / 0.98
  const box = placement(mark, row, style.detail === 'brass' ? 43 : 51)
  const ink = shopContrast(style.board, style.ink) >= 78
    ? style.ink : dark(style.board) ? '#fff9ef' : '#171e25'
  return whenReady(mark.source, () => {
    const ctx = map.image.getContext('2d')
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(width / 512, height / 64)
    ctx.beginPath()
    ctx.rect(0, 0, 512, 64)
    ctx.clip()
    writeSign(ctx, row, style, style.board, ink, emblem(mark, style.board, ink, box))
    ctx.restore()
    map.needsUpdate = true
  })
}

// One material per district, filled incrementally as drawShop yields. A much
// sharper sheet covers just the close streets. Both are freed with their cells.
export function signPage(count, near = false, defer = false) {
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
  const material = signFinish(map,near,cols,rows)
  material.userData.signs = near ? 'near' : 'district'
  material.userData.floor = true
  let slot = 0
  const waiting = [], distant = []
  // The skyline is streamed much further than readable shop lettering.
  // Let the named board stand until we approach it, or the sheet is already
  // in memory. A map search or a close-up never has to wait for this check.
  function approach(p) {
    const radius = safe ? 135 : mobile ? 171 : 242
    for (let i = distant.length - 1; i >= 0; i--) {
      const { shop, source, load } = distant[i]
      if (!source.image && (shop[0] - p.x) ** 2 + (shop[1] - p.z) ** 2 > radius ** 2) continue
      distant.splice(i, 1)
      load()
    }
  }
  function paint({ id, shop, style, direction = false }) {
    const col = slot % cols,
      row = Math.floor(slot++ / cols)
    const [, , , , name, kind] = shop
    const mark = direction ? undefined : resolveMark(shop)
    const finish = finishes[name]
    if (!style) style = signStudy(shop)
    const box = mark && placement(mark, shop, style?.detail === 'brass' ? 43 : 51)
    const base = style?.board || finish?.[0] || mark?.base || paints[(id * 31 + name.length) % paints.length]
    const ink =
      style?.ink || finish?.[2] || (!dark(base) ? '#282222' : kind === 'pub' ? '#fad18f' : '#fff8e9')
    const trim = style?.paint ?? finish?.[1] ?? parseInt(base.slice(1), 16)
    const draw = (logo) => {
      ctx.save()
      ctx.translate(col * 512, row * 64)
      ctx.beginPath()
      ctx.rect(0, 0, 512, 64)
      ctx.clip()
      writeSign(ctx, shop, style, base, ink, logo)
      ctx.restore()
    }
    if (!mark?.source.image?.complete || !mark.source.image.naturalWidth) draw()
    if (mark) {
      const { source } = mark
      const load = () => {
        const cancel = whenReady(source, () => {
          draw(emblem(mark, base, ink, box))
          map.needsUpdate = true
        })
        if (cancel) waiting.push(cancel)
      }
      if (defer && source.url && !source.image) distant.push({ shop, source, load })
      else load()
    }
    // Reuse the printed region for a perpendicular blade. Its physical
    // dimensions follow the logo, with no extra material or GPU upload.
    let blade
    if (box && mark.source.url && shop[3] && !box.extension) {
      const span = Math.min(498, Math.max(box.w * 1.17, box.scale * 67))
      const u = (col + box.x / 512) / cols
      const half = Math.min(span / 2, box.x - 4) / 512 / cols
      const ratio = (half * 2 * cols * 8) / box.scale
      const width = Math.min(1.12, 0.61 * ratio)
      blade = {
        width, height: Math.max(0.235, width / ratio),
        uv: [u - half, 1 - (row + 0.978) / rows, u + half, 1 - (row + 0.022) / rows],
      }
    }
    const u = (col + 0.62 / w) / cols,
      v = (row + 0.59 / h) / rows
    return { trim, material, blade, uv: [u, 1 - (row + 1 - 0.59 / h) / rows, (col + 1 - 0.62 / w) / cols, 1 - v] }
  }
  function dispose() {
    for (const cancel of waiting) cancel()
    distant.length = waiting.length = 0
    material.dispose()
    map.dispose()
    c.width = c.height = 1
  }
  return { paint, approach, dispose }
}
