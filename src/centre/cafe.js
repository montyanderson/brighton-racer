import * as T from 'three'
import { canvas } from '../art.js'
import { mobile, safe } from '../device.js'
import { edge } from './plan.js'
import { frame, threshold } from './frame.js'

const iron = 0x1b2125,
  oak = 0xa6693d,
  stone = 0xe2ddd3,
  gold = 0xf5b853
const canopy = new T.CylinderGeometry(0.04, 0.5, 1, 8, 1, false, Math.PI / 8)
const edgeCloth = new T.CylinderGeometry(0.5, 0.49, 1, 8, 1, true, Math.PI / 8)
export function parasol(f, u, v, size, tint = gold) {
  const { p, rod, plan, base, context } = f
  const [x, z] = p(u, v),
    y = base(u, v)
  rod(0x493829, u, y + 1.51, v, 0.073, 2.73, 0.073)
  rod(0x565659, u, y + 0.197, v, 0.388, 0.129, 0.388)
  context.put(canopy, tint, x, y + 2.65, z, size, 0.73, size, -plan.a)
  context.put(edgeCloth, tint, x, y + 2.2, z, size, 0.212, size, -plan.a)
  f.shade(u, v, size - 0.72, size - 0.72)
}
export function dining(f, u, v, shade = false, chair = 0x563b2e) {
  const { rod, b, solid, base } = f
  const y = base(u, v)
  rod(iron, u, y + 0.55, v, 0.116, 0.793, 0.116)
  rod(iron, u, y + 0.2, v, 0.573, 0.085, 0.573)
  rod(oak, u, y + 0.915, v, 0.89, 0.082, 0.895)
  for (const k of [-1, 1]) {
    const x = u + k * 0.719
    b(chair, x, y + 0.573, v, 0.472, 0.086, 0.53)
    b(chair, x + k * 0.196, y + 0.844, v, 0.067, 0.36, 0.534)
    for (const j of [-1, 1]) {
      b(iron, x, y + 0.352, v + j * 0.207, 0.354, 0.416, 0.049)
      if (!mobile) b(iron, x + k * 0.187, y + 0.805, v + j * 0.207, 0.045, 0.51, 0.052)
    }
  }
  if (!safe) {
    rod(stone, u + 0.207, y + 1.046, v, 0.123, 0.18, 0.123)
    rod(0x761928, u - 0.17, y + 1.124, v + 0.07, 0.113, 0.31, 0.121)
    rod(0x937757, u - 0.17, y + 1.31, v + 0.07, 0.043, 0.098, 0.05)
  }
  solid(u, v, 1.89, 0.817, 1.05)
  if (shade) parasol(f, u, v, shade)
  else f.shade(u, v, 2.1, 1.1)
}
export function pendant(f, u, v, ceiling, drop = 0.54) {
  const { rod, ball, art } = f
  rod(iron, u, ceiling - drop / 2, v, 0.034, drop, 0.034)
  ball(art.strip, u, ceiling - drop, v, 0.25, 0.283, 0.25)
  rod(0x654a2e, u, ceiling - drop + 0.138, v, 0.335, 0.158, 0.335)
}

// Original continuous white line drawings on the upper restaurant panes.
let artwork
function drawings() {
  if (artwork) return artwork
  const map = canvas(1536, 512, (g) => {
    g.strokeStyle = '#fbf5d9'
    g.fillStyle = '#fbf5d9'
    g.lineWidth = 3
    const curve = (x, y, w, h = w) => {
      g.beginPath()
      g.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
      g.stroke()
    }
    const lines = (...pts) => {
      g.beginPath()
      for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1])
      g.stroke()
    }
    // Lamps, pennants and the seafront promenade.
    for (let i = 0; i < 11; i++) {
      const x = i * 164 - 22,
        y = 63 + (i % 3) * 28
      lines(x, 4, x, y, x - 22, y + 25, x + 22, y + 25, x, y)
      curve(x, y + 33, 6)
      lines(x, 5, x + 82, 35, x + 164, 5)
      for (let j = 0; j < 4; j++) lines(x + 16 + j * 36, 17, x + 20 + j * 36, 54, x + 38 + j * 36, 24)
    }
    for (const [x, y, r] of [
      [211, 281, 146],
      [1227, 262, 109],
    ]) {
      curve(x, y, r)
      curve(x, y, r - 14)
      for (let j = 0; j < 7; j++) {
        const a = j * 0.897
        curve(x + 0.668 * r * Math.cos(a), y + 0.668 * r * Math.sin(a), r * 0.097)
        lines(x, y, x + r * Math.cos(a + 0.38), y + r * Math.sin(a + 0.38))
      }
    }
    for (const x of [432, 1020, 1425]) {
      lines(
        x - 36,
        408,
        x - 34,
        301,
        x - 14,
        255,
        x - 14,
        177,
        x + 14,
        177,
        x + 14,
        253,
        x + 34,
        302,
        x + 35,
        408,
        x - 36,
        408,
      )
      lines(x - 34, 316, x + 32, 316, x + 33, 379, x - 32, 379)
      curve(x, 348, 19)
    }
    lines(0, 419, 1536, 419)
    for (let j = 0; j < 10; j++) {
      const x = j * 162 - 37
      lines(x, 511, x, 475, x + 22, 442, x + 89, 442, x + 104, 475, x + 104, 511)
    }
    curve(768, 252, 114)
    curve(768, 252, 102)
    g.textAlign = 'center'
    g.font = 'bold 43px Georgia'
    g.fillText('PIZZA', 768, 245, 180)
    g.fillText('EXPRESS', 768, 291, 179)
  })
  artwork = new T.MeshBasicMaterial({ map, alphaTest: 0.22, side: T.DoubleSide })
  artwork.userData.floor = true
  return artwork
}

