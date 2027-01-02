import { rideBatches } from './rideBatches.js'
import { sceneryLod } from './sceneryLod.js'
import { moreRides } from './pierExtra.js'
import { fairStops, pierPoint } from './pierPlan.js'
export { fairStops }
import * as T from 'three'
import { canvas, group, scenery, orb, pole, tau, clamp, v, prepareCanvases } from './art.js'
import { deckY, onPier } from './pier.js'
import { wall } from './streets.js'
import { mobile, safe } from './device.js'
import { railSound } from './audio.js'

const ivory = 0xfff0c9,
  red = 0xb62226,
  navy = 0x173052,
  teal = 0x0b817e,
  blue = 0x0f539c,
  gold = 0xf0ab28,
  rose = 0xd73568
const bulb = new T.MeshBasicMaterial({ color: new T.Color(3.2, 2.3, 1.01) })
const flags = [teal, red, blue, rose]
const sides = [-1, 1]
const turns = (a) => a - Math.floor(a)
const up = v(0, 1, 0)
const cap = new T.CylinderGeometry(0.5, 0.5, 1, 40)
const gem = new T.SphereGeometry(0.5, 8, 5)
export function gate(pos) {
  if (pos.z < 1142 || pos.z > 1305 || Math.abs(pos.y - deckY) > 1.8 || !onPier(pos.x, pos.z)) return null
  let best = null,
    range = 5.8
  for (const entry of fairStops) {
    const d = Math.hypot(entry[2] - pos.x, entry[3] - pos.z)
    if (d < range) {
      best = entry
      range = d
    }
  }
  return best
}
function fence(u, z, r, h = 2) {
  for (let i = 0; i < 28; i++) {
    const p = (i) => pierPoint(u + Math.cos((tau * i) / 28) * r, z + Math.sin((tau * i) / 28) * r)
    wall(p(i), p(i + 1), h)
  }
}
function beam(batch, color, a, b, r) {
  const dir = b.clone().sub(a)
  const mid = a.clone().lerp(b, 0.5)
  batch.put(
    pole,
    color,
    mid.x,
    mid.y,
    mid.z,
    r,
    dir.length(),
    r,
    Math.atan2(dir.x, dir.z),
    0,
    Math.atan2(Math.hypot(dir.x, dir.z), dir.y),
  )
}
function marquee(text, tone) {
  const map = canvas(1024, 192, (g, w, h) => {
    g.fillStyle = tone
    g.fillRect(0, 0, w, h)
    g.strokeStyle = '#d8993c'
    g.lineWidth = 7
    g.strokeRect(5, 5, w - 10, h - 10)
    g.font = '900 142px "Barlow Condensed", Impact, Arial'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.lineJoin = 'round'
    g.lineWidth = 10
    g.strokeStyle = '#38192b'
    g.strokeText(text, w / 2, h * 0.527, w - 80)
    g.fillStyle = '#f3b42a'
    g.fillText(text, w / 2, h * 0.527, w - 80)
    g.globalCompositeOperation = 'source-atop'
    g.fillStyle = '#fff7bf'
    for (let y = 18; y < 184; y += 16) {
      for (let x = 18; x < 1012; x += 16) {
        if (y > 19 && y < 175 && x > 19 && x < 1000) continue
        g.beginPath()
        g.arc(x, y, 4.7, 0, tau)
        g.fill()
      }
    }
  })
  return new T.MeshBasicMaterial({ map })
}
function entrance(batch, name, u, z, w, h = 3.8, tone = '#173556') {
  const { b, put } = batch
  for (const side of sides) {
    const x = u + side * (w / 2 - 0.19)
    put(pole, red, x, h / 2, z, 0.15, h, 0.15)
    for (let n = 0.2; n < h - 0.62; n += 0.45) put(pole, ivory, x, n, z, 0.157, 0.23, 0.157)
    put(orb, gold, x, h + w * 0.096, z, 0.35, 0.45, 0.35)
  }
  b(navy, u, h, z, w + 0.1, w * 0.195, 0.23)
  b(marquee(name, tone), u, h, z - 0.13, w, w * 0.1875, 0.05, Math.PI)
  for (let i = -12; i <= 12; i++)
    put(gem, bulb, u + (w * i) / 25, h + w * 0.105, z - 0.1, 0.091, 0.091, 0.091)
}
function sideEntry(root, title, x, z, w, h, tone) {
  const node = group(root, x, 0, z)
  node.rotation.y = (Math.sign(x) * Math.PI) / 2
  const art = scenery(node, true)
  entrance(art, title, 0, 0, w, h, tone)
  art.finish()
}
// A local -Z axis faces forward. Bank the running gear around the tangent
// and keep the rider's eye in the same coordinate frame as the seats.
export function passenger(batch, x, y, z, a, n, hands = false) {
  const skin = [0xcd855b, 0x8d5737, 0xf3be96, 0xdd976b][n % 4]
  const coat = [0xf2d683, 0x4c89ac, 0xc84832, 0xfaf2df, 0x226648][n % 5]
  const { put } = batch
  const c = Math.cos(a),
    s = Math.sin(a)
  const ball = (color, u, v, d, w, h, l, pitch = 0) =>
    put(orb, color, x + u * c + d * s, y + v, z - u * s + d * c, w, h, l, a, 0, pitch)
  ball(coat, 0, 0.325, 0, 0.481, 0.739, 0.334)
  ball(skin, 0, 0.826, -0.028, 0.301, 0.368, 0.317)
  ball(n % 2 ? 0x492c21 : 0x32231c, 0, 0.919, 0.008, 0.311, 0.24, 0.325)
  for (const sign of sides) {
    ball(navy, sign * 0.104, 0.044, -0.214, 0.185, 0.207, 0.472)
    ball(navy, sign * 0.113, -0.18, -0.367, 0.167, 0.532, 0.181, -0.072)
    ball(coat, sign * 0.227, 0.417, -0.14, 0.149, 0.153, 0.495, hands ? 1.077 : -0.614)
    ball(
      skin,
      sign * 0.253,
      hands ? 0.772 : 0.313,
      hands ? -0.165 : -0.36,
      0.092,
      0.329,
      0.104,
      hands ? 0.08 : 0.91,
    )
    ball(skin, sign * 0.253, hands ? 0.959 : 0.408, hands ? -0.172 : -0.503, 0.127, 0.161, 0.126)
  }
}
function* coaster(root, batch) {
  // Keep two running lanes stacked vertically over the narrow 44×20 m
  // footprint at the very end of the pier. Nothing runs below the deck.
  const track = [
    [0, 1.35, 496],
    [13, 1.35, 496],
    [18, 1.5, 497],
    [21, 2.1, 501],
    [21, 3.1, 507],
    [18, 4, 510],
    [15, 4.6, 511],
    [-11, 14.7, 511],
    [-15, 15.1, 510.3],
    [-16, 15.1, 507.9],
    [-14, 15.1, 505.9],
    [-9, 15.05, 505.9],
    [13, 14.1, 506],
    [16, 13.8, 505.1],
    [16, 13.66, 502.1],
    [13, 13.4, 500.5],
    [-11, 12.1, 500.3],
    [-15, 11.1, 501.7],
    [-16, 9.8, 504.4],
    [-13, 8.33, 506],
    [-3, 3.1, 507],
    [7, 7.5, 507],
    [12, 7.1, 506],
    [14, 6.2, 503.5],
    [12, 5.5, 501.2],
    [8, 4.37, 501.1],
    [0, 2.9, 501.1],
    [-9, 5.81, 501],
    [-12, 5.88, 503],
    [-13, 4.85, 507.8],
    [-15.36, 3.72, 509.24],
    [-17.4, 2.9, 507],
    [-17.7, 2.16, 501],
    [-15.6, 1.56, 497],
    [-11, 1.35, 496],
  ]
  const curve = new T.CatmullRomCurve3(
    track.map((p) => v(...p)),
    true,
  )
  curve.arcLengthDivisions = 1400
  const length = curve.getLength()
  const point = (s) => curve.getPointAt(turns(s))
  function frame(f) {
    const p = point(f),
      ahead = point(f + 0.002),
      behind = point(f - 0.002)
    const front = ahead.clone().sub(behind).normalize()
    const across = front.clone().cross(up).normalize()
    const bend = across.dot(ahead.add(behind).addScaledVector(p, -2))
    across.applyAxisAngle(front, clamp(bend * 2.4, -0.5, 0.5))
    const vertical = across.clone().cross(front)
    const q = new T.Quaternion().setFromRotationMatrix(
      new T.Matrix4().makeBasis(across, vertical, front.negate()),
    )
    return { p, q, across, vertical }
  }
  const sections = safe ? 210 : mobile ? 280 : 460
  const lines = [[], [], []]
  let last
  for (let i = 0; i < sections; i++) {
    const f = i / sections
    const { p, q, across, vertical } = frame(f)
    const a = p.clone().addScaledVector(across, -0.757),
      b = p.clone().addScaledVector(across, 0.757)
    const low = p.clone().addScaledVector(vertical, -0.43)
    lines[0].push(a)
    lines[1].push(b)
    lines[2].push(low)
    const e = new T.Euler().setFromQuaternion(q, 'YXZ')
    batch.b(i % 3 ? gold : red, p.x, p.y - 0.11, p.z, 1.85, 0.134, 0.153, e.y, e.z, e.x)
    if (!mobile) {
      beam(batch, gold, a, low, 0.077)
      beam(batch, gold, b, low, 0.077)
    }
    if (i % (mobile ? 4 : 7) === 0) {
      const foot = v(low.x, 0, low.z)
      // Keep the clearance of every lower crossing, including its riders.
      const clear = !track.some(([x, y, z]) => y < p.y - 2.5 && Math.hypot(x - p.x, z - p.z) < 3.25)
      if (clear) {
        beam(batch, ivory, foot, low, 0.245)
        batch.b(navy, foot.x, 0.19, foot.z, 0.69, 0.38, 0.69)
        if (last && p.y > 4 && last.y > 4 && low.distanceTo(last) < 9) {
          beam(batch, ivory, last.clone().setY(1), low, 0.116)
          beam(batch, ivory, last, foot.clone().setY(1), 0.116)
          beam(batch, red, last.clone().setY(1), foot.clone().setY(1), 0.1)
        }
        last = low
      } else last = null
    }
  }
  for (let i = 0; i < 3; i++) {
    yield
    const geo = new T.TubeGeometry(
      new T.CatmullRomCurve3(lines[i], true),
      sections * 2,
      i === 2 ? 0.132 : 0.091,
      mobile ? 6 : 10,
      true,
    )
    const rail = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({ color: i === 2 ? 0xdd8d1b : 0x7e3023, roughness: 0.39, metalness: 0.28 }),
    )
    rail.castShadow = rail.receiveShadow = true
    root.add(rail)
  }
  yield
  // Enclose the ride and platform, leaving the full central midway open.
  const boundary = [
    [-20, 493],
    [23.7, 493],
    [23.7, 513],
    [-20, 513],
    [-20, 493],
  ]
  for (let k = 1; k < boundary.length; k++) {
    const [x, z] = boundary[k - 1],
      [X, Z] = boundary[k]
    wall(pierPoint(x, z), pierPoint(X, Z), 2.4)
    const n = Math.ceil(Math.hypot(x - X, z - Z) / 1.74)
    for (let i = 0; i < n; i++) {
      const a = v(x + ((X - x) * i) / n, 0.66, z + ((Z - z) * i) / n),
        b = v(x + ((X - x) * (i + 1)) / n, 0.66, z + ((Z - z) * (i + 1)) / n)
      batch.put(pole, navy, a.x, 0.66, a.z, 0.102, 1.32, 0.102)
      for (const y of [0.37, 1.19]) beam(batch, ivory, a.setY(y), b.setY(y), 0.088)
      batch.put(gem, bulb, a.x, 1.41, a.z, 0.155, 0.155, 0.155)
    }
  }
  batch.b(0x986642, 0, 0.74, 494, 24, 1.43, 1.88)
  batch.b(ivory, 0, 1.48, 494, 24.5, 0.105, 2.01)
  for (let k = 0; k < 7; k++)
    batch.b(k % 2 ? gold : navy, 0, 0.1 + k * 0.201, 490.72 + k * 0.34, 4.62, 0.21, 0.358)
  entrance(batch, 'CRAZY MOUSE', 0, 492.5, 13.8, 5.13, '#96203d')
  const cars = []
  for (let n = 0; n < 4; n++) {
    const truck = group(root)
    const cabin = group(truck, 0, 0.42)
    const body = scenery(cabin, true),
      t = scenery(truck, true)
    const coat = flags[n]
    t.b(navy, 0, 0.21, 0, 1.7, 0.27, 1.42)
    for (const s of sides)
      for (const z of [-0.58, 0.58])
        t.put(pole, 0x222431, s * 0.757, 0.165, z, 0.36, 0.166, 0.36, 0, Math.PI / 2)
    body.put(cap, coat, 0, 0.19, 0, 2.49, 0.5, 2.49)
    body.put(cap, gold, 0, 0.039, 0, 2.54, 0.132, 2.54)
    for (const s of sides) {
      body.b(navy, 0, 0.68, s * 0.09, 2.06, 1.07, 0.174)
      body.b(0x282032, 0, 0.46, s * 0.52, 2.07, 0.142, 0.8)
      body.b(0xd2cfb8, 0, 0.86, s * 1.04, 1.76, 0.101, 0.091)
      for (const u of [-0.88, 0.88]) {
        body.put(pole, 0xc3c6c8, u, 0.65, s * 0.99, 0.074, 0.52, 0.074)
        body.put(orb, coat, u, 0.57, s * 0.46, 0.42, 0.54, 1.12)
        body.put(gem, bulb, u * 0.75, 0.33, s * 1.031, 0.2, 0.17, 0.2)
      }
    }
    if (!safe) {
      passenger(body, -0.413, 0.553, -0.41, 0, n, n === 2)
      if (n) passenger(body, 0.413, 0.553, -0.41, 0, n + 1, n === 1)
      if (n !== 2) passenger(body, -0.413, 0.553, 0.41, Math.PI, n + 2)
    }
    body.finish()
    t.finish()
    cars.push({ truck, cabin })
  }
  // Integrate a speed profile along the actual curve once, then sample
  // by elapsed time. The chain lift and station are slower than the drops.
  const clock = [0]
  for (let i = 0; i < 900; i++) {
    const p = point(i / 900),
      q = point((i + 1) / 900)
    const speed = p.z < 498 ? 6.15 : q.y > p.y && p.z > 509 ? 4.9 : Math.sqrt(41 + (16 - p.y) * 9.1)
    clock.push(clock.at(-1) + length / 900 / speed)
  }
  const duration = clock.at(-1)
  function sample(t) {
    const phase = turns(t / duration) * duration
    let a = 0,
      b = 900
    while (b - a > 1) {
      const m = (a + b) >> 1
      if (clock[m] < phase) a = m
      else b = m
    }
    return (a + (phase - clock[a]) / (clock[b] - clock[a])) / 900
  }
  function move(t) {
    for (let i = 0; i < cars.length; i++) {
      const { truck, cabin } = cars[i]
      const f = sample(t - (i * duration) / cars.length),
        { p, q } = frame(f)
      truck.position.copy(p)
      truck.quaternion.copy(q)
      cabin.rotation.y = (1 - Math.cos(f * tau)) * Math.sin(f * tau * 3) * 0.64
    }
  }
  return {
    move,
    duration,
    seat: cars[0].cabin,
    eye: v(0.42, 1.59, -0.56),
    behind: v(3.48, 2.94, 4.53),
    speed: 0.73,
  }
}
function gallopers(root, batch) {
  const rotor = group(root, -20.29, 0, 380.8)
  const body = scenery(rotor, true)
  fence(-20.29, 380.8, 6.7, 5.4)
  body.put(cap, red, 0, 0.25, 0, 13.46, 0.5, 13.46)
  body.put(cap, gold, 0, 0.48, 0, 13.61, 0.128, 13.61)
  body.put(cap, 0xd39759, 0, 0.58, 0, 13.58, 0.113, 13.58)
  body.put(cap, teal, 0, 2.69, 0, 3.61, 4.16, 3.61)
  body.put(cap, gold, 0, 4.82, 0, 14.37, 0.68, 14.37)
  const segment = new T.ConeGeometry(0.5, 1, 3, 1, false, 0, tau / 28)
  const horses = []
  for (let j = 0; j < 28; j++) {
    const a = (j * tau) / 28,
      x = Math.sin(a),
      z = Math.cos(a)
    body.put(segment, j % 2 ? ivory : red, 0, 6.49, 0, 14.36, 2.91, 14.36, a)
    body.b(j % 2 ? teal : red, 7.15 * x, 4.84, 7.15 * z, 1.52, 0.56, 0.117, a)
    body.put(orb, ivory, 7.24 * x, 4.87, 7.24 * z, 1.06, 0.423, 0.094, a)
    for (const q of [-1, 1]) {
      body.put(gem, bulb, 7.19 * x, 4.82 + q * 0.32, 7.19 * z, 0.132, 0.132, 0.132)
      body.put(gem, bulb, 1.87 * x, 2.69 + q * 1.52, 1.87 * z, 0.174, 0.174, 0.174)
    }
    body.put(pole, gold, 1.85 * x, 2.68, 1.85 * z, 0.14, 4.14, 0.14)
    const r = j % 2 ? 3.51 : 5.57
    body.put(pole, gold, r * x, 2.58, r * z, 0.073, 4.2, 0.073)
    const horse = group(rotor, r * x, 1.71, r * z)
    horse.rotation.y = a - Math.PI * 0.5
    const { put, finish } = scenery(horse, true)
    const coat = [ivory, 0x774129, 0xe5bf78, 0x613937, ivory][j % 5],
      silk = flags[j % 4]
    put(orb, coat, 0, 0, 0, 0.53, 0.65, 1.61)
    put(orb, silk, 0, 0.214, 0.043, 0.575, 0.362, 0.74)
    put(orb, gold, 0, 0.358, 0.03, 0.43, 0.126, 0.66)
    put(orb, coat, 0, 0.326, -0.594, 0.39, 0.89, 0.449, 0, 0, -0.348)
    put(orb, 0x49282c, 0, 0.435, -0.431, 0.267, 0.81, 0.255, 0, 0, -0.431)
    put(orb, coat, 0, 0.64, -0.861, 0.38, 0.421, 0.674, 0, 0, -0.29)
    put(orb, silk, 0, 0.605, -0.971, 0.399, 0.397, 0.091, 0, 0, -0.29)
    put(orb, 0x4e302b, 0, -0.137, 0.809, 0.224, 0.831, 0.22, 0, 0, -0.29)
    for (const side of sides) {
      put(gem, navy, side * 0.173, 0.708, -0.881, 0.052, 0.062, 0.064)
      put(gem, coat, side * 0.105, 0.883, -0.705, 0.108, 0.232, 0.126)
      for (const front of sides) {
        const ext = side * front * 0.165
        put(
          pole,
          coat,
          side * 0.16,
          -0.344,
          front * 0.48 + ext,
          0.136,
          0.634,
          0.134,
          0,
          0,
          -side * front * 0.56,
        )
        put(pole, navy, side * 0.16, -0.635, front * 0.48 + ext * 1.92, 0.153, 0.152, 0.169)
      }
    }
    if (!mobile && j > 0 && j % 4 === 2) passenger({ put }, 0, 0.446, 0.081, 0, j)
    finish()
    horses.push(horse)
  }
  body.put(orb, gold, 0, 7.97, 0, 0.72, 1.045, 0.72)
  body.put(pole, ivory, 0, 8.69, 0, 0.072, 1.33, 0.073)
  body.b(red, 0.521, 9.12, 0, 1.01, 0.497, 0.074)
  body.finish()
  sideEntry(root, 'GALLOPERS', -12.99, 380.8, 5.77, 3.35, '#0d675c')
  function move(t) {
    rotor.rotation.y = Math.PI + (t * tau) / 10
    horses.forEach((h, j) => (h.position.y = 1.72 + 0.21 * Math.sin(t * 2.513 + j * 1.52)))
  }
  return {
    move,
    duration: 20,
    seat: horses[0],
    eye: v(0, 1.27, 0.048),
    behind: v(-2.413, 1.901, 3.344),
    speed: 0.12,
  }
}
function tower(root, batch) {
  const x = 15.36,
    z = 447.35
  fence(x, z, 5.23, 3.2)
  const gondola = group(root, x, 0, z),
    chairs = scenery(gondola, true)
  batch.put(cap, blue, x, 0.24, z, 10.66, 0.48, 10.66)
  batch.put(cap, ivory, x, 0.53, z, 10.69, 0.12, 10.69)
  for (let k = 0; k < 26; k++) {
    batch.put(cap, k % 2 ? blue : 0x50bed2, x, 1.4 + k * 0.84, z, 1.69, 0.86, 1.69)
    for (let j = 0; j < 8; j++) {
      const a = (tau * j) / 8
      batch.put(
        gem,
        j % 2 ? gold : bulb,
        x + 0.86 * Math.sin(a),
        1.6 + k * 0.84,
        z + 0.86 * Math.cos(a),
        0.114,
        0.187,
        0.114,
      )
    }
  }
  batch.put(orb, red, x, 23.2, z, 4.18, 3.06, 4.18)
  batch.put(cap, gold, x, 22, z, 5.6, 0.4, 5.6)
  for (const side of sides) {
    batch.b(marquee('i220', '#1972b4'), x, 23.15, z + side * 1.99, 5.57, 1.62, 0.155, side > 0 ? 0 : Math.PI)
  }
  entrance(batch, 'i220', x, z - 6, 5.52, 3.38)
  chairs.put(cap, blue, 0, 0, 0, 5.8, 1.18, 5.8)
  chairs.put(cap, red, 0, -0.62, 0, 6.46, 0.22, 6.46)
  chairs.put(cap, ivory, 0, 0.67, 0, 5.85, 0.25, 5.85)
  for (let i = 0; i < 16; i++) {
    const a = (tau * i) / 16,
      s = Math.sin(a),
      c = Math.cos(a)
    chairs.b(0x27334a, s * 2.83, 0.31, c * 2.83, 1.057, 1.22, 0.23, a)
    chairs.b(i % 2 ? gold : red, s * 3.1, -0.31, c * 3.1, 1.14, 0.313, 0.826, a)
    chairs.b(red, s * 3.56, 0.134, c * 3.56, 1.251, 0.086, 0.086, a)
    chairs.put(pole, navy, s * 3.49 + c * 0.53, 0.053, c * 3.49 - s * 0.53, 0.067, 0.74, 0.067)
    if (!safe && Math.cos(a) > -0.92 && i % 3 !== 2)
      passenger(chairs, s * 3.081, -0.097, c * 3.081, a + Math.PI, i, true)
    chairs.put(gem, bulb, s * 3.15, -0.64, c * 3.15, 0.181, 0.182, 0.182)
  }
  chairs.finish()
  const seat = group(gondola, 0, 0, -3.18)
  const heights = [
    [0, 2],
    [2, 6],
    [6, 19.4],
    [7.4, 3.12],
    [9.4, 13.9],
    [11, 6],
    [13.5, 18.7],
    [15, 4.1],
    [16.6, 9],
    [18.2, 4],
    [19, 5],
    [21, 2],
  ]
  function move(t) {
    const f = turns(t / 21) * 21
    const b = heights.findIndex((h) => h[0] > f)
    const [t0, y0] = heights[b - 1],
      [t1, y1] = heights[b]
    gondola.position.y = y0 + (y1 - y0) * (0.5 - 0.5 * Math.cos((Math.PI * (f - t0)) / (t1 - t0)))
    gondola.rotation.y = (t * tau) / 10.5
  }
  return { move, duration: 21, seat, eye: v(0, 0.94, 0), behind: v(4.17, 2.28, -4.66), speed: 0.22 }
}
function helter(root, batch) {
  const x = -42.64,
    z = 402.75
  fence(x, z, 5.34, 13.5)
  const cone = new T.ConeGeometry(0.5, 1, 32)
  for (let k = 0; k < 29; k++) {
    const d = 7.62 - k * 0.122
    batch.put(cap, k % 2 ? red : ivory, x, 0.25 + k * 0.5, z, d, 0.501, d)
  }
  batch.put(cap, navy, x, 13.87, z, 6.63, 0.258, 6.63)
  for (let j = 0; j < 16; j++) {
    const a = (tau * j) / 16
    batch.put(pole, ivory, x + Math.sin(a) * 2.92, 14.99, z + Math.cos(a) * 2.92, 0.112, 2.38, 0.112)
  }
  batch.put(cone, red, x, 17.84, z, 7.28, 4.03, 7.28)
  batch.put(orb, gold, x, 19.95, z, 0.51, 0.82, 0.51)
  batch.b(blue, x + 0.85, 20.18, z, 1.73, 0.74, 0.08)
  const spiral = (f, r = 0) => {
    const a = 3.5 * tau * (1 - f) - Math.PI / 2
    const d = 5.04 - 2.1 * (1 - f) + r
    return v(x + Math.cos(a) * d, 13.34 - 12.84 * f, z + Math.sin(a) * d)
  }
  // Concave chute with rolled outer lips.
  const pos = [],
    ix = []
  for (let i = 0; i <= 256; i++) {
    for (let j = 0; j <= 10; j++) {
      const k = (j - 5) / 5
      const p = spiral(i / 256, 0.762 * k)
      pos.push(p.x, p.y + 0.41 * k ** 4, p.z)
      const n = i * 11 + j
      if (i * j > 0) ix.push(n - 12, n - 11, n, n - 12, n, n - 1)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setIndex(ix)
  geo.computeVertexNormals()
  const chute = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ color: gold, side: T.DoubleSide, metalness: 0.28 }),
  )
  chute.castShadow = chute.receiveShadow = true
  root.add(chute)
  for (const side of sides) {
    const curve = new T.CatmullRomCurve3(
      Array.from({ length: 160 }, (_, i) => spiral(i / 159, side * 0.76).add(v(0, 0.41, 0))),
    )
    root.add(new T.Mesh(new T.TubeGeometry(curve, 296, 0.067, 7), new T.MeshStandardMaterial({ color: red })))
  }
  const seat = group(root)
  const rug = scenery(seat, true)
  rug.b(0xb36635, 0, 0.057, 0, 0.786, 0.087, 1.26)
  rug.finish()
  sideEntry(root, 'HELTER SKELTER', x + 5.74, z, 6.13, 3.74, '#981f34')
  function move(t) {
    const f = clamp(t / 9.5, 0, 0.9999) ** 1.21
    const p = spiral(f),
      q = spiral(f + 0.001)
    seat.position.copy(p)
    seat.rotation.set(-0.12, Math.atan2(p.x - q.x, p.z - q.z), -0.07, 'YXZ')
  }
  return {
    move,
    duration: 9.5,
    seat,
    eye: v(0, 0.95, 0),
    behind: v(2.89, 2.47, 2.21),
    speed: 0.34,
    hide: true,
  }
}
function airRace(root, batch) {
  const x = 28.38,
    z = 390.92
  fence(x, z, 9.14, 3.17)
  batch.put(cap, navy, x, 0.223, z, 18.43, 0.43, 18.43)
  batch.put(cap, blue, x, 0.49, z, 18.24, 0.099, 18.24)
  batch.put(cap, gold, x, 3.57, z, 3.8, 6.45, 3.8)
  const rotor = group(root, x, 5.9, z),
    structure = scenery(rotor, true)
  const planes = []
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6
    const tip = v(7.67 * Math.sin(a), 0, 7.67 * Math.cos(a))
    beam(structure, gold, v(0, 1, 0), tip, 0.53)
    beam(structure, ivory, v(0, -2, 0), tip, 0.247)
    const arm = group(rotor, tip.x, 0, tip.z)
    // Face along the direction of travel so the centre shaft stays to the side.
    arm.rotation.y = a - Math.PI / 2
    const plane = group(arm)
    const gondola = scenery(plane, true)
    const coat = flags[i % 4]
    gondola.put(orb, coat, 0, -0.81, 0, 1.85, 1.1, 3.66)
    gondola.put(orb, gold, 0, -0.71, -1.5, 1.17, 0.97, 1.04)
    gondola.b(coat, 0, -0.64, 0, 4.48, 0.23, 0.82)
    gondola.b(ivory, 0, -0.564, 1.246, 1.61, 0.151, 0.425)
    gondola.b(coat, 0, -0.273, 1.41, 0.121, 0.9, 0.45)
    for (const s of sides) {
      gondola.b(0x251f29, s * 0.46, 0.107, 0.38, 0.764, 1.32, 0.318)
      gondola.b(navy, s * 0.46, -0.35, 0.025, 0.739, 0.277, 0.738)
      gondola.b(gold, s * 0.46, 0.03, -0.45, 0.793, 0.103, 0.112)
      gondola.put(gem, bulb, s * 2.2, -0.656, 0, 0.238, 0.222, 0.284)
    }
    if (!safe) {
      passenger(gondola, -0.46, -0.161, 0.091, 0, i)
      if (i && i % 2 === 1) passenger(gondola, 0.46, -0.161, 0.091, 0, i + 1, true)
    }
    gondola.finish()
    planes.push(plane)
  }
  structure.put(orb, red, 0, 1.24, 0, 4.57, 2.45, 4.57)
  structure.finish()
  sideEntry(root, 'AIR RACE', x - 9.69, z, 7.65)
  function move(t) {
    rotor.rotation.y = (t * tau) / 11.5 + Math.PI
    planes.forEach((p, i) => {
      p.rotation.z = Math.sin((t * tau) / 4.6 + i * 1.41) * 1.26
    })
  }
  return {
    move,
    duration: 23,
    seat: planes[0],
    eye: v(0.44, 0.77, -0.071),
    behind: v(2.81, 2.45, 4.41),
    speed: 0.41,
  }
}

