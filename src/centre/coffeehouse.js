import * as T from 'three'
import { canvas } from '../art.js'
import { mobile, safe } from '../device.js'
import { edge, doorway } from './plan.js'
import { frame, threshold, stacks } from './frame.js'
import { pendant, dining } from './cafe.js'

const black = 0x19191f,
  slate = 0x444049,
  brass = 0xaf8f61
const pediment = new T.ExtrudeGeometry(
  new T.Shape([new T.Vector2(-0.5, 0), new T.Vector2(0.5, 0), new T.Vector2(0, 1)]),
  { depth: 1, bevelEnabled: false },
)
let paint
// One continuous pattern across the left and right elevations, including
// the piers between the two projecting window boxes.
function mural() {
  if (paint) return paint
  const hues = [
    '#191922',
    '#4e505c',
    '#9dcbd9',
    '#e32a6d',
    '#fb9826',
    '#fee225',
    '#12add1',
    '#814b9f',
    '#76b558',
    '#db869d',
    '#cf3522',
    '#6a85af',
  ]
  const strokes = [
    '000000000000',
    '000000000000',
    '5005b0030090',
    '31004527604a',
    'a600290a0026',
    '57006a308957',
    '4505b6324396',
    '6b4210930754',
    '20280b634028',
    '41541b936058',
  ]
  const map = canvas(672, 560, (g) => {
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 10; j++) {
        const x = i * 56,
          y = j * 56
        g.fillStyle = hues[parseInt(strokes[j][i], 16)]
        g.fillRect(x, y, 56.3, 56.3)
        g.fillStyle = hues[parseInt(strokes[Math.max(0, j - 1)][(i + 1) % 12], 16)]
        g.beginPath()
        g.moveTo(x + 56, y)
        g.lineTo(x + 56, y + 56)
        g.lineTo(x, y + 56)
        g.fill()
      }
    let k = 47
    for (let i = 0; i < 12500; i++) {
      k = (Math.imul(k, 1664525) + 1013904223) >>> 0
      g.fillStyle = k & 1 ? '#ffffff13' : '#13161f1e'
      g.fillRect((k >>> 15) % 672, k % 560, 1 + (k % 4), 1.14)
    }
  })
  paint = new T.MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.135 })
  return paint
}

