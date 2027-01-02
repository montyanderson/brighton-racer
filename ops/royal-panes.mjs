// Draw the glazing, cut metal and carved ornament at a consistent scale.
// No photographs or external artwork are packed into the game.
import sharp from 'sharp'
import { sheet, regions, aperture } from '../src/royal/panes.js'
import { fileURLToPath } from 'node:url'

const [w, h] = sheet
const compound = (n, item) => Array.from({ length: n }, (_, i) => item(i)).join('')
const path = (d, fill = 'none', stroke = 'none', width = 0) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const rot = (x, y, ang, s) => `<g transform="rotate(${ang} ${x} ${y})">${s}</g>`
const flower = (x, y, n, item) => compound(n, (i) => rot(x, y, (i * 360) / n, item))
const ellipse = (x, y, rx, ry, fill, stroke = 'none', s = 1) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${s}"/>`
const trim = '#c1b399',
  stone = '#ebdebe',
  sun = '#fff6db',
  dark = '#51453a',
  foil = '#888272'
const bead = (d, k = 1) =>
  path(d, 'none', dark, 10 * k) + path(d, 'none', trim, 7.5 * k) + path(d, 'none', sun, 3 * k)
const paint = (name) => 'url(#' + name + ')'
const defs = []
function gradient(name, cols, horizontal = false) {
  defs.push(
    `<linearGradient id="${name}" x2="${horizontal ? '100%' : '0%'}" y2="${horizontal ? '0%' : '100%'}">${cols.map((v, i) => `<stop offset="${i / (cols.length - 1)}" stop-color="${v}"/>`).join('')}</linearGradient>`,
  )
}
gradient('reflected', [
  '#222424',
  '#253335',
  '#31484c',
  '#556c72',
  '#8599a2',
  '#acaea5',
  '#788782',
  '#44504b',
  '#525554',
  '#3e4b4c',
  '#282e2a',
])
gradient('drawn', ['#6f7066', '#909281', '#aeaf93', '#d6cbb0', '#c3bcae', '#b3b2a3', '#c2c0a9', '#8d917f'])
gradient('teak', ['#311c14', '#5e3927', '#472518', '#714836', '#4c2a20'])
gradient('stone', ['#a89988', '#ebe0c9', '#fff7e5', '#ebddc6', '#b49978'], true)
gradient('petal', ['#a88a6c', '#efe3c6', '#fff3d6', '#e1c99c', '#b58b66'])
gradient('soot', ['#605a4c', '#beb29b', '#e2d8c1', '#ab9887', '#847665'], true)
gradient('column', ['#a6987d', '#fff9e1', '#ddcca8', '#faf4d9', '#b8a689'], true)
gradient('leadLight', ['#243438', '#37494c', '#486779', '#5b757d', '#34414b'])
const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
const clip = (name, d, value) => {
  defs.push(`<clipPath id="${name}">${path(d, '#fff')}</clipPath>`)
  return `<g clip-path="url(#${name})">${value}</g>`
}
const draw = []
function region(key, X, Y, art) {
  const [x, y, w, h] = regions[key]
  draw.push(
    `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${X} ${Y}" preserveAspectRatio="none">${art}</svg>`,
  )
}
function lozenge(w, h, step = 32) {
  let d = ''
  for (let n = -h - step; n < w + h + step; n += step) d += `M${n} 0l${h} ${h}M${n} 0l-${h} ${h}`
  return path(d, 'none', '#242621', 6) + path(d, 'none', '#958870', 3.2) + path(d, 'none', '#c8bc9e', 1.2)
}
function glass(half, wood = false) {
  const extra = wood ? paint('teak') : paint('drawn')
  let panel = ''
  if (wood)
    for (let y of [214, 418])
      for (const x of [29, 110]) {
        panel += bead(`M${x} ${y}h60v${y === 214 ? 171 : 78}h-60z`, 0.73)
      }
  const shine = `<g opacity=".15">${path('M0 315 L200 151 L200 217 L0 386Z M0 260 L200 96 L200 115 L0 275Z', '#e4faff')}</g>`
  return (
    rect(0, 0, 200, 540, paint('reflected')) +
    rect(0, half, 200, 540 - half, extra) +
    compound(22, (i) => path(`M${i * 10} ${half}l-4 323`, 'none', i % 2 ? '#fff3bd' : '#4c504a', 0.7)) +
    panel +
    (!wood ? shine : '')
  )
}
function door(name) {
  const h = name === 'saloon'
  const wood = name === 'entrance'
  const outline = 'M9 546V149Q-3 102 35 91C18 53 70 28 100 7C130 28 182 53 165 91Q203 102 191 149V546Z'
  const oculus = 'M100 22Q134 42 152 80C162 114 137 141 100 154C63 141 38 114 48 80Q66 42 100 22Z'
  const vault = 'M16 198V140Q12 101 57 105Q100 105 100 148Q100 105 143 105Q188 101 184 140V198'
  const middle = h ? 181 : 121
  const bars =
    `M100 ${middle}V548M16 513H184M16 525H184` +
    (wood ? '' : `M16 ${middle + 64}H184M16 ${middle + 172}H184M16 ${middle + 265}H184M20 516H180`)
  const set =
    glass(wood ? 197 : h ? 255 : 160, wood) +
    bead(bars, 0.762) +
    (h
      ? path(oculus, paint('leadLight')) +
        clip('head', oculus, lozenge(200, 176, 58)) +
        bead(oculus, 0.795) +
        bead('M15 196V172Q15 130 57 137Q100 142 100 179Q100 142 143 137Q185 130 185 172V196', 0.874)
      : bead(vault, 0.81) +
        bead('M44 103Q100 109 100 30Q100 109 156 103M100 69V175M29 77Q100 70 171 77', 0.472)) +
    bead('M17 196H183', 0.749) +
    bead('M12 544V142Q1 110 30 97M188 544V142Q199 110 170 97', 0.6) +
    ellipse(88, 355, 4.7, 6.7, '#c39d4e', '#423420', 2) +
    ellipse(112, 355, 4.7, 6.7, '#c39d4e', '#423420', 2)
  region(
    name,
    200,
    555,
    path(outline, '#423d34', '#988163', 15) +
      clip(name, outline, set) +
      bead(outline, 1.07) +
      path('M4 548H196', 'none', '#cfbfa5', 9) +
      path('M15 513H185', 'none', dark, 3),
  )
}
for (const key of ['saloon', 'blind', 'entrance']) door(key)
const sash = 'M10 279V115Q-4 63 43 65Q33 43 108 7Q183 43 173 65Q220 63 206 115V279Z'
region(
  'sash',
  216,
  286,
  path(sash, '#3c403b', dark, 12) +
    clip(
      'sash',
      sash,
      rect(0, 0, 216, 286, paint('reflected')) +
        rect(0, 138, 216, 148, paint('drawn')) +
        bead('M108 15V283 M58 68V280 M158 68V280 M10 131H206 M10 201H206 M10 260H206', 0.69) +
        bead('M11 111Q20 36 108 89Q196 36 205 111 M39 62L104 46L177 62', 0.693),
    ) +
    bead(sash),
)
region(
  'lead',
  434,
  198,
  rect(0, 0, 434, 198, paint('leadLight')) +
    lozenge(434, 198, 72) +
    bead('M0 9H434M0 189H434 M142 0V198M292 0V198', 1.71) +
    bead('M0 99H434', 0.68),
)
const eye = 'M102 6C233 99 223 181 102 255C-19 181 -29 99 102 6Z'
region(
  'jewel',
  204,
  262,
  path(eye, paint('leadLight'), dark, 12) +
    clip('jewel', eye, lozenge(204, 262, 53) + bead('M4 131H200 M102 13V249', 0.689)) +
    bead(eye, 0.86),
)

