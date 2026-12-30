import * as T from 'three'
import { canvas, group, pole, cube, mesh, scenery, tau } from './art.js'
import { boardArt } from './amusements.js'
import { gameRound, radius, lip } from './arcadePhysics.js'
import { deckLevel } from './palacePlan.js'
import {
  light,
  bulb,
  ring,
  lamps,
  night,
  ivory,
  gold,
  disc,
  plane,
  lettering,
  windowPane,
} from './pierKit.js'
import { trophy } from './souvenirs.js'
import { mobile } from './device.js'

const rose = 0xea365b,
  red = 0xbc1831,
  blue = 0x1349a4,
  turquoise = 0x168eaa
const yellow = 0xffc642,
  steel = 0x9da8bb,
  dark = 0x101d32
const shine = new T.MeshBasicMaterial({ color: new T.Color(2.1, 1.6, 0.19) })
const white = new T.MeshBasicMaterial({ color: 0xfffef3 })
const warm = new T.MeshBasicMaterial({ color: new T.Color(1.91, 0.608, 0.17) })
const ice = new T.MeshBasicMaterial({ color: new T.Color(0.11, 1.84, 2.749) })
const mint = new T.MeshBasicMaterial({ color: new T.Color(0.127, 2.34, 0.976) })
const candy = new T.MeshBasicMaterial({ color: new T.Color(2.51, 0.091, 0.44) })
const collar = new T.TorusGeometry(1, 0.061, 6, 48)
const prism = new T.CylinderGeometry(0.5, 0.5, 1, mobile ? 20 : 40)
const prizes = ['PRIZE GRABBER', '2p PUSHER', 'HOOK A DUCK']
const colours = [rose, red, blue]
const neon = [candy, warm, ice]

