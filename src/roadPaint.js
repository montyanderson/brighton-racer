import * as T from 'three'
import { canvas } from './art.js'
import { illuminated } from './illumination.js'
import { kerbPoint } from './kerbPlan.js'

// All stripes, bay outlines and legends use the same texture. The
// horizontal coordinate repeats with distance along a draped ribbon.
const rows = 22
let sheet
function markings() {
  const map = canvas(1024, 128 * rows, (g, w) => {
    const pale = '#dddacd',
      gold = '#e3b447',
      red = '#c75041'
    const strip = (i, colour, centre, width, ratio = 1) => {
      g.fillStyle = colour
      g.fillRect(0, (i + centre - width * 0.5) * 128, w * ratio, width * 128)
    }
    for (const c of [0.29, 0.71]) {
      strip(1, gold, c, 0.207)
      strip(3, red, c, 0.231)
    }
    strip(2, gold, 0.5, 0.386)
    for (const row of [4, 5]) {
      g.strokeStyle = row === 5 ? gold : pale
      g.lineWidth = 17
      g.lineJoin = 'bevel'
      g.beginPath()
      for (let i = 0; i <= 4; i++) g.lineTo(i * w * 0.25, 128 * (row + [0.5, 0.174, 0.5, 0.826, 0.5][i]))
      g.stroke()
    }
    strip(6, pale, 0.5, 0.616, 0.47)
    strip(7, gold, 0.5, 0.678, 0.583)
    strip(8, pale, 0.5, 0.633)
    strip(9, gold, 0.5, 0.638)
    const words = [
      'BUS STOP',
      'LOADING ONLY',
      'TAXIS',
      'DISABLED',
      'SOLO M/C',
      'CAR CLUB',
      'E V',
      'CYCLES',
      'KEEP CLEAR',
      'SCHOOL KEEP CLEAR',
    ]
    for (const [i, txt] of words.entries()) {
      g.save()
      g.translate(512, (10.5 + i) * 128)
      // The right side of a driver's view is the +V edge of the strip.
      g.rotate(Math.PI / 2)
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const chunks = txt === 'SOLO M/C' ? ['SOLO', 'M/C'] : txt.split(' ').reverse()
      g.fillStyle = i === 0 || i === 2 || i === 9 ? gold : pale
      g.font = '900 104px Arial, sans-serif'
      for (let j = 0; j < chunks.length; j++) {
        g.save()
        g.translate(0, ((j - (chunks.length - 1) * 0.5) * 957) / chunks.length)
        g.scale(1, 10.67 / chunks.length)
        g.fillText(chunks[j], 0, 3, 110)
        g.restore()
      }
      g.restore()
    }
    // Opposing cycle symbols for the two-way track on Madeira Drive.
    // The road-tile UVs stretch the motif in the direction of travel.
    g.save()
    g.translate(w * 0.5, 20.5 * 128)
    g.scale(2.19, 1)
    g.strokeStyle = g.fillStyle = pale
    g.lineWidth = 5.34
    g.lineJoin = 'round'
    g.lineCap = 'round'
    for (const s of [-1, 1]) {
      g.save()
      if (s < 0) g.rotate(Math.PI)
      g.translate(0, -31)
      for (const x of [-28, 28]) {
        g.beginPath()
        g.arc(x, 8, 14.8, 0, Math.PI * 2)
        g.stroke()
      }
      g.beginPath()
      for (const [x, y] of [
        [-28, 8],
        [-13, -12],
        [15, -12],
        [0, 8],
        [-28, 8],
        [0, 8],
        [-18, -19],
        [-12, -19],
        [-23, -19],
      ])
        g.lineTo(x, y)
      g.moveTo(28, 8)
      g.lineTo(11, -20)
      g.lineTo(22, -20)
      g.stroke()
      g.beginPath()
      for (const [x, y] of [
        [69, -3],
        [125, -3],
        [125, -13],
        [168, 0],
        [125, 13],
        [125, 3],
        [69, 3],
      ])
        g.lineTo(x, y)
      g.fill()
      g.restore()
    }
    g.restore()
    for (let i = 0; i < 7; i++) {
      g.fillStyle = pale
      g.fillRect(41 + i * 141, 21 * 128 + 22, 74, 84)
    }
    // Small chip marks and variation in the thermoplastic.
    let seed = 51863
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    g.globalCompositeOperation = 'source-atop'
    for (let j = 0; j < 30000; j++) {
      g.fillStyle = j % 4 ? 'rgba(66,53,42,.237)' : 'rgba(55,55,55,.46)'
      g.fillRect(rand() * w, rand() * 128 * rows, 1 + rand() * 8, 1 + rand() * 2.5)
    }
  })
  map.flipY = false
  map.wrapS = T.RepeatWrapping
  const paint = illuminated(
    new T.MeshLambertMaterial({
      map,
      alphaTest: 0.374,
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  )
  paint.userData.floor = true
  return paint
}
export function roadInk() {
  return (sheet ??= markings())
}
export function stripeUV(row, t) {
  return (row + 0.5 + t) / rows
}

const labels = { 7: 13, 8: 11, 9: 12, 10: 10, 11: 14, 12: 15, 13: 16, 14: 17, 15: 18, 16: 18 }
export function markStreet(surf, f, core) {
  sheet ??= markings()
  const { x, z, c, s, edge, kind, len, side } = f
  const west = -len * 0.5,
    east = len * 0.5
  const y = core ? 0.021 : 0.116
  function print(row, start, end, inset, w, repeat = end - start, h = y) {
    const p = (u, v) => kerbPoint(f, u, inset + v * w)
    const uv = (X, Z) => [
      ((X - x) * c + (Z - z) * s - start) / repeat,
      (row + 0.5 + ((Z - z) * c - (X - x) * s + edge - inset) / w) / rows,
    ]
    surf.flat(sheet, [p(start, -0.5), p(end, -0.5), p(end, 0.5), p(start, 0.5)], h, 1, [], true, uv)
  }
  if (kind <= 3) {
    print(kind, west - 0.027, east + 0.027, kind === 2 ? 0.211 : 0.304, kind === 2 ? 0.214 : 0.423, 4)
    return
  }
  if (kind <= 5) {
    print(kind, west, east, 0.557, 0.812, len / Math.max(1, Math.round(len / 6.7)))
    if (kind === 5 && len > 11) print(19, -5, 5, 1.913, 1.815)
    return
  }
  const clearway = kind === 10 || kind === 9
  const bay = clearway ? Math.min(edge - 0.364, 2.79) : Math.min(edge - 0.41, 2.068)
  const cap = clearway ? 9 : 8
  if (bay < 1.53) return
  if (clearway) print(9, west, east, 0.235, 0.339, 4)
  const repeat = clearway ? 1.79 : 2.057
  print(clearway ? 7 : 6, west, east, bay, 0.179, repeat)
  const endBar = (u) => print(cap, u - 0.068, u + 0.068, (bay + 0.164) * 0.5, (bay - 0.15) / 0.67)
  if (!(side > 0 ? f.end : f.start)) endBar(west + 0.078)
  if (!(side > 0 ? f.start : f.end)) endBar(east - 0.078)
  const legend = labels[kind]
  if (!legend || len < 3.55) return
  const width = Math.min(2.098, bay - 0.244)
  const half = Math.min((len - 0.61) * 0.5, kind === 10 ? 3.732 : kind === 7 ? 1.873 : 2.411)
  print(legend, -half, half, bay * 0.55, width)
}