function gable(f, x, width, right) {
  const { b, glass, context, plan } = f
  const [X, Z] = f.p(x, -10)
  const eave = 9.18,
    rise = 2.42
  context.put(pediment, black, X, eave - 0.04, Z, width, rise, 10.08, -plan.a)
  const run = width / 2,
    span = Math.hypot(run, rise)
  for (const k of [-1, 1]) {
    const u = x + k * run * 0.5,
      angle = -k * Math.atan2(rise, run)
    b(slate, u, eave + rise * 0.5, -4.95, span + 0.134, 0.146, 10.49, angle)
    b(black, u, eave + rise * 0.5, 0.269, span + 0.24, 0.208, 0.2, angle)
    b(0x45434a, u, eave + rise * 0.5 + 0.066, 0.363, span + 0.242, 0.042, 0.075, angle)
    if (!safe)
      for (let t = 1; t < 14; t++) {
        const q = t / 14
        b(0x393a44, x + k * q * run, eave + (1 - q) * rise + 0.097, -4.95, 0.051, 0.041, 10.3, angle)
      }
  }
  b(0x78493b, x, eave + rise + 0.09, -4.97, 0.145, 0.145, 10.57)
  b(black, x, eave + rise + 0.067, 0.245, 0.122, 0.51, 0.167)
  b(0x723e2e, x + 0.13, 11.49, right ? -1.4 : -7.24, 0.79, 1.925, 0.967)
  b(0x562e27, x + 0.13, 12.328, right ? -1.4 : -7.24, 0.944, 0.19, 1.107)
  for (const k of [-1, 1])
    for (const z of [-0.205, 0.205]) {
      const v = (right ? -1.4 : -7.24) + z
      f.rod(0x724638, x + 0.13 + k * 0.183, 12.625, v, 0.249, 0.411, 0.249)
      f.rod(0x452f2e, x + 0.13 + k * 0.183, 12.817, v, 0.272, 0.086, 0.272)
    }
  // Deep, dark bays with a six-light fan above each sash.
  b(black, x, 6.612, 0.211, 3.268, 5.373, 0.565)
  const strips = [3.966, 6.416, 7.393, 9.221]
  for (const y of strips) {
    b(black, x, y, 0.331, 3.466, 0.136, 0.661)
    b(0x595154, x, y + 0.051, 0.625, 3.452, 0.034, 0.098)
  }
  for (const [y, h] of [
    [4.06, 2.26],
    [7.468, 1.666],
  ]) {
    for (let i = -1; i <= 1; i++) {
      const u = x + i * 1.029
      b(0x53616a, u, y + h * 0.5, 0.487, 0.986, h, 0.046)
      glass(u, y, 0.526, 0.956, h)
      b(0x939798, u, y + h * 0.792, 0.511, 0.971, h * 0.383, 0.041)
      b(black, u, y + h * 0.59, 0.584, 1.048, 0.104, 0.131)
      if (!safe) {
        for (const j of [-1, 1]) b(0x302c31, u + 0.153 * j, y + h * 0.8, 0.569, 0.033, h * 0.41, 0.052)
        for (const j of [1, 2]) b(0x302c31, u, y + h * (0.59 + 0.137 * j), 0.564, 0.965, 0.033, 0.062)
      }
    }
    for (const k of [-1.5, -0.5, 0.5, 1.5]) b(black, x + k * 1.029, y + h / 2, 0.564, 0.102, h + 0.14, 0.173)
    for (const k of [-1, 1]) {
      b(0x555158, x + k * 1.628, y + h * 0.5, 0.247, 0.062, h, 0.395)
      b(black, x + k * 1.646, y + h * 0.59, 0.248, 0.091, 0.096, 0.431)
    }
  }
  // The painted spandrels have just one dart of colour per bay.
  const u = right ? x - 1.07 : x + 0.97
  context.surf.quad(
    mural(),
    ...f.p(u - 0.507, 0.505),
    ...f.p(u + 0.507, 0.505),
    6.501,
    0.819,
    right ? 7.01 / 12 : 3.01 / 12,
    0.702,
    right ? 7.99 / 12 : 3.99 / 12,
    0.798,
  )
}

