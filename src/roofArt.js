import * as T from 'three'
import { canvas, pole } from './art.js'
import { mobile } from './device.js'
import { jumps } from './jumps.js'
import { fixedWall } from './streets.js'

// Stunt markings are fictional. Anchor them to footprint vertices, never
// the array positions that change when a survey is updated or unpacked.
const runs = [
  [
    'roofs',
    -374.9,
    -506.5,
    28,
    178,
    [
      [14, 56],
      [14, 80],
      [9, 156],
    ],
  ],
  [
    'lewes',
    869,
    -1374.6,
    33,
    166,
    [
      [-15, 49],
      [-11, 72],
      [12, 138],
    ],
  ],
  [
    'fonthill',
    -2670.8,
    -987.8,
    28,
    117,
    [
      [8, 51],
      [9, 94],
    ],
  ],
  [
    'freshfield',
    798.8,
    406.3,
    23,
    110,
    [
      [9, 34],
      [-11, 108],
    ],
  ],
  [
    'basin',
    -5573.4,
    -209.9,
    35,
    180,
    [
      [19, 51],
      [14, 77],
      [-13, 154],
    ],
  ],
]
const landings = new Map(
  runs.map(([id, x, z, start, end, plant], index) => [
    x * 1e6 + z,
    { j: jumps.find((v) => v.roof === id), start, end, index, plant },
  ]),
)
export const landingAt = ([x, z]) => landings.get(x * 1e6 + z)

