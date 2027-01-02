import * as T from 'three'
import { venueSign } from './frontage.js'
import { scenery, canvas, clamp, label, orb, pole } from './art.js'
import { counterTeam } from './pedestrians/counter.js'
const black = 0x222322,
  brass = 0xb38648,
  wood = 0x965a30,
  oak = 0xc48a50,
  white = 0xfff2d2
export const shipStreet = (s) => s?.[6] === 'Ship Street' && s[4] === 'Trading Post Coffee Roasters'
let marks
function signs() {
  if (marks) return marks
  marks = [
    label(
      'T R A D I N G  P O S T   C O F F E E  R O A S T E R S',
      '#282621',
      '#f5e7cd',
      'bold 61px Georgia',
      1152,
      120,
    ),
    label('T R A D I N G   P O S T', '#2b2623', '#ffebcb', 'bold 65px Georgia', 768, 185),
    label('COFFEE   •   BRUNCH', '#2b2623', '#ecd4b4', '52px Georgia', 768, 124),
    new T.MeshBasicMaterial({
      map: canvas(512, 512, (g, w, h) => {
        const wash = g.createLinearGradient(0, 0, 0, h)
        wash.addColorStop(0, '#282427')
        wash.addColorStop(0.44, '#744933')
        wash.addColorStop(1, '#241d1c')
        g.fillStyle = wash
        g.fillRect(0, 0, w, h)
        for (let x of [100, 253, 412]) {
          const glow = g.createRadialGradient(x, 81, 5, x, 81, 87)
          glow.addColorStop(0, '#ffffd8')
          glow.addColorStop(1, '#f6973700')
          g.fillStyle = glow
          g.fillRect(x - 87, 0, 174, 180)
        }
        for (let i = 0; i < 3; i++) {
          g.fillStyle = '#35291d'
          g.fillRect(0, 240 + i * 71, w, 16)
          for (let j = 0; j < 14; j++) {
            g.fillStyle = ['#1d2020', '#b18762', '#d4c0a2'][(i + j) % 3]
            g.fillRect(14 + j * 36, 191 + i * 71, 26, 48)
            g.fillStyle = '#d29957'
            g.fillRect(17 + j * 36, 205 + i * 71, 20, 12)
          }
        }
      }),
    }),
  ]
  venueSign(
    marks[1].map,
    'Trading Post',
    {
      board: '#2b2623',
      ink: '#ffebcb',
      type: 'o',
    },
    0,
    0,
    768,
    185,
    4.8,
  )
  return marks
}
export function roasteryFront(b) {
  const [name, logo, brunch] = signs()
  b(black, 0, 1.53, 0.08, 6.8, 3.72, 0.31)
  for (const s of [-1, 1]) {
    const x = 1.98 * s
    b(marks[3], x, 1.48, 0.259, 2.21, 2.24, 0.082)
    for (const i of [-1, 0, 1]) {
      b(0xa37543, x, 0.9 + i * 0.21, 0.32, 2.14, 0.04, 0.07)
      b(0xffce85, x + i * 0.6, 2.17, 0.334, 0.19, 0.17, 0.091)
      b(black, x + i * 0.6, 2.4, 0.326, 0.02, 0.43, 0.04)
    }
    for (const i of [-1, 0, 1]) b(black, x + i * 1.05, 1.49, 0.36, 0.094, 2.43, 0.169)
    b(0x353434, s * 1.65, 2.99, 1.13, 3.26, 0.077, 2.13, 0, 0.36)
    b(name, s * 1.65, 2.506, 2.12, 3.29, 0.245, 0.06)
    b(logo, x, 0.56, 2.187, 2.36, 0.49, 0.073)
    b(brunch, x, 0.236, 2.187, 2.36, 0.166, 0.073)
    for (const i of [-1, 1]) {
      b(brass, x + i * 1.18, 0.47, 2.18, 0.042, 0.96, 0.059)
      b(wood, x + i * 0.51, 0.754, 1.29, 0.75, 0.078, 0.72)
      b(black, x + i * 0.51, 0.41, 1.29, 0.086, 0.71, 0.086)
      for (const k of [-1, 1]) {
        b(wood, x + i * 0.51, 0.451, 1.29 + 0.51 * k, 0.415, 0.065, 0.32)
        b(wood, x + i * 0.51, 0.624, 1.29 + 0.64 * k, 0.41, 0.44, 0.04)
        b(black, x + i * 0.51, 0.24, 1.29 + 0.53 * k, 0.076, 0.48, 0.076)
      }
    }
  }
  b(0x151414, 0, 1.22, 0.317, 1.37, 2.4, 0.15)
  b(logo, 0, 2.249, 0.498, 1.37, 0.29, 0.061)
  b(0x413a2d, 0, 1.3, 0.417, 1.2, 2.16, 0.08)
  b(0x886449, 0, 1.44, 0.469, 1.05, 1.24, 0.019)
  b(black, 0, 1.45, 0.487, 1.1, 0.037, 0.022)
  b(black, 0, 1.45, 0.487, 0.034, 1.26, 0.022)
  b(brass, 0.46, 1.32, 0.505, 0.046, 0.62, 0.042)
  b(oak, 0, 0.09, 0.49, 1.44, 0.17, 0.54)
}
export function tradingPost(sky, announce) {
  const room = new T.Scene()
  room.background = new T.Color(0xe8cca5)
  room.environment = sky
  const { b, put, finish } = scenery(room)
  const [name, logo, brunch] = signs()
  const menu = label(
    'FLAT WHITE    /    FILTER    /    LATTE    /    MOCHA',
    '#201f1b',
    '#fff5df',
    'bold 61px Arial',
    1152,
    160,
  )
  const brick = new T.MeshLambertMaterial({
    map: canvas(1024, 512, (g) => {
      g.fillStyle = '#c6a88c'
      g.fillRect(0, 0, 1024, 512)
      for (let i = 0; i < 22; i++)
        for (let j = -1; j < 18; j++) {
          const x = j * 60 + (i % 2) * 30
          g.fillStyle = ['#85492f', '#9b5a39', '#753f2c', '#8e4c38', '#b16340'][
            (i * j + 5 * j + j * j + 65) % 5
          ]
          g.fillRect(x, i * 24, 58, 22)
          for (let k = 0; k < 8; k++) {
            g.fillStyle = k % 2 ? '#fff1' : '#0002'
            g.fillRect(
              x + ((i * 83 + j * 51 + k * 17 + 177) % 50),
              i * 24 + (((k + i) * 31 + j * 5 + 53) % 20),
              9,
              2,
            )
          }
        }
    }),
  })
  const shade = new T.MeshBasicMaterial({ color: 0xffcd75 })
  for (let j = -19; j <= 19; j++)
    b([wood, 0x764529, 0x744026, 0x834224][(j + 20) % 4], j * 0.21, -0.06, 0, 0.205, 0.12, 13.6)
  b(0xeee0ce, 0, 3.78, 0, 8.34, 0.18, 13.8)
  b(brick, 0, 1.88, -6.81, 8.32, 3.76, 0.2)
  b(black, 0, 1.88, 6.81, 8.32, 3.76, 0.2)
  for (const s of [-1, 1]) {
    b(brick, 4.13 * s, 1.88, 0, 0.172, 3.76, 13.78)
    b(0x9babb0, s * 2.2, 1.6, 6.69, 3.07, 2.7, 0.08)
    b(black, s * 2.2, 1.6, 6.62, 0.08, 2.8, 0.11)
    b(0x443029, s * 3.63, 0.442, 2.13, 0.81, 0.88, 7.58)
    b(0x473127, s * 3.91, 1.144, 2.13, 0.24, 0.57, 7.58)
    for (const z of [-0.65, 1.23, 3.11, 4.99]) {
      b(oak, 2.58 * s, 0.79, z, 1.29, 0.086, 1.21)
      b(black, 2.58 * s, 0.38, z, 0.14, 0.76, 0.14)
      b(black, 1.56 * s, 0.49, z, 0.46, 0.072, 0.49)
      b(black, 1.35 * s, 0.76, z, 0.064, 0.58, 0.46)
      for (const k of [-1, 1]) b(black, 1.56 * s, 0.235, z + 0.205 * k, 0.37, 0.47, 0.039)
      put(pole, white, 2.42 * s, 0.94, z, 0.124, 0.21, 0.124)
      put(orb, 0x60744a, 2.42 * s, 1.14, z, 0.23, 0.32, 0.23)
      b(black, 2.5 * s, 3.54, z, 3.1, 0.31, 0.17)
      b(black, 2.5 * s, 2.984, z, 0.026, 1.1, 0.026)
      put(orb, shade, 2.5 * s, 2.44, z, 0.22, 0.29, 0.22)
      put(pole, brass, 2.5 * s, 2.6, z, 0.16, 0.084, 0.16)
    }
  }
  b(black, 0.99, 0.52, -2.54, 5.68, 1.04, 1)
  for (let i = 0; i < 51; i++) b(i % 3 ? wood : oak, -1.74 + i * 0.11, 0.51, -2, 0.088, 0.998, 0.062)
  b(oak, 0.99, 1.08, -2.54, 5.83, 0.13, 1.14)
  b(logo, 1, 0.679, -1.94, 2.47, 0.52, 0.063)
  b(brunch, 1, 0.299, -1.94, 2.47, 0.251, 0.063)
  b(name, 0, 3.19, -6.64, 7.1, 0.69, 0.105)
  b(menu, 1.22, 2.46, -6.64, 5.22, 0.63, 0.114)
  for (let i = 0; i < 14; i++) {
    const x = -1.15 + i * 0.36
    b(wood, x, 1.06, -6.25, 0.36, 1.99, 0.54)
    b(i % 3 === 1 ? black : white, x, 1.75, -5.91, 0.28, 0.42, 0.14)
    b(brass, x, 1.78, -5.82, 0.17, 0.14, 0.05)
    put(pole, white, 1.46 + (i % 7) * 0.26, 1.66 + Math.floor(i / 7) * 0.142, -2.46, 0.181, 0.144, 0.181)
  }
  b(black, 2.27, 1.34, -2.56, 1.88, 0.441, 0.67)
  b(brass, 2.27, 1.45, -2.213, 1.84, 0.061, 0.02)
  for (let i = 0; i < 9; i++)
    put(orb, 0xcd7735, -1.52 + (i % 3) * 0.34, 1.246 + Math.floor(i / 3) * 0.083, -2.41, 0.42, 0.196, 0.28)
  // Drum, hopper, cooling tray and flue of the original manual roaster.
  b(black, -2.86, 0.43, -3.35, 1.48, 0.87, 1.38)
  put(pole, black, -2.86, 1.42, -3.82, 1.46, 1.65, 1.46, 0, 0, Math.PI / 2)
  for (const [d, z, c] of [
    [1.42, -2.95, brass],
    [1.28, -2.88, black],
    [0.66, -2.82, brass],
    [0.51, -2.77, 0x381f15],
  ])
    put(pole, c, -2.86, 1.48, z, d, 0.11, d, 0, 0, Math.PI / 2)
  put(pole, brass, -2.86, 0.934, -2.14, 1.77, 0.38, 1.77)
  put(pole, 0x481f0f, -2.86, 1.142, -2.14, 1.56, 0.053, 1.56)
  put(pole, 0x454749, -3.36, 2.22, -4.64, 0.36, 3.12, 0.36)
  for (let j = 0; j < 8; j++)
    put(pole, brass, -2.72, 2.12 + j * 0.078, -3.65, 0.332 + j * 0.116, 0.081, 0.332 + j * 0.116)
  const server = counterTeam(room, 'Trading Post')
  server.add(0.07, -3.47, black)
  room.add(new T.HemisphereLight(0xffeed6, 0xe4aa81, 1.6))
  for (const x of [-2.1, 2.1])
    for (const z of [-2.3, 2.5]) {
      const light = new T.PointLight(0xffcf92, 12, 7)
      light.position.set(x, 2.86, z)
      room.add(light)
    }
  finish()
  const cup = new T.Group(),
    order = scenery(cup)
  order.put(pole, 0x133243, 0.2, 1.251, -2.18, 0.233, 0.216, 0.233)
  order.put(pole, 0xc07c38, 0.2, 1.363, -2.18, 0.212, 0.009, 0.212)
  order.put(orb, white, 0.2, 1.37, -2.18, 0.13, 0.005, 0.071)
  order.finish()
  room.add(cup)
  cup.visible = false
  const help = document.getElementById('help')
  let x = 0,
    z = 5.3,
    turn = 0,
    tilt = -0.07,
    n = 0
  return {
    room,
    name: 'Trading Post',
    look(dx, dy) {
      turn += dx * 0.004
      tilt = clamp(tilt - dy * 0.004, -1.1, 1.1)
    },
    key(k) {
      if (k !== 'KeyE' || z > 0.38) return false
      cup.visible = true
      announce(['Flat white', 'Filter coffee', 'Latte', 'Mocha'][n++ % 4], 'Trading Post  ·  Ship Street')
      return true
    },
    update(keys, dt, camera) {
      server.update(dt, { x, z })
      const f = +!!keys.w - !!keys.s,
        r = +!!keys.d - !!keys.a
      x = clamp(x + dt * 3 * (f * Math.sin(turn) + r * Math.cos(turn)), -1.02, 1.02)
      z = clamp(z + dt * 3 * (-f * Math.cos(turn) + r * Math.sin(turn)), -1.46, 6.14)
      camera.position.set(x, 1.62, z)
      camera.rotation.set(tilt, -turn, 0, 'YXZ')
      camera.fov = 79
      camera.updateProjectionMatrix()
      help.textContent = z > 0.38 ? 'Walk to the counter  ·  F  Leave' : 'E  Order coffee  ·  F  Leave'
    },
    dispose() {
      server.dispose()
      room.traverse((o) => {
        if (o.isInstancedMesh) o.dispose()
      })
      brick.map.dispose()
      brick.dispose()
      shade.dispose()
      menu.map.dispose()
      menu.dispose()
    },
  }
}
