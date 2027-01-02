// Rebuild both hand-drawn sheets locally with node ops/dome-art.mjs.
// All lettering is in this file so that a clean build needs no fonts.
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { sheet, regions, edge } from '../src/dome/cells.js'
const defs = [],
  layers = [],
  [W, H] = sheet
const iter = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
const g = (tx, s) => `<g transform="${tx}">${s}</g>`
const move = (x, y, s, k = 1) => g(`translate(${x} ${y}) scale(${k})`, s)
const p = (d, fill = 'none', stroke = 'none', w = 0) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"/>`
const box = (x, y, w, h, c, ...rest) => p(`M${x} ${y}h${w}v${h}h-${w}Z`, c, ...rest)
const oval = (x, y, rx, ry, c, b = 'none', w = 0) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${b}" stroke-width="${w}"/>`
const paint = (k) => 'url(#' + k + ')'
const spin = (cx, cy, n, d) => iter(n, (j) => g(`rotate(${(360 * j) / n} ${cx} ${cy})`, d))
function grad(k, cs, h = false) {
  defs.push(
    `<linearGradient id="${k}" x2="${h ? 1 : 0}" y2="${h ? 0 : 1}">${iter(cs.length, (i) => `<stop offset="${i / (cs.length - 1)}" stop-color="${cs[i]}"/>`)}</linearGradient>`,
  )
  return paint(k)
}
const gold = grad('gilt', ['#693706', '#ffe69d', '#d89a40', '#ffe29c', '#9e580e'], true)
const buff = grad('buff', ['#887966', '#ae9a78', '#f8efd8', '#ebd8b1', '#c4ae8a', '#6f614b'], true)
const flame = '#f9edcf',
  lime = '#dac5a4',
  lead = '#514537',
  grey = '#a89b88',
  white = '#f6efe3',
  black = '#141217'
const sky = grad('windows', [
  '#545a66',
  '#909ea6',
  '#a9b9bb',
  '#647789',
  '#4d5c6b',
  '#34434b',
  '#665b4a',
  '#252e31',
])
const leaf = grad('leaf', ['#424846', '#9f9c85', '#d7b688', '#987252', '#422f24'])
const sea = grad('verde', ['#497c77', '#8cc7ba', '#d2e8ce', '#6ea99d', '#39827d', '#325b5d'], true)
const wood = grad('mahogany', ['#311416', '#7c3621', '#501e1b', '#7b362a', '#381619'], true)
const tile = grad('carving', ['#82796a', '#f1eadb', '#ded0b9', '#eae0ca', '#9a8b72'])
const rim = (d, k = 1) =>
  p(d, 'none', lead, 10 * k) + p(d, 'none', lime, 7.8 * k) + p(d, 'none', white, 2.66 * k)
function draw(key, body) {
  const [x, y, w, h] = regions[key]
  const clip = 'crop' + key
  defs.push(`<clipPath id="${clip}">${box(0, 0, w, h, 'white')}</clipPath>`)
  layers.push(move(x, y, `<g clip-path="url(#${clip})">${body}</g>`))
}
function mask(key, d, body) {
  defs.push(`<clipPath id="mask${key}">${p(d, 'white')}</clipPath>`)
  return `<g clip-path="url(#mask${key})">${body}</g>`
}
const cap = (cx, y, r, h, n = 7, t = 0.31, o = 0.055) =>
  'M' +
  edge(n, t, o)
    .map(([u, v]) => (cx + u * r).toFixed(2) + ' ' + (y - v * h).toFixed(2))
    .join('L')