function fit(root) {
  const { b, put, finish } = scenery(root, true)
  const lamp = (x, y, z, col = light, r = 0.066) => put(bulb, col, x, y, z, r, r, r, 0, 0, 0, false)
  const sign = (m, x, y, z, w, h) => put(plane, m, x, y, z, w, h, 1, 0, 0, 0, false)
  return { b, put, lamp, sign, finish }
}
function frame(g, hood, i, w, d) {
  const { b, sign, lamp } = fitWithFrame(g)
  const face = fitWithFrame(hood)
  const h = i === 2 ? 2.652 : 2.401
  b(dark, 0, 0.438, -d / 2, w, 0.812, d)
  b(colours[i], 0, 0.434, 0.013, w, 0.624, 0.068)
  b(night, 0, 0.061, -d / 2, w + 0.043, 0.112, d + 0.109)
  b(neon[i], 0, 0.128, 0.034, w - 0.087, 0.039, 0.085)
  b(gold, 0, 0.788, 0.037, w + 0.041, 0.081, 0.094)
  sign(boardArt(prizes[i], colours[i], yellow), 0, 0.47, 0.058, w * 0.731, 0.498)
  for (const t of [-1, 1]) {
    for (let j = 0; j < 4; j++) lamp(t * (w / 2 - 0.146), 0.236 + j * 0.151, 0.061, light, 0.086)
    b(colours[i], t * (w / 2 - 0.065), 1.594, 0.033 - d, 0.161, h - 1.317, 0.149)
    b(w === 3.69 ? ice : shine, t * (w / 2 - 0.057), 1.708, 0.139 - d, 0.041, h - 1.271, 0.041)
    const x = t * (w / 2 - 0.049)
    face.b(steel, x, h / 2 + 0.402, 0.003, 0.089, h - 0.88, 0.103)
    face.b(neon[i], x, h / 2 + 0.416, 0.066, 0.048, h - 0.889, 0.038)
    if (i < 2) {
      face.b(windowPane, x, 1.603, -d / 2, 0.042, 1.549, d, 0, 0, 0, false)
      for (let k = 0; k < 13; k++) face.lamp(x, 0.908 + k * 0.109, 0.088, light, 0.041)
    }
  }
  face.b(dark, 0, h + 0.141, -d / 2, w + 0.126, 0.338, d + 0.11)
  face.b(colours[i], 0, h + 0.166, -d / 2, w + 0.103, 0.308, d + 0.152)
  face.b(neon[i], 0, h - 0.051, 0.047, w + 0.133, 0.067, 0.081)
  face.sign(boardArt(prizes[i], colours[i], yellow, 969), 0, h + 0.216, 0.098, w + 0.168, 0.463)
  face.b(neon[i], 0, h + 0.501, -d / 2, w + 0.17, 0.067, d + 0.135)
  for (let j = -9; j <= 9; j++) face.lamp(j * (w / 19), h - 0.022, 0.081, j % 2 ? shine : light)
  if (i < 2) {
    face.b(windowPane, 0, 1.615, 0.001, w - 0.096, 1.442, 0.029, 0, 0, 0, false)
    face.b(colours[i], 0, 0.872, 0.052, w + 0.172, 0.158, 0.378)
    face.b(dark, 0, 0.962, 0.133, w + 0.039, 0.047, 0.249)
    face.put(pole, steel, -0.413, 1.047, 0.134, 0.035, 0.154, 0.036)
    face.put(lamps, red, -0.413, 1.119, 0.134, 0.115, 0.115, 0.115)
    face.put(pole, shine, 0.308, 1.011, 0.117, 0.123, 0.051, 0.123)
  }
  return {
    finish: () => {
      g.userData.bins.finish()
      hood.userData.bins.finish()
      delete g.userData.bins
      delete hood.userData.bins
    },
  }
}
function fitWithFrame(g) {
  return (g.userData.bins ??= fit(g))
}
function reticle(g, scale, col) {
  const target = group(g)
  for (const t of [-1, 1]) {
    mesh(target, cube, col, scale * 1.17 * t, 0, 0, scale * 0.44, 0.022, 0.018, false)
    mesh(target, cube, col, 0, 0, scale * 1.17 * t, 0.018, 0.022, scale * 0.44, false)
  }
  mesh(target, collar, col, 0, 0, 0, scale, scale, scale, false).rotation.x = Math.PI / 2
  return target
}
function grabber(g, hood) {
  const { b, lamp, sign } = fitWithFrame(g)
  const d = 1.741
  const board = frame(g, hood, 0, 2.48, d)
  b(0x419194, 0, 0.855, -d / 2, 2.317, 0.083, d)
  b(0x6b4b8c, 0, 1.572, -d, 2.45, 1.714, 0.102)
  for (let j = -5; j <= 5; j++) {
    b(j % 2 ? 0x593880 : 0x66418d, j * 0.196, 1.594, -1.68, 0.192, 1.563, 0.027)
    for (let k = 0; k < 4; k++)
      lamp(j * 0.198, 1.253 + k * 0.308 + 0.13 * (j % 2), -1.658, j % 2 ? shine : candy, 0.061)
  }
  sign(boardArt('GRAB A PRIZE', 0x9e275d, yellow), 0, 1.765, -1.603, 1.53, 0.445)
  b(dark, -0.937, 0.899, -0.237, 0.433, 0.027, 0.445)
  for (const t of [-1, 1]) {
    b(steel, -0.937 + 0.213 * t, 0.979, -0.24, 0.026, 0.177, 0.474)
    b(shine, -0.937 + 0.213 * t, 1.071, -0.24, 0.031, 0.028, 0.474)
    b(ice, t * 1.152, 0.937, -d / 2, 0.043, 0.077, d)
    b(candy, t * 1.184, 0.887, -d / 2, 0.058, 0.047, d)
    b(dark, t * 1.216, 0.841, -d / 2, 0.048, 0.113, d)
    b(night, t * 1.141, 1.081, -1.137, 0.128, 0.311, 1.072)
  }
  b(steel, -0.939, 0.98, -0.468, 0.434, 0.184, 0.039)
  b(shine, -0.939, 1.071, -0.468, 0.434, 0.025, 0.039)
  b(ice, 0, 0.932, -0.042, 2.26, 0.043, 0.066)
  for (let j = 0; j < 10; j++) lamp(-0.503 + j * 0.153, 0.938, -0.107, light, 0.054)
  const pieces = gameRound(0).pieces.map(({ id }) => {
    const toy = trophy(id)
    g.add(toy)
    return toy
  })
  const gear = group(g),
    fingers = [],
    marker = reticle(g, 0.174, mint)
  const cross = mesh(g, cube, steel, 0, 2.33, 0, 2.342, 0.074, 0.077, false)
  const spool = mesh(g, pole, night, 0, 2.18, 0, 0.038, 1, 0.038, false)
  for (const [y, w, h, c] of [
    [0.182, 0.196, 0.151, steel],
    [0.135, 0.203, 0.029, ice],
    [0.262, 0.221, 0.079, night],
    [0.292, 0.229, 0.026, warm],
  ]) {
    mesh(gear, pole, c, 0, y, 0, w, h, w, false)
  }
  for (let j = 0; j < 3; j++) {
    const arm = group(gear)
    arm.rotation.y = ((j + 0.5) * tau) / 3
    const p = group(arm, 0.071, 0.134, 0)
    mesh(p, cube, steel, 0.063, -0.034, 0, 0.16, 0.034, 0.031, false).rotation.z = -0.641
    mesh(p, cube, 0xdce2df, 0.122, -0.171, 0, 0.025, 0.224, 0.031, false).rotation.z = -0.056
    mesh(p, cube, night, 0.081, -0.302, 0, 0.113, 0.036, 0.036, false).rotation.z = 0.696
    fingers.push(p)
  }
  board.finish()
  return (q, playing, top) => {
    cross.visible = spool.visible = gear.visible = !top || !!q.active
    for (const [i, p] of q.pieces.entries()) {
      const item = pieces[i]
      item.visible = !p.gone
      if (!item.visible) continue
      item.position.set(p.x, p.y, p.z)
      item.rotation.y = p.angle
    }
    cross.position.z = q.gz
    gear.position.set(q.gx, q.gy, q.gz)
    const reach = 2.43 - q.gy - 0.201
    spool.position.set(q.gx, 2.43 - reach * 0.5, q.gz)
    spool.scale.y = reach
    for (const arm of fingers) arm.rotation.z = q.fingers * 0.194 - 0.268
    marker.visible = playing && !q.active
    marker.position.set(q.x, 1.091, q.z)
    if (marker.visible) {
      const good = q.pieces.some((p) => !p.gone && Math.hypot(p.x - q.x, p.z - q.z) < 0.171)
      for (const o of marker.children) o.material = good ? mint : white
    }
  }
}

