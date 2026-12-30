import { motif } from './signMotifs.js'

// Paint at a common logical height. The same drawing is sampled at two
// resolutions. Compensate for the physical width of the fascia, particularly
// where a narrow shop sits next to a full-width department store.
const fonts = {
  d: '850 SIZE "Barlow Condensed", Impact, sans-serif',
  p: 'italic 850 SIZE Barlow, Arial, sans-serif',
  v: 'bold SIZE Georgia, serif',
  b: 'bold SIZE "Arial Rounded MT Bold", Arial, sans-serif',
  h: '900 SIZE Impact, "Arial Black", Arial, sans-serif',
  u: 'bold SIZE Arial, sans-serif',
  m: 'bold SIZE Arial, sans-serif',
  t: 'SIZE Arial, sans-serif',
  l: 'SIZE Arial, sans-serif',
  n: 'SIZE Arial, sans-serif',
  s: 'bold SIZE Georgia, serif',
  f: 'SIZE Georgia, serif',
  o: 'SIZE Georgia, serif',
  g: 'italic SIZE Georgia, serif',
  w: 'italic bold SIZE "Snell Roundhand", "Brush Script MT", Georgia, serif',
}

function print(ctx, name, type, stretch, x, y, width, h) {
  const title = 'hutso'.includes(type) ? name.toUpperCase() : type === 'l' ? name.toLowerCase() : name
  const size = type === 'w' ? h * 1.08 : h
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(stretch, 1)
  ctx.font = (fonts[type] || fonts.n).replace('SIZE', size + 'px')
  if (type === 't' || type === 'o') ctx.letterSpacing = Math.round(0.12 * size) + 'px'
  ctx.fillText(title, 0, 0, width / stretch)
  ctx.restore()
}

function rules(g, detail, ink) {
  if (detail === 'slats') {
    g.fillStyle = 'rgba(26,12,3,.31)'
    for (let j = 1; j < 5; j++) g.fillRect(0, j * 13, 512, 1.5)
  } else if (detail === 'brass' || detail === 'border') {
    g.strokeStyle = detail === 'brass' ? '#caa463' : ink
    g.lineWidth = 1.4
    g.strokeRect(8, 5, 496, 54)
    if (detail === 'brass') {
      for (const x of [13, 499]) for (const y of [10, 54]) g.strokeRect(x - 1, y - 1, 2, 2)
    }
  } else if (detail === 'band') {
    g.globalAlpha = 0.86
    g.fillStyle = ink
    g.fillRect(0, 56, 512, 4)
    g.globalAlpha = 1
  }
}

export function writeSign(g, shop, style, base, ink, drawLogo) {
  const [, , , size, name, kind] = shop
  const width = size ? size * 0.98 : 2.93
  const stretch = Math.max(0.24, Math.min(1.65, (8 * 0.659) / width))
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = base
  g.fillRect(0, 0, 512, 64)
  rules(g, style ? style.detail : kind === 'pub' ? 'brass' : '', ink)
  const shadow = g.createLinearGradient(0, 0, 0, 64)
  shadow.addColorStop(0, 'rgba(14,10,8,.23)')
  shadow.addColorStop(0.22, 'rgba(12,9,7,0)')
  shadow.addColorStop(0.89, 'rgba(20,14,9,0)')
  shadow.addColorStop(1, 'rgba(20,14,9,.13)')
  g.fillStyle = shadow
  g.fillRect(0, 0, 512, 64)
  g.fillStyle = ink
  if (name === 'Souvlaki Greekery') {
    print(g, 'SOUVLAKI', 't', 1, 256, 22, 476, 37)
    g.fillStyle = '#ffc767'
    print(g, 'GREEKERY', 't', 1, 256, 51, 476, 15)
    return
  }
  if (name === 'Greggs') {
    const k = Math.min(1.6, stretch)
    g.fillStyle = '#ffac1f'
    for (let i = 0; i < 4; i++)
      g.fillRect(256 + k * ((i % 2) * 19 - 130), 12 + Math.floor(i / 2) * 19, 15 * k, 15)
    g.fillRect(0, 56, 512, 6)
    g.fillStyle = '#fff'
    print(g, 'GREGGS', 'u', k, 256 + 29 * k, 31, 185 * k, 46)
    return
  }
  if (name === "Sainsbury's Local") {
    const k = Math.min(1.6, stretch)
    g.fillStyle = '#f3732c'
    print(g, 'Sainsbury’s', 'f', k, 256 - 52 * k, 34, 204 * k, 40)
    g.fillStyle = base === '#f5efdf' ? '#384558' : '#fff'
    print(g, 'Local', 'n', k, 256 + 105 * k, 34, 96 * k, 36)
    return
  }
  if (name === 'Tesco Express') {
    g.fillStyle = '#cc262c'
    print(g, 'TESCO', 's', 1, 152, 26, 209, 38)
    g.fillStyle = '#1666a0'
    print(g, 'express', 'g', 1, 376, 36, 209, 37)
    for (let j = 0; j < 5; j++) g.fillRect(79 + j * 30, 48, 24, 4)
    return
  }
  // A wide wordmark is the sign. Narrow emblems sit beside the shop name.
  const reserved =
    drawLogo?.(g, stretch, style?.detail === 'brass' ? 43 : 49) ||
    (style?.detail ? motif(g, style.detail, stretch, ink) : 0)
  if (reserved === 512) return
  const title = style?.title || name.replaceAll('|', ' ')
  const [main, sub] = title.split('|')
  const type = style?.type || (kind === 'pub' ? 's' : kind === 'cafe' ? 'f' : 'u')
  const x = 256 + reserved / 2
  const room = 460 - reserved
  const tilt = style?.detail === 'tilt'
  if (tilt) {
    g.save()
    g.translate(x, 32)
    g.rotate(-0.067)
    g.translate(-x, -32)
  }
  print(g, main, type, stretch, x, sub ? 23 : 34, room, sub ? 31 : type === 'd' ? 51 : type === 'h' ? 46 : 39)
  if (tilt) g.restore()
  if (sub) print(g, sub, 't', stretch, x, 50, room, 14)
}
