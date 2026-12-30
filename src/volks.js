// Volk’s Electric Railway. Shared metre coordinates for the rails, bogies,
// passenger camera, crossing markers and the moving collision volume.
import * as T from 'three'
import { scenery, pole, orb, clamp, v, group, canvas } from './art.js'
import { relief } from './grade.js'
import { polyline, wall } from './streets.js'
import { safe, mobile } from './device.js'
import { passenger } from './fairground.js'
import { railSound } from './audio.js'
import { excursions } from './excursionPlan.js'
import survey from './volksLine.json'

const up = new T.Vector3(0, 1, 0)
const track = polyline(survey.line),
  sides = [-1, 1]
const tube = 0x303438,
  wine = 0x7f1a23,
  gold = 0xefd08a,
  white = 0xffefc0
const levels = (x, z) => relief(x, z) + 0.241
const wheel = new T.CylinderGeometry(0.5, 0.5, 1, mobile ? 12 : 20)
const posts = survey.crossings
const point = (d) => track.at(d, {})
const stops = [14, 0, track.length - 19]
let closest = Infinity
for (let d = 780; d < 1000; d++) {
  const { x, z } = point(d),
    gap = Math.hypot(x - excursions[1][2], z - excursions[1][3])
  if (gap < closest) {
    closest = gap
    stops[1] = d
  }
}
function rails(root) {
  const { b, put, finish } = scenery(root)
  const spikes = mobile ? null : new T.IcosahedronGeometry(0.5, 0)
  for (const pts of [survey.line, ...survey.loops, ...survey.yard]) {
    for (let i = 1; i < pts.length; i++) {
      const [X, Z] = pts[i - 1],
        [u, v] = pts[i]
      const dx = u - X,
        dz = v - Z,
        length = Math.hypot(dx, dz),
        angle = Math.atan2(dz, dx)
      const s = dz / length,
        c = dx / length,
        n = Math.ceil(length / (mobile ? 4 : 2.9)),
        l = length / n
      for (let j = 0; j < n; j++) {
        const x = X + c * l * (j + 0.5),
          z = Z + s * l * (j + 0.5)
        const y = levels(x, z)
        const slope = Math.atan(
          (levels(x + (c * l) / 2, z + (s * l) / 2) - levels(x - (c * l) / 2, z - (s * l) / 2)) / l,
        )
        b(0x635f5a, x, y - 0.26, z, l + 0.089, 0.316, 1.776, -angle, slope, 0, false)
        const crossing = posts.some(([a, d]) => Math.hypot(a - x, d - z) < 2.28)
        if (!mobile)
          b(
            0x352b27,
            x - s * 0.028,
            y - 0.087,
            z + c * 0.028,
            l + 0.06,
            0.089,
            0.053,
            -angle,
            slope,
            0,
            false,
          )
        for (const k of sides) {
          b(
            0x4f4641,
            x - s * k * 0.419,
            y - 0.05,
            z + c * k * 0.419,
            l + 0.081,
            0.098,
            0.071,
            -angle,
            slope,
            0,
            false,
          )
          if (!safe)
            b(
              0xafa69b,
              x - s * k * 0.419,
              y + 0.003,
              z + c * k * 0.419,
              l + 0.09,
              0.024,
              0.082,
              -angle,
              slope,
              0,
              false,
            )
        }
        // The painted iron rail at the western promenade stops at the
        // signed crossing. Leave regular beach access beyond the shelters.
        if (
          pts === survey.line &&
          x > 213 &&
          x < 512 &&
          !posts.some(([a, d]) => Math.hypot(a - x, d - z) < 5.4) &&
          Math.abs(x - 274) > 4.6 &&
          Math.abs(x - 438) > 4.6
        ) {
          const U = x + s * 2.31,
            V = z - c * 2.31
          const X = U - c * l * 0.5,
            Z = V - s * l * 0.5,
            R = U + c * l * 0.5,
            S = V + s * l * 0.5
          const Y = relief(X, Z),
            end = relief(R, S),
            rake = Math.atan2(end - Y, l)
          const tint = 0x429b91
          wall([X, Z], [R, S], 1.18)
          put(pole, tint, X, Y + 0.569, Z, 0.116, 1.144, 0.116)
          if (!safe) put(orb, 0x76c6b0, X, Y + 1.172, Z, 0.196, 0.227, 0.196)
          for (const h of [0.18, 0.578, 1.01])
            b(tint, U, (Y + end) * 0.5 + h, V, l + 0.116, 0.068, 0.086, -angle, rake)
          if (!mobile)
            for (let k = 0; k < 9; k++) {
              const d = (k + 0.5) / 9
              b(
                tint,
                X + (R - X) * d,
                Y + (end - Y) * d + 0.579,
                Z + (S - Z) * d,
                0.033,
                0.814,
                0.052,
                -angle,
              )
            }
        }
        if (crossing) {
          b(0x736759, x, y - 0.041, z, l + 0.067, 0.088, 1.67, -angle, slope, 0, false)
          for (const k of sides)
            b(
              0xf3e1a3,
              x + k * c * (l * 0.47),
              y + 0.013,
              z + k * s * (l * 0.47),
              0.08,
              0.017,
              1.66,
              -angle,
              slope,
              0,
              false,
            )
        } else {
          const m = Math.ceil(l / (safe ? 1.39 : mobile ? 0.93 : 0.718))
          for (let k = 0; k < m; k++) {
            const t = ((k + 0.5) / m - 0.5) * l
            b(
              0x684b35,
              x + t * c,
              y - 0.119 + t * Math.sin(slope),
              z + t * s,
              0.167,
              0.11,
              1.42,
              -angle,
              slope,
              0,
              false,
            )
          }
        }
      }
    }
  }
  // Clumps of pink valerian beside the ballast. Keep the public crossings clear.
  if (spikes) {
    const colors = [0xba4274, 0xf48ea1, 0x9b404d, 0xe9e1cb]
    for (let i = 0; i < 410; i++) {
      const p = point(60 + ((i * 26.81) % 1460))
      if (posts.some(([x, z]) => Math.hypot(p.x - x, p.z - z) < 6.3) || Math.abs(p.x - 1032) < 93) continue
      const offset = (1.52 + (i % 6) * 0.21) * (i % 3 ? 1 : -1)
      const x = p.x - p.dz * offset,
        z = p.z + p.dx * offset,
        y = relief(x, z)
      put(spikes, i % 2 ? 0x708241 : 0x688352, x, y + 0.22, z, 0.83, 0.49, 0.73, 0, 0, 0, false)
      for (let j = 0; j < 3; j++)
        put(
          spikes,
          colors[(i + j) % 4],
          x + j * 0.162 - 0.19,
          y + 0.36 + ((j + i) % 4) * 0.08,
          z + 0.21 * Math.sin(i * 3 + j),
          0.178,
          0.27,
          0.14,
          j,
          0,
          0,
          false,
        )
    }
  }
  finish()
}
function carriage(root) {
  const cab = group(root)
  const art = scenery(cab, true),
    { b, put } = art
  const badge = new T.MeshBasicMaterial({
    map: canvas(512, 206, (g, w, h) => {
      g.fillStyle = '#771c22'
      g.fillRect(0, 0, w, h)
      g.textAlign = 'center'
      g.fillStyle = '#ffe1a7'
      g.font = 'bold 118px Georgia'
      g.fillText('V  E  R', 256, 135)
      g.font = 'bold 48px Georgia'
      g.fillText('9', 256, 192)
    }),
  })
  b(tube, 0, 0.405, 0, 1.83, 0.289, 8.045)
  b(0x905b3c, 0, 0.597, 0, 1.89, 0.117, 7.94)
  for (const s of sides) {
    b(wine, 0, 1.051, 3.9 * s, 1.949, 0.97, 0.128)
    b(badge, 0, 1.09, 3.984 * s, 1.792, 0.797, 0.047, s === 1 ? 0 : Math.PI)
    b(0x271c1a, 0, 1.561, 3.9 * s, 2.047, 0.08, 0.196)
    b(tube, 0, 0.327, 4.177 * s, 0.271, 0.169, 0.68)
    put(orb, 0xfee990, 0, 2.54, 3.824 * s, 0.19, 0.176, 0.168)
    for (const k of sides) {
      b(wine, k * 0.934, 1, 3.716 * s, 0.136, 0.98, 0.354)
      put(pole, tube, k * 0.834, 1.548, 3.736 * s, 0.076, 1.991, 0.076)
    }
    for (const z of [-2.48, 2.48]) {
      put(wheel, tube, s * 0.434, 0.279, z, 0.53, 0.124, 0.53, 0, Math.PI / 2)
      b(tube, s * 0.718, 0.34, z, 0.141, 0.264, 1.13)
      put(wheel, 0x956939, s * 0.79, 0.305, z, 0.21, 0.114, 0.21, 0, Math.PI / 2)
    }
    for (let i = 0; i <= 6; i++) {
      const z = i * 1.171 - 3.5
      put(pole, gold, 0.946 * s, 1.674, z, 0.079, 2.061, 0.079)
      b(wine, 0.947 * s, 1.047, z, 0.074, 0.838, 0.081)
      for (const k of sides) b(tube, s * 0.942, 2.467, z + k * 0.146, 0.043, 0.489, 0.049, 0, 0, 0.76 * k)
      if (i < 6) b(0x894333, s * 0.956, 1.156, z + 0.585, 0.058, 0.064, 1.063)
    }
  }
  for (let i = 0; i < 6; i++) {
    const z = (i - 2.5) * 1.13
    b(0x714230, 0, 1.025, z, 1.816, 0.118, 0.432)
    for (const s of sides) b(0x3d3430, s * 0.703, 0.81, z, 0.073, 0.379, 0.385)
    for (let j = 0; j < 4; j++) b(0x915030, 0, 1.169 + j * 0.098, z + 0.244, 1.806, 0.081, 0.073)
    if (i !== 0 && i !== 2 && !safe) passenger(art, i % 2 ? -0.388 : 0.39, 1.094, z - 0.02, 0, i + 2)
  }
  for (let j = -5; j <= 5; j++) {
    const x = 0.204 * j
    b(white, x, 2.805 - x * x * 0.167, 0, 0.219, 0.143, 8.41, 0, -x * 0.32)
  }
  for (const s of sides) b(0x7f633f, s * 1.121, 2.573, 0, 0.073, 0.191, 8.431)
  art.finish()
  return cab
}
function place(car, d, sign, speed, body) {
  const a = point(d - 2.63 * sign),
    b = point(d + 2.63 * sign)
  const p = point(d),
    angle = Math.atan2(b.x - a.x, a.z - b.z)
  const h = levels(a.x, a.z),
    H = levels(b.x, b.z)
  car.position.set(p.x, (h + H) * 0.5, p.z)
  car.rotation.set(Math.atan((H - h) / 5.26), -angle, 0, 'YXZ')
  if (body)
    Object.assign(body, {
      x: p.x,
      z: p.z,
      y: car.position.y,
      angle,
      vx: Math.sin(angle) * speed,
      vz: -Math.cos(angle) * speed,
    })
}
export function volks(scene, state) {
  let trackside,
    car,
    active = false,
    distance = stops[0],
    sign = 1,
    speed = 0
  let previous = 0,
    index = 0,
    hold = 5
  // The empty train and the passenger trip follow the same timetable. Keep
  // the bogies and the collision body on the rails when a rider gets off.
  function advance(dt, limit) {
    if (hold > 0) {
      hold = Math.max(hold - dt, 0)
      if (!hold && index !== 1) sign = index ? -1 : 1
      return
    }
    const next = index + sign
    const gap = Math.abs(stops[next] - distance)
    const target = Math.min(limit, Math.sqrt(gap * 8.41))
    speed += clamp(target - speed, -dt * 4.35, dt * 3.4)
    distance += sign * speed * dt
    if ((stops[next] - distance) * sign < 0.06) {
      index = next
      distance = stops[index]
      speed = 0
      hold = active ? 3.25 : 6
      return true
    }
  }
  const body = { train: true, spin: 0, hit: 0 }
  function build() {
    if (trackside) return
    trackside = group(scene)
    rails(trackside)
    car = carriage(scene)
    body.g = car
  }
  function update(t, focus) {
    const dt = clamp(t - previous, 0, 0.1)
    previous = t
    if (!active) advance(dt, 9)
    const close =
      active ||
      (focus.x > -185 && focus.x < 2140 && Math.abs(focus.z - 738 - 0.32 * focus.x) < (mobile ? 260 : 551))
    if (!close && !trackside) return
    build()
    trackside.visible = close
    car.visible = close
    if (!close) {
      state.tram = null
      return
    }
    for (const batch of trackside.children) {
      const p = batch.boundingSphere.center
      batch.visible =
        Math.hypot(focus.x - p.x, focus.z - p.z) <
        (safe ? 169 : mobile ? 245 : 468) + batch.boundingSphere.radius
    }
    place(car, distance, sign, speed, body)
    state.tram = active ? null : body
  }
  function board(entry, position) {
    build()
    index = excursions.indexOf(entry)
    active = true
    distance = stops[index]
    sign = index === 2 ? -1 : 1
    speed = 0
    hold = 1.4
    let yaw = 0,
      pitch = 0,
      view = 0,
      settled = false
    const eye = v(),
      aim = v()
    return {
      name: 'Volk’s Electric Railway',
      passenger: true,
      look(dx, dy) {
        yaw -= dx * 0.0047
        pitch = clamp(pitch - dy * 0.0039, -0.99, 1.09)
      },
      key(code) {
        if (code === 'KeyC') {
          view = (view + 1) % 3
          yaw = pitch = 0
        }
        return ['KeyE', 'Escape', 'KeyF', 'KeyR'].includes(code)
      },
      step(keys, dt) {
        const dwelling = hold > 0
        if (advance(dt, keys.boost ? 34 : 17)) settled = index !== 1
        if (dwelling && !hold) {
          if (settled) this.done = true
          else railSound(0.04, true)
        }
        place(car, distance, sign, speed)
        position.copy(car.position)
        railSound(Math.min(1, speed * 0.044))
        const stop = settled || hold > 0 ? index : index + sign
        const dest = ['Aquarium', 'Halfway', 'Black Rock'][stop]
        return dest + '  ·  C  View  ·  E  Leave'
      },
      camera(camera, sit) {
        if (view === 1) sit(car, 0.42, 1.075, -2.835, 'rail')
        else sit(null)
        car.updateWorldMatrix(true, false)
        if (view === 1) {
          const w = sign
          camera.position.copy(eye.set(6.49 * w, 3.96, 7.68).applyMatrix4(car.matrixWorld))
          camera.lookAt(aim.set(0, 1.24, -0.77).applyMatrix4(car.matrixWorld))
        } else {
          camera.position.copy(eye.set(0.425, 1.96, -3.11).applyMatrix4(car.matrixWorld))
          camera.quaternion.copy(car.quaternion)
          if (view === 2) camera.rotateY(sign * 1.16)
          camera.rotateX(-0.103)
        }
        camera.rotateOnWorldAxis(up, yaw)
        camera.rotateX(pitch)
      },
      leave() {
        active = false
        if (speed === 0 && index !== 1) hold = Math.max(hold, 4)
        railSound(0)
        const end = stops.reduce(
          (best, d, i) => (Math.abs(distance - d) < Math.abs(distance - stops[best]) ? i : best),
          0,
        )
        return excursions[end].slice(2, 5)
      },
    }
  }
  return { board, update }
}