export function pizzeria(f, pts) {
  const { plan, context, b, glass, panel, art, sign, line, solid, base } = f
  const w = plan.width
  for (let i = 0; i < pts.length; i++) {
    if (i === 2) continue
    const A = pts[i],
      B = pts[(i + 1) % pts.length],
      site = edge(A, B),
      side = frame(site, context)
    side.panel(art.ceramic, site.width / 2, 0, 0.007, site.width, 8.15, site.width / 4, 3)
    context.block(A, B, 8.21)
  }
  context.surf.flat(context.roof, pts, 8.121, 3.58)
  context.surf.flat(art.paving, pts, 0.153, 4.91)
  threshold(f, 3.119)
  const l = plan.door - plan.gap / 2,
    r = plan.door + plan.gap / 2
  glass(l / 2, 0.083, 0.008, l, 3.08, true)
  glass((r + w) / 2, 0.083, 0.008, w - r, 3.08, true)
  glass(w / 2, 3.18, 0.01, w, 4.84, true)
  panel(drawings(), w / 2, 3.212, 0.095, w, 4.78)
  for (let i = 0; i <= 6; i++) b(iron, (i * w) / 6, 4.04, 0.035, 0.071, 8.1, 0.132)
  for (const i of [1, 3, 7, 9, 11]) b(iron, (i * w) / 12, 1.6, 0, 0.076, 3.21, 0.111)
  for (const y of [0.179, 3.158, 6.19, 8.062]) b(iron, w / 2, y, 0.022, w + 0.156, 0.119, 0.134)
  b(0x22272c, w / 2, 5.98, -2.87, w - 0.16, 4.19, 0.29)
  b(0x524439, w / 2, 3.69, -7.36, w - 0.22, 0.239, 11.45)
  const counter = 0x834124
  b(counter, 7.98, 0.6, -9.78, 9.96, 1.14, 1.44)
  b(0xeadfc8, 7.98, 1.22, -9.78, 10.23, 0.138, 1.59)
  solid(7.98, -9.78, 10.23, 1.6, 1.28)
  for (const j of [-1, 1]) {
    const side = f.rotate(8.153 - j * 7.763, -6.33, (-j * Math.PI) / 2)
    side.panel(art.ash, 0, 0.09, -0.01, 11.77, 3.53, 4, 1)
    for (const t of [-4.19, -1.53, 1.23, 4.22]) {
      side.b(iron, t, 2.13, 0.075, 1.442, 1.43, 0.12)
      side.b(0xeee0c6, t, 2.13, 0.152, 1.329, 1.304, 0.081)
      side.b(0x7b382a, t, 2.13, 0.195, 1.085, 1.117, 0.025, 0.051)
      side.b(art.strip, t, 2.96, 0.231, 0.831, 0.069, 0.213)
    }
  }
  b(stone, 8.13, 1.7, -12.63, 16, 3.96, 0.3)
  for (const u of [5, 10.95]) {
    b(0xb22e1e, u, 1.18, -11.98, 3.46, 2.55, 0.9)
    b(0x2d2320, u, 1.54, -11.47, 2.46, 0.79, 0.29)
    b(art.strip, u, 1.28, -11.31, 2.25, 0.077, 0.032)
  }
  f.guest(6.3, -10.665, Math.PI - 0.05, false, true)
  if (!safe) {
    f.guest(3.431, 2.831, -Math.PI / 2, true)
    f.guest(1.99, 2.831, Math.PI / 2, true)
  }
  if (!mobile) f.guest(9.56, -5.33, Math.PI / 2, true)
  sign('pizza', 7.96, 2.605, -11.48, 3.97, 0.715)
  line(0.34, -11.21, 15.99, -11.21, 2.66)
  line(0.31, -1.87, 0.31, -12.39, 8.23)
  for (const u of [2.15, 4.835, 10.27, 13.77]) {
    for (const v of [-2.05, -5.33]) {
      dining(f, u, v)
      pendant(f, u, v, 3.57, 0.98)
    }
  }
  for (const u of [2.71, 12.98]) {
    dining(f, u, 2.831, 4.47)
    dining(f, u + 1.52, 1.155)
    const y = base(u, 4.82)
    b(iron, u, y + 0.632, 4.824, 3.3, 0.964, 0.091)
    for (const k of [-1, 1]) f.rod(0x989da0, u + 1.678 * k, y + 0.664, 4.81, 0.077, 1.169, 0.078)
    sign('pizza', u, y + 0.537, 4.88, 1.576, 0.24)
    line(u - 1.71, 4.83, u + 1.71, 4.83, 1.18)
  }
}
