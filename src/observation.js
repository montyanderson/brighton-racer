import * as T from 'three'
import { group, mesh, scenery, label, orb, pole, clamp, tau } from './art.js'
import { mobile, safe, far } from './device.js'
import { wall } from './streets.js'
import { railSound } from './audio.js'
import { panorama } from './skyline.js'
import { sides, cream, drum, iron } from './siteKit.js'
const X = -1085.3,
  Z = 539.6
const lead = 0x61757a,
  maroon = 0xa82439,
  silver = 0xcfd4d2
const curves = new T.CylinderGeometry(0.5, 0.5, 1, mobile ? 32 : 72)
const cupola = new T.LatheGeometry(
  [
    [0.002, 2.25],
    [0.425, 1.8],
    [1, 1.43],
    [1.24, 1.19],
    [1.46, 0.838],
    [1.58, 0.24],
    [1.6, 0],
  ].map((p) => new T.Vector2(...p)),
  8,
)
const reflection = new T.MeshStandardMaterial({ color: 0x2d5866, roughness: 0.14, metalness: 0.546 })
const stamps = new Map()
function title(text) {
  if (!stamps.has(text)) stamps.set(text, label(text, '#18353d', '#fff7da', 'bold 86px Georgia', 768, 109))
  return stamps.get(text)
}
export function tollhouse({ b, put }, node, site) {
  const east = site.x > X
  b(cream, 0, 1.433, 0, 8.16, 6.5, 8.421)
  for (const s of sides) {
    for (let k = -2; k <= 2; k++) {
      const x = k * 1.516
      b(reflection, x, 2.008, 4.245 * s, 1.296, 3.46, 0.117)
      b(reflection, 4.12 * s, 2.008, x, 0.134, 3.46, 1.296)
      for (const d of sides) {
        put(pole, cream, x + d * 0.685, 2.015, s * 4.37, 0.137, 4.09, 0.137)
        b(cream, x + d * 0.208, 2.181, s * 4.325, 0.047, 3.1, 0.061)
        b(cream, s * 4.214, 2.126, x + d * 0.208, 0.051, 3.06, 0.052)
      }
    }
    for (const h of [3.15, 3.53]) b(cream, 0, h, s * 4.293, 8.1, 0.063, 0.097)
    b(title(east ? 'i360  CAFÉ' : 'TICKETS'), 0, 4.128, s * 4.411, 4.861, 0.663, 0.104, s < 0 ? Math.PI : 0)
  }
  for (const h of [4.58, 4.918, 5.236]) b(h === 4.918 ? lead : cream, 0, h, 0, 8.94, 0.217, 9.19)
  for (let i = 0; i < 4; i++) {
    const a = (tau * i) / 4
    for (let j = -11; j <= 11; j++) {
      const x = Math.sin(a) * 4.368 + Math.cos(a) * j * 0.381,
        z = Math.cos(a) * 4.368 - Math.sin(a) * j * 0.381
      put(pole, cream, x, 5.583, z, 0.07, 0.742, 0.07)
      if (!safe) put(orb, cream, x, 5.876, z, 0.143, 0.145, 0.143)
    }
    b(cream, Math.sin(a) * 4.368, 5.868, Math.cos(a) * 4.368, 8.87, 0.089, 0.079, a)
  }
  put(curves, cream, 0, 5.878, 0, 3.74, 1.49, 3.74)
  put(cupola, lead, 0, 6.496, 0, 1.24, 1.03, 1.24, 0.393)
  put(pole, cream, 0, 9.663, 0, 0.082, 3.18, 0.082)
  b(maroon, 0.736, 10.618, 0, 1.36, 0.725, 0.068)
}
function buildPod(scene) {
  const pod = group(scene)
  const { b, put, finish } = scenery(pod, true)
  const window = new T.MeshPhysicalMaterial({
    color: 0x85c6d1,
    transparent: true,
    opacity: 0.185,
    roughness: 0.105,
    metalness: 0.235,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const shell = new T.LatheGeometry(
    [
      [2.03, -2.08],
      [4.6, -2.012],
      [7.2, -1.7],
      [8.424, -1.15],
      [8.79, -0.589],
      [9, 0.26],
      [8.978, 0.92],
      [8.64, 1.796],
      [8.19, 2.21],
      [7.468, 2.663],
      [6.346, 2.986],
      [4.62, 3.041],
      [3.127, 2.778],
      [2.1, 2.153],
    ].map(([r, y]) => new T.Vector2(r, y)),
    mobile ? 48 : 96,
  )
  mesh(pod, shell, window, 0, 0, 0, 1, 1, 1, false)
  const hub = new T.MeshStandardMaterial({ color: 0xaab8be, roughness: 0.296, metalness: 0.68 })
  put(curves, hub, 0, -1.478, 0, 16.23, 0.713, 16.23)
  put(curves, 0xc8c4be, 0, -1.109, 0, 16.52, 0.043, 16.52)
  put(curves, hub, 0, 0.016, 0, 5.94, 4.14, 5.94)
  for (const h of [-1.597, -1.48, -0.972, 1.73, 1.86])
    put(curves, h < -0.98 ? maroon : silver, 0, h, 0, h < 0 ? 15.69 : 6.61, 0.108, h < 0 ? 15.69 : 6.61)
  const ribs = [
    [8.32, -1.21],
    [8.824, -0.498],
    [8.955, 0.467],
    [8.943, 0.951],
    [8.628, 1.743],
    [8.104, 2.2],
    [7.427, 2.635],
    [6.326, 2.951],
    [4.623, 2.99],
    [3.139, 2.728],
    [2.421, 2.36],
  ]
  for (let i = 0; i < 32; i++) {
    const a = (tau * i) / 32,
      s = Math.sin(a),
      c = Math.cos(a)
    for (let j = 1; j < ribs.length; j++) {
      const [r, h] = ribs[j - 1],
        [R, H] = ribs[j],
        m = (r + R) / 2
      b(
        lead,
        s * m,
        (h + H) * 0.5,
        c * m,
        0.062,
        Math.hypot(H - h, R - r) + 0.019,
        0.083,
        a,
        0,
        Math.atan2(R - r, H - h),
      )
    }
    b(lead, s * 7.96, -0.58, c * 7.96, 0.048, 1.04, 0.058, a)
    for (const [r, h] of [
      [7.99, -0.087],
      [8.954, 0.472],
      [8.084, -1.166],
      [6.37, 2.919],
    ])
      b(silver, s * r, h, c * r, r * 0.211, 0.052, 0.052, a)
    if (i % 4 === 0) b(title('Brighton i360'), 3 * s, 0.65, 3 * c, 2.372, 0.471, 0.057, a)
    // Circular counter with display shelving and a view toward the water.
    if (i < 10 || i > 20) continue
    b(hub, 4.7 * s, -0.58, 4.7 * c, 1.024, 1.151, 0.751, a)
    b(cream, 4.765 * s, 0.035, 4.765 * c, 1.104, 0.086, 0.962, a)
    if (!safe)
      for (let j = 0; j < 4; j++) {
        const bangle = a + 0.039 * j
        put(
          pole,
          j % 2 ? 0x217058 : maroon,
          4.542 * Math.sin(bangle),
          0.236,
          4.542 * Math.cos(bangle),
          0.108,
          0.314,
          0.108,
        )
        put(pole, lead, 4.542 * Math.sin(bangle), 0.422, 4.542 * Math.cos(bangle), 0.041, 0.089, 0.041)
      }
  }
  finish()
  return { pod, window }
}
export function observation(scene) {
  const { put, b, finish } = scenery(scene, true)
  put(curves, 0xaab2ad, X, 77.6, Z, 3.92, 162, 3.92)
  put(curves, cream, X, -1.67, Z, 17.9, 4.36, 17.9)
  put(curves, reflection, X, -0.31, Z, 18.14, 1.819, 18.14)
  for (const y of [0.5, 0.98]) put(curves, silver, X, y, Z, 18.51, 0.121, 18.51)
  const cap = title('Brighton  i360')
  for (let i = 0; i < 16; i++) {
    const a = (tau * i) / 16,
      s = Math.sin(a),
      c = Math.cos(a)
    const p = (j) => [X + 9.03 * Math.sin((j * tau) / 16), Z + 9.03 * Math.cos((j * tau) / 16)]
    wall(p(i), p(i + 1), 4.8)
    b(lead, X + s * 9.064, -0.281, Z + c * 9.064, 0.174, 2.14, 0.161, a)
    if (i % 4 === 0) b(cap, X + 9.248 * s, 0.306, Z + 9.248 * c, 4.12, 0.666, 0.18, a)
  }
  for (let i = 0; i < 15; i++) put(curves, 0x899296, X, 6 + i * 10.3, Z, 3.98, 0.042, 3.98)
  put(curves, iron, X, 158.8, Z, 4.021, 0.42, 4.021)
  put(orb, 0xff5252, X, 159.25, Z, 0.777, 0.698, 0.777)
  finish()
  const { pod, window } = buildPod(scene)
  let active = false,
    height = 4.38,
    view = null,
    phase = 0,
    previous = 0
  function update(t, p) {
    pod.visible = active || Math.hypot(p.x - X, p.z - Z) < far + 22
    if (!active) {
      phase += clamp(t - previous, 0, 0.1) * 0.029
      height = 4.38 + 68.175 * (1 - Math.cos(phase))
    }
    previous = t
    pod.position.set(X, height, Z)
    window.opacity = active ? 0.083 : 0.534
  }
  function board(entry, position) {
    view = panorama(scene, X, Z)
    active = true
    let clock = 0,
      chase = false,
      tilt = 0,
      orbit = 0,
      manual = false
    return {
      name: 'Brighton i360',
      pod: true,
      key(code) {
        if (code === 'KeyC') chase = !chase
        return ['KeyE', 'KeyF', 'KeyR', 'Escape'].includes(code)
      },
      look(dx, dy) {
        orbit += dx * 0.005
        tilt = clamp(tilt - dy * 0.004, -0.885, 0.945)
        manual = true
      },
      step(keys, dt) {
        clock += dt * (keys.boost ? 2.6 : 1)
        const t = clamp(Math.min(clock / 18, (49 - clock) / 18), 0, 1)
        height = 4.38 + 136.35 * (0.5 - 0.5 * Math.cos(t * Math.PI))
        phase = (clock > 31 ? 2 - t : t) * Math.PI
        this.done = clock >= 49
        if (keys.a || keys.d) {
          orbit += ((keys.d ? 1 : 0) - (keys.a ? 1 : 0)) * dt * 0.954
          manual = true
        }
        if (!manual) orbit = -2.37 + (clock * tau) / 50
        position.set(X + 6.93 * Math.sin(orbit), height - 0.942, Z - 6.93 * Math.cos(orbit))
        railSound(clock < 18 || clock > 31 ? 0.063 : 0)
        return Math.round(height + 1.071) + ' m  ·  A/D  Rotate  ·  C  View  ·  E  Leave'
      },
      camera(camera) {
        const s = Math.sin(orbit),
          c = Math.cos(orbit)
        camera.far = view.far
        camera.position.set(X + s * 7.01, height + 0.594, Z - c * 7.01)
        if (chase) {
          camera.position.set(X - s * 27.64, height + 16.72, Z + c * 27.64)
          camera.lookAt(X, height - 1.714, Z)
        } else {
          camera.lookAt(X + s * 8.01, height + 0.594, Z - c * 8.01)
        }
        // Keep the horizon level. Dragging takes you around the glass,
        // leaving the bar behind you as you turn towards the Channel.
        const sea = clamp((-c + 0.15) * 1.1, 0, 1)
        camera.rotateX(tilt - (chase ? 0 : 0.085 + (0.466 - 0.254 * sea) * clamp(height / 119, 0, 1)))
      },
      leave() {
        active = false
        railSound(0)
        view.dispose()
        view = null
        return entry.slice(2, 5)
      },
    }
  }
  return { board, update }
}
