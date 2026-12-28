import * as T from 'three'
import { scenery, canvas, label, pole, orb } from './art.js'
import { angle, bend, point, level } from './stationPlan.js'
import { wall } from './streets.js'
import { mobile } from './device.js'
import { relief } from './grade.js'

const ink = 0x162939,
  blue = 0x17385a,
  ivory = 0xf7efda,
  stone = 0xddd3bf,
  brass = 0xc99643,
  glass = 0x283d4b
const board = (w, h, draw, cut = false) =>
  new T.MeshBasicMaterial({ map: canvas(w, h, draw), alphaTest: cut ? 0.45 : 0, side: T.DoubleSide })
function scrolls(g, w, h) {
  g.strokeStyle = '#192e42'
  g.lineWidth = 12
  for (let i = 0; i < 4; i++) {
    for (const sign of [-1, 1]) {
      g.save()
      g.translate(128 + i * 256, 0)
      g.scale(sign, 1)
      g.beginPath()
      g.moveTo(0, 188)
      g.bezierCurveTo(178, 78, 119, 6, 49, 19)
      g.bezierCurveTo(-2, 32, 27, 126, 71, 83)
      g.bezierCurveTo(90, 61, 59, 42, 53, 65)
      g.stroke()
      g.beginPath()
      g.arc(115, 150, 35, 0, 6.29)
      g.stroke()
      g.restore()
    }
  }
}
function clock(g, w, h) {
  g.translate(w / 2, h / 2)
  for (const [r, color] of [
    [255, '#1c2a3b'],
    [242, '#bf985d'],
    [231, '#182430'],
    [219, '#fff3d0'],
  ]) {
    g.fillStyle = color
    g.beginPath()
    g.arc(0, 0, r, 0, Math.PI * 2)
    g.fill()
  }
  g.fillStyle = '#162536'
  g.font = 'bold 56px Georgia'
  g.textAlign = 'center'
  for (let i = 0; i < 60; i++) {
    if (i % 5 === 0)
      g.fillText(['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i / 5], 0, -142)
    g.fillRect(-2, -217, 4, 12)
    g.rotate(Math.PI / 30)
  }
  g.rotate(1.05)
  g.fillRect(-6, -199, 12, 225)
  g.rotate(-2)
  g.fillRect(-10, -144, 20, 175)
}
function departures(g, w, h) {
  g.fillStyle = '#10171d'
  g.fillRect(0, 0, w, h)
  g.fillStyle = 'white'
  g.font = 'bold 59px Arial'
  g.fillText('Departures', 32, 72)
  g.font = '44px Arial'
  g.fillText('Platform', 834, 70)
  ;[
    'Portsmouth Harbour',
    'Hove   •   Boarding',
    'Southampton Central',
    'Gatwick Airport',
    'Cambridge',
    'Bedford',
    'Lewes',
    'Eastbourne',
  ].forEach((n, i) => {
    g.fillStyle = i % 2 ? '#172127' : '#22292a'
    g.fillRect(5, 96 + 58 * i, w - 10, 55)
    g.fillStyle = '#ffb741'
    g.font = 'bold 38px monospace'
    g.fillText('10:' + String(12 + 5 * i).padStart(2, '0'), 32, 136 + i * 58)
    g.fillText(n, 210, 136 + i * 58)
    g.fillText(i + 1, 925, 136 + i * 58)
  })
}
function build(scene) {
  const root = new T.Group()
  root.rotation.y = -angle
  root.position.set(-396, level, -279)
  scene.add(root)
  const { b, put, finish } = scenery(root)
  const barrier = (x, z, X, Z, h = 5, vehicle = false) => wall(point(x, z), point(X, Z), h, false, 0, vehicle)
  const sign = (name, x, y, z, w, h, bg = '#102743', color = '#fff') =>
    b(label(name, bg, color, 'bold 73px Arial'), x, y, z, w, h, 0.09)
  const dial = board(512, 512, clock, true),
    lace = board(1024, 192, scrolls, true)
  const pillar = (x, v, h) => {
    put(pole, blue, x, h / 2, v, 0.27, h, 0.27)
    for (let [y, w, d] of [
      [0.54, 0.46, 1.08],
      [1.14, 0.5, 0.12],
      [h - 1.4, 0.36, 0.11],
      [h - 0.31, 0.61, 0.38],
      [h - 0.06, 0.84, 0.14],
    ])
      put(pole, y === 1.14 ? brass : blue, x, y, v, w, d, w)
    for (let side of [-1, 1]) b(blue, x + side * 0.76, h - 0.89, v, 2.36, 0.15, 0.2, 0, side * 0.78)
    barrier(x - 0.16, v, x + 0.16, v, h)
  }
  // The western entrance and the central through passage stay open.
  const tile = canvas(256, 256, (g, w, h) => {
    g.fillStyle = '#797970'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        g.fillStyle = ['#b7b4ad', '#b6b0a7', '#bfbdb4'][(i * i + j * 7) % 3]
        g.fillRect(i * 64, j * 64, 63, 63)
      }
  })
  tile.wrapS = tile.wrapT = T.RepeatWrapping
  tile.repeat.set(30, 22)
  const paving = new T.MeshLambertMaterial({ map: tile })
  b(paving, 5, -0.26, -20.6, 82, 0.52, 41.4)
  b(paving, -9, -0.27, 8, 54, 0.54, 16.1)
  // Approach follows the hillside to the south, meeting the raised concourse.
  const geo = new T.PlaneGeometry(54, 14, 36, 14).rotateX(-Math.PI / 2).translate(-9, 0, 23)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i),
      v = pos.getZ(i)
    pos.setY(i, ((relief(...point(u, v)) + 0.135 - level) * (v - 16)) / 14)
  }
  geo.computeVertexNormals()
  root.add(new T.Mesh(geo, new T.MeshLambertMaterial({ color: 0xbdb8af, side: T.DoubleSide })))
  b(stone, 5, 8.1, -4.5, 82, 4.5, 9)
  b(ivory, 5, 10.53, -4.5, 82.7, 0.48, 9.68)
  b(ivory, 5, 6, -4.5, 82.5, 0.46, 9.6)
  for (const [l, r] of [
    [-36, -24],
    [-18, -12],
    [-2, 20],
    [26, 46],
  ]) {
    b(ivory, (l + r) / 2, 2.96, -4.5, r - l, 6, 9)
    b(ink, (l + r) / 2, 0.31, 0.09, r - l, 0.58, 0.2)
    for (const v of [0.12, -9.12]) barrier(l, v, r, v, 10)
    for (const x of [l, r]) barrier(x, 0, x, -9, 10)
    for (let x = l + 1.8; x < r - 1; x += 3.45) {
      b(glass, x, 2.5, 0.06, 1.94, 3.1, 0.1)
      put(pole, glass, x, 4, 0.061, 1.94, 0.1, 1.94, 0, 0, Math.PI / 2)
      b(stone, x, 3.53, 0.16, 2.13, 0.12, 0.12)
      b(stone, x, 2.98, 0.15, 0.078, 3.9, 0.1)
      for (let k = 1; k <= 4; k++) b(stone, x, 1 + 0.58 * k, 0.16, 1.94, 0.038, 0.09)
    }
  }
  barrier(-36, 1, 46, 1, 1.1, true)
  for (const x of [-22, 8, 35]) {
    b(ivory, x, 12, -4.5, 13, 3.1, 9)
    b(stone, x, 13.62, -4.5, 13.7, 0.28, 9.7)
    for (let i = -2; i <= 2; i++) {
      b(ink, x + i * 2.52, 12, 0.05, 1.25, 1.93, 0.13)
      b(ivory, x + i * 2.52, 12, 0.15, 0.07, 1.95, 0.1)
      b(ivory, x + i * 2.52, 12, 0.15, 1.27, 0.09, 0.1)
    }
  }

  for (const x of [-15, 25]) {
    for (let i = -18; i <= 18; i++) {
      const h = 8.5 - Math.abs(i) * 0.44
      b(0x74909b, x + i, 10.5 + h / 2, -9, 1, h, 0.36)
      b(blue, x + i, 10.5 + h / 2, -8.77, 0.1, h, 0.12)
    }
    for (const side of [-1, 1]) {
      b(ivory, x + side * 9.6, 15, -9, 21.1, 0.63, 1.53, 0, -side * 0.41)
      b(ink, x + side * 9.6, 15.45, -9, 21.1, 0.23, 1.9, 0, -side * 0.41)
    }
  }
  for (const side of [-1, 1]) {
    const x = side < 0 ? -24 : 8
    for (let k = 0; k < 52; k++) b(blue, x + k * 0.22, 0.55, 15.75, 0.05, 1.12, 0.05)
    b(blue, x + 5.62, 1.08, 15.75, 11.43, 0.11, 0.11)
    barrier(x, 15.75, x + 11.43, 15.75, 1.1)
  }
  const cx = -7
  b(ivory, cx, 11.84, -0.12, 5, 4.1, 1.24)
  put(pole, ivory, cx, 13.8, -0.12, 4.9, 1.23, 4.9, 0, 0, Math.PI / 2)
  b(dial, cx, 13.55, 0.54, 3.47, 3.47, 0.04)
  put(orb, brass, cx, 16.35, 0, 0.41, 0.55, 0.41)
  sign('Brighton', cx, 8.38, 0.3, 10.4, 1.95)
  sign('M&S SIMPLY FOOD', -30, 5.21, 0.28, 10, 1.01, '#253d35')
  // Fluted valance and paired trusses spanning the drop-off canopy.
  for (let i = 0; i <= 6; i++) {
    const x = -34 + 8 * i
    pillar(x, 15, 6.55)
    if (i === 6) continue
    const X = x + 4
    b(lace, X, 5.74, 15.19, 7.98, 1.46, 0.055)
    b(blue, X, 5.04, 15.13, 8, 0.11, 0.16)
    b(ivory, X, 6.76, 15.17, 8, 0.61, 0.38)
    b(ivory, X, 6.43, 7.5, 8, 0.16, 15)
    for (let k = 0; k < 24; k++) b(ivory, x + 0.16 + k / 3, 6.37, 15.31, 0.22, 0.26, 0.17)
    for (let d of [-1, 1]) b(0xc5c7c3, X + d * 2, 7.44, 7.45, 4.29, 0.23, 15.6, 0, -d * 0.28)
  }
  for (const x of [-14, -11, -3, 0, 3, 6]) {
    put(pole, blue, x, 0.55, 16, 0.22, 1.1, 0.22)
    put(pole, brass, x, 0.88, 16, 0.23, 0.09, 0.23)
  }
  sign('Brighton', -6, 6.73, 15.49, 6.8, 1.15)
  sign('↑   Trains   •   Platforms 1–8', -7, 4.48, 0.69, 8.45, 1.05)
  sign('←   1–2    Hove', -18, 3.44, -33, 6.5, 1.08)
  sign('2   Hove   •   Boarding', -28, 3.18, -46, 4.46, 0.76)
  for (const x of [-29.8, -26.2]) b(ink, x, 6.65, -46, 0.06, 6.48, 0.06)
  for (const x of [-22, 8]) {
    b(0x865a39, x, 0.52, 18, 3.8, 0.14, 0.54)
    b(0x865a39, x, 0.91, 17.74, 3.8, 0.62, 0.12)
    for (let side of [-1, 1]) b(ink, x + side * 1.49, 0.23, 18, 0.16, 0.54, 0.48)
    barrier(x - 1.9, 18, x + 1.9, 18, 1)
  }
  const arrow = board(256, 200, (g) => {
    g.fillStyle = '#d81c29'
    g.fillRect(0, 0, 256, 200)
    g.strokeStyle = 'white'
    g.lineWidth = 16
    for (let i = 0; i < 2; i++) {
      g.beginPath()
      g.moveTo(15, 65)
      g.lineTo(241, 65)
      g.moveTo(81, 8)
      g.lineTo(182, 65)
      g.lineTo(81, 122)
      g.stroke()
      g.translate(256, 200)
      g.rotate(Math.PI)
    }
  })
  b(ink, 1, 2.88, 16, 0.18, 5.76, 0.18)
  b(arrow, 1, 5, 16, 1.86, 1.48, 0.22)
  sign('Brighton', 1, 3.88, 16, 2.65, 0.69, 'white', '#171e33')
  // Two glazed vaults. The steel frames follow the westward curve of the tracks.
  const roof = new T.MeshBasicMaterial({
    color: 0xbcdbea,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    side: T.DoubleSide,
  })
  for (let j = 0; j < 14; j++) {
    const z = -10 - 12 * j,
      mid = z - 6,
      offset = bend(mid),
      yaw = Math.atan((bend(z) - bend(z - 12)) / 12)
    for (const x of [-35, 4.8, 45]) {
      pillar(x + bend(z), z, 10)
      if (x === 4.8) continue
      b(0x805943, x + offset, 1.7, mid, 0.7, 12, 12.9, yaw)
      for (let k = -4; k <= 4; k += 4) {
        b(ivory, x + offset + Math.tan(yaw) * k, 4.5, mid + k, 0.96, 6.4, 3.45, yaw)
        for (let m = -1; m <= 1; m++)
          b(0x677986, x + offset + Math.tan(yaw) * (k + m), 4.64, mid + k + m, 1.03, 4.35, 0.9, yaw)
      }
      b(ink, x + offset, 8.8, mid, 0.19, 2.15, 12.9, yaw)
      for (let k = -5; k < 6; k += 2)
        b(0x96b1bf, x + offset + Math.tan(yaw) * k, 8.74, mid + k, 0.86, 1.98, 1.84)
      barrier(x + bend(z), z, x + bend(z - 12), z - 12, 14)
    }
    for (let centre of [-15, 25]) {
      const span = 20,
        steps = 12
      for (let i = 0; i < steps; i++) {
        const a = (Math.PI * i) / steps,
          q = a + Math.PI / steps
        const x1 = span * Math.cos(a),
          y1 = 10 + 9 * Math.sin(a),
          x2 = span * Math.cos(q),
          y2 = 10 + 9 * Math.sin(q)
        const w = Math.hypot(x2 - x1, y2 - y1),
          r = Math.atan2(y1 - y2, x1 - x2),
          x = centre + (x1 + x2) / 2,
          y = (y1 + y2) / 2
        b(blue, x + bend(z), y, z, w + 0.12, 0.38, 0.27, 0, r)
        b(
          i < 2 || i > 9 || i === 5 || i === 6 ? 0x9b9c94 : roof,
          x + offset,
          y + 0.14,
          mid,
          w + 0.16,
          0.085,
          12.26 / Math.cos(yaw),
          yaw,
          r,
        )
        b(ink, centre + x1 + offset, y1, mid, 0.14, 0.19, 12.35 / Math.cos(yaw), yaw)
        if (!mobile)
          for (let k = 1; k < 4; k++) b(ink, x + bend(z - k * 3), y, z - 3 * k, w + 0.06, 0.075, 0.088, 0, r)
      }
      b(blue, centre + bend(z), 11, z, 39, 0.11, 0.13)
      for (let side of [-1, 1])
        b(blue, centre + side * 14.68 + bend(z), 12.6, z, 12, 0.24, 0.23, 0, -side * 0.67)
    }
  }
  barrier(-36 + bend(-176), -176, 46 + bend(-176), -176, 9)
  // Island platforms, track beds, buffer stops, tactile margins and trains.
  const rails = [-33.45, -23, -15.8, -1.8, 2, 12, 16, 38]
  for (let j = 0; j < 17; j++) {
    const v = -45 - 8 * j,
      shift = bend(v),
      yaw = Math.atan((bend(v + 4) - bend(v - 4)) / 8),
      len = 8.12 / Math.cos(yaw)
    b(0x594e46, 5 + shift, -0.81, v, 82, 0.35, len, yaw)
    for (const [l, r] of [
      [-31.4, -25],
      [-13.8, -3.8],
      [4, 10],
      [18, 36],
    ]) {
      b(0xaaa7a0, shift + (l + r) / 2, -0.44, v, r - l, 0.88, len, yaw)
      for (const edge of [l, r]) {
        const x = edge + (edge === l ? 0.35 : -0.35)
        b(0xf4d15a, x + shift, 0.018, v, 0.18, 0.035, len, yaw)
        barrier(edge + bend(v + 4), v + 4, edge + bend(v - 4), v - 4, 1)
      }
    }
    for (const x of rails)
      for (let d of [-0.72, 0.72]) b(0x9c9c99, x + d + shift, -0.46, v, 0.14, 0.26, len, yaw)
  }
  rails.forEach((x, i) => {
    const side = i % 2 ? -1 : 1
    const X = x + side * 2.55 + bend(-42)
    b(0x991f1e, x + bend(-42), 0.4, -42, 2.59, 0.3, 0.3)
    barrier(x - 2 + bend(-41), -41, x + 2 + bend(-41), -41, 1)
    b(ink, X, 5.48, -42, 0.055, 6, 0.055)
    b(label(String(i + 1), '#152638', 'white', 'bold 180px Arial', 256, 256), X, 3.64, -42, 1.53, 1.6, 0.12)
    if (![0, 2, 4, 7].includes(i)) return
    for (let j = 0; j < 4; j++) {
      const v = -56 - 19 * j,
        rot = Math.atan((bend(v + 9) - bend(v - 9)) / 18),
        u = x + bend(v)
      const add = (col, y, z, w, h, d, dx = 0) =>
        b(
          col,
          u + z * Math.sin(rot) + dx * Math.cos(rot),
          y,
          v + z * Math.cos(rot) - dx * Math.sin(rot),
          w,
          h,
          d,
          rot,
        )
      add(0xeeeeea, 1.5, 0, 2.91, 3.32, 18.65)
      add(ink, 0.21, 0, 2.94, 0.31, 18.7)
      add(0x858d8f, 3.21, 0, 2.7, 0.26, 18.56)
      for (const d of [-1, 1]) {
        add(0x126260, 1.99, 0, 0.05, 1.35, 18.63, d * 1.461)
        for (let k = -3; k <= 3; k++)
          add(
            Math.abs(k) === 2 ? 0x68b051 : glass,
            Math.abs(k) === 2 ? 1.36 : 2,
            k * 2.45,
            0.07,
            Math.abs(k) === 2 ? 2.71 : 1.08,
            2.13,
            1.48 * d,
          )
      }
      if (j === 0) {
        add(0xf6bc21, 1.51, 9.37, 2.84, 3.18, 0.28)
        add(0x0e272e, 2.18, 9.53, 2.73, 1.54, 0.12)
        add(0x065148, 1.64, 9.61, 0.7, 2.89, 0.08)
        for (let d of [-1, 1]) add(0xfff6d9, 0.84, 9.56, 0.45, 0.2, 0.14, d * 0.95)
      }
    }
  })
  const info = board(1024, 576, departures)
  b(blue, -6, 7, -27, 12.7, 7.2, 0.55)
  b(info, -6, 7, -26.67, 12, 6.75, 0.14)
  for (const u of [-11, -1]) b(ink, u, 13.32, -27, 0.14, 7.2, 0.16)
  b(ink, 7, 10, -30, 0.12, 5.8, 0.12)
  b(dial, 7, 7, -30, 2.67, 2.67, 0.14)
  for (let x = -31; x < 37; x += 1.93) {
    if (Math.abs(x + 8) < 2.45 || Math.abs(x - 7) < 2.45) continue
    b(blue, x, 0.48, -34, 0.42, 0.96, 1.58)
    b(0xb9b8b3, x, 0.99, -34, 0.46, 0.12, 1.65)
    b(0xffcb17, x, 1.06, -33.51, 0.25, 0.055, 0.34)
    b(0x41df87, x, 0.73, -33.19, 0.25, 0.19, 0.09)
    barrier(x - 0.21, -34, x + 0.21, -34, 1.1)
  }
  for (const [u, name, bg] of [
    [-29, 'WHSmith', '#15477b'],
    [17, 'Pret A Manger', '#792535'],
    [32, 'FCB Coffee', '#20312c'],
  ]) {
    b(glass, u, 2, -10, 11.4, 4, 1.95)
    b(0x705444, u, 0.54, -11.2, 11.35, 1.08, 0.59)
    sign(name, u, 3.94, -11.17, 11, 1.36, bg)
    barrier(u - 5.8, -11.5, u + 5.8, -11.5)
  }
  finish()
  return root
}
export function station(scene) {
  let hall
  return ({ x, z }) => {
    const near = Math.hypot(x + 403, z + 364) < (mobile ? 398 : 754)
    if (near && !hall) hall = build(scene)
    if (hall) hall.visible = near
  }
}
