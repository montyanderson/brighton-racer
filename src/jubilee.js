import * as T from 'three'
import { canvas, box, group, orb, pole, tau, label } from './art.js'
import { cream, drum, iron, brass, sides } from './siteKit.js'
import { mobile, safe } from './device.js'

const granite = 0xba8276,
  pale = 0xf3e9d2,
  sea = 0x628277,
  slate = 0x323432
const arch = new T.TorusGeometry(1, 0.079, 6, mobile ? 12 : 28, Math.PI)
const rim = new T.TorusGeometry(1, 0.068, 6, mobile ? 20 : 40)
const octagon = new T.CylinderGeometry(0.5, 0.5, 1, 8)
const disc = new T.CircleGeometry(1, mobile ? 32 : 64)
const crown = new T.LatheGeometry(
  [
    [1.629, 0],
    [1.63, 0.16],
    [1.592, 0.264],
    [1.45, 0.37],
    [1.258, 0.82],
    [1.16, 1.1],
    [0.994, 1.379],
    [0.82, 1.6],
    [0.513, 1.777],
    [0.41, 1.94],
    [0.365, 2.16],
    [0.011, 2.16],
  ].map((p) => new T.Vector2(...p)),
  16,
)
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
let lit
const plaques = new Map()
function face() {
  if (lit) return lit
  const map = canvas(768, 768, (g) => {
    g.fillStyle = '#fff6d5'
    g.fillRect(0, 0, 768, 768)
    g.translate(384, 384)
    g.textAlign = 'center'
    g.fillStyle = '#282f2e'
    g.font = 'bold 85px Georgia'
    for (let i = 0; i < 60; i++) {
      g.fillRect(-3, -373, 6, i % 5 ? 17 : 29)
      if (i % 5 === 0)
        g.fillText(
          ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i / 5],
          0,
          -251,
          139,
        )
      g.rotate(tau / 60)
    }
    for (const r of [362, 225, 210, 64]) {
      g.beginPath()
      g.arc(0, 0, r, 0, tau)
      g.lineWidth = r === 225 ? 8 : 3
      g.strokeStyle = '#2c322a'
      g.stroke()
    }
    g.fillStyle = '#955337'
    g.font = 'bold 29px Georgia'
    g.fillText('JAMES WILLING', 0, -92)
    g.fillText('1887', 0, 149)
  })
  lit = new T.MeshBasicMaterial({ map })
  return lit
}
export function jubilee({ b, put, column }, root) {
  const hands = []
  // The tower changes from a panelled square plinth to an octagonal
  // lantern under the copper roof. The four ship signs point along the streets.
  b(granite, 0, 0.931, 0, 4.06, 3.92, 4.06)
  b(pale, 0, 6.2, 0, 3.68, 7.4, 3.68)
  b(cream, 0, 12.03, 0, 3.35, 4.72, 3.35)
  for (const [y, w, h] of [
    [0.24, 5, 0.193],
    [0.57, 4.67, 0.28],
    [1.021, 4.36, 0.279],
    [2.43, 4.27, 0.23],
    [2.81, 4.58, 0.224],
    [3.14, 4.43, 0.31],
    [8.45, 4.17, 0.16],
    [8.665, 4.48, 0.251],
    [9.31, 4.54, 0.232],
    [9.91, 4.19, 0.169],
    [10.17, 3.875, 0.15],
    [13.87, 3.84, 0.28],
    [14.57, 4.08, 0.24],
    [14.91, 4.389, 0.213],
  ]) {
    b(y < 2 ? granite : pale, 0, y, 0, w, h, w)
  }
  for (let side = 0; side < 4; side++) {
    const a = (side * Math.PI) / 2,
      c = Math.cos(a),
      s = Math.sin(a)
    function m(g, col, x, y, z, w, h, d, r = 0, rx = 0) {
      put(g, col, x * c + z * s, y, -x * s + z * c, w, h, d, a, r, rx)
    }
    function panel(col, x, y, z, w, h, d, r = 0) {
      b(col, x * c + z * s, y, -x * s + z * c, w, h, d, a, r)
    }
    panel(granite, 0, 1.744, 2.08, 2.547, 0.97, 0.184)
    panel(0xddcbb1, 0, 5.615, 1.859, 2.24, 4.02, 0.068)
    panel(pale, 0, 5.14, 1.963, 1.92, 2.875, 0.15)
    m(arch, cream, 0, 6.544, 2.015, 1.02, 1.172, 1.04)
    m(rim, granite, 0, 6.049, 2.103, 0.847, 0.85, 1.4)
    m(disc, 0x674036, 0, 6.049, 2.094, 0.842, 0.844, 1)
    // Raised stone cameos and shoulder reliefs.
    m(orb, 0xece1cd, 0, 6.215, 2.153, 0.616, 0.857, 0.259)
    m(orb, cream, 0, 5.652, 2.157, 0.983, 0.457, 0.211)
    for (let j = 0; j < 14 && !safe; j++)
      m(
        orb,
        pale,
        0.313 * Math.cos(j * 0.294),
        6.389 + 0.319 * Math.sin(j * 0.294),
        2.201,
        0.163,
        0.182,
        0.17,
      )
    for (const k of sides) {
      panel(granite, k * 1.505, 5.798, 1.932, 0.547, 5.193, 0.29)
      column(granite, k * 1.509 * c + 2.246 * s, 3.444, -k * 1.509 * s + 2.246 * c, 0.459, 4.445)
      for (const h of [3.31, 3.526, 7.85, 8.15, 8.33]) m(drum, cream, k * 1.51, h, 2.246, 0.667, 0.207, 0.669)
      for (const j of sides) {
        m(orb, cream, k * 1.51 + j * 0.248, 8.01, 2.396, 0.193, 0.378, 0.31, -j * 0.47)
        m(rim, pale, k * 1.51 + j * 0.222, 8.177, 2.529, 0.114, 0.112, 1.097)
      }
      panel(cream, k * 1.523, 9.709, 2.164, 1.667, 0.238, 0.423, -k * 0.463)
      for (let j = 0; j < 9; j++) panel(pale, k * 1.668, 10.548 + j * 0.386, 1.71, 0.391, 0.33, 0.33)
      m(orb, granite, k * 1.632, 12.058, 1.905, 0.194, 1.519, 0.161)
      m(orb, pale, k * 1.627, 11.29, 1.905, 0.276, 0.501, 0.257)
      panel(pale, k * 1.747, 15.27, 1.748, 0.449, 0.478, 0.482)
      m(orb, granite, k * 1.747, 15.795, 1.748, 0.461, 0.605, 0.483)
      m(orb, cream, k * 1.747, 16.103, 1.748, 0.228, 0.311, 0.24)
    }
    const title = ['TO THE SEA', 'TO KEMP TOWN', 'TO THE STATION', 'TO HOVE'][side]
    if (!plaques.has(title))
      plaques.set(title, label(title, '#e5d7b8', '#604132', 'bold 83px Georgia', 512, 92))
    panel(0xb49c71, 0, 8.925, 2.351, 2.051, 0.373, 0.723)
    panel(plaques.get(title), 0, 8.964, 2.747, 2.12, 0.347, 0.057)
    for (let i = -6; i <= 6; i++) {
      panel(cream, i * 0.293, 14.681, 1.961, 0.17, 0.229, 0.194)
      m(pole, granite, i * 0.279, 14.212, 1.859, 0.129, 0.526, 0.146)
      if (!mobile) m(orb, cream, i * 0.279, 14.217, 1.854, 0.204, 0.292, 0.199)
    }
    m(rim, iron, 0, 12.023, 1.841, 1.394, 1.394, 1.621)
    m(rim, brass, 0, 12.023, 1.884, 1.34, 1.34, 0.963)
    m(disc, face(), 0, 12.023, 1.934, 1.319, 1.319, 1)
    const dial = group(root, 1.985 * s, 12.023, 1.985 * c)
    dial.rotation.y = a
    for (let hand = 0; hand < 2; hand++) {
      const pin = group(dial, 0, 0, 0.025 * hand)
      box(pin, slate, 0, hand ? 0.521 : 0.318, 0, hand ? 0.058 : 0.089, hand ? 1.26 : 0.943, 0.023)
      box(pin, slate, 0, hand ? 0.946 : 0.618, 0, 0.147, 0.152, 0.027).rotation.z = Math.PI / 4
      hands.push(pin)
    }
    m(orb, brass, 0, 12.023, 2.069, 0.171, 0.171, 0.13)
    panel(sea, 0, 15.997, 1.281, 1.427, 1.84, 0.266)
    m(rim, cream, 0, 16.248, 1.501, 0.496, 0.613, 1.821)
    m(orb, granite, 0, 16.248, 1.466, 1.04, 1.172, 0.155)
    m(arch, pale, 0, 16.574, 1.455, 0.813, 0.885, 1.512)
  }
  put(octagon, sea, 0, 15.799, 0, 3.39, 1.81, 3.39, Math.PI / 8)
  put(crown, sea, 0, 16.641, 0, 1, 1, 1)
  for (const [h, w] of [
    [16.65, 3.461],
    [18.719, 0.917],
    [19.082, 0.688],
    [19.281, 0.475],
    [21.868, 0.271],
  ])
    put(drum, brass, 0, h, 0, w, 0.126, w)
  put(pole, slate, 0, 20.347, 0, 0.139, 4.22, 0.139)
  put(orb, brass, 0, 19.921, 0, 0.886, 0.886, 0.886)
  b(brass, 0.11, 22.175, 0, 1.597, 0.096, 0.117)
  b(brass, 0.687, 22.171, 0, 0.562, 0.414, 0.104)
  let stamp = -1
  root.userData.update = () => {
    const tick = Math.floor(Date.now() / 60000)
    if (stamp === tick) return
    stamp = tick
    const [h, m] = clock.format(new Date()).split(':').map(Number)
    for (let j = 0; j < hands.length; j++) hands[j].rotation.z = -tau * (j % 2 ? m / 60 : h / 12 + m / 720)
  }
  root.userData.update()
}
