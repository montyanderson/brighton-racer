import * as T from 'three'
import { box, canvas, group, scenery, v, clamp, pole, orb } from './art.js'
import { sides, cream, brass } from './siteKit.js'
import { board, glow } from './esplanadeKit.js'
import { railSound } from './audio.js'
import { liftFloors, liftSite, terraceStops } from './terracePlan.js'
import { point } from './esplanadePlan.js'
import { mobile } from './device.js'
import { seaReach } from './visibility.js'
const green = 0x2b6058,
  gilt = 0xd3ac69,
  walnut = 0x683923,
  mahogany = 0x422116,
  creamPaint = 0xebe2c2
const landings = ['Madeira Drive', 'Madeira Walk', 'Marine Parade']
function dial() {
  const map = canvas(768, 306, (g, w, h) => {
    g.fillStyle = '#6a3820'
    g.fillRect(0, 0, w, h)
    for (const [r, c] of [
      [303, '#301709'],
      [295, '#be8937'],
      [281, '#f1d59b'],
      [275, '#ffeac4'],
    ]) {
      g.fillStyle = c
      g.beginPath()
      g.arc(w / 2, h - 4, r, Math.PI, 2 * Math.PI)
      g.fill()
    }
    g.translate(w * 0.5, h - 18)
    g.fillStyle = '#163832'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = 'bold 82px Georgia'
    for (let j = -14; j <= 14; j++) {
      g.save()
      g.rotate((j * Math.PI) / 32)
      if (j % 10 === 0) g.fillText(['G', '1', '2'][1 + j / 10], 0, -169)
      g.fillRect(-3, -245, 6, j % 5 === 0 ? 28 : 13)
      g.restore()
    }
  })
  return new T.MeshBasicMaterial({ map })
}
// The closed car has its own layer. Terrain, pedestrians, the walk and
// the flint retaining wall must never slice across the passenger view.
function cabin(scene) {
  const root = group(scene)
  const shell = scenery(root, true)
  const { put, b } = shell
  b(mahogany, 0, -0.081, 0, 3.15, 0.162, 3.12)
  b(creamPaint, 0, 2.923, 0, 3.15, 0.121, 3.15)
  for (let i = -7; i <= 7; i++) {
    b(i % 2 ? 0x75402d : walnut, i * 0.202, 0.009, 0, 0.199, 0.019, 3.072)
    b(gilt, i * 0.202, 0.019, -1.164, 0.201, 0.029, 0.049)
  }
  put(pole, brass, 0, 2.775, 0, 1.072, 0.121, 1.072)
  put(orb, glow, 0, 2.719, 0, 0.977, 0.174, 0.977)
  for (const s of sides) {
    b(walnut, s * 1.524, 1.458, 0, 0.12, 2.913, 3.068)
    b(walnut, 0, 1.457, s * 1.524, 3.123, 2.913, 0.123)
    for (const y of [0.147, 0.919, 2.446, 2.712, 2.814]) {
      b(mahogany, s * 1.439, y, 0, 0.089, 0.108, 3.012)
      b(gilt, s * 1.386, y, 0, 0.021, 0.031, 3.012)
    }
    for (let j = -2; j <= 2; j++) {
      b(mahogany, 1.456 * s, 0.533, j * 0.574, 0.036, 0.568, 0.492)
      b(walnut, 1.428 * s, 0.533, j * 0.574, 0.022, 0.51, 0.425)
      b(green, 1.45 * s, 1.704, j * 0.574, 0.043, 1.264, 0.497)
      for (const t of sides) b(gilt, 1.413 * s, 1.704, j * 0.574 + t * 0.227, 0.036, 1.281, 0.043)
      for (const t of sides) b(gilt, 1.409 * s, 1.703 + t * 0.607, j * 0.574, 0.037, 0.039, 0.488)
      b(brass, s * 1.425, 1.693, j * 0.574, 0.024, 0.618, 0.052, 0, 0, -0.534)
      b(brass, s * 1.425, 1.693, j * 0.574, 0.024, 0.618, 0.052, 0, 0, 0.534)
    }
    put(pole, gilt, 1.334 * s, 0.928, 0, 0.061, 2.927, 0.061, 0, 0, Math.PI / 2)
    b(gilt, 1.067 * s, 1.212, -1.364, 0.073, 2.461, 0.132)
    b(mahogany, 1.248 * s, 1.267, -1.422, 0.298, 2.535, 0.102)
    b(green, s * 1.239, 1.427, -1.347, 0.216, 1.482, 0.075)
    for (let i = 0; i < 3; i++) {
      put(orb, brass, 1.247 * s, 1.162 + i * 0.218, -1.29, 0.133, 0.133, 0.056)
      put(orb, cream, 1.247 * s, 1.162 + i * 0.218, -1.263, 0.081, 0.081, 0.036)
    }
  }
  b(mahogany, 0, 1.18, -1.441, 2.121, 2.381, 0.083)
  for (let i = -3; i <= 3; i++) {
    b(0x876046, i * 0.298, 1.149, -1.388, 0.28, 2.271, 0.026)
    b(0x39241c, i * 0.298, 1.298, -1.371, 0.245, 1.853, 0.021)
  }
  b(walnut, 0, 2.511, -1.347, 2.177, 0.643, 0.082)
  b(
    board('M A D E I R A    L I F T', '#2b5c52', '#fae7b2', 'bold 80px Georgia'),
    0,
    2.132,
    -1.276,
    1.819,
    0.221,
    0.048,
  )
  b(dial(), 0, 2.514, -1.273, 1.291, 0.515, 0.027)
  for (const y of [2.019, 0.15, 2.254, 2.816]) b(gilt, 0, y, -1.231, 2.211, 0.033, 0.031)
  const needle = group(root, 0, 2.287, -1.229)
  box(needle, green, 0, 0.166, 0, 0.026, 0.369, 0.025)
  box(needle, brass, 0, 0.015, 0.021, 0.066, 0.066, 0.018)
  const gates = sides.map((s) => {
    const door = group(root)
    const { put, b, finish } = scenery(door, true)
    b(0x245047, 0, 1.027, -1.261, 1.047, 1.979, 0.061)
    for (let j = -2; j <= 2; j++) {
      b(gilt, j * 0.197, 1.429, -1.213, 0.018, 0.926, 0.024)
      b(gilt, j * 0.197, 0.442, -1.219, 0.025, 0.562, 0.029)
      for (const sign of sides) b(0xcbac71, j * 0.197, 1.427, -1.224, 0.023, 0.921, 0.031, 0, sign * 0.212)
    }
    for (const y of [0.149, 0.744, 1.058, 1.948]) b(brass, 0, y, -1.203, 1.049, 0.041, 0.031)
    b(0x743d27, 0, 0.905, -1.189, 1.04, 0.282, 0.027)
    b(gilt, -s * 0.479, 1.057, -1.216, 0.059, 1.918, 0.059)
    put(pole, brass, -s * 0.378, 0.934, -1.129, 0.051, 0.399, 0.054)
    finish()
    return door
  })
  const labels = landings.map((name, i) =>
    box(
      root,
      board(name.toUpperCase(), '#153c39', '#ffe298', 'bold 81px Georgia'),
      0,
      1.52,
      -1.306,
      1.736,
      0.281,
      0.021,
    ),
  )
  shell.finish()
  root.add(new T.HemisphereLight(0xfffbe7, 0xf4bd92, 1.48))
  const light = new T.PointLight(0xffe2a5, 5.7, 4.5)
  light.position.set(0.018, 2.423, 0.137)
  root.add(light)
  root.traverse((o) => {
    o.layers.set(8)
    o.castShadow = false
    o.receiveShadow = false
  })
  return { root, needle, gates, labels }
}
const smooth = (t) => t * t * (3 - 2 * t)
export function lift(scene) {
  let car
  function board(ticket, p) {
    car ??= cabin(scene)
    const { root, gates, needle, labels } = car
    const start = terraceStops.indexOf(ticket)
    const travel = { floor: start, to: start, level: liftFloors[start], stopped: true, doors: 1 }
    let dir = start === 2 ? -1 : 1,
      timer = 0,
      view = 0,
      yaw = 0,
      pitch = 0,
      first = true
    const eye = v(),
      target = v()
    root.rotation.y = -liftSite.a
    return {
      name: 'Madeira Lift',
      lift: travel,
      key(code) {
        if (code === 'KeyC') {
          view = (view + 1) % 3
          yaw = pitch = 0
        }
        return ['KeyE', 'KeyF', 'Escape', 'KeyR'].includes(code)
      },
      look(dx, dy) {
        yaw = clamp(yaw - dx * 0.0036, -1.41, 1.41)
        pitch = clamp(pitch - dy * 0.0036, -0.554, 0.413)
      },
      step(keys, dt) {
        timer += dt
        let speed = 0
        const prev = travel.floor
        if (travel.stopped) {
          if (first && start === 1) {
            if (keys.s) dir = -1
            if (keys.w) dir = 1
          }
          const dwell = first ? (start === 1 ? 1.991 : 1.454) : 3.28
          const end = prev + dir < 0 || prev + dir > 2
          travel.doors = Math.min(
            first ? 1 : smooth(clamp(timer / 0.694, 0, 1)),
            end ? 1 : smooth(clamp((dwell - timer) / 0.617, 0, 1)),
          )
          if (timer >= dwell) {
            if (end) this.done = true
            else {
              timer = 0
              travel.to = prev + dir
              travel.stopped = first = false
            }
          }
        } else {
          const dy = liftFloors[travel.to] - liftFloors[prev]
          const duration = 1.227 + Math.abs(dy) / 1.892
          const f = Math.min(timer / duration, 1)
          travel.level = liftFloors[prev] + smooth(f) * dy
          speed = f * (1 - f) * 0.557
          if (f >= 1) {
            timer = 0
            travel.floor = travel.to
            travel.stopped = true
          }
        }
        railSound(speed)
        const height = travel.level
        p.set(liftSite.x, height, liftSite.z)
        root.position.copy(p)
        const t =
          height < liftFloors[1]
            ? (height - liftFloors[0]) / (liftFloors[1] - liftFloors[0])
            : 1 + (height - liftFloors[1]) / (liftFloors[2] - liftFloors[1])
        needle.rotation.z = ((1 - t) * Math.PI * 10) / 32
        gates.forEach((g, i) => (g.position.x = (0.523 + 0.948 * travel.doors) * sides[i]))
        labels.forEach((obj, i) => (obj.visible = travel.floor === i))
        const key = mobile ? '↓' : 'S'
        const help =
          first && start === 1
            ? dir === 1
              ? key + '  Down'
              : (mobile ? '↑' : 'W') + '  Up'
            : travel.stopped
              ? 'E  Get out'
              : 'E  Leave'
        const status = first
          ? 'To ' + landings[start + dir]
          : travel.stopped
            ? landings[travel.floor]
            : (dir > 0 ? '↑ ' : '↓ ') + landings[travel.to]
        return status + '  ·  ' + help + '  ·  C  View'
      },
      camera(camera) {
        root.visible = view === 0
        if (view === 0) {
          camera.layers.set(8)
          eye.set(0, 1.507, 1.081)
          target.set(0, 1.55, -1.178)
          camera.position.copy(root.localToWorld(eye))
          camera.lookAt(root.localToWorld(target))
        } else {
          const above = travel.level + 2.341,
            rise = (travel.level - liftFloors[0]) / (liftFloors[2] - liftFloors[0])
          const [x, z] = view === 1 ? point(liftSite, -10.21 + rise * 13.21, 32) : point(liftSite, 0, 15.742)
          const [X, Z] = view === 1 ? point(liftSite, 0, 7.61) : point(liftSite, 9.879, 94.174)
          camera.position.set(x, view === 1 ? above + 3 : above, z)
          camera.lookAt(X, view === 1 ? above : -5 - rise * 3, Z)
          camera.far = seaReach
        }
        camera.rotateY(yaw)
        camera.rotateX(pitch)
      },
      leave() {
        root.visible = false
        railSound(0)
        const i =
          Math.abs(travel.level - liftFloors[travel.floor]) < Math.abs(travel.level - liftFloors[travel.to])
            ? travel.floor
            : travel.to
        const [, , x, z, a] = terraceStops[i]
        return [x, z, a + Math.PI, liftFloors[i]]
      },
    }
  }
  return { board }
}
