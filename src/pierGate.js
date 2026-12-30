// Cast-iron canopy at the foot of the Palace Pier. The clock and two
// flanking pavilions are separate parts of the building above the gates.
import * as T from 'three'
import { canvas, pole, tau } from './art.js'
import { mobile } from './device.js'
import { lantern } from './illumination.js'
import { pierPoint } from './pierPlan.js'
import { deckLevel } from './palacePlan.js'
import {
  porcelain,
  ivory,
  gold,
  night,
  glass,
  light,
  lettering,
  disc,
  ring,
  eight,
  enclose,
} from './pierKit.js'
const enamel = 0x252732,
  zinc = 0xa9ada9,
  rib = 0xcac8be,
  gilt = 0xb0874e

function clockDial() {
  const map = canvas(512, 512, (g) => {
    g.translate(256, 256)
    const fade = g.createRadialGradient(-25, -34, 0, 0, 0, 261)
    fade.addColorStop(0, '#fff9df')
    fade.addColorStop(0.8, '#fdebc6')
    fade.addColorStop(1, '#b7a58d')
    g.fillStyle = fade
    g.fillRect(-256, -256, 512, 512)
    g.fillStyle = g.strokeStyle = '#1e2226'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = 'bold 61px Georgia'
    for (let i = 0; i < 60; i++) {
      const w = i % 5 ? 3 : 7
      g.fillRect(-w / 2, -239, w, i % 5 ? 14 : 20)
      if (!(i % 5))
        g.fillText(['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i / 5], 0, -183)
      g.rotate(tau / 60)
    }
    for (const r of [244, 218, 18]) {
      g.lineWidth = 4
      g.beginPath()
      g.arc(0, 0, r, 0, tau)
      g.stroke()
    }
    for (const [h, len, w] of [
      [-1.06, 143, 13],
      [0.98, 213, 8],
    ]) {
      g.save()
      g.rotate(h)
      g.beginPath()
      g.moveTo(0, -len)
      g.lineTo(w, -len * 0.84)
      g.lineTo(w * 0.46, 44)
      g.lineTo(-w * 0.46, 44)
      g.lineTo(-w, -len * 0.84)
      g.fill()
      g.restore()
    }
    g.beginPath()
    g.arc(0, 0, 10, 0, tau)
    g.fill()
  })
  return new T.MeshBasicMaterial({ map })
}

function clock({ b, front, form, globe }) {
  const x = -0.335,
    z = 1.515
  const dial = clockDial()
  for (const [y, w, h, col] of [
    [5.75, 2.34, 0.62, rib],
    [6.04, 2.39, 0.13, enamel],
    [6.16, 2.19, 0.18, gilt],
    [6.29, 2.14, 0.13, night],
    [8.02, 1.88, 3.47, enamel],
    [9.68, 2.02, 0.149, gilt],
    [9.84, 2.21, 0.2, enamel],
    [9.99, 2.5, 0.112, gold],
    [11.12, 2.36, 2.31, enamel],
    [12.29, 2.55, 0.11, night],
    [12.38, 2.67, 0.1, enamel],
  ])
    b(col, x, y, z, w, h, w)
  for (let i = 0; i < 4; i++) {
    const f = front(x, z, (i * Math.PI) / 2)
    f.b(0x36363b, 0, 8, 0.945, 1.01, 2.65, 0.032)
    for (const side of [-1, 1]) {
      f.b(gilt, 0, 8 + side * 1.46, 0.954, 1.223, 0.075, 0.051)
      for (const t of [0.54, 0.72, 0.9])
        f.b(t === 0.54 ? gold : gilt, side * t, 8.01, 0.955, 0.049, 3.24, 0.055)
      f.b(night, side * 1.114, 11.14, 1.17, 0.122, 2.31, 0.121)
      for (const l of [-1, 1]) f.bulb(side * 0.962, 11.14 + l * 0.938, 1.205, 0.109, gold)
    }
    f.m(ring, night, 0, 11.15, 1.21, 2.066, 2.066, 1.31)
    f.m(disc, dial, 0, 11.15, 1.234, 1.976, 1.976, 1)
  }
  const hip = new T.CylinderGeometry(0.22, 0.7071, 1, 4).rotateY(Math.PI * 0.25)
  form(hip, enamel, x, 12.64, z, 2.63, 0.476, 2.63)
  form(new T.ConeGeometry(0.346, 1.149, 12), night, x, 13.399, z)
  globe(gold, x, 14.043, z, 0.143)
}

const profile = [
  [1, -0.02],
  [1, 0.08],
  [0.863, 0.1],
  [0.74, 0.56],
  [0.601, 0.64],
  [0.586, 0.71],
  [0.606, 0.74],
  [0.529, 0.798],
  [0.43, 1.005],
  [0.262, 1.115],
  [0.075, 1.174],
  [0, 1.22],
]
const lanternRoof = new T.LatheGeometry(
  profile.map((p) => new T.Vector2(...p)),
  8,
).rotateY(Math.PI / 8)
export function pavilion(kit, u, v, width, eaves, rise, colour = porcelain) {
  const { form, beam, post, globe } = kit
  function layer(mat, y, r, h) {
    form(eight, mat, u, y, v, r, h, r)
  }
  layer(0xaba190, eaves - 0.14, width + 0.08, 0.094)
  layer(colour, eaves - 0.05, width + 0.114, 0.155)
  const R = width * 0.5412
  form(lanternRoof, zinc, u, eaves, v, R, rise, R)
  layer(colour, eaves + 0.702 * rise, width * 0.665, 0.123)
  layer(night, eaves - 0.013, width * 1.1, 0.045)
  post(rib, u, eaves + 1.264 * rise, v, 0.072, 0.247 * rise)
  globe(gold, u, eaves + 1.426 * rise, v, 0.091 * rise)
  for (let j = 0; j < 8; j++) {
    const angle = Math.PI * (0.125 + 0.25 * j)
    const at = ([l, y]) => [
      u + l * R * Math.cos(angle),
      eaves + y * rise + 0.028,
      v + l * R * Math.sin(angle),
    ]
    for (const idx of [2, 3, 7, 8, 9, 10]) beam(colour, at(profile[idx]), at(profile[idx + 1]), 0.052)
    const [x, , z] = at(profile[4])
    globe(colour, x, eaves + 0.78 * rise, z, 0.114)
  }
}

function portico(kit) {
  const { post, b, form, beam, front, globe } = kit
  const u = -0.402,
    z = 2.6
  const cx = -0.335
  const pi = Math.PI
  const yellow = lettering('BRIGHTON', '#fae274', '#ba3b25', 618, 129, 'bold 121px Arial')
  const pier = lettering('PIER', '#fae274', '#ba3b25', 312, 129, 'bold 121px Arial')
  const board = lettering('BRIGHTON   PALACE   PIER', '#fff5e6', '#a8212d', 1248, 134, 'bold 118px Georgia')
  const welcome = lettering('WELCOME TO', '#fff5e6', '#ae332f', 735, 102, 'bold 87px Georgia')
  const line = [
    [0, 5.59],
    [1.01, 5.53],
    [1.48, 4.75],
    [2.09, 4.27],
    [2.82, 4.077],
  ]
  b(porcelain, u, 3.936, z, 18.97, 0.17, 5.18)
  for (const s of [-1, 1]) {
    const a = s < 0 ? pi : 0
    const f = front(cx, z, a)
    for (let i = 1; i < line.length; i++) {
      const [d, y] = line[i - 1],
        [D, Y] = line[i]
      const tilt = Math.atan2(y - Y, D - d)
      f.b(zinc, 0, (y + Y) / 2, (d + D) / 2, 19.79, 0.127, Math.hypot(D - d, y - Y) + 0.014, 0, 0, tilt)
      for (let k = -7; k <= 7; k++) {
        if (Math.abs(k) <= 1 && s < 0) continue
        f.b(
          rib,
          k * 1.388,
          (y + Y) / 2 + 0.075,
          (d + D) / 2,
          0.066,
          0.097,
          Math.hypot(D - d, y - Y) + 0.031,
          0,
          0,
          tilt,
        )
      }
    }
    for (let i = -9; i <= 9; i += 2) f.b(rib, i, 4.745, 1.467, 0.06, 1.417, 0.06)
    f.b(enamel, 0, 4.057, 2.778, 19.82, 0.076, 0.133)
    f.b(porcelain, 0, 3.76, 2.502, 19.9, 0.592, 0.158)
    f.b(rib, 0, 3.457, 2.57, 19.88, 0.066, 0.125)
    for (const t of [-1, 1]) {
      f.sign(board, t * 5.926, 3.789, 2.585, 6.48, 0.552)
      f.b(porcelain, t * 1.814, 4.815, 3.318, 2.284, 0.17, 0.961, 0, -t * 0.701)
      f.b(enamel, t * 1.814, 4.848, 3.804, 2.315, 0.123, 0.091, 0, -t * 0.701)
    }
    f.b(enamel, 0, 5.575, 3.804, 1.967, 0.141, 0.142)
    f.b(enamel, 0, 4.06, 3.804, 5.463, 0.146, 0.153)
    f.b(porcelain, 0, 5.489, 3.32, 1.89, 0.15, 0.977)
    const panel = new T.BufferGeometry()
    panel.setAttribute(
      'position',
      new T.Float32BufferAttribute([-2.61, 4.09, 0, 2.61, 4.09, 0, 0.891, 5.57, 0, -0.891, 5.57, 0], 3),
    )
    panel.setIndex([0, 1, 2, 0, 2, 3])
    panel.computeVertexNormals()
    f.m(panel, new T.MeshBasicMaterial({ color: 0xfae274 }), 0, 0, 3.735, 1, 1, 1)
    f.sign(yellow, 0, 5.025, 3.748, 2.422, 0.415)
    f.sign(pier, 0, 4.53, 3.748, 1.231, 0.471)
    f.sign(welcome, 0, 3.743, 2.596, 3.57, 0.499)
    for (let j = -26; j <= 26; j += mobile ? 2 : 1) f.bulb(j * 0.363, 3.428, 2.612, 0.086)
  }
  // Gabled canopy leading to the kiosk aisle, and slender iron columns.
  b(ivory, cx, 3.767, 7.342, 5.341, 0.139, 6.633)
  for (const s of [-1, 1]) {
    b(zinc, cx + s * 1.385, 4.558, 7.51, 3.138, 0.178, 6.73, 0, -s * 0.47)
    b(porcelain, cx + s * 2.67, 3.716, 7.491, 0.173, 0.28, 6.69)
    for (let j = 0; j < 6; j++)
      b(rib, cx + s * 1.385, 4.666, 5.33 + j * 1.1, 3.18, 0.075, 0.065, 0, -s * 0.47)
    beam(porcelain, [cx, 5.325, 10.877], [cx + s * 2.821, 3.893, 10.877], 0.212)
    for (const [d, v] of [
      [2.54, 0.165],
      [8.372, 0.165],
      [8.372, 4.917],
      [2.54, 5.12],
      [2.54, 10.44],
    ]) {
      const x = cx + s * d
      post(porcelain, x, 1.83, v, 0.239, 3.88)
      enclose(x, v, 0.223, 0.227, 3.87)
      for (const [h, w, H, c] of [
        [0.161, 0.372, 0.424, enamel],
        [0.401, 0.317, 0.11, gilt],
        [3.314, 0.26, 0.316, enamel],
        [3.128, 0.284, 0.076, gilt],
        [3.43, 0.381, 0.171, enamel],
      ])
        post(c, x, h, v, w, H)
      for (const t of [-1, 1]) beam(rib, [x, 2.939, v], [x + t * 0.527, 3.543, v], 0.067)
    }
    // Rolled-back iron gates.
    for (let j = 0; j < 8; j++) {
      const x = cx + s * (7.995 + j * 0.106)
      b(night, x, 1.583, 0.504, 0.043, 3.12, 0.456)
      globe(gold, x, 3.194, 0.504, 0.088)
    }
    for (const h of [0.151, 0.394, 2.876, 3.062]) b(night, cx + s * 8.327, h, 0.504, 0.914, 0.071, 0.499)
    enclose(cx + s * 8.33, 0.512, 0.881, 0.521, 3.16)
    const x = cx + s * 11.068
    form(eight, porcelain, x, 1.978, z, 3.796, 4.011, 3.796)
    form(eight, glass, x, 1.911, z, 3.831, 1.876, 3.831)
    for (let k = 0; k < 8; k++) {
      const q = front(x, z, (k * pi) / 4)
      q.b(porcelain, 0.673, 1.921, 1.761, 0.13, 2.004, 0.094)
      q.b(rib, 0, 1.014, 1.766, 1.487, 0.1, 0.261)
      q.b(porcelain, 0, 2.41, 1.77, 1.47, 0.062, 0.087)
      q.b(rib, 0, 1.93, 1.78, 0.056, 1.852, 0.051)
      q.bulb(0, 3.41, 1.764, 0.151)
    }
    enclose(x, z, 3.222, 3.401, 4.01)
    pavilion(kit, x, z, 4.133, 4.024, 2.003)
    form(pole, light, cx + s * 5, 3.821, 2.625, 0.478, 0.179, 0.478)
    lantern(...pierPoint(cx + s * 5, z), deckLevel, 3.69, 2)
  }
}

export function palaceGate(kit) {
  portico(kit)
  clock(kit)
}
