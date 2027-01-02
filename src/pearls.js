import * as T from 'three'
import { canvas, scenery, orb, pole, clamp, label } from './art.js'
import { glazing } from './shopwindow.js'
import { pearlLogo } from './gardner.js'
import { counterTeam } from './pedestrians/counter.js'
const flavours = [
  ['Mango milk tea', 0xffb139],
  ['Taro milk tea', 0xb999dd],
  ['Matcha latte', 0x93bf66],
  ['Strawberry milk', 0xff99b6],
  ['Peach fruit tea', 0xfe8b32],
  ['Classic milk tea', 0xc28f60],
]
const red = 0xb81726,
  cream = 0xfff9ea,
  steel = 0xc5cccb,
  black = 0x262024
let shared
function materials() {
  const logo = pearlLogo()
  const menu = canvas(1536, 512, (g, w, h) => {
    g.fillStyle = '#fffaf1'
    g.fillRect(0, 0, w, h)
    for (let j = 0; j < 3; j++) {
      const x = 512 * j
      g.fillStyle = '#ae1725'
      g.fillRect(x, 0, 509, 96)
      g.fillStyle = 'white'
      g.font = 'bold 59px Arial'
      g.fillText(['Milk Teas', 'Fruit Teas', 'Toppings'][j], x + 24, 69)
      const lines = [
        ['Original', 'Mango', 'Taro', 'Strawberry', 'Honeydew', 'Matcha'],
        ['Peach', 'Passion fruit', 'Lychee', 'Green apple', 'Mango', 'Pineapple'],
        ['Tapioca pearls', 'Mango bubbles', 'Lychee jelly', 'Popping boba', 'Coconut jelly', 'Aloe vera'],
      ][j]
      g.fillStyle = '#2b2221'
      g.font = 'bold 42px Arial'
      lines.forEach((s, i) => {
        g.fillText(s, x + 27, 155 + 59 * i, 430)
      })
      g.fillStyle = '#b52929'
      g.fillRect(x, 0, 4, h)
    }
  })
  return {
    logo,
    menu: new T.MeshBasicMaterial({ map: menu }),
    sign: label('Pearls    /    Bubble Tea', '#ac1722', 'white', 'bold 64px Arial', 864, 138),
    light: new T.MeshBasicMaterial({ color: 0xfff1c3 }),
  }
}
export function teaRoom(shop, sky, scene, renderer, announce) {
  const room = new T.Scene()
  room.environment = sky
  room.environmentIntensity = 0.42
  const { put, b, finish } = scenery(room)
  const { logo, menu, sign, light } = (shared ??= materials())
  const pane = glazing(shop, scene, renderer)
  const cylinder = (mat, x, y, z, d, h) => put(pole, mat, x, y, z, d, h, d)
  const logoAt = (x, y, z, size) => b(logo, x, y, z, size, size, 0.012)
  b(cream, 0, 3.29, 0, 4.22, 0.12, 9.6)
  b(0x917564, 0, -0.055, 0, 4.22, 0.102, 9.6)
  for (let j = 0; j < 21; j++)
    b([0xb48e73, 0xba957c, 0xad896d][j % 3], 0, 0, j * 0.45 - 4.5, 4.22, 0.013, 0.445)
  for (const s of [-1, 1]) {
    b(cream, s * 2.065, 1.6, 0, 0.106, 3.27, 9.6)
    b(red, s * 1.99, 0.38, 0, 0.08, 0.76, 9.6)
    b(0xbd9270, s * 1.87, 1.018, 1.8, 0.38, 0.072, 4.57)
    for (let j = 0; j < 4; j++) {
      const z = j * 1.12 + 0.11
      cylinder(black, s * 1.51, 0.395, z, 0.061, 0.78)
      cylinder(steel, s * 1.51, 0.037, z, 0.43, 0.047)
      cylinder(red, s * 1.51, 0.79, z, 0.42, 0.115)
      const tone = [red, 0xfbc72d, 0x7ac14a, 0xf87723][(j + (s > 0 ? 1 : 0)) % 4]
      cylinder(black, s * 1.24, 2.91, z, 0.012, 0.62)
      put(orb, tone, s * 1.24, 2.61, z, 0.377, 0.32, 0.377)
      cylinder(light, s * 1.24, 2.51, z, 0.28, 0.046)
    }
    for (let j = 0; j < 4; j++) {
      b(0xe8d8c2, s * 1.978, 1.96, 3.71 - j * 1.18, 0.06, 1.07, 0.86)
      b(j % 2 ? 0xc24a56 : 0xe8b345, s * 1.93, 1.96, 3.71 - j * 1.18, 0.048, 0.96, 0.78)
      b(logo, s * 1.884, 1.96, 3.71 - j * 1.18, 0.66, 0.66, 0.01, (-s * Math.PI) / 2)
    }
  }
  b(cream, 0, 1.6, -4.65, 4.15, 3.35, 0.1)
  b(red, 0, 1.17, -4.55, 4.1, 2.34, 0.08)
  b(menu, 0, 2.55, -4.35, 3.89, 1.27, 0.09)
  b(black, 0, 0.545, -4.03, 4, 1.09, 0.71)
  b(steel, 0, 1.12, -4.03, 4.01, 0.073, 0.77)
  for (let k = 0; k < 18; k++) {
    const X = -1.84 + 0.21 * k
    cylinder(flavours[k % 6][1], X, 1.35, -4.12, 0.17, 0.407)
    cylinder(cream, X, 1.36, -4.12, 0.173, 0.139)
    cylinder(black, X, 1.6, -4.12, 0.049, 0.166)
    b(steel, X + 0.04, 1.684, -4.12, 0.118, 0.022, 0.03)
  }
  for (let x of [-1.66, 1.66]) {
    b(steel, x, 0.95, -2.95, 0.62, 1.89, 0.759)
    b(black, x, 1.44, -2.555, 0.51, 0.59, 0.054)
    b(red, x, 1.83, -2.533, 0.49, 0.092, 0.042)
  }
  b(red, 0, 0.52, -1.787, 4, 1.04, 0.82)
  b(cream, 0, 1.07, -1.76, 4.03, 0.094, 0.96)
  logoAt(-0.9, 0.54, -1.36, 0.85)
  for (let k = 0; k < 19; k++) b(0xbb855a, 0.22 + k * 0.093, 0.55, -1.33, 0.053, 0.97, 0.054)
  b(black, 0.92, 1.22, -1.69, 0.085, 0.21, 0.1)
  b(black, 0.92, 1.432, -1.69, 0.572, 0.378, 0.069)
  logoAt(0.92, 1.432, -1.649, 0.311)
  for (let j = 0; j < 4; j++)
    for (let k = 0; k < 8 + j; k++)
      cylinder(cream, -1.787 + j * 0.173, 1.222 + k * 0.029, -1.64, 0.145, 0.183)
  b(pane, 0, 1.61, 4.62, 4.11, 3.2, 0.07)
  for (let s of [-1, 0, 1]) b(cream, s * 1.2, 1.58, 4.51, 0.078, 3.21, 0.11)
  b(sign, 0, 2.912, 4.49, 3.93, 0.6, 0.07)
  for (const z of [-2.8, 0.5, 3.55]) b(light, 0, 3.197, z, 1.54, 0.06, 0.133)
  const server = counterTeam(room, 'Pearls')
  server.add(-0.46, -2.55, red, true)
  room.add(new T.HemisphereLight(0xfff9ef, 0xe7bbab, 1.84))
  for (let z of [-1.4, 2.73]) {
    const sun = new T.PointLight(0xffebd6, 9, 6)
    sun.position.set(0, 2.87, z)
    room.add(sun)
  }
  finish()
  const drink = new T.Group(),
    cup = scenery(drink)
  cup.put(pole, 0xffffff, 0, 0.129, 0, 0.174, 0.258, 0.174)
  cup.put(pole, red, 0, 0.273, 0, 0.19, 0.03, 0.19)
  cup.put(pole, red, 0.023, 0.354, 0, 0.023, 0.17, 0.023, 0, -0.119)
  for (let j = 0; j < 16; j++)
    cup.put(
      orb,
      0x30221b,
      0.086 * Math.sin(j * 2.4),
      0.03 + 0.021 * (j % 3),
      0.086 * Math.cos(j * 2.4),
      0.034,
      0.034,
      0.034,
    )
  cup.b(logo, 0, 0.154, 0.092, 0.126, 0.126, 0.004)
  cup.finish()
  room.add(drink)
  drink.visible = false
  const mix = drink.children.find((o) => o.instanceColor && o.count === 3)
  const help = document.getElementById('help')
  let x = 0,
    z = 3.42,
    yaw = 0,
    pitch = -0.07,
    t = 0,
    order = -1,
    placed = -1
  return {
    room,
    name: shop[4],
    look(dx, dy) {
      yaw += dx * 0.004
      pitch = clamp(pitch - dy * 0.003, -1, 1)
    },
    key(code) {
      if (code !== 'KeyE' || z > 0.35) return false
      order = (order + 1) % flavours.length
      const [name, color] = flavours[order]
      if (mix) {
        mix.setColorAt(0, new T.Color(color))
        mix.instanceColor.needsUpdate = true
      }
      drink.visible = true
      placed = t
      announce(name, 'Pearls · With tapioca')
      return true
    },
    update(keys, dt, camera) {
      t += dt
      server.update(dt, { x, z })
      const f = +!!keys.w - !!keys.s,
        r = +!!keys.d - !!keys.a,
        step = (2.55 * dt) / Math.max(1, Math.hypot(f, r))
      x = clamp(x + (Math.sin(yaw) * f + Math.cos(yaw) * r) * step, -1.02, 1.02)
      z = clamp(z + (Math.sin(yaw) * r - Math.cos(yaw) * f) * step, -0.89, 4.07)
      if (placed >= 0) drink.position.set(-0.22, 1.122, -1.459 - 0.44 * Math.max(0, 1 - (t - placed) * 2))
      const hint =
        z > 0.35 ? 'Walk to the counter  ·  E  Leave shop' : 'E  Order bubble tea  ·  F  Leave shop'
      if (help.textContent !== hint) help.textContent = hint
      camera.position.set(x, 1.595, z)
      camera.rotation.set(pitch, -yaw, 0, 'YXZ')
      camera.fov = 72
      camera.updateProjectionMatrix()
    },
    dispose() {
      server.dispose()
      room.traverse((o) => {
        if (o.isInstancedMesh) o.dispose()
      })
      pane.dispose()
    },
  }
}
