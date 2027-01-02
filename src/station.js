import * as T from 'three'
import { scenery, canvas, prepareCanvases, label, pole, orb, blob, tile as patch } from './art.js'
import { angle, bend, point, level } from './stationPlan.js'
import { stabledTrains } from './stabledTrains.js'
import { stationHall } from './stationHall.js'
import { railApron, tracks } from './railApron.js'
import { trainShed } from './trainShed.js'
import { stationRoofs } from './trainShedPlan.js'
import { roofscape } from './roofDrive.js'
import { fixedWall } from './streets.js'
import { mobile } from './device.js'
import { relief } from './grade.js'
import { railSurfaces } from './railSurfaces.js'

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
const time = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
function clock(g, w, h) {
  g.save()
  g.clearRect(0, 0, w, h)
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
  const [hour, minute] = time.format(new Date()).split(':').map(Number)
  const m = (minute * Math.PI) / 30
  g.rotate(m)
  g.fillRect(-5, -202, 10, 226)
  g.rotate(((hour + minute / 60) * Math.PI) / 6 - m)
  g.fillRect(-9, -153, 18, 169)
  g.beginPath()
  g.arc(0, 0, 14, 0, 2 * Math.PI)
  g.fill()
  g.restore()
}
function departures(g, w, h) {
  // The concourse has a long bank of narrow amber displays. Only
  // the second platform has a playable departure.
  const routes = [
    ['Portsmouth Hbr', 'West Worthing', 'Littlehampton'],
    ['Hove', 'Hove', 'Hove'],
    ['Southampton', 'Worthing', 'Fareham'],
    ['Gatwick Airport', 'Three Bridges', 'Redhill'],
    ['Cambridge', 'Farringdon', 'Peterborough'],
    ['Bedford', 'St Pancras', 'Luton'],
    ['Lewes', 'Seaford', 'Ore'],
    ['Eastbourne', 'Hastings', 'Eastbourne'],
  ]
  const minutes = [10, 14, 20, 23, 28, 35, 40, 47]
  g.save()
  g.fillStyle = '#091117'
  g.fillRect(0, 0, w, h)
  const col = w / 8
  for (const [i, stops] of routes.entries()) {
    g.save()
    g.translate(i * col, 0)
    g.fillStyle = '#303137'
    g.fillRect(3, 3, col - 6, h - 6)
    g.fillStyle = '#17181c'
    g.fillRect(7, 7, col - 14, h - 14)
    g.fillStyle = i === 1 ? '#48e2bd' : '#ffd27a'
    g.font = 'bold 23px monospace'
    g.fillText('PLATFORM   ' + (i + 1), 16, 40, col - 30)
    g.fillRect(16, 51, col - 32, 2)
    for (let k = 0; k < 3; k++) {
      const y = 89 + k * 91,
        m = minutes[i] + 20 * k
      g.fillStyle = i === 1 && k === 0 ? '#80ead5' : '#ffb94c'
      g.font = 'bold 21px monospace'
      g.fillText(String(10 + Math.floor(m / 60)) + ':' + String(m % 60).padStart(2, '0'), 16, y)
      g.font = 'bold 15px monospace'
      g.fillText(i === 1 && k === 0 ? 'Board now' : 'On time', 91, y, col - 108)
      g.font = 'bold 22px Arial'
      g.fillText(stops[k], 16, y + 29, col - 30)
      g.fillStyle = '#675339'
      g.fillRect(16, y + 48, col - 32, 1.25)
    }
    g.font = 'bold 15px monospace'
    g.fillStyle = '#ffbe5d'
    g.fillText(i === 1 ? 'E   Train to Hove' : 'Departures', 16, h - 22, col - 30)
    g.restore()
  }
  g.restore()
}
// Pierced metal scrolls are drawn once and reused on all four faces.
function gilt(g, w, h) {
  for (const d of [-1, 1]) {
    g.save()
    g.translate(w / 2, h - 9)
    g.scale(d, 1)
    for (const [width, color] of [
      [15, '#0f2230'],
      [5, '#e1ae58'],
    ]) {
      g.lineWidth = width
      g.strokeStyle = color
      g.beginPath()
      g.moveTo(0, 0)
      g.bezierCurveTo(15, -168, 211, -127, 187, -52)
      g.bezierCurveTo(165, 6, 82, -26, 124, -56)
      g.bezierCurveTo(131, -63, 155, -61, 147, -44)
      g.stroke()
      g.beginPath()
      g.moveTo(0, -12)
      g.bezierCurveTo(26, -49, 54, -36, 134, -11)
      g.bezierCurveTo(235, 10, 292, -106, 221, -116)
      g.bezierCurveTo(178, -121, 190, -69, 218, -86)
      g.stroke()
      g.beginPath()
      g.moveTo(0, -14)
      g.bezierCurveTo(17, -102, 74, -120, 89, -149)
      g.bezierCurveTo(123, -215, 2, -176, 47, -147)
      g.stroke()
      g.beginPath()
      g.moveTo(0, 0)
      g.lineTo(0, -201)
      g.stroke()
      for (let i = 0; i < 5; i++) {
        g.beginPath()
        g.arc(12 + i * 18, -13 - i * 2.38, 7, 0, Math.PI * 2)
        g.stroke()
      }
    }
    g.restore()
  }
}
function* build(scene, renderer, prime) {
  const surfaces = railSurfaces()
  const root = new T.Group()
  root.rotation.y = -angle
  root.position.set(-396, level, -279)
  root.name = 'Brighton Station'
  root.visible = false
  scene.add(root)
  stationRoofs(roofscape.district())
  const { b, put, assemble } = scenery(root)
  const barrier = (x, z, X, Z, h = 5, vehicle = false) =>
    fixedWall(point(x, z), point(X, Z), level - 2, level + h, vehicle)
  const sign = (name, x, y, z, w, h, bg = '#102743', color = '#fff') =>
    b(label(name, bg, color, 'bold 73px Arial'), x, y, z, w, h, 0.09)
  const dial = board(512, 512, clock, true),
    lace = board(1024, 192, scrolls, true),
    crown = board(512, 216, gilt, true)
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
    if (v >= -41) put(patch, blob, x, 0.021, v, 2.037, 1, 2.037, 0, 0, 0, false)
    barrier(x - 0.16, v, x + 0.16, v, h - 0.18)
  }
  // The western entrance and the central through passage stay open.
  yield
  const tile = surfaces.flags
  const paving = new T.MeshStandardMaterial({
    map: tile,
    bumpMap: mobile ? null : tile,
    bumpScale: 0.023,
    roughness: 0.65,
    metalness: 0.09,
  })
  function pave(geo) {
    const { position, uv } = geo.attributes
    for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / 5.53, position.getZ(i) / 5.53)
    const floor = new T.Mesh(geo, paving)
    floor.receiveShadow = true
    root.add(floor)
  }
  for (const [x, z, w, d] of [
    [5, -20.45, 82, 41.1],
    [-9, 8.05, 54, 15.9],
  ]) {
    b(stone, x, -0.296, z, w, 0.563, d)
    pave(new T.PlaneGeometry(w, d).rotateX(-Math.PI * 0.5).translate(x, 0, z))
  }
  // Shallow drains and studs across the pedestrian thresholds.
  for (const v of [15.197, 0.043, -16.81]) {
    b(0x555556, -7, 0.016, v, 10.34, 0.027, 0.238)
    for (let i = 0; i < (mobile ? 31 : 83); i++)
      b(0x989891, -12.04 + i * (mobile ? 0.332 : 0.123), 0.044, v, 0.036, 0.023, 0.21)
  }
  // Approach follows the hillside to the south, meeting the raised concourse.
  const geo = new T.PlaneGeometry(54, 14, 36, 14).rotateX(-Math.PI / 2).translate(-9, 0, 23)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i),
      v = pos.getZ(i)
    pos.setY(i, ((relief(...point(u, v)) + 0.135 - level) * (v - 16)) / 14)
  }
  geo.computeVertexNormals()
  pave(geo)
  yield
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

  // The concourse is a lower, flat extension of the forebuilding.
  b(0x968f83, 5, 10.55, -16.435, 82.32, 0.44, 15.337)
  for (const side of [-1, 1]) {
    const x = side < 0 ? -24 : 8
    for (let k = 0; k < 52; k++) b(blue, x + k * 0.22, 0.55, 15.75, 0.05, 1.12, 0.05)
    b(blue, x + 5.62, 1.08, 15.75, 11.43, 0.11, 0.11)
    barrier(x, 15.75, x + 11.43, 15.75, 1.1)
  }
  const cx = -7
  b(ivory, cx, 11.84, -0.12, 5, 4.1, 1.24)
  put(pole, ivory, cx, 13.8, -0.12, 4.9, 1.23, 4.9, 0, 0, Math.PI / 2)
  for (const d of [-1, 1]) {
    b(crown, cx + d * 2.692, 12.876, 0.518, 2.985, 1.38, 0.062)
    b(ivory, cx + d * 3.728, 12.055, -0.05, 2.482, 0.353, 1.207)
    b(ivory, cx + d * 4.644, 12.386, 0.09, 0.341, 0.73, 0.624)
    put(orb, brass, cx + d * 4.644, 12.811, 0.09, 0.331, 0.311, 0.331)
  }
  b(dial, cx, 13.55, 0.54, 3.47, 3.47, 0.04)
  put(orb, brass, cx, 16.35, 0, 0.41, 0.55, 0.41)
  sign('Brighton', cx, 8.38, 0.3, 10.4, 1.95)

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
  yield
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
  yield
  yield* trainShed(root, b, put, pillar, surfaces)
  barrier(-36 + bend(-176), -176, 46 + bend(-176), -176, 9)
  // Island platforms, track beds, buffer stops, tactile margins and trains.
  yield
  railApron(root, b, surfaces.tracks)
  yield
  const train = stabledTrains(b, put)
  for (const [i, x] of tracks.entries()) {
    const side = i % 2 ? -1 : 1
    const X = x + side * 2.55 + bend(-42)
    b(0x991f1e, x + bend(-42), 0.4, -42, 2.59, 0.3, 0.3)
    barrier(x - 2 + bend(-41), -41, x + 2 + bend(-41), -41, 1)
    b(ink, X, 5.48, -42, 0.055, 6, 0.055)
    b(label(String(i + 1), '#152638', 'white', 'bold 180px Arial', 256, 256), X, 3.64, -42, 1.53, 1.6, 0.12)
    if ([0, 2, 4, 7].includes(i)) train(x)
    yield
  }
  const info = board(1536, 358, departures)
  b(ink, -6, 6.393, -30, 15.344, 3.929, 0.55)
  b(info, -6, 6.393, -29.67, 15, 3.622, 0.14)
  b(info, -6, 6.393, -30.33, 15, 3.622, 0.14, Math.PI)
  for (const u of [-11, -1]) b(ink, u, 12.556, -30, 0.14, 8.661, 0.16)
  // Four projecting dials on the suspended iron clock case. Each
  // direction has its own dial so the numerals face the viewer.
  const size = 2.57
  b(ink, 7, 12.85, -30, 0.096, 9.16, 0.105)
  b(ink, 7, 7, -30, size, size, size)
  for (const h of [5.69, 8.31]) {
    b(brass, 7, h, -30, 2.694, 0.105, 2.694)
    b(ink, 7, h + (h < 7 ? -0.116 : 0.116), -30, 2.852, 0.136, 2.852)
  }
  for (let k = 0; k < 4; k++) {
    const a = Math.PI * 0.5 * k,
      s = Math.sin(a),
      c = Math.cos(a)
    for (const d of [-1, 1])
      b(crown, 7 + 1.337 * s, 7 + d * 2.024, -30 + 1.337 * c, 2.789, 1.166, 0.045, a, d > 0 ? 0 : Math.PI)
    b(dial, 7 + 1.31 * s, 7, -30 + 1.31 * c, 2.433, 2.433, 0.039, a)
    for (const y of [5.484, 8.516])
      put(orb, brass, 7 + 1.31 * (s + c), y, -30 + 1.31 * (c - s), 0.16, 0.219, 0.16)
    b(brass, 7 + 1.291 * (s + c), 7, -30 + 1.291 * (c - s), 0.07, 2.59, 0.07)
    b(blue, 7 + 0.64 * s, 9.18, -30 + 0.64 * c, 2.03, 0.072, 0.082, -Math.PI * 0.5 + a, -0.864)
  }
  put(orb, brass, 7, 5.33, -30, 0.346, 0.422, 0.346)
  for (let x = -31; x < 37; x += 1.93) {
    if (Math.abs(x - 28) < 3.2 || Math.abs(x + 8) < 2.45 || Math.abs(x - 7) < 2.45) continue
    put(patch, blob, x, 0.018, -34, 2.2, 1, 3.3, 0, 0, 0, false)
    b(blue, x, 0.48, -34, 0.42, 0.96, 1.58)
    b(0xb9b8b3, x, 0.99, -34, 0.46, 0.12, 1.65)
    b(0xffcb17, x, 1.06, -33.51, 0.25, 0.055, 0.34)
    b(0x41df87, x, 0.73, -33.19, 0.25, 0.19, 0.09)
    barrier(x - 0.21, -34, x + 0.21, -34, 1.1)
  }
  yield
  yield* stationHall(root, b, put)
  yield* assemble()
  prime(root)
  yield* prepareCanvases(root, renderer)
  for (const map of Object.values(surfaces)) {
    if (map.image.width < 2) continue
    yield
    renderer.initTexture(map)
  }
  return {
    root,
    updateClock() {
      clock(dial.map.image.getContext('2d'), 512, 512)
      dial.map.needsUpdate = true
    },
  }
}
// Leave enough approach time for the ironwork, shops and roof to arrive in
// small batches. A direct spawn, teleport or flight into the station needs
// all the walls and drivable roof in place on the very first tick.
export function station(scene, renderer, prime) {
  const reach = mobile ? 398 : 754
  let hall, work, lastMinute
  return ({ x, z }) => {
    const d = Math.hypot(x + 403, z + 364)
    const near = d < reach
    if (!hall && (work || d < reach + 61)) {
      work ??= build(scene, renderer, prime)
      const deadline = performance.now() + (mobile ? 1.6 : 1.1)
      do {
        const step = work.next()
        if (step.done) {
          hall = step.value
          work = null
          break
        }
      } while (d < 280 || performance.now() < deadline)
    }
    if (!hall) return
    hall.root.visible = near
    if (near) {
      const minute = Math.floor(Date.now() / 60000)
      if (lastMinute != null && minute !== lastMinute) hall.updateClock()
      lastMinute = minute
    }
  }
}