function petals(x, y, r, n = 8) {
  return move(
    x,
    y,
    oval(0, 0, 48, 48, grey, lead, 2) +
      spin(0, 0, n, p('M0 -44Q24 -24 1 1Q-22 -17 0 -44Z', buff, lead, 2)) +
      oval(0, 0, 10, 10, tile, lead, 3) +
      oval(-2, -2, 4, 4, white),
    r / 50,
  )
}
function diamond(x, y, r, col = flame) {
  return move(x, y, p('M-9 0L0 -13L9 0L0 13Z', col, lead, 0.9), r / 10)
}
// A cut metal alphabet used on the wall, entrance canopy and banners.
const letters = {
  A: 'M0 10L3.8 0L7.6 10M1.8 6H5.8',
  B: 'M0 10V0H4Q6.7 0 6.7 2.4Q6.7 5 4 5H0H4Q7.1 5 7.1 7.55Q7.1 10 4 10H0',
  C: 'M7.2 1.5C5 -1.2 0 -.9 0 5C0 10.4 4.64 11.7 7.2 8.4',
  D: 'M0 0V10H3C9 10 9 0 3 0Z',
  E: 'M6.9 0H0V10H6.9M0 5H5.6',
  F: 'M6.9 0H0V10M0 5H5.6',
  G: 'M7.3 2C5 -1.3 0 -.8 0 5C0 10.5 4.2 11 7.3 9V5.5H4',
  H: 'M0 0V10M7 0V10M0 5H7',
  I: 'M3.5 0V10',
  J: 'M6.7 0V7C6.7 10.9 .5 10.9 .15 7',
  K: 'M0 0V10M7 0L0 5.8M2.7 3.9L7.55 10',
  L: 'M0 0V10H7',
  M: 'M0 10V0L3.9 6L7.8 0V10',
  N: 'M0 10V0L7 10V0',
  O: 'M3.7 0C-1.23 0 -1.23 10 3.7 10C8.64 10 8.64 0 3.7 0Z',
  P: 'M0 10V0H3.76C7.9 0 7.9 5.6 3.8 5.6H0',
  Q: 'M3.7 0C-1.23 0 -1.23 10 3.7 10C8.64 10 8.64 0 3.7 0ZM4.7 7L8 11',
  R: 'M0 10V0H4C8 0 8 5.4 4 5.4H0M3.6 5.4L7 10',
  S: 'M6.65 1.4C3 -2 0 .6 .25 2.6C.5 5.8 6.65 4.4 6.7 7.28C6.8 10.1 2.4 11.3 0 8.3',
  T: 'M-.3 0H7.3M3.5 0V10',
  U: 'M0 0V6.49C0 11.34 7 11.34 7 6.49V0',
  V: 'M0 0L3.76 10L7.35 0',
  W: 'M0 0L1.83 10L4.11 3L6.34 10L8 0',
  X: 'M0 0L7 10M7 0L0 10',
  Y: 'M0 0L3.54 5L7 0M3.54 5V10',
  Z: 'M0 0H7L0 10H7',
  '&': 'M7.5 10C4.6 8 -1.2 2.3 2.8 .3C6 -1 7 3 3.7 4.8C-3.3 8.3 1.7 11.55 4.4 9.4L7.1 5.9',
}
function words(s, x, y, w, h, col = black, weight = 1.48, tracking = 11.1) {
  const n = s.length,
    dx = w / (n * tracking + 1)
  return iter(n, (i) =>
    !letters[s[i]]
      ? ''
      : g(
          `translate(${x - w * 0.5 + dx * (2 + tracking * i)} ${y}) scale(${dx} ${h / 10})`,
          p(letters[s[i]], 'none', col, weight),
        ),
  )
}
const wording = (s, x, y, w, h, c = black, k = 1.6, t = 11) =>
  words(s, x + 2, y + 3, w, h, '#cbb599', k + 0.09, t) + words(s, x, y, w, h, c, k, t)
const letterD =
  p('M11 11H113 C245 11 245 195 112 195H11V188H45V18H11Z', gold, '#643609', 2) +
  p('M82 18H111C191 18 191 188 111 188H82Z', black) +
  p('M48 18V185M14 14H116Q161 15 181 48', 'none', '#fff5ca', 1.88) +
  words('BRIGHTON DOME', 113, 216, 194, 12, '#fad379', 1.8, 9.6)