function street(f) {
  const { b, plan, context, sign, base, glass, p } = f
  const w = plan.width
  const strip = (l, r, y, h) => {
    const v = (l + r) / 2
    b(black, v, y + h / 2, -0.161, r - l, h, 0.322)
    context.surf.quad(mural(), ...p(l, 0.006), ...p(r, 0.006), y, h, l / w, y / 9.19, r / w, (y + h) / 9.19)
  }
  const [l, r] = doorway(plan)
  strip(0, w, 2.94, 6.28)
  threshold(f, 2.94, black)
  let last = 0
  for (const [a, end] of [
    [0.694, 1.258],
    [2.06, 3.49],
    [4.26, 4.896],
    [6.24, 6.916],
    [l - 0.092, r + 0.092],
    [10.134, 10.79],
  ]) {
    strip(last, a, -0.42, 3.36)
    last = end
    if (a < l && end > r) continue
    const x = (a + end) / 2
    strip(a, end, -0.42, 1.52)
    b(black, x, 1.045, -0.083, end - a + 0.15, 0.132, 0.404)
    for (const j of [-1, 1]) b(black, x + j * ((end - a) / 2 - 0.047), 2.004, -0.136, 0.103, 1.86, 0.352)
    b(black, x, 2.438, -0.079, end - a, 0.112, 0.298)
    glass(x, 1.094, -0.116, end - a, 1.873)
  }
  strip(last, w, -0.42, 3.36)
  b(0x242226, w * 0.5, 3.925, 0.118, w + 0.021, 0.106, 0.31)
  for (const u of [0.122, 5.472, w - 0.08]) f.rod(black, u, 5.052, 0.069, 0.116, 9.374, 0.116)
  for (const [u, company, right, width] of [
    [2.736, 'venue', false, 5.47],
    [8.333, 'presuming', true, w - 5.47],
  ]) {
    gable(f, u, width, right)
    b(0x15151b, u, 3.502, 0.094, 3.179, 0.448, 0.249)
    sign(company, u, 3.303, 0.227, 3.061, 0.39)
    b(0x302c3a, u, 3.213, 0.061, 3.249, 0.086, 0.307)
  }
  // Low table bolted outside the serving windows. Leave the right-hand
  // end free all the way to the kerb, including the collision segments.
  for (const x of [1.51, 3.31, 5.11, 6.91]) {
    const y = base(x, 1.792)
    b(0x594039, x, y + 0.661, 1.73, 0.111, 1.11, 0.166)
    b(black, x, y + 0.224, 1.769, 0.31, 0.159, 0.321)
  }
  b(0x523d37, 4.21, 0.841, 1.723, 5.49, 0.759, 0.113)
  b(0x97795c, 4.21, 1.245, 1.475, 5.61, 0.106, 0.68)
  context.surf.quad(mural(), ...p(1.485, 1.787), ...p(6.929, 1.787), 0.466, 0.733, 0, 0.051, 0.622, 0.192)
  sign('venue', 4.21, 0.666, 1.798, 1.917, 0.306)
  f.solid(4.21, 1.479, 5.509, 0.675, 1.33)
  f.shade(4.21, 1.503, 5.428, 0.779)
  for (const x of [1.961, 3.393, 4.937, 6.51]) {
    f.rod(black, x, 0.49, 0.64, 0.069, 0.777, 0.069)
    f.rod(0x9a7753, x, 0.862, 0.64, 0.401, 0.084, 0.404)
  }
  for (const x of [0.68, 10.319]) {
    const y = base(x, 1.58)
    b(0x593832, x, y + 0.361, 1.58, 0.855, 0.488, 0.879)
    context.surf.quad(
      mural(),
      ...p(x - 0.43, 2.027),
      ...p(x + 0.43, 2.027),
      y + 0.151,
      0.442,
      0.555,
      0.25,
      0.717,
      0.39,
    )
    for (let i = 0; i < 5; i++)
      f.ball(
        i % 2 ? 0x415930 : 0x6f7a34,
        x + 0.256 * Math.sin(i * 1.257),
        y + 0.704,
        1.58 + 0.246 * Math.cos(i * 1.257),
        0.422,
        0.442 + i * 0.097,
        0.434,
      )
    f.solid(x, 1.58, 0.884, 0.91, 1.07)
  }
}