function weave(width, height, step, twist = 0) {
  const bars = []
  for (let x = -height; x < width + height + step; x += step) {
    for (const s of [-1, 1]) {
      const end = height * s
      bars.push(
        `M${x} 0c${end / 3 + twist * s} ${height / 3} ${(2 * end) / 3 - twist * s} ${(2 * height) / 3} ${end} ${height}`,
      )
    }
  }
  const d = bars.join('')
  return (
    path(d, 'none', '#756451', step * 0.219) +
    path(d, 'none', trim, step * 0.162) +
    path(d, 'none', sun, step * 0.082)
  )
}
const edge = aperture()
  .map(([x, y], i) => `${i ? 'L' : 'M'}${197 + 394 * x} ${396 * y}`)
  .join('')
const lace = edge + ' H396 V0 H-2 V359 Z'
const crossing = weave(394, 388, 58, 58)
const rail = 'M0 0H394M-3 0V364 M397 0V364'
region('lace', 394, 396, clip('arch', lace, crossing) + bead(edge, 1.36) + bead(rail, 2.1))
region('balustrade', 407, 131, weave(407, 131, 65) + bead('M0 9H407M0 120H407', 2.15))
let spikes = ''
for (let i = 0; i < 8; i++) {
  spikes += `<g transform="translate(${i * 60} 0)">${
    path('M0 135L29 12L60 135Z', paint('stone'), '#857761', 3) +
    bead('M29 32V113', 0.439) +
    ellipse(29, 9, 6.21, 6.36, sun, dark) +
    ellipse(29, 96, 9.11, 8, trim, foil) +
    ellipse(29, 96, 4.72, 5.21, sun)
  }</g>`
}
region('finials', 480, 132, spikes + bead('M0 128H480', 1.48))
const feather = `<g transform="translate(15 0) scale(1.75)">${
  path('M51 7Q47 74 7 112Q54 183 52 235Q54 171 97 112Q56 71 51 7Z', paint('stone'), trim, 3) +
  path('M52 211V48Q40 97 23 111Z', paint('petal'), sun, 1.9) +
  bead('M52 39V213', 0.263)
}</g>`
region('leaf', 211, 431, feather)
let crown = ''
for (const [x, y] of [
  [0, 0],
  [-24, 75],
]) {
  for (let j = 0; j < 11; j++) {
    crown += `<g transform="translate(${49 * j + x} ${y})">${path('M0 -4C1 37 4 56 24 103C45 56 48 37 49 -4', paint('column'), trim, 2.6) + path('M24 7V84', 'none', '#fff5da', 2.2)}</g>`
  }
}
region('lotus', 474, 194, crown)
const ribs = `<g transform="translate(-8 0)">${compound(9, (j) => path(`M${j * 23 + 8} 6Q${j * 23 - 5} 206 ${j * 23 + 9} 426`, 'none', '#a6937c', 2.3))}</g>`
region('bulb', 187, 430, rect(0, 0, 187, 430, paint('column')) + ribs + bead('M2 0V430M185 0V430', 0.938))
const detail = `<g transform="translate(2 0)">${
  path('M0 3H197V424H0Z', paint('stone'), trim, 6) +
  path('M23 210L98 11L174 210L98 410Z', paint('soot'), stone, 7) +
  path('M36 210L98 39L160 210L98 378Z', paint('stone'), '#847660', 4.2) +
  flower(98, 210, 6, ellipse(98, 175, 14, 29, paint('petal'), foil, 3)) +
  ellipse(98, 210, 16, 16, stone, trim, 3)
}</g>`
region('square', 201, 430, detail)
const rosette = (x, y, r) =>
  ellipse(x, y, r, r, '#736953', trim, 2) +
  ellipse(x, y, r - 4, r - 4, paint('soot'), sun, 3) +
  flower(x, y, 8, ellipse(x, y - r * 0.47, r * 0.162, r * 0.36, paint('petal'), dark, 1)) +
  ellipse(x, y, r * 0.29, r * 0.29, stone, trim, 3.4)
