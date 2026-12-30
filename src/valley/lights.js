import { canvas, tau } from '../art.js'
import { mobile } from '../device.js'
import { section } from './stonework.js'

// One sheet for the whole building. Shape the actual glass at the arch
// instead of drawing a rectangular decal over the surround.
const cells = {
  aisle: [0, 0, 352, 834],
  belfry: [352, 0, 328, 834],
  door: [680, 0, 353, 570],
  arcade: [680, 570, 353, 264],
  clock: [1033, 0, 503, 503],
  chapel: [1033, 503, 503, 331],
  east: [0, 834, 741, 702],
  porch: [741, 834, 368, 702],
  hall: [1109, 834, 427, 702],
}
const pale = '#c0b299',
  dark = '#554f48'
function line(g, shade, width, x, y, X, Y) {
  g.strokeStyle = shade
  g.lineWidth = width
  g.beginPath()
  g.moveTo(x, y)
  g.lineTo(X, Y)
  g.stroke()
}
function ring(g, x, y, r, width, shade, fill) {
  g.beginPath()
  g.arc(x, y, r, 0, tau)
  if (fill) {
    g.fillStyle = fill
    g.fill()
  }
  if (width) {
    g.strokeStyle = shade
    g.lineWidth = width
    g.stroke()
  }
}
function quatrefoil(g, x, y, w, h) {
  const a = w * 0.24,
    b = h * 0.24
  g.save()
  g.translate(x, y)
  g.scale(a, b)
  for (let i = 0; i < 4; i++) {
    const t = (tau * i) / 4
    ring(g, Math.cos(t) * 0.87, Math.sin(t) * 0.87, 0.89, 0.26, dark, '#1d2a32')
    ring(g, Math.cos(t) * 0.87, Math.sin(t) * 0.87, 0.89, 0.13, pale)
  }
  ring(g, 0, 0, 0.75, 0, null, '#242c2b')
  g.restore()
}
function windowGlass(g, w, h, n, cap, bar, stone) {
  const grad = g.createLinearGradient(0, 0, w * 0.19, h)
  for (const [u, c] of [
    [0, '#14232e'],
    [0.34, '#394758'],
    [0.42, '#3e5258'],
    [0.76, '#273238'],
    [1, '#151922'],
  ])
    grad.addColorStop(u, c)
  g.fillStyle = grad
  g.fillRect(0, 0, w, h)
  const step = Math.ceil(w / (n * 4.5))
  for (let x = -h; x < w + h; x += step) {
    line(g, '#0d1620b5', 1.9, x, 0, x + h * 0.61, h)
    line(g, '#121517c4', 1.9, x, 0, x - h * 0.61, h)
  }
  const slot = w / n
  for (let i = 0; i < n; i++) {
    const dx = i * slot,
      c = dx + slot * 0.5
    const fraction = Math.abs((2 * c) / w - 1)
    const top = h * (0.06 + cap * 0.36 + fraction * fraction * cap * 0.63)
    for (let j = 0; j < 18; j++) {
      g.fillStyle = ['#f2b16823', '#545e931b', '#4b35813e', '#9c482e27', '#b2c4de14', '#6dc9d01a'][
        (j * 19 + 7 * i) % 6
      ]
      g.fillRect(dx + 3, (h * j) / 18, slot - 6, h / 18 - 0.9)
    }
    const stroke = (size, color) => {
      g.lineWidth = size
      g.strokeStyle = color
      g.beginPath()
      g.moveTo(dx, h)
      g.lineTo(dx, top + slot * 0.89)
      g.quadraticCurveTo(dx, top + 0.34 * slot, c, top)
      g.quadraticCurveTo(dx + slot, top + 0.34 * slot, dx + slot, top + slot * 0.89)
      g.lineTo(dx + slot, h)
      g.stroke()
    }
    stroke(slot * 0.143, dark)
    stroke(slot * 0.081, stone)
    const apex = Math.max(slot * 0.19, top - slot * 0.24)
    quatrefoil(g, c, apex, 0.56 * slot, Math.min(0.88 * slot, apex * 1.29))
    if (n >= 5) {
      line(g, stone, slot * 0.06, c, top + slot * 0.43, c, -5)
      line(g, stone, slot * 0.075, dx, -3, dx, top + slot * 0.84)
    }
    if (bar) {
      g.fillStyle = '#101319'
      g.fillRect(dx, bar * h, slot, h * 0.079)
      for (let m = 0; m < 2; m++)
        quatrefoil(g, dx + ((m + 0.5) * slot) / 2, bar * h + h * 0.041, slot * 0.43, h * 0.072)
    }
    for (let j = bar ? 4 : 3; j < 10; j += 2)
      line(g, '#080f18a1', 2, dx, (j * h) / 10, dx + slot, (j * h) / 10)
  }
  if (bar)
    for (const y of [bar, bar + 0.081]) {
      line(g, dark, 10, 0, y * h, w, y * h)
      line(g, stone, 5, 0, y * h - 2, w, y * h - 2)
    }
  const shade = g.createLinearGradient(0, 0, w, 0)
  for (const [k, c] of [
    [0, '#0a090bd1'],
    [0.13, '#1b15101d'],
    [0.79, '#27191000'],
    [1, '#110f1397'],
  ])
    shade.addColorStop(k, c)
  g.fillStyle = shade
  g.fillRect(0, 0, w, h)
}
function dial(g, w) {
  const gold = '#e3be72'
  g.save()
  g.translate(w / 2, w / 2)
  g.scale(w / 500, w / 500)
  ring(g, 0, 0, 253, 0, null, '#1b2029')
  ring(g, 0, 0, 233, 5, gold)
  ring(g, 0, 0, 148, 4, gold)
  ring(g, 0, 0, 136, 2, gold)
  for (let i = 0; i < 60; i++) {
    line(g, gold, i % 5 ? 1.5 : 5, 0, -231, 0, i % 5 ? -223 : -219)
    if (i % 5 === 0) {
      g.font = 'bold 54px Georgia,serif'
      g.textAlign = 'center'
      g.fillStyle = '#f1d18e'
      g.fillText(
        ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i / 5],
        0,
        -164,
        84,
      )
    }
    g.rotate(tau / 60)
  }
  for (const [a, r] of [
    [-0.95, 120],
    [1.18, 202],
  ]) {
    g.save()
    g.rotate(a)
    line(g, '#080c11', 18, 2, 26, 2, -r)
    line(g, gold, 11, 0, 33, 0, -r)
    ring(g, 0, -r * 0.73, 14, 6, gold, '#1b2029')
    g.restore()
  }
  ring(g, 0, 0, 16, 4, '#b0833e', '#f2dca6')
  g.restore()
}
function joinery(g, w, h) {
  const paint = g.createLinearGradient(0, h, w, 0)
  paint.addColorStop(0, '#580d1a')
  paint.addColorStop(0.5, '#b32833')
  paint.addColorStop(1, '#491019')
  g.fillStyle = paint
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 12; i++) {
    const x = (i * w) / 12
    line(g, '#340817b5', 2, x, 0, x, h)
    line(g, '#fb9c7848', 1.6, x + 3, 0, x + 3, h)
  }
  for (let i = 0; i < 6; i++) {
    const x = (i * w) / 6,
      y = 80 + Math.abs(2.5 - i) * 35
    g.beginPath()
    g.moveTo(x + 6, h - 33)
    g.lineTo(x + 6, y)
    g.lineTo(x + w / 12, y - 38)
    g.lineTo(x + w / 6 - 6, y)
    g.lineTo(x + w / 6 - 6, h - 33)
    g.closePath()
    g.strokeStyle = '#470818'
    g.lineWidth = 4.5
    g.stroke()
    g.translate(2, 2)
    g.strokeStyle = '#c75043'
    g.lineWidth = 2
    g.stroke()
    g.translate(-2, -2)
  }
  line(g, '#370615', 8, w / 2, 0, w / 2, h)
  for (const s of [-1, 1]) {
    const x = w / 2 + s * 21
    line(g, '#391d19', 12, x, 0.58 * h, x, 0.68 * h)
    line(g, '#e5b666', 5, x, 0.58 * h, x, 0.68 * h)
    for (const y of [0.25, 0.86])
      line(g, '#211f24', 7, w / 2 + s * w * 0.5, h * y, w / 2 + s * w * 0.31, h * y)
  }
}
export function lightSheet() {
  return canvas(1536, 1536, (g) => {
    for (const [name, [x, y, W, H]] of Object.entries(cells)) {
      const w = W - 8,
        h = H - 8
      g.save()
      g.translate(x + 4, y + 4)
      g.beginPath()
      g.rect(0, 0, w, h)
      g.clip()
      if (name === 'clock') dial(g, w)
      else if (name === 'door') joinery(g, w, h)
      else if (name === 'belfry') {
        g.fillStyle = '#131317'
        g.fillRect(0, 0, w, h)
        for (let i = 0; i < 29; i++) {
          const top = h * (0.225 + i * 0.027)
          g.fillStyle = '#27262a'
          g.fillRect(0, top, w, 14)
          g.fillStyle = '#685e57'
          g.fillRect(0, top, w, 4)
        }
        quatrefoil(g, w * 0.5, h * 0.16, w * 0.375, w * 0.44)
        for (const c of [0.22, 0.78]) quatrefoil(g, w * c, h * 0.21, w * 0.24, w * 0.35)
      } else {
        const [count, peak, rail] = {
          aisle: [3, 0.27, 0.52],
          arcade: [3, 0.17, 0],
          chapel: [4, 0.22, 0],
          east: [11, 0.28, 0.28],
          porch: [3, 0.36, 0],
          hall: [5, 0.22, 0.61],
        }[name]
        windowGlass(g, w, h, count, peak, rail, name === 'east' ? '#937f64' : pale)
      }
      g.restore()
    }
  })
}
export function pane(f, name, u, y, d, w, h, rise, tint = 0xffffff) {
  const [x, z, W, H] = cells[name]
  const uv = (a, b) => [(x + 5 + (W - 10) * a) / 1536, 1 - (z + 5 + (H - 10) * (1 - b)) / 1536]
  const n = rise ? (mobile ? 10 : 18) : 1
  function edge(t) {
    const [p, q] = section(w / 2, h - rise, rise, t)
    return [f.at(u + p, y, d), f.at(u + p, y + q, d), uv(0.5 + p / w, 0), uv(0.5 + p / w, q / h)]
  }
  let a = edge(-1)
  for (let i = 1; i <= n; i++) {
    const b = edge((i * 2) / n - 1)
    const glow = name === 'door' ? 0.036 : name === 'belfry' ? 0.047 : name === 'arcade' ? 0.27 : 0.51
    f.glass.patch([a[0], b[0], b[1], a[1]], tint, [...a[2], ...b[2], ...b[3], ...a[3]], null, glow)
    a = b
  }
}
export function clock(f, u, y, d, r) {
  const [x, z, w] = cells.clock
  const pt = (c, s) => [
    f.at(u + r * c, y + r * s, d),
    [(x + w / 2 + c * (w / 2 - 5)) / 1536, 1 - (z + w / 2 - s * (w / 2 - 5)) / 1536],
  ]
  const middle = pt(0, 0),
    n = mobile ? 18 : 44
  let a = pt(1, 0)
  for (let i = 1; i <= n; i++) {
    const b = pt(Math.cos((i * tau) / n), Math.sin((i * tau) / n))
    f.glass.patch([middle[0], a[0], b[0]], 0xffffff, [...middle[1], ...a[1], ...b[1]], null, 0.86)
    a = b
  }
}