draw('monogram', move(10, 9, letterD))
draw('concert', wording('BRIGHTON DOME', 224, 16, 444, 40, '#352620', 1.64, 12))
draw(
  'exchange',
  words('CORN EXCHANGE', 224, 14, 440, 43, lead, 2.28, 10.8) +
    words('CORN EXCHANGE', 222, 12, 440, 43, '#efe6d6', 1.22, 10.8),
)
draw('marque', words('CORN EXCHANGE', 210, 14, 404, 43, '#324870', 2.09))
draw(
  'museum',
  wording('BRIGHTON', 175, 18, 311, 32, black, 1.5, 13.5) +
    wording('MUSEUM &', 175, 84, 315, 32, black, 1.5, 13.5) +
    wording('ART GALLERY', 175, 150, 333, 32, black, 1.61),
)
draw('words', wording('REDROASTER', 210, 13, 409, 38, '#9b6528', 1.76, 12.6))
draw(
  'sign',
  box(0, 0, 871, 88, '#16171e') +
    move(11, 3, letterD, 0.361) +
    words('BRIGHTON DOME', 479, 16, 726, 52, '#e5c182', 1.06, 12.7),
)
draw(
  'copper',
  box(0, 0, 285, 201, sea) +
    iter(9, (j) => box(31.8 * j, 0, 2, 203, '#547f7b') + box(31.8 * j + 2, 0, 2, 203, '#9ac3b5')) +
    iter(5, (j) => box(0, 4 + j * 48, 285, 1, '#436d67')),
)
// Curved glazing bars join the transoms at the spring line.
function tracery(key, rise, n, point, panes = 7) {
  const [, , w, h] = regions[key],
    cx = w / 2,
    r = w * 0.455,
    y = rise + 10
  const arc = cap(cx, y, r, rise, n, point)
  const aperture = arc + `V${h - 4}H${cx - r}Z`
  const lower = iter(7, (i) => p(`M0 ${y + ((h - y) * i) / 7}h${w}`, 'none', lime, 1.8))
  const bars = iter(panes - 1, (i) => {
    const x = cx - r + (2 * r * (i + 1)) / panes
    return (
      rim(`M${x} ${h}V${y}`, 0.58) +
      rim(
        `M${x} ${y}Q${x} ${y - rise * 0.69} ${x + w * 0.712} ${y - rise * 1.13}M${x} ${y}Q${x} ${y - rise * 0.66} ${x - w * 0.712} ${y - rise * 1.1}`,
        0.43,
      )
    )
  })
  const shine = `<g opacity=".22">${p('M-11 322L248 124V174L-11 372ZM10 221L245 29V66L10 274Z', white)}</g>`
  draw(
    key,
    p(aperture, sky) +
      mask(key, aperture, box(0, y + 32, w, 19, leaf) + shine + lower + bars) +
      rim(arc, 0.94) +
      rim(`M${cx - r} ${y}H${cx + r} M${cx - r} ${y}V${h - 4}H${cx + r}V${y}`, 0.835),
  )
}
tracery('tracer', 107, 6, 0.36, 5)
tracery('spear', 137, 8, 0.3, 7)
function casement(x, y, w, h, bars = 2, map = sky) {
  return (
    box(x, y, w, h, map, lead, 5) +
    box(x + 4, y + 3, w - 8, h - 7, 'none', grey, 3) +
    iter(bars, (i) => rim(`M${x} ${y + ((i + 1) * h) / (bars + 1)}h${w}`, 0.37)) +
    rim(`M${x + w * 0.5} ${y}v${h}`, 0.58)
  )
}
draw('sash', casement(4, 4, 121, 382, 6))
function doubleLight(key, round = true) {
  const [, , w, h] = regions[key],
    r = w * 0.471,
    c = w / 2,
    dy = round ? 107 : 12
  const over = cap(c, dy, r, dy * 0.923, 0, 0.236, 0)
  const top = cap(c, dy, r * 0.75, dy * 0.729, 2, 0.019, 0.222)
  const pane = r - 10
  draw(
    key,
    (round
      ? p(over + 'Z', tile) +
        rim(over, 1.21) +
        p(top + 'Z', lead) +
        rim(top, 0.74) +
        petals(c, 31, 9) +
        iter(6, (i) => petals(c - 42 + 16.8 * i, dy - 17, 8)) +
        petals(c - 83, 75, 8) +
        petals(c + 83, 75, 8)
      : '') +
      box(c - r, dy, 2 * r, h - dy - 4, buff, grey, 2) +
      iter(2, (i) => {
        const x = c - r + 5 + i * (r + 1)
        return (
          casement(x, dy + 4, pane, 59, 0, sky) +
          casement(x, dy + 74, pane, h - dy - 87, 2, i && round ? leaf : sky)
        )
      }) +
      rim(`M5 ${dy + 70}H${w - 3}M3 ${dy}H${w - 3}M${c} ${dy}V${h - 3}`, 1.27),
  )
}
doubleLight('book')
doubleLight('register', false)
doubleLight('upper')
const niche = cap(92, 116, 84, 108, 7)
draw(
  'blind',
  p(niche + 'V384H8Z', tile) + rim(niche) + rim('M9 116V383H175V116') + p(niche, 'none', grey, 1.4),
)
draw(
  'office',
  casement(4, 4, 258, 291, 2) +
    rim('M3 141H261 M3 153H261', 1.5) +
    iter(2, (j) => rim(`M${87 + j * 91} 3V295`, 1.36)),
)
function door() {
  const shape = cap(58, 97, 39, 65, 3, 0.15, 0.099) + 'V238H19Z'
  return (
    box(0, 0, 114, 390, wood, lead, 4) +
    p(shape, sky, black, 9) +
    rim(shape, 0.399) +
    box(18, 256, 79, 108, wood, black, 5) +
    box(23, 261, 69, 98, 'none', '#9e5a39', 3) +
    oval(61, 311, 17, 27, wood, '#c17352', 3) +
    box(11, 368, 91, 11, gold) +
    box(96, 220, 9, 56, gold, '#75491c', 1) +
    oval(100, 246, 6, 7, gold)
  )
}
draw('ebony', door() + move(114, 0, door()))
const roseHead = cap(149, 144, 137, 127, 9, 0.279, 0.069)
const jewel = spin(149, 124, 22, move(149, 45, petals(0, 0, 10)))
draw(
  'rose',
  p(roseHead + 'V379H12Z', tile) +
    rim(roseHead, 1.42) +
    oval(149, 124, 72, 72, sky, grey, 11) +
    jewel +
    oval(149, 124, 60, 61, sky, flame, 5) +
    iter(4, (i) => rim(`M${122 + i * 18} 66V182`, 0.4)) +
    iter(7, (i) => petals(38 + i * 37, 237, 18)) +
    rim('M9 263H289', 1.5) +
    iter(18, (i) => diamond(15 + i * 15.8, 281, 6)) +
    p('M9 387H289V296H10Z', lime) +
    iter(5, (i) => petals(40 + i * 54, 337, 22)),
)
const shell = cap(182, 142, 172, 126, 0, 0.337)
const ties = iter(12, (j) => {
  const x = 12 + (341 * j) / 11
  return rim(`M${x} 148Q${x} 71 ${x + 217} 3 M${x} 148Q${x} 71 ${x - 217} 3`, 0.49)
})
const fan = iter(7, (i) =>
  p(
    `M${5 + 24 * i} 308Q${94 + i * 12} ${140 + 22 * i} 182 ${155 + 22 * i}Q${263 - i * 12} ${136 + 22 * i} ${360 - 24 * i} 308Z`,
    gold,
    '#71531a',
    1.5,
  ),
)
draw(
  'grille',
  box(0, 146, 365, 155, black) +
    p(shell + 'Z', sky) +
    mask('ogee', shell + 'Z', ties) +
    rim(shell, 1.436) +
    rim('M0 142H365') +
    fan +
    iter(15, (i) => g(`rotate(${(i - 7) * 9.4} 182 312)`, p('M182 311V154', 'none', '#755821', 1.4))) +
    move(273, 151, letterD, 0.307),
)
draw(
  'petal',
  p('M4 198V56L35 28L54 37L106 1L156 38L177 27L208 56V198Z', buff, lead, 4) +
    p(
      'M106 18Q130 103 106 167Q83 107 106 18M106 190Q3 110 40 59Q105 120 106 190M106 190Q209 110 174 59Q107 120 106 190',
      tile,
      grey,
      2,
    ) +
    rim('M3 193H208', 1),
)
draw(
  'arms',
  oval(103, 100, 83, 98, tile, grey, 4) +
    iter(2, (i) =>
      g(
        i ? 'translate(200 0) scale(-1 1)' : '',
        p(
          'M40 33L49 6L57 35L72 26L64 46Q48 37 52 53Q77 90 53 123Q16 177 54 164Q20 199 14 153Q49 105 27 65L13 78L21 51L7 38Z',
          buff,
          lead,
          3,
        ) +
          oval(38, 45, 4, 4, lead) +
          p('M44 72Q76 78 83 111', 'none', lead, 4),
      ),
    ) +
    p('M58 59H143Q153 128 103 157Q49 131 58 59', tile, lead, 7) +
    iter(2, (j) =>
      move(
        0,
        32 * j,
        p('M64 83Q91 51 137 80Q114 78 90 91Q78 97 64 83Z', buff, lead, 2) + oval(74, 80, 3, 3, lead),
      ),
    ) +
    petals(99, 37, 23) +
    petals(101, 137, 9) +
    iter(5, (i) => petals(54 + 24 * i, 168 + Math.sin(i * 0.767) * 14, 11)),
)
// Ceres in her almond-shaped niche, between the six trumpeters.
const angel =
  p('M8 13Q32 -7 67 13Q54 -5 88 6L117 12Q86 28 66 21Q40 37 8 13', tile, lead, 1.18) +
  oval(95, 6, 8, 9, buff, lead, 1.58) +
  p('M72 11Q93 24 111 16M26 14L60 16M33 20L67 21', 'none', lead, 1.5) +
  p('M96 10L144 39L142 48L113 17Z', lime, lead, 1.46)
