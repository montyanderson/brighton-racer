import * as T from 'three'
import { strip } from './finishes.js'
import { frame } from './frame.js'
import { streetPlan } from './storePlan.js'
import { lettering } from './shopArt.js'

const pictures = new Map()
function material(src) {
  if (!pictures.has(src)) {
    const map = new T.TextureLoader().load(src)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 6
    const panel = new T.MeshLambertMaterial({
      map,
      emissive: 0xffebd6,
      emissiveMap: map,
      emissiveIntensity: 0.69,
    })
    pictures.set(src, panel)
  }
  return pictures.get(src)
}
export function rowKit(shop, surf, along, put) {
  const plan = streetPlan(shop)
  const f = frame(plan, { surf, along, put, art: { strip }, block: () => {}, level: surf.datum })
  const { b, p, glass, art } = f
  const { left, right, mid, width } = plan
  function photo(src, x, y, v, w, h, U = 0, V = 0, R = 1, S = 1) {
    surf.quad(material(src), ...p(x - w / 2, v), ...p(x + w / 2, v), y, h, U, V, R, S)
  }
  // Closed display box with real side returns and a dropped ceiling.
  // On a steep road the base is buried into the hill at the uphill end.
  function room(wall, back, depth = 1.64, ceiling = 2.661) {
    b(wall, mid, ceiling, -depth / 2, width, 0.14, depth + 0.226)
    b(wall, mid, 3.113, -0.084, width, 0.996, 0.304)
    b(0x312729, mid, 0.106, -depth / 2, width, 0.127, depth + 0.276)
    b(back, mid, 1.035, -depth, width, 3.821, 0.151)
    for (const u of [left + 0.035, right - 0.035]) b(wall, u, 1.096, -depth * 0.5, 0.101, 3.94, depth + 0.159)
    for (let i = 0; i < Math.ceil(width / 1.6); i++) {
      const w = width / Math.ceil(width / 1.6)
      b(art.strip, left + w * (i + 0.5), ceiling - 0.098, -depth * 0.54, w * 0.74, 0.058, 0.091)
    }
  }
  function shopWindow(from, to, pieces, tint, low = 0.52, top = 2.518, face = 0.115, coated = false) {
    const u = (from + to) / 2,
      span = to - from
    b(tint, u, (low - 0.98) / 2, face - 0.063, span, low + 0.98, 0.211)
    b(tint, u, low + 0.004, face + 0.036, span, 0.079, 0.181)
    b(tint, u, top, face + 0.022, span, 0.118, 0.154)
    const w = span / pieces
    for (let i = 0; i <= pieces; i++) {
      const x = from + i * w
      b(tint, x, (low + top) / 2, face, i && i !== pieces ? 0.065 : 0.117, top - low, 0.123)
      if (i < pieces) glass(x + w / 2, low + 0.014, face, w - 0.046, top - low - 0.026, coated)
    }
  }
  function jamb(u, w, col, head = 2.547) {
    for (const j of [-1, 1]) {
      const x = u + (j * (w + 0.161)) / 2
      b(col, x, (head - 0.9) / 2, -0.054, 0.207, head + 0.9, 0.363)
      b(col, x, head - 0.055, 0.058, 0.345, 0.129, 0.282)
      b(col, x, 0.304, 0.067, 0.308, 0.48, 0.264)
    }
    b(col, u, head, -0.04, w + 0.357, 0.094, 0.348)
    b(0x817a6e, u, f.base(u, 0.092) + 0.136, 0.085, w, 0.05, 0.339)
  }
  function leaf(u, w, col, y = 0.126, top = 2.482, v = -0.236) {
    b(col, u, y + 0.189, v, w, 0.391, 0.091)
    glass(u, y + 0.277, v, w, top - y - 0.292)
    for (const j of [-1, 1]) b(col, u + (j * (w - 0.074)) / 2, (top + y) / 2, v, 0.079, top - y, 0.107)
    b(col, u, top - 0.047, v, w, 0.109, 0.077)
    b(0xbdb7a6, u + w * 0.326, y + 1.016, v + 0.092, 0.036, 0.418, 0.069)
  }
  // Projecting casement, with deep reveals and a common sill across panes.
  function upper(u, y, w, h, trim, v = 0.31, n = 3, grille = true) {
    b(trim, u, y, -0.033 + v * 0.5, w + 0.196, h + 0.24, v + 0.123)
    b(0x3a454c, u, y, v + 0.069, w, h, 0.082)
    for (let j = 0; j < n; j++) {
      const mid = u + w * ((j + 0.5) / n - 0.5)
      glass(mid, y - h / 2, v + 0.117, w / n - 0.032, h, grille)
      b(j % 2 ? 0x58646f : 0x6b767c, mid, y + h * 0.321, v + 0.109, w / n - 0.03, h * 0.343, 0.011)
    }
    for (let j = 0; j <= n; j++) b(trim, u + w * (j / n - 0.5), y, v + 0.169, 0.073, h + 0.049, 0.093)
    for (const j of [-1, 1]) {
      b(trim, u, y + j * h * 0.5, v + 0.165, w + 0.193, 0.113, 0.142)
      b(0x424952, u + (j * (w + 0.196)) / 2, y, v * 0.489, 0.044, h - 0.066, Math.max(0.024, v - 0.069))
    }
    if (grille) b(trim, u, y + 0.13 * h, v + 0.172, w, 0.071, 0.118)
    b(trim, u, y - h * 0.5 - 0.068, v + 0.15, w + 0.326, 0.133, 0.346)
  }
  function badge(id, x, y, offset, size) {
    b(0x181a1e, x, y + 0.282, offset * 0.5, 0.061, 0.066, offset + 0.556)
    for (const sign of [-1, 1]) {
      const arm = f.rotate(x, offset, (sign * Math.PI) / 2)
      arm.b(0x151616, 0, y, 0, size + 0.044, size + 0.044, 0.083)
      lettering(arm)(id, 0, y - size * 0.5, 0.046, size, size)
    }
  }
  return { ...f, shopWindow, jamb, leaf, room, upper, badge, photo, print: lettering(f) }
}