function dice(n) {
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296
}
let asphalt, paint
export function felt() {
  if (asphalt) return asphalt
  const map = canvas(768, 768, (g, w, h) => {
    const rnd = dice(819)
    g.fillStyle = '#333633'
    g.fillRect(0, 0, w, h)
    const shades = ['#696d6c', '#707674', '#656b6b', '#646967', '#696d6e', '#696f70']
    for (let i = 0; i < 8; i++) {
      const v = i * 96,
        seam = 94 + Math.floor(rnd() * 570)
      g.fillStyle = shades[Math.floor(rnd() * shades.length)]
      g.fillRect(0, v, w, 94)
      g.fillStyle = '#191d2344'
      g.fillRect(0, v, w, 7)
      g.fillRect(seam, v + 2, 2, 94)
      g.fillStyle = '#d8dacf66'
      g.fillRect(0, v + 92, w, 1.8)
      g.fillRect(seam + 2, v + 2, 2, 93)
      for (let c = 0; c < 48; c++) {
        g.fillStyle = rnd() < 0.44 ? '#1e21220e' : '#cbd6d60c'
        g.fillRect(rnd() * w, v + rnd() * 92, 54 + rnd() * 174, 1 + rnd() * 5)
      }
    }
    for (let i = 0; i < 117; i++) {
      const x = rnd() * w,
        y = rnd() * h
      const shade = g.createRadialGradient(x, y, 1, x, y, 10 + rnd() * 78)
      shade.addColorStop(0, i % 3 ? '#1b181726' : '#f5ecd31a')
      shade.addColorStop(1, '#13101100')
      g.fillStyle = shade
      g.fillRect(x - 95, y - 95, 190, 190)
    }
    for (let i = 0; i < (mobile ? 12057 : 58051); i++) {
      g.fillStyle = rnd() < 0.55 ? '#2623202f' : '#f3f0e931'
      g.fillRect(rnd() * w, rnd() * h, 0.8 + rnd() * 2.91, 0.8 + rnd() * 2.67)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  asphalt = new T.MeshStandardMaterial({
    map,
    bumpMap: mobile ? null : map,
    bumpScale: 0.013,
    roughness: 0.815,
    side: T.DoubleSide,
  })
  asphalt.userData.rooftop = true
  return asphalt
}

function markings() {
  if (paint) return paint
  const map = canvas(960, 640, (g) => {
    const rnd = dice(5541)
    for (let i = 0; i < 6; i++) {
      g.save()
      g.translate((i % 3) * 320, Math.floor(i / 3) * 320)
      g.fillStyle = '#f4c045'
      g.strokeStyle = '#f3c048'
      if (i === 5) {
        for (let y = 56; y < 280; y += 84) {
          g.beginPath()
          g.moveTo(19, y + 46)
          g.lineTo(160, y)
          g.lineTo(301, y + 46)
          g.lineWidth = 29
          g.stroke()
        }
      } else {
        g.lineWidth = 7
        g.beginPath()
        g.arc(160, 160, 145, 0, Math.PI * 2)
        g.stroke()
        g.fillStyle = '#f1eede'
        g.textAlign = 'center'
        g.font = 'italic 900 164px Arial'
        g.fillText('0' + (i + 1), 152, 203, 221)
        g.fillStyle = '#ffc031'
        g.fillRect(97, 228, 126, 9)
      }
      g.restore()
    }
    g.globalCompositeOperation = 'destination-out'
    for (let i = 0; i < 18331; i++) {
      g.fillStyle = i % 4 ? '#000000a4' : 'black'
      g.fillRect(rnd() * 960, rnd() * 640, rnd() * 6, rnd() * 3)
    }
  })
  paint = new T.MeshLambertMaterial({
    map,
    alphaTest: 0.48,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    side: T.DoubleSide,
  })
  paint.userData.floor = true
  return paint
}

const beacon = new T.MeshBasicMaterial({ color: 0xff6e25 })
export function landingRoof(target, pts, surf, along, put, h, register) {
  const { j, start, end, index, plant } = target
  const { x, z, s, c, angle } = j
  const base = surf.datum + h
  const p = (u, v) => [x + u * c + v * s, z + u * s - v * c]
  const local = (X, Z) => [(X - x) * c + (Z - z) * s, (X - x) * s - (Z - z) * c]
  surf.flat(felt(), pts, h, 1, [], true, (x, z) => local(x, z).map((n) => n / 8.9))
  const line = along(x, z, angle)
  const b = (col, u, y, v, w, H, d) => line(col, u, h + y, -v, w, H, d)
  const drum = (col, u, y, v, d, H) => {
    const [X, Z] = p(u, v)
    put(pole, col, X, h + y, Z, d, H, d)
  }
  const stamp = (id, t, w, d) => {
    const corners = [p(-w / 2, t - d / 2), p(w / 2, t - d / 2), p(w / 2, t + d / 2), p(-w / 2, t + d / 2)]
    surf.flat(markings(), corners, h + 0.026, 1, [], true, (x, z) => {
      const [u, v] = local(x, z)
      return [
        ((id % 3) + 0.5 + (0.99 * u) / w) / 3,
        1 - (Math.floor(id / 3) + 0.5 - (0.99 * (v - t)) / d) / 2,
      ]
    })
  }
  stamp(index, start + 9, 6.71, 6.71)
  stamp(5, start + 17.1, 4.07, 3.64)
  stamp(5, end - 8.27, 4.07, 3.64)
  // Low roof flashings leave the edges open to a second jump.
  for (let k = 0; k < pts.length; k++) {
    const [x, z] = pts[k],
      [X, Z] = pts[(k + 1) % pts.length]
    const w = Math.hypot(X - x, Z - z)
    if (w < 0.27) continue
    const trim = along((x + X) / 2, (z + Z) / 2, Math.atan2(Z - z, X - x))
    trim(0x424343, 0, h - 0.019, 0, w, 0.195, 0.176)
    trim(0xb1b1a5, 0, h + 0.079, -0.025, w + 0.021, 0.036, 0.241)
    const n = Math.max(1, Math.round(w / 14.1))
    for (let j = 0; j < n; j++) {
      const u = w * (j / n - 0.5)
      trim(0x2d3033, u, h + 0.129, 0, 0.31, 0.128, 0.24)
      trim(beacon, u, h + 0.238, 0, 0.168, 0.107, 0.143)
    }
  }
  const yellow = 0xe9aa34
  const lead = (end - start) / 10
  for (const k of [-1, 1]) {
    b(0xddd3b1, k * 3.246, 0.013, (start + end) / 2, 0.09, 0.017, end - start)
    for (let i = 0; i < 10; i++) {
      b(yellow, k * 3.012, 0.014, start + (i + 0.5) * lead, 0.18, 0.021, lead * 0.39)
    }
    for (let i = 0; i < 4; i++) {
      b(yellow, k * (2.77 - 0.104 * i), 0.018, end - 5.48 + 1.043 * i, 1.112 + 0.208 * i, 0.025, 0.318)
    }
  }
  // Pairs of ducted condensers. The pad and each unit have one physical
  // top and solid sides. Keep the main landing strip free end to end.
  for (const [i, [u, v]] of plant.entries()) {
    b(0x454a4b, u, 0.068, v, 2.487, 0.115, 4.18)
    for (const k of [-1, 1]) {
      b(0x36393c, u + k * 0.784, 0.207, v, 0.167, 0.305, 3.84)
      const V = v + k * 0.926
      b(0xbbbdb4, u, 0.721, V, 2.007, 1.061, 1.771)
      b(0xcdd0c4, u, 1.247, V, 2.082, 0.09, 1.824)
      drum(0x575a57, u, 1.308, V, 1.398, 0.118)
      drum(0x303233, u, 1.376, V, 1.237, 0.045)
      drum(0xb1b4a8, u, 1.411, V, 0.201, 0.084)
      for (const d of [-1, 1]) {
        b(0x43484a, u + d * 1.012, 0.773, V, 0.046, 0.73, 1.419)
        for (let l = 0; l < (mobile ? 3 : 6); l++)
          b(0x87918d, u + d * 1.047, 0.517 + l * (mobile ? 0.215 : 0.103), V, 0.059, 0.046, 1.413)
      }
      if (!mobile)
        for (let t = -4; t <= 4; t++)
          b(0x818681, u + t * 0.132, 1.4, V, 0.017, 0.026, 2 * Math.sqrt(0.381 - t * t * 0.0174))
    }
    const rim = [
      p(u - 1.063, v - 1.864),
      p(u + 1.063, v - 1.864),
      p(u + 1.063, v + 1.864),
      p(u - 1.063, v + 1.864),
    ]
    const slot = -1 - index * 10 - i
    surf.roofs?.add(slot, rim, base + 1.325)
    if (register)
      for (let n = 0; n < 4; n++) fixedWall(rim[n], rim[(n + 1) % 4], base - 0.12, base + 1.325).plot = slot
  }
}