const skyArc = cap(204, 247, 199, 241, 0, 0.35) + 'V300H4Z'
const voices = iter(2, (i) =>
  g(
    i ? 'translate(407 0) scale(-1 1)' : '',
    iter(3, (j) => move(2, 124 + 52 * j, angel)),
  ),
)
draw(
  'ceres',
  p(skyArc, '#7090a5') +
    mask('relief', skyArc, voices) +
    rim(skyArc, 1.16) +
    p('M203 34C302 85 295 227 203 295C103 227 110 86 203 34Z', tile, '#846541', 13) +
    iter(2, (i) =>
      g(
        i ? 'translate(406 0) scale(-1 1)' : '',
        iter(14, (j) => move(137 + (j - 6.5) ** 2 * 1.35, 58 + j * 16, diamond(0, 0, 7, gold))),
      ),
    ) +
    p(
      'M193 108L193 91H212V109L223 119L237 152L267 148L269 156L230 166L218 148L222 181Q230 192 210 266L220 272L203 273L199 199L197 273L181 273L193 262Q173 196 186 147L162 134L151 183L145 181L152 119L180 115Z',
      gold,
      lead,
      1.25,
    ) +
    oval(203, 85, 14, 19, gold, '#a17a47', 2) +
    p('M199 89L206 89M213 173L218 197L211 225M189 175L188 209M211 125L214 148', 'none', '#fff3bb', 2.21),
)
draw(
  'folio',
  box(0, 0, 320, 257, wood) +
    box(6, 6, 308, 245, 'none', gold, 4) +
    iter(
      4,
      (j) =>
        iter(
          16,
          (i) =>
            box(
              9 + 19 * i,
              18 + 59 * j - 11 * Math.abs(Math.cos(i)),
              16,
              48 + 12 * Math.abs(Math.cos(i)),
              ['#59382c', '#934232', '#b79155', '#456362', '#343737'][(i * 3 + j) % 5],
              black,
              2,
            ) + box(11 + 19 * i, 43 + 59 * j, 12, 3, gold),
        ) + box(3, 63 + 59 * j, 314, 7, buff),
    ),
)
draw(
  'frame',
  box(0, 0, 215, 257, tile) +
    box(4, 4, 207, 249, 'none', grey, 4) +
    box(24, 23, 167, 212, '#152323', lime, 4) +
    move(45, 58, letterD, 0.58),
)
draw(
  'fret',
  box(0, 0, 326, 251, '#151218') +
    iter(6, (j) =>
      iter(8, (i) => move(21 + 40.6 * i, 22 + 40.74 * j, petals(0, 0, 15) + diamond(0, 0, 4, gold))),
    ) +
    box(4, 3, 318, 245, 'none', gold, 6),
)
draw(
  'seats',
  box(0, 0, 400, 159, '#301318') +
    iter(6, (i) =>
      move(
        66.5 * i,
        0,
        p('M3 159V24Q3 2 33 2Q63 2 63 24V159Z', wood, '#af7253', 2) +
          box(1, 89, 64, 6, gold) +
          box(6, 99, 51, 44, wood, black, 2),
      ),
    ),
)
draw(
  'blinds',
  box(0, 0, 454, 161, wood) +
    iter(35, (i) => box(0, i * 4.62, 454, 1.32, '#db9152')) +
    iter(5, (i) => box(86 * i, 0, 2, 161, lead)),
)
// A clipped branch repeated in several courses along the garden edge.
let seed = 5183
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
function leafPair() {
  const h = 4 + random() * 8,
    w = 1.83 + random() * 3.69
  return (
    p(
      `M0 0Q${w * 2} -4 0 -${h}Q${-w * 2} -5 0 0`,
      ['#679542', '#94ac5a', '#789854', '#59743b', '#427037', '#41632e', '#a8b263'][Math.floor(7 * random())],
    ) + p(`M0 0Q${w * 2} -4 0 -${h}Z`, '#4c762d')
  )
}
draw(
  'laurel',
  iter(33, (i) => {
    const x = 7 + random() * 189,
      y = 14 + random() * 41
    const b = 7 + random() * 21
    return (
      p(`M${x - 23} 83Q${x + 4} 47 ${x} ${y}`, 'none', '#4f602f', 1.52) +
      iter(12, (k) => {
        const r = k / 12
        return move(
          x + random() * b - r * r * 23 - 8,
          y + (83 - y) * r,
          g('rotate(' + (121 * random() - 66) + ')', leafPair()),
        )
      })
    )
  }),
)
const data = Buffer.from(
  `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><defs>${defs.join('')}</defs>${layers.join('')}</svg>`,
)
for (const [width, key] of [
  [W, 'church-street'],
  [784, 'church-street-small'],
]) {
  const file = fileURLToPath(new URL('../src/dome/' + key + '.png', import.meta.url))
  const { size } = await sharp(data, { density: 180 })
    .resize(width)
    .png({ palette: true, quality: 96, effort: 7, dither: 0.39 })
    .toFile(file)
  console.log(key, size)
}