function faceCoin(golden) {
  const map = canvas(140, 140, (g) => {
    g.translate(70, 70)
    const patina = g.createLinearGradient(-27, -62, 40, 55)
    patina.addColorStop(0, golden ? '#ffe699' : '#dea77f')
    patina.addColorStop(0.5, golden ? '#ffd03b' : '#b36f46')
    patina.addColorStop(1, golden ? '#bf8e0f' : '#834225')
    g.fillStyle = patina
    g.fillRect(-70, -70, 140, 140)
    g.strokeStyle = golden ? '#fffaac' : '#f9bb8f'
    g.lineWidth = 4
    g.beginPath()
    g.arc(0, 0, 63, 0, tau)
    g.stroke()
    g.strokeStyle = golden ? '#8a4903' : '#6b2f1a'
    g.lineWidth = 2
    g.beginPath()
    g.arc(0, 0, 58, 0, tau)
    g.stroke()
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = 'bold 88px Georgia'
    const stamp = golden ? '★' : '2'
    g.fillStyle = golden ? '#a85900' : '#773e2b'
    g.fillText(stamp, 1, 9, 84)
    g.fillStyle = golden ? '#fffadd' : '#f5bc91'
    g.fillText(stamp, -1, 5, 84)
    for (let i = 0; i < 40; i++) {
      g.rotate(tau / 40)
      g.fillRect(-2, -55, 3, 3)
    }
  })
  return new T.MeshBasicMaterial({ map })
}
function coins(g, metal, n) {
  const thickness = new T.InstancedMesh(
    prism,
    new T.MeshLambertMaterial({ color: metal ? yellow : 0xc2693b }),
    n,
  )
  const emboss = new T.InstancedMesh(disc, faceCoin(metal), n)
  const p = new T.Object3D(),
    normal = new T.Vector3()
  thickness.frustumCulled = emboss.frustumCulled = false
  g.add(thickness, emboss)
  return (q) => {
    let n = 0
    for (let j = 0; j < q.pieces.length; j++) {
      const piece = q.pieces[j]
      if (piece.metal !== metal || piece.gone) continue
      const { x, y, z, angle } = piece
      p.position.set(x, y, z)
      p.rotation.set(angle, 0, 0)
      normal.set(0, 0.013, 0).applyQuaternion(p.quaternion)
      p.scale.set(radius * 2, 0.022, radius * 2)
      p.updateMatrix()
      thickness.setMatrixAt(n, p.matrix)
      p.position.add(normal)
      p.rotation.x -= Math.PI / 2
      p.rotation.z = j * 2.4
      p.scale.setScalar(2 * radius)
      p.updateMatrix()
      emboss.setMatrixAt(n++, p.matrix)
    }
    thickness.count = emboss.count = n
    thickness.instanceMatrix.needsUpdate = emboss.instanceMatrix.needsUpdate = true
  }
}
function pusher(g, hood) {
  const k = fitWithFrame(g)
  const board = frame(g, hood, 1, 2.28, 1.721)
  const { b, sign, lamp } = k
  b(0x52213a, 0, 1.551, -1.61, 2.199, 1.615, 0.126)
  sign(boardArt('PUSH  TO  WIN', 0xc92625, 0xe79b39), 0, 1.784, -1.538, 1.876, 0.382)
  b(night, 0, 0.813, -0.84, 2.172, 0.27, 1.656)
  b(0x248878, 0, 0.986, lip - 0.711, 1.772, 0.088, 1.425)
  b(dark, 0, 0.999, lip - 0.018, 1.746, 0.056, 0.035)
  b(shine, 0, 1.021, lip - 0.011, 1.746, 0.017, 0.019)
  for (const t of [-1, 1]) {
    b(steel, t * 0.954, 1.081, -0.838, 0.162, 0.229, 1.677)
    b(warm, t * 0.954, 1.199, -0.838, 0.112, 0.032, 1.677)
    b(gold, t * 1.048, 1.093, -0.84, 0.069, 0.239, 1.704)
    b(dark, t * 1.089, 1.136, -0.859, 0.053, 0.278, 1.687)
    for (let j = 0; j < 9; j++) lamp(t * 1.07, 1.307, -0.138 - j * 0.169, shine, 0.072)
  }
  for (let j = 0; j < 17; j++) lamp((j - 8) * 0.115, 0.905, -0.009, j % 4 ? shine : warm, 0.055)
  const plate = group(g)
  mesh(plate, cube, steel, 0, 1.108, -0.262, 1.729, 0.135, 0.541, false)
  mesh(plate, cube, night, 0, 1.177, -0.258, 1.653, 0.021, 0.457, false)
  mesh(plate, cube, warm, 0, 1.183, -0.033, 1.722, 0.033, 0.049, false)
  for (let j = -6; j <= 6; j++) {
    const m = mesh(plate, cube, ivory, j * 0.112, 1.192, -0.224, 0.031, 0.014, 0.182, false)
    m.rotation.y = j % 2 ? 0.643 : -0.643
  }
  const aim = group(g)
  mesh(aim, cube, ice, 0, 1.254, 0.46, 0.007, 0.008, 0.906, false)
  mesh(aim, cube, red, 0, 1.467, -0.102, 0.218, 0.478, 0.079, false)
  mesh(aim, cube, steel, 0, 1.463, -0.059, 0.164, 0.416, 0.044, false)
  mesh(aim, cube, night, 0, 1.463, -0.029, 0.059, 0.293, 0.021, false)
  mesh(aim, cube, ice, 0, 1.467, -0.014, 0.019, 0.271, 0.014, false)
  mesh(aim, cube, ice, 0, 1.226, -0.051, 0.219, 0.038, 0.141, false)
  const copper = coins(g, false, 68),
    gilt = coins(g, true, 12)
  board.finish()
  return (q, playing) => {
    plate.position.z = q.slide
    aim.position.set(q.x, 0, q.slide + 0.087)
    aim.children[0].visible = playing && !q.done
    copper(q)
    gilt(q)
  }
}