function coffee(f) {
  const { b, art, sign, rod } = f
  const walnut = 0x633e2e
  b(0x332e31, 5.577, 3.153, -5.071, 11.17, 0.258, 10.138)
  for (const u of [1.55, 3.611, 5.672, 7.733, 9.794]) {
    b(0x211e21, u, 2.966, -4.981, 0.221, 0.238, 9.651)
    for (const v of [-1.51, -5.552, -8.54]) pendant(f, u, v, 2.923, 0.36 + ((v + 9) % 2) * 0.086)
  }
  const wood = 0x834c30
  b(walnut, 5.215, 0.653, -4.655, 3.73, 1.226, 1.082)
  b(0x382927, 5.215, 1.29, -4.655, 3.86, 0.119, 1.211)
  f.solid(5.215, -4.655, 3.81, 1.211, 1.36)
  for (const x of [3.813, 4.629, 5.445, 6.261]) {
    b(wood, x, 0.718, -4.092, 0.749, 0.909, 0.064)
    rod(0xc59449, x, 0.478, -3.576, 0.082, 0.832, 0.082)
    rod(0xcd994b, x, 0.202, -3.576, 0.436, 0.115, 0.436)
    rod(0xd2af77, x, 0.916, -3.576, 0.553, 0.094, 0.553)
  }
  f.line(3.553, -3.576, 6.531, -3.576, 1.042)
  b(0xaf1527, 4.481, 1.602, -4.781, 1.078, 0.544, 0.464)
  b(0xc2c8c0, 4.481, 1.891, -4.781, 1.137, 0.064, 0.497)
  for (let j = 0; j < 5; j++) rod(0xf3deb8, 4.08 + j * 0.197, 2.008, -4.762, 0.155, 0.171, 0.155)
  for (const x of [5.283, 6.793]) {
    rod(brass, x, 1.683, -4.543, 0.169, 0.649, 0.169)
    rod(0x443035, x, 2.063, -4.543, 0.075, 0.278, 0.075)
  }
  for (const x of [3.113, 7.217]) {
    b(0xb99b7e, x, 1.562, -5.244, 0.416, 3.016, 0.451)
    b(0x333331, x, 1.406, -4.975, 0.425, 0.792, 0.093)
    f.solid(x, -5.244, 0.462, 0.535, 3.176)
  }
  b(0x1b2623, 5.13, 2.575, -5.194, 3.481, 0.502, 0.128)
  sign('espresso', 5.13, 2.373, -5.121, 3.297, 0.397)
  f.guest(5.377, -5.685, Math.PI, false, true)
  // Books and a low bench sit under the split ceiling at the back.
  stacks(f, 2.399, -9.427, 4.415, { height: 2.46, colour: 0x314333 })
  b(0x672430, 2.978, 0.487, -8.528, 2.78, 0.61, 0.95)
  b(0x8a2a41, 2.978, 0.848, -8.881, 2.78, 0.627, 0.251)
  f.solid(2.978, -8.528, 2.78, 0.95, 1.114)
  rod(black, 3.577, 0.477, -7.537, 0.085, 0.827, 0.085)
  rod(0xbc2538, 3.577, 0.916, -7.537, 0.857, 0.088, 0.857)
  f.solid(3.577, -7.537, 0.815, 0.817, 0.986)
  for (const x of [1.566, 9.718]) {
    dining(f, x, -4.796, false, walnut)
    dining(f, x, -7.138, false, 0xa82c39)
    if (!mobile) f.guest(x - 0.726, -4.796, Math.PI * 0.5, true)
  }
  dining(f, 1.773, -1.561, false, 0x1d6855)
  f.guest(1.065, -1.561, Math.PI / 2, true)
  b(0x79635c, 9.173, 1.489, -9.792, 4.214, 3.213, 0.255)
  f.line(7.092, -9.661, 11.232, -9.661, 3.217)
  b(0x2d2e31, 9.138, 1.388, -9.622, 1.839, 2.667, 0.243)
  b(0x48484b, 9.138, 1.337, -9.478, 1.551, 2.191, 0.108)
  sign('vault', 9.138, 2.415, -9.467, 1.596, 0.284)
  const seal = f.rotate(9.138, -9.308, 0)
  seal.rod(brass, 0, 1.261, 0, 0.555, 0.16, 0.555, 0, Math.PI / 2)
  seal.rod(0x453035, 0, 1.261, 0.069, 0.483, 0.135, 0.483, 0, Math.PI / 2)
  for (let j = 0; j < 4; j++) b(brass, 9.138, 1.261, -9.129, 0.73, 0.039, 0.066, j * Math.PI * 0.25)
  // A small laptop desk and motley notices on the plaster.
  const desk = f.rotate(0.229, -4.607, -Math.PI / 2)
  desk.b(walnut, 0, 0.931, 0.115, 4.027, 0.144, 0.74)
  desk.solid(0, 0.115, 4.027, 0.68, 1.02)
  for (const u of [-1.769, 0, 1.769]) {
    desk.b(walnut, u, 0.51, 0.302, 0.118, 0.877, 0.259)
    desk.b(0x44332a, u, 1.142, -0.012, 0.454, 0.158, 0.056)
    for (const k of [-1, 1]) desk.b(0xa29c89, u + k * 0.13, 1.148, 0.022, 0.119, 0.091, 0.029)
  }
  for (const u of [-1.198, 1.263]) {
    desk.b(0x615e61, u, 1.029, 0.263, 0.396, 0.029, 0.247)
    desk.b(0x2f2b32, u, 1.162, 0.149, 0.396, 0.264, 0.021, 0, -0.189)
    desk.b(0x8eadbc, u, 1.163, 0.163, 0.361, 0.227, 0.017, 0, -0.189)
    desk.rod(0x6a3132, u + 0.312, 1.079, 0.248, 0.115, 0.141, 0.115)
  }
  for (const [x, dir] of [
    [0.226, -1],
    [11.015, 1],
  ]) {
    const wall = f.rotate(x, -4.713, (dir * Math.PI) / 2)
    for (let j = 0; j < 10; j++) {
      const u = (j - 5) * 0.724,
        y = 1.643 + Math.sin(j) * 0.18
      wall.b(0x3b2d29, u, y + 0.362, 0.031, 0.613, 0.762, 0.065)
      flyer(wall, u, y, 0.076, 0.552, 0.71, (j + (dir + 1) * 2) % 6)
    }
  }
  if (!safe)
    for (const j of [-1, 1]) {
      const side = f.rotate(5.564, -2.64, j < 0 ? 0 : Math.PI)
      for (let n = 0; n < 8; n++) {
        const u = (n - 3.5) * 1.214
        const y = 2.47 + 0.041 * Math.cos(n)
        side.b(0x4d3e39, u, 2.909, 0.001, 0.019, 0.413, 0.019)
        flyer(side, u, y, 0.024, 0.183, 0.229, (n + 2) % 6)
      }
    }
  for (const x of [1.721, 5.407, 9.231]) f.floor(art.clay, x, -4.724, 2.715, 2.284, 3.273, 0.165)
}

