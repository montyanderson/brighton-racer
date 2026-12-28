import * as T from 'three'
import { scenery, label, pole, orb, group, clamp } from './art.js'
import { hoveAngle, hovePoint, hoveLocal, hoveLevel, hoveDeck, local, bend } from './stationPlan.js'
import { relief } from './grade.js'
import { wall } from './streets.js'
import path from './railpath.json'
import { mobile } from './device.js'
import { railSound } from './audio.js'

const ink = 0x192634,
  trim = 0x65737b,
  cream = 0xf4f3e9,
  jade = 0x00574f,
  lime = 0x88bb40,
  yellow = 0xfdbf20
const span = 19,
  duration = 53
function coach() {
  const root = new T.Group(),
    { b, put, finish } = scenery(root)
  const lamp = new T.MeshBasicMaterial({ color: 0xfff6dd })
  const lightbox = label('BRIGHTON   •   HOVE', '#121b25', '#ffbe46', 'bold 62px monospace', 768, 104)
  const logo = label('SOUTHERN', '#00574f', '#ffffff', 'bold 77px Arial')
  b(ink, 0, -0.21, 0, 2.92, 0.36, 18.82)
  b(0x43535d, 0, 0.014, 0, 2.76, 0.09, 18.62)
  b(0xb7c0c1, 0, 2.87, 0, 2.72, 0.32, 18.8)
  b(cream, 0, 2.64, 0, 2.84, 0.19, 18.71)
  for (const sign of [-1, 1]) {
    for (const z of [-7.1, 7.1]) {
      b(ink, sign * 1.1, -0.4, z, 0.38, 0.46, 2.5)
      for (const k of [-0.8, 0.8])
        put(pole, trim, sign * 1.23, -0.36, z + k, 0.72, 0.13, 0.72, 0, Math.PI / 2)
    }
    b(cream, 1.392 * sign, 2.6, 0, 0.13, 0.64, 18.68)
    b(0xf5a322, 1.465 * sign, 2.81, 0, 0.028, 0.052, 18.64)
    b(lamp, 0.53 * sign, 2.51, 0, 0.2, 0.045, 17.8)
    b(trim, 1.04 * sign, 2.17, 0, 0.58, 0.05, 17.55)
    b(cream, 0.76 * sign, 2.23, 0, 0.07, 0.1, 17.55)
    b(jade, 1.46 * sign, 2.29, 0, 0.055, 0.14, 18.44)
    for (const [z, len] of [
      [-7.68, 3.26],
      [0, 8.9],
      [7.68, 3.26],
    ]) {
      b(cream, 1.39 * sign, 0.49, z, 0.15, 0.96, len)
      b(jade, 1.47 * sign, 0.91, z, 0.05, 0.27, len)
      b(ink, 1.39 * sign, 1.026, z, 0.18, 0.086, len)
      b(ink, 1.39 * sign, 2.14, z, 0.18, 0.19, len)
    }
    b(logo, 1.49 * sign, 0.54, 0, 0.021, 0.44, 2.13)
    for (const z of [-9, -7.83, -6.22, -4.32, -2.64, -0.89, 0.89, 2.64, 4.32, 6.22, 7.83, 9]) {
      b(jade, sign * 1.45, 1.58, z, 0.13, 1.32, 0.22)
      b(cream, sign * 1.314, 1.58, z, 0.12, 1.31, 0.156)
    }
    for (const z of [-5.25, 5.25]) {
      b(yellow, sign * 1.28, 0.084, z, 0.3, 0.046, 1.6)
      for (const d of [-1, 1]) {
        put(pole, 0xf5b82e, sign * 0.42, 1.28, z + d * 0.98, 0.049, 2.49, 0.049)
        b(cream, sign * 0.91, 0.63, z + d * 0.98, 0.88, 1.14, 0.085)
        b(trim, sign * 0.91, 1.17, z + d * 0.98, 0.88, 0.064, 0.095)
        b(ink, sign * 1.39, 1.31, z + d * 0.827, 0.147, 2.44, 0.074)
      }
    }
    for (const z of [-7.2, -3.54, -2.53, -1.52, -0.51, 0.51, 1.52, 2.53, 3.54, 7.2]) {
      const dir = Math.sign(z)
      b(ink, 0.84 * sign, 0.3, z, 0.54, 0.5, 0.4)
      for (const x of [0.615, 1.095]) {
        const X = x * sign
        b(0x154456, X, 0.53, z, 0.45, 0.145, 0.51)
        b(0x1b4a58, X, 1, z + 0.238 * dir, 0.45, 0.95, 0.135, 0, 0, -dir * 0.09)
        b(0x357984, X, 1.34, z + 0.276 * dir, 0.455, 0.22, 0.15)
        b(0x98b84d, X, 1.48, z + 0.28 * dir, 0.4, 0.053, 0.11)
        b(0x909698, X, 0.992, z + 0.33 * dir, 0.35, 0.32, 0.04)
        b(ink, X - sign * 0.216, 0.72, z, 0.049, 0.074, 0.48)
      }
    }
    const end = sign * 9.28
    b(yellow, 0, 1.36, end, 2.82, 2.93, 0.23)
    b(ink, 0, 1.91, end + 0.128 * sign, 2.66, 1.32, 0.071)
    b(0x263f4a, 0, 1.87, end + 0.17 * sign, 2.44, 0.94, 0.035)
    b(ink, 0, 0.24, end + 0.127 * sign, 2.67, 0.36, 0.22)
    b(jade, 0, 1.38, end + 0.19 * sign, 0.66, 2.71, 0.09)
    b(ink, 0, 1.43, end + 0.25 * sign, 0.45, 2.27, 0.09)
    b(lightbox, 0, 2.67, end + 0.172 * sign, 1.75, 0.257, 0.075)
    for (const x of [-0.95, 0.95]) {
      b(ink, x, 0.87, end + 0.15 * sign, 0.57, 0.31, 0.088)
      put(orb, lamp, x, 0.87, end + 0.218 * sign, 0.255, 0.213, 0.103)
    }
    b(cream, 0, 1.32, sign * 8.21, 2.78, 2.52, 0.13)
    b(jade, 0, 1.08, sign * 8.11, 0.94, 2.12, 0.075)
    b(ink, 0, 1.42, sign * 8.05, 0.68, 0.98, 0.05)
    b(lightbox, 0, 2.31, sign * 8.1, 1.96, 0.29, 0.08)
  }
  finish()
  for (const sign of [-1, 1]) {
    const leaf = group(root, 0, 0, 0),
      door = scenery(leaf)
    leaf.name = 'leaf' + sign
    const fixed = scenery(root)
    for (const z of [-5.25, 5.25]) {
      for (const x of [-1.405, 1.405]) {
        const v = z + sign * 0.397
        const part = (y, h, w = 0.785, dz = 0, col = lime) =>
          (x < 0 ? door : fixed).b(col, x, y, v + dz, 0.084, h, w)
        part(0.57, 1.12)
        part(2.22, 0.44)
        for (const k of [-1, 1]) part(1.56, 0.95, 0.116, k * 0.335)
        part(1.23, 2.38, 0.034, -sign * 0.378, ink)
      }
    }
    door.finish()
    fixed.finish()
  }
  return root
}
function hove(scene) {
  const root = group(scene, -2426, hoveLevel, -984.6)
  root.rotation.y = -hoveAngle
  const { b, put, finish } = scenery(root)
  const deck = new T.PlaneGeometry(9.25, 146, 12, 73).rotateX(-Math.PI / 2).translate(-6.375, 0, -26)
  const pos = deck.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const [x, z] = hovePoint(pos.getX(i), pos.getZ(i))
    pos.setY(i, (hoveDeck(x, z, relief) ?? relief(x, z)) - hoveLevel)
  }
  deck.computeVertexNormals()
  root.add(new T.Mesh(deck, new T.MeshLambertMaterial({ color: 0xc1bbac, side: T.DoubleSide })))
  wall(hovePoint(-1.8, -99), hovePoint(-1.8, 47), 3)
  wall(hovePoint(-10, -94), hovePoint(-10, 42), 3, false, 0, true)
  b(0x98725d, -11.75, 1.29, -47, 2.5, 5.89, 71)
  wall(hovePoint(-10.37, -82.5), hovePoint(-10.37, -11.5), 5)
  for (let i = 0; i < 14; i++) {
    const v = -14 - i * 4.94
    b(cream, -10.42, 1.9, v, 0.22, 3.06, 3.1)
    b(ink, -10.27, 1.9, v, 0.13, 2.73, 2.74)
    b(cream, -10.16, 1.9, v, 0.091, 2.71, 0.13)
    b(cream, -10.16, 2.38, v, 0.09, 0.11, 2.71)
  }
  b(ink, 0, 5.8, -57, 32, 1.43, 3.04)
  b(cream, 0, 6.52, -57, 32, 0.17, 3.31)
  b(label('Way out    →', '#162938', '#ffea82'), -7.82, 3.32, 1.7, 4.15, 0.85, 0.14)
  b(label('3    Brighton', '#172734', '#ffffff'), -4.55, 3.27, 11, 3.58, 0.76, 0.14)
  const board = label('Hove', '#16394c', '#ffffff', 'bold 99px Arial')
  for (const v of [-40, -10, 9]) b(board, -5.75, 2.35, v, 2.51, 0.67, 0.09, Math.PI / 2)
  b(ink, -1.85, -0.68, -26, 0.18, 1.36, 130)
  b(yellow, -2.29, 0.015, -26, 0.13, 0.034, 130)
  b(cream, -1.88, 0.017, -26, 0.21, 0.034, 130)
  for (let v = -80; v < 36; v += 12) {
    for (const x of [-6.2, 5.4]) {
      put(pole, jade, x, 1.87, v, 0.184, 4.9, 0.184)
      b(cream, x, 4.22, v, 6, 0.19, 0.165)
      if (v % 24 === -8 || v === 16) b(board, x, 2.24, v, 3.14, 0.78, 0.13, Math.PI / 2)
    }
    b(trim, -5, 4.46, v, 6.42, 0.26, 12.08)
    b(cream, -2, 4.35, v, 0.2, 0.44, 12.08)
    b(0xc7bfb5, 6, -0.63, v, 7, 1.19, 12.1)
    b(trim, 6, 4.33, v, 7, 0.23, 12.1)
    b(0x815436, -5.42, 0.46, v, 0.45, 0.12, 2.26)
    b(0x815436, -5.65, 0.77, v, 0.09, 0.54, 2.26)
    for (const s of [-1, 1]) b(ink, -5.4, 0.23, v + s * 0.87, 0.31, 0.46, 0.11)
  }
  finish()
  return root
}
function line(scene) {
  const pts = path.map(([x, z, y]) => new T.Vector3(x, y, z))
  const distances = [0]
  for (let i = 1; i < pts.length; i++) distances.push(distances[i - 1] + pts[i].distanceTo(pts[i - 1]))
  const [hx, hz] = hovePoint(0, 0)
  const end = distances[path.findIndex(([x, z]) => Math.hypot(x - hx, z - hz) < 0.1)]
  function at(d) {
    let i = 1
    while (i < pts.length - 1 && distances[i] < d) i++
    return pts[i - 1].clone().lerp(pts[i], (d - distances[i - 1]) / (distances[i] - distances[i - 1]))
  }
  const route = group(scene),
    { b, finish } = scenery(route)
  for (let d = 128; d < end + 88; d += 8) {
    const p = at(d),
      q = at(d + 8),
      m = p.clone().lerp(q, 0.5)
    const a = Math.atan2(q.x - p.x, p.z - q.z),
      r = Math.atan2(q.y - p.y, 8)
    const add = (color, u, y, w, h, len = 8.16, v = 0) =>
      b(
        color,
        m.x + u * Math.cos(a) - v * Math.sin(a),
        m.y + y - r * v,
        m.z + u * Math.sin(a) + v * Math.cos(a),
        w,
        h,
        len,
        -a,
        0,
        r,
      )
    add(0x595657, 0, -1.85, 4.62, 2.1)
    for (const side of [-1, 1]) add(trim, side * 0.72, -0.57, 0.128, 0.3)
    if (!mobile) for (let v = -3.5; v < 4; v++) add(0x534233, 0, -0.73, 2.7, 0.16, 0.24, v)
    if (m.x < -744 && m.x > -1310) {
      for (const side of [-1, 1]) {
        add(0x28282d, side * 3.9, 2, 0.6, 7)
        if (d % 32 === 0) add(0xffd7a4, side * 3.54, 2.54, 0.24, 0.2, 1.07)
      }
      add(0x161b21, 0, 5.12, 8.6, 0.67)
    } else if (d < end - 65) {
      for (const side of [-1, 1]) {
        add(0x806655, side * 3.15, -1, 0.38, 3.15)
        if (d % 56 === 0) {
          add(trim, side * 3.04, 1.4, 0.16, 4.4, 0.15)
          add(ink, side * 3.04, 3, 0.4, 1, 0.33)
          add(0x67de95, side * 3.04, 3, 0.42, 0.2, 0.37)
        }
      }
    }
  }
  finish()
  return { end, at, route }
}
export function stationAction(p, walk) {
  if (Math.abs(p.x + 2450) < 100 && Math.abs(p.z + 990) < 56) {
    const [u, v] = hoveLocal(p.x, p.z)
    if (walk && u >= -10 && u <= -1 && v >= -49 && v <= 12)
      return ['board', 'E  Board train to Brighton', true, clamp(Math.round(-v / span), 0, 2)]
  }
  if (Math.abs(p.x + 400) > 90 || Math.abs(p.z + 330) > 118) return
  const [u, v] = local(p.x, p.z),
    cross = u - bend(v)
  if (v >= -6 && v < 53 && u > -32 && u < 17)
    return ['enter', walk ? 'E  Enter Brighton Station' : 'Park here  ·  E  Enter Brighton Station']
  if (!walk || v > 0 || v < -171 || cross < -35 || cross > 45) return
  if (cross < -24.5 && cross > -31.7 && v < -43 && v > -104)
    return ['board', 'E  Board train to Hove', false, clamp(Math.round((-v - 56) / span), 0, 2)]
  return ['platform', 'E  Platform 2  ·  Train to Hove']
}
export function railway(scene) {
  let train,
    track,
    west,
    here = false,
    ride = null
  const tmp = new T.Vector3()
  function move(distance, open) {
    for (const [i, g] of train.entries()) {
      const d = distance + i * span,
        p = track.at(d),
        axis = track.at(d + 9).sub(track.at(d - 9))
      g.position.copy(p)
      g.rotation.set(Math.atan2(axis.y, Math.hypot(axis.x, axis.z)), -Math.atan2(axis.x, -axis.z), 0, 'YXZ')
      for (const sign of [-1, 1]) g.getObjectByName('leaf' + sign).position.z = sign * 0.77 * open
    }
  }
  function update(p) {
    const eastNear = Math.hypot(p.x + 413, p.z + 362) < (mobile ? 223 : 410)
    const westNear = Math.hypot(p.x + 2450, p.z + 990) < (mobile ? 224 : 416)
    if (!track && !eastNear && !westNear) return
    if (!track) {
      track = line(scene)
      const first = coach()
      train = [first, first.clone(), first.clone()]
      scene.add(...train)
      move(0, 1)
    }
    if (westNear && !west) west = hove(scene)
    if (west) west.visible = westNear
    if (!ride && (westNear || eastNear) && here !== westNear) {
      here = westNear
      move(here ? track.end : 0, 1)
    }
    for (const g of train) g.visible = !!ride || eastNear || westNear
    track.route.visible = !!ride || eastNear || westNear
  }
  function board(p, car, announce) {
    update(p)
    const g = train[car]
    let along = 5.32,
      across = 0,
      yaw = 0.035,
      tilt = 0.104,
      seat = false,
      t = -1
    const destination = () => (here ? 'Brighton' : 'Hove')
    function sit() {
      seat = !seat
      yaw = seat ? -1.33 : 0
      tilt = seat ? 0.06 : 0.1
      across = seat ? -1.02 : 0
      if (seat) along = 1.47
    }
    function arrive() {
      t = -1
      here = !here
      move(here ? track.end : 0, 1)
      railSound(0, true)
      announce(here ? 'Hove' : 'Brighton', 'F  Step onto the platform')
    }
    ride = {
      look(dx, dy) {
        yaw += dx * 0.005
        tilt = clamp(tilt + dy * 0.004, -1.28, 1.28)
      },
      key(key) {
        if (key === 'KeyC' || key === 'KeyR' || (key === 'KeyE' && t >= 0)) sit()
        else if (key === 'KeyE') {
          t = 0
          if (!seat) sit()
          railSound(0, true)
          announce('Departing for ' + destination(), 'Drag to look around  ·  E  Stand')
        } else if (key === 'KeyF' && t >= 0) arrive()
        else if (key === 'KeyF' || key === 'Escape') return true
        return false
      },
      step(keys, dt, P) {
        if (t >= 0) {
          t += dt
          const progress = clamp((t - 1.7) / duration, 0, 1)
          const eased = progress * progress * (3 - 2 * progress)
          move(track.end * (here ? 1 - eased : eased), clamp(1.42 - t * 1.35, 0, 1))
          railSound(progress * (1 - progress) * 4)
          if (progress >= 1) arrive()
        }
        if (!seat) {
          const f = +!!keys.w - !!keys.s,
            r = +!!keys.d - !!keys.a
          along = clamp(along + (Math.sin(yaw) * r - Math.cos(yaw) * f) * dt * 2.3, -7.52, 7.52)
          across = clamp(across + (Math.sin(yaw) * f + Math.cos(yaw) * r) * dt * 2.3, -0.21, 0.21)
        }
        tmp
          .set(across, seat ? -0.361 : 0.058, along)
          .applyQuaternion(g.quaternion)
          .add(g.position)
        p.copy(tmp)
        P.look = yaw - g.rotation.y - P.cam
        P.tilt = tilt - g.rotation.x * Math.cos(yaw)
        return t >= 0
          ? destination() +
              '  ·  ' +
              Math.ceil(duration + 1.7 - t) +
              's  ·  E  ' +
              (seat ? 'Stand' : 'Sit') +
              '  ·  F  Skip'
          : 'E  Ride to ' + destination() + '  ·  R  ' + (seat ? 'Stand' : 'Sit') + '  ·  F  Get off'
      },
      leave() {
        if (t >= 0) move(here ? track.end : 0, 1)
        railSound(0)
        ride = null
        tmp.set(-3.6, 0, 5.2).applyQuaternion(g.quaternion).add(g.position)
        return [tmp.x, tmp.z, -g.rotation.y + Math.PI / 2]
      },
    }
    return ride
  }
  return { update, board }
}