function duckPond(g, hood) {
  const { b, put, lamp, sign } = fitWithFrame(g)
  const board = frame(g, hood, 2, 3.69, 2.613)
  b(blue, 0, 1.621, -2.55, 3.592, 1.848, 0.062)
  for (let j = -8; j <= 8; j++) b(j % 2 ? 0x1c6598 : 0x175089, j * 0.209, 1.672, -2.462, 0.187, 1.651, 0.028)
  sign(boardArt('HOOK A DUCK', 0x15699b, yellow, 973), 0, 2.112, -2.427, 3.322, 0.591)
  sign(
    lettering('THREE COLOURS TO CATCH', '#152d43', '#ffdf5f', 937, 78, '900 69px "Barlow Condensed"'),
    0,
    1.551,
    -2.409,
    2.791,
    0.196,
  )
  b(turquoise, 0, 0.862, -1.237, 3.27, 0.075, 2.419)
  for (let i = -7; i <= 7; i++)
    for (let j = 0; j < 8; j++) {
      const x = i * 0.219 + Math.cos(j * 3 + i) * 0.059
      b((i + j) % 3 ? 0x3287a8 : 0x47b5bb, x, 0.902, -0.195 - 0.306 * j, 0.152, 0.006, 0.016, 0, 0, 0, false)
    }
  for (const t of [-1, 1]) {
    b(blue, 1.711 * t, 0.935, -1.235, 0.186, 0.221, 2.536)
    b(ice, 1.691 * t, 1.046, -1.235, 0.091, 0.019, 2.521)
    for (let j = 0; j <= 8; j++) lamp(t * 1.679, 1.09, -0.149 - j * 0.287, j % 2 ? light : shine, 0.082)
    b(blue, 0, 0.912, -1.223 + 1.213 * t, 3.447, 0.122, 0.116)
    b(shine, 0, 0.986, -1.223 + 1.213 * t, 3.479, 0.024, 0.071)
    for (let j = 0; j < 8; j++) {
      if (!j) put(ring, steel, 1.011 * t, 1.154, -2.294, 0.41, 0.41, 1)
      lamp(t * (0.125 + j * 0.195), 1.038, -0.004, light, 0.076)
    }
  }
  const pieces = gameRound(2).pieces.map(({ id }) => {
    const toy = trophy(id)
    g.add(toy)
    return toy
  })
  const marker = reticle(g, 0.204, shine)
  const hook = group(g)
  const sweep = mesh(
    hook,
    new T.TorusGeometry(0.062, 0.014, 8, 18, Math.PI * 1.616),
    gold,
    0,
    0.014,
    0.04,
    1,
    1,
    1,
    false,
  )
  sweep.rotation.z = 2.595
  mesh(hook, pole, steel, 0.043, 0.122, 0.04, 0.033, 0.216, 0.033, false)
  mesh(hook, pole, candy, 0.043, 0.208, 0.04, 0.116, 0.127, 0.118, false)
  mesh(hook, pole, white, 0.043, 0.221, 0.04, 0.119, 0.043, 0.12, false)
  const line = mesh(g, pole, ivory, 0, 0, 0, 0.012, 1, 0.012, false)
  board.finish()
  return (q, playing) => {
    for (const [i, p] of q.pieces.entries()) {
      const item = pieces[i]
      item.position.set(p.x, p.y, p.z)
      item.rotation.set(0.024 * Math.cos(i + q.time * 5), p.angle, 0.074 * Math.sin(i + 4 * q.time))
    }
    hook.position.set(q.x - 0.043, q.gy, q.z - 0.05)
    line.scale.y = 2.801 - q.gy
    line.position.set(q.x, 2.801 - line.scale.y / 2, q.z - 0.011)
    marker.position.set(q.x, 1.193, q.z)
    marker.visible = playing && !q.active
  }
}