export function fairground(scene, renderer) {
  let root,
    rides,
    active = null
  function* build() {
    const [x, z] = pierPoint(0, 0)
    root = new T.Group()
    root.position.set(x, deckY, z)
    root.rotation.y = -0.092
    const staticArt = scenery(root, true)
    const basic = { carousel: gallopers, tower, slide: helter, 'air-race': airRace }
    const extra = yield* moreRides(root, staticArt, {
      bulb,
      gem,
      cap,
      marquee,
      passenger,
      sideEntry,
      entrance,
      fence,
      beam,
    })
    const built = []
    for (const [id] of fairStops) {
      if (id === 'coaster') built.push(yield* coaster(root, staticArt))
      else built.push(basic[id]?.(root, staticArt) || extra[id])
      yield
    }
    yield* staticArt.assemble()
    root.userData.lod = sceneryLod(root, mobile)
    if (!safe) root.userData.rides = yield* rideBatches(root)
    yield* prepareCanvases(root, renderer)
    rides = built
  }
  // Spread the pier's first build across the approach. A direct visit or
  // boarding a ride must always have the complete fairground immediately.
  let pending,
    lastAnimated = -Infinity
  function prepare(urgent) {
    pending ??= build()
    const deadline = performance.now() + 1.6
    do {
      if (pending.next().done) {
        pending = null
        return
      }
    } while (urgent || performance.now() < deadline)
  }
  function update(t, focus) {
    const range = Math.hypot(focus.x + 107, focus.z - 1227)
    const reach = focus.flying ? (safe ? 548 : mobile ? 755 : 1570) : safe ? 182 : mobile ? 274 : 630
    const close = range < reach
    if (!rides && range < reach + (focus.flying ? 140 : 58)) prepare(close)
    if (!rides) return
    // Hidden moving rides would still update their entire transform tree.
    if (!close) {
      if (root.parent) root.removeFromParent()
      return
    }
    if (!root.parent) scene.add(root)
    root.userData.lod?.(Math.max(0, range - 99))
    if (focus.flying && range > 310 && t - lastAnimated < 0.068) return
    lastAnimated = t
    for (const ride of rides) {
      const aboard = ride === active
      ride.seat.visible = aboard || !ride.hide
      if (!ride.hide && !aboard) ride.move(t)
    }
    root.userData.rides?.(range, !!active)
  }
  function board(entry, position) {
    if (!rides) prepare(true)
    const ride = rides[fairStops.indexOf(entry)]
    active = ride
    ride.clock = 0
    ride.board?.()
    let chase = false,
      yaw = 0,
      tilt = 0
    const eye = v(),
      aim = v(),
      q = new T.Quaternion()
    return {
      name: entry[1],
      key(code) {
        if (code === 'KeyC') {
          chase = !chase
          yaw = tilt = 0
        }
        return ['KeyE', 'Escape', 'KeyF', 'KeyR'].includes(code)
      },
      look(dx, dy) {
        yaw -= dx * 0.005
        tilt = clamp(tilt - dy * 0.004, -1.17, 1.17)
      },
      step(keys, dt) {
        ride.clock += dt
        this.done = ride.clock >= ride.duration
        ride.drive?.(keys, dt)
        ride.move(ride.clock)
        ride.seat.getWorldPosition(position)
        railSound(ride.speed)
        return (ride.hint?.(ride.clock) || entry[1]) + '  ·  C  View  ·  E  Leave'
      },
      passenger: true,
      camera(camera, sit) {
        const hips = {
          coaster: [0.42, 0.551, -0.41],
          carousel: [0, 0.446, 0.062],
          tower: [0, -0.092, 0.058],
          slide: [0, 0.168, 0.061],
          'air-race': [0.46, -0.172, 0.106],
        }
        if (chase)
          sit(ride.seat, ...(ride.hips || hips[entry[0]]), entry[0], 0.23 * Math.sin(ride.clock * 3.1))
        else sit(null)
        ride.seat.updateWorldMatrix(true, false)
        eye.copy(chase ? ride.behind : ride.eye).applyMatrix4(ride.seat.matrixWorld)
        camera.position.copy(eye)
        if (chase) {
          camera.lookAt(aim.set(0, 0.61, 0).applyMatrix4(ride.seat.matrixWorld))
        } else {
          ride.seat.getWorldQuaternion(q)
          camera.quaternion.copy(q)
          camera.rotateX(-0.08)
        }
        camera.rotateY(yaw)
        camera.rotateX(tilt)
      },
      leave() {
        active = null
        ride.leave?.()
        railSound(0)
        return entry.slice(2, 5)
      },
    }
  }
  return { update, board }
}