region('carved', 268, 210, rosette(134, 105, 102))
region(
  'drum',
  600,
  147,
  rect(0, 0, 600, 147, paint('soot')) +
    compound(20, (j) => path(`M${j * 30 + 5} 7v117q15 46 24 0V7Z`, paint('column'), '#938976', 1.25)) +
    bead('M0 9H600M0 127H600', 0.926),
)
const arms =
  path('M41 91H145L134 147L93 168L52 147Z', paint('soot'), dark, 2.7) +
  bead('M93 94V161 M49 125H137', 0.81) +
  [62, 123].map((x) => rosette(x, 109, 13)).join('') +
  flower(93, 46, 4, ellipse(93, 31, 8, 14, paint('petal'), dark, 1)) +
  path('M43 87L22 36L53 60L63 31L92 63L123 31L133 60L165 36L141 87Z', paint('stone'), dark, 2) +
  bead('M43 83H144M39 71H146', 1.04) +
  path(
    'M16 119Q-7 155 45 172L24 185H168L140 172Q193 155 170 119L148 118Q172 158 93 169Q12 158 40 118Z',
    paint('column'),
    dark,
    2,
  )
region('crest', 186, 210, rosette(23, 112, 21) + rosette(163, 112, 21) + arms)
region(
  'gate',
  266,
  147,
  rect(0, 0, 266, 147, paint('petal')) +
    compound(3, (i) => rosette(44 + i * 89, 73, 39)) +
    bead('M0 15H266 M0 131H266', 1.613),
)
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs>${defs.join('')}</defs>${draw.join('')}</svg>`
const data = Buffer.from(svg)
for (const [width, name] of [
  [w, 'fretwork'],
  [660, 'fretwork-small'],
]) {
  const dest = fileURLToPath(new URL('../src/royal/' + name + '.png', import.meta.url))
  const { size } = await sharp(data, { density: 180 })
    .resize(width)
    .png({ palette: true, quality: 94, effort: 7, dither: 0.39 })
    .toFile(dest)
  console.log(name, width, size)
}