function lightBox() {
  const backdrop = canvas(1536, 768, (g, w, h) => {
    const fade = g.createLinearGradient(0, 0, 0, h)
    fade.addColorStop(0, '#20182c')
    fade.addColorStop(0.436, '#223550')
    fade.addColorStop(0.54, '#372c43')
    fade.addColorStop(0.73, '#151931')
    fade.addColorStop(1, '#101529')
    g.fillStyle = fade
    g.fillRect(0, 0, w, h)
    for (let j = 0; j < 16; j++)
      for (let k = 0; k < 18; k++) {
        const x = j * 96 + Math.sin(j * j + 0.624 * k) * 37,
          y = 405 + Math.cos(k * 13 + j) * 115 + k * 0.62
        const r = 3 + ((31 * k + j) % 10)
        g.fillStyle = ['#ff89495c', '#ff4e6838', '#ffcc7e48', '#4ad8ff34'][(j + k * k) % 4]
        g.beginPath()
        g.arc(x, y, r, 0, tau)
        g.fill()
        g.fillStyle = '#85acc713'
        g.fillRect(x - r / 2, y + 14, r, 63)
      }
  })
  const room = new T.Group()
  const globe = mesh(
    room,
    new T.SphereGeometry(20, 32, 24),
    new T.MeshBasicMaterial({ map: backdrop, fog: false, side: T.BackSide }),
    0,
    0,
    0,
    1,
    1,
    1,
    false,
  )
  globe.rotation.y = -1.16
  room.add(new T.HemisphereLight(0xfff5f0, 0xd8e6ff, 1.927))
  const fill = new T.DirectionalLight(0xffebd3, 1.768)
  fill.position.set(-2, 4, 3)
  room.add(fill, fill.target)
  room.traverse((obj) => obj.layers.set(7))
  return room
}
const ray = new T.Raycaster(),
  aim = new T.Vector3(),
  eye = new T.Vector3()