export function presuming(f, pts) {
  const { plan, context, art } = f
  const north = plan.id === 'bank-wing'
  // Each footprint keeps its own rear return. The shared edge stays open.
  for (const i of north ? [2, 3, 4, 5] : [0, 1, 2, 3]) {
    const A = pts[i],
      B = pts[(i + 1) % pts.length]
    const side = frame(edge(A, B), context)
    const u = side.plan.width / 2
    side.b(0xaf9582, u, 4.398, -0.083, 2 * u + 0.063, 9.625, 0.164)
    side.b(0xd8be99, u, 1.439, -0.189, 2 * u + 0.027, 3.145, 0.08)
    context.block(A, B, 9.259)
  }
  context.surf.flat(context.roof, pts, 9.185, 4.37)
  context.surf.flat(art.ash, pts, 0.161, 3.41)
  if (north) {
    f.b(0xc5ab8e, 2.095, 1.443, -9.937, 4.181, 3.171, 0.154)
    f.line(0.009, -9.94, 4.183, -9.94, 3.14)
    return
  }
  street(f)
  coffee(f)
}

let handbills
function flyer(f, u, y, v, w, h, n) {
  if (!handbills) {
    // Small, original two-colour venue prints share one sheet.
    const map = canvas(504, 432, (g) => {
      const titles = ['VINYL', 'OPEN MIC', 'SOUL', 'COMEDY', 'SKETCH', 'READINGS']
      const paper = ['#ec9844', '#ec476c', '#155963', '#f9d391', '#211d35', '#cee2b5']
      for (let i = 0; i < 6; i++) {
        g.save()
        g.translate((i % 3) * 168, Math.floor(i / 3) * 216)
        const dark = i === 2 || i === 4 ? '#fff0bc' : '#222028'
        g.fillStyle = paper[i]
        g.fillRect(0, 0, 168, 216)
        g.strokeStyle = dark
        g.fillStyle = dark
        g.lineWidth = 3
        g.strokeRect(7, 7, 154, 202)
        g.textAlign = 'center'
        g.font = 'bold 11px Georgia'
        g.fillText('PRESUMING ED’S', 84, 23)
        g.font = i % 2 ? '900 32px Arial' : 'bold 32px Georgia'
        g.fillText(titles[i], 84, 57, 141)
        g.save()
        g.translate(84, 117)
        g.beginPath()
        g.arc(0, 0, 51, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = paper[i]
        for (let j = 0; j < 5 + i * 3; j++) {
          g.rotate((Math.PI * 2) / (5 + i * 3))
          g.fillRect(-2, 16, i % 2 ? 8 : 4, 31)
        }
        g.rotate(0.5)
        g.fillRect(-9, -9, 18, 18)
        g.restore()
        g.font = 'bold 13px Arial'
        g.fillText('B R I G H T O N', 84, 193)
        g.restore()
      }
    })
    handbills = new T.MeshLambertMaterial({
      map,
      emissive: 0xffffff,
      emissiveMap: map,
      emissiveIntensity: 0.3,
    })
  }
  const U = (n % 3) / 3,
    V = (1 - Math.floor(n / 3)) * 0.5
  f.context.surf.quad(
    handbills,
    ...f.p(u - w / 2, v),
    ...f.p(u + w / 2, v),
    y,
    h,
    U + 0.002,
    V + 0.002,
    U + 0.331,
    V + 0.498,
  )
}