export function cabinetArt(scene, m) {
  const root = group(scene, m.x, deckLevel, m.z)
  root.rotation.y = -m.stop[4]
  root.name = m.name
  const hood = group(root)
  const update = [grabber, pusher, duckPond][m.i](root, hood)
  const demo = gameRound(m.i)
  let room
  root.traverse((obj) => {
    obj.layers.enable(7)
    obj.castShadow = false
  })
  function preview(t) {
    if (m.i === 2) demo.advance(0.042)
    else if (m.i === 0) demo.aim(Math.sin(t * 0.84) * 0.8, Math.cos(t * 0.648) * 0.35 - 0.829)
    else demo.slide = -1.067 + 0.093 * Math.sin(t * 3.1)
    update(demo, false)
  }
  preview(0)
  const pose = [
    [-0.763, 1.369, 0.681, 1.431, 1.684],
    [-0.821, 1.134, 0.974, 1.088, 1.478],
    [-1.184, 1.13, 1.061, 1.655, 2.211],
  ][m.i]
  let top = false
  return {
    root,
    preview,
    play() {
      if (!room) room = lightBox()
      root.add(room)
      top = false
      hood.visible = false
      root.visible = true
      root.updateMatrixWorld()
    },
    close() {
      room?.removeFromParent()
      hood.visible = true
      update(demo, false)
    },
    toggle() {
      top = !top
      return top
    },
    update(q) {
      update(q, true, top)
    },
    camera(cam) {
      const [z, y, angle, halfHeight, halfWidth] = pose
      const tilt = top ? 1.464 : angle
      const distance = m.i === 2 ? 5.63 : 4.181
      cam.layers.set(7)
      cam.far = 93
      cam.position.copy(
        root.localToWorld(eye.set(0, y + distance * Math.sin(tilt), z + distance * Math.cos(tilt))),
      )
      cam.lookAt(root.localToWorld(aim.set(0, y, z)))
      const view = Math.max(halfHeight * (innerHeight < 500 ? 1.237 : 1.057), halfWidth / cam.aspect)
      cam.fov = (Math.atan2(view, distance) * 360) / Math.PI
    },
    aim(cam, q, x, y) {
      ray.setFromCamera({ x: (2 * x) / innerWidth - 1, y: 1 - (2 * y) / innerHeight }, cam)
      const r = ray.ray
      if (r.direction.y > -0.02) return
      const u = (deckLevel + [1.091, 1.254, 1.193][m.i] - r.origin.y) / r.direction.y
      root.worldToLocal(r.at(u, aim))
      q.aim(aim.x, aim.z)
    },
  }
}
