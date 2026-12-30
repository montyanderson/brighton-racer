import * as T from 'three'
import {
  angle,
  low,
  high,
  halfRamp,
  rampX,
  parkPoint,
  walkLink,
  insideDeck,
  parkingHeight,
} from './deckPlan.js'
import { fixedWall } from './streets.js'
import { group, mesh, pole, scenery, label, canvas } from './art.js'
import { illuminated, lantern } from './illumination.js'
import { mobile, safe } from './device.js'
import { roadTint, mixedCar } from './vehicleMix.js'

const blue = 0x156899,
  edge = 0x075285,
  white = 0xe4e0d0,
  steel = 0x4e5b61,
  cream = 0xd2cebd,
  grey = 0x8b8a83,
  yellow = 0xeaa734
const colours = [0x136393, 0x147974, 0xb34f31, 0x4b64a0, 0x306745, 0x184d87, 0xbf8338, 0x637282, 0x126997]
const [west, east] = rampX
const left = west - halfRamp,
  right = west + halfRamp,
  inlet = east - halfRamp,
  outlet = east + halfRamp
const ranges = [
  [17.2, left],
  [right, inlet],
  [outlet, 233],
]
const concrete = 0xbcb8ac
const localX = (a, b) => (a + b) / 2
function railWall(u, v, U, V, base, top, vehicles = false) {
  return fixedWall(parkPoint(u, v), parkPoint(U, V), base, top, vehicles)
}
function signBoard(g, text, colour = blue, ink = '#fff', w = 640, h = 124, font = 71) {
  const m = label(
    text,
    typeof colour === 'number' ? '#' + colour.toString(16).padStart(6, '0') : colour,
    ink,
    '900 ' + font + 'px Arial',
    w,
    h,
  )
  return (u, y, v, width, height, yaw = 0) => {
    const sign = mesh(g, signPlane, m, u, y, v, width, height, 1, false)
    sign.rotation.y = yaw
    return sign
  }
}
const signPlane = new T.PlaneGeometry()

// Tile one structural bay. Concrete joints, tyre tracks and the cones
// around the fluorescent fittings stay visible under a low indoor sun.
function parkingConcrete(ceiling) {
  const map = canvas(1024, 768, (ctx, W, H) => {
    let seed = ceiling ? 124 : 872
    const next = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    ctx.fillStyle = ceiling ? '#888982' : '#777772'
    ctx.fillRect(0, 0, W, H)
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 12; i++) {
        const x = (i * W) / 12,
          y = (j * H) / 8
        ctx.fillStyle = 'rgba(20,21,18,' + next() * 0.108 + ')'
        ctx.fillRect(x, y, W / 12, H / 8)
        ctx.fillStyle = 'rgba(42,44,44,.31)'
        ctx.fillRect(x, y, 1.3 * (ceiling ? 2 : 1), H / 8)
        ctx.fillRect(x, y, W / 12, 1.38)
        ctx.fillStyle = 'rgba(246,245,245,.24)'
        ctx.fillRect(x + 2, y, 1, H / 8)
        for (let a = 0; a < 19; a++) {
          ctx.fillStyle = 'rgba(39,41,32,' + next() * 0.098 + ')'
          ctx.fillRect(x + next() * 75, y + next() * 91, 2 + next() * 9, 0.72 + next() * 0.9)
        }
      }
    if (ceiling) {
      for (let i = 0; i < 4; i++) {
        const x = (i * W) / 4
        ctx.fillStyle = '#515654'
        ctx.fillRect(x, 0, 14, H)
        ctx.fillStyle = '#c5c5b7'
        ctx.fillRect(x + 2, 0, 10, H)
      }
      for (const y of [88, 533]) {
        ctx.fillStyle = '#303a3e'
        ctx.fillRect(0, y, W, 3.5)
        ctx.fillStyle = '#68352c'
        ctx.fillRect(0, y + 9, W, 6)
      }
    } else {
      for (let j = 0; j < 2; j++)
        for (const y of [116, 652]) {
          const x = 195 + 509 * j
          const g = ctx.createRadialGradient(x, y, 3, x, y, 74)
          g.addColorStop(0, '#1f1e2290')
          g.addColorStop(0.5, '#1b191845')
          g.addColorStop(1, '#1a141100')
          ctx.fillStyle = g
          ctx.fillRect(x - 77, y - 77, 154, 154)
        }
      for (let i = 0; i < 20; i++) {
        ctx.strokeStyle = 'rgba(33,30,29,' + next() * 0.08 + ')'
        ctx.lineWidth = 2 + next() * 7
        const y = 262 + next() * 183
        ctx.beginPath()
        ctx.moveTo(-1, y)
        ctx.quadraticCurveTo(440, y - 30 + 45 * next(), W + 1, y)
        ctx.stroke()
      }
    }
    for (const x of [181, 693]) {
      const y = 362
      const g = ctx.createRadialGradient(x, y, 0, x, y, 313)
      g.addColorStop(0, ceiling ? '#ffffe5ce' : '#fcfff938')
      g.addColorStop(0.28, ceiling ? '#dce6df88' : '#fffbe721')
      g.addColorStop(0.66, '#f1f1d710')
      g.addColorStop(1, '#f1ead000')
      ctx.fillStyle = g
      ctx.fillRect(x - 314, y - 315, 628, 630)
      if (ceiling) {
        ctx.fillStyle = '#4c595e'
        ctx.fillRect(x - 9, y - 46, 18, 92)
        ctx.fillStyle = '#fffdfa'
        ctx.fillRect(x - 7, y - 43, 14, 86)
      }
    }
    const pix = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height)
    for (let j = 0; j < pix.data.length; j += 4) {
      const a = (next() - 0.5) * (ceiling ? 13 : 26)
      for (let i = 0; i < 3; i++) pix.data[j + i] += a
    }
    ctx.putImageData(pix, 0, 0)
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = mobile ? 2 : 6
  const mat = new T.MeshStandardMaterial({
    map,
    roughness: 0.674,
    side: ceiling ? T.BackSide : T.FrontSide,
    emissiveMap: map,
    emissive: ceiling ? 0x989ead : 0x6a6f75,
  })
  return illuminated(mat)
}

function deckLights() {
  const bulb = new T.MeshBasicMaterial({ color: 0xfff5da })
  return bulb
}

// Keep the actual parked vehicles in the traffic system. They can be
// displaced, entered or stolen. Use a sparse row on each level and give
// the approach, ramps, checkpoints and exit turning circles clear space.
export function parkingFleet(spawn) {
  let index = 0
  for (let n = 1; n <= 9; n++) {
    const north = n % 2 === 1
    const bays = north ? [52, 64, 87, 106, 121, 141, 166, 173] : [52, 68, 87, 101, 129, 134, 147, 178]
    for (let j = 0; j < bays.length; j++) {
      const u = bays[j] + ((n * 17 + j) % 3) * 2.42
      const v = north ? (j % 3 === 0 ? 20.1 : 3.53) : j % 3 === 0 ? 26.7 : 43.61
      const [x, z] = parkPoint(u, v)
      const model = n === 9 && j === 4 ? 26 : n === 6 && j === 1 ? 18 : mixedCar(445 + index * 13)
      const t = spawn(
        model,
        x,
        z,
        angle + (((j + n) % 5 === 0) !== (v > 37 || (v > 17 && v < 24)) ? 0 : Math.PI),
        0,
      )
      t.y = parkingHeight(n)
      t.tint = roadTint(312 + index++, model)
      t.carPark = true
    }
  }
}

function level(root, n, bulb, asphalt, poured, soffit) {
  const layer = group(root)
  const { b, put, finish } = scenery(layer, true)
  const north = n % 2 === 1,
    floor = parkingHeight(n),
    exposed = n >= 8
  const color = colours[n - 1]
  const z0 = north ? 0 : 23.5,
    z1 = north ? 23.5 : 47
  const v = north ? 9.92 : 37.08
  const vertices = [],
    uv = [],
    faces = []
  function panel(x, X, z, Z, y = floor, Y = y) {
    const i = vertices.length / 3
    vertices.push(x, y, z, X, y, z, X, Y, Z, x, Y, Z)
    function coord(u, v) {
      if (exposed) uv.push(u / 2340, v / 2340)
      else uv.push(u / 27, (v - z0) / 23.5)
    }
    coord(x, z)
    coord(X, z)
    coord(X, Z)
    coord(x, Z)
    faces.push(i, i + 2, i + 1, i, i + 3, i + 2)
    const depth = Z - z
    b(
      north ? 0x8a8c87 : grey,
      localX(x, X),
      (y + Y) * 0.5 - 0.179,
      localX(z, Z),
      X - x,
      0.321,
      Math.hypot(depth, Y - y),
      0,
      0,
      -Math.atan2(Y - y, depth),
    )
  }
  if (north) panel(0, 17.2, 0, 47)
  for (const [a, d] of ranges) panel(a, d, z0, z1)
  for (const u of rampX) {
    const a = u - halfRamp,
      d = u + halfRamp
    panel(a, d, north ? 0 : high, north ? low : 47)
    if (!north) {
      const up = u === west
      const y = floor + (up ? 1.4 : -1.4)
      panel(a, d, low, high, y, floor)
      for (let side of [-1, 1]) {
        const k = u + side * (halfRamp - 0.175)
        const roll = -Math.atan2(floor - y, high - low)
        b(0x938e7f, k, (y + floor) * 0.5 + 0.213, 23.5, 0.323, 0.44, 15.96, 0, 0, roll)
        b(0xeebd4f, k, (y + floor) * 0.5 + 0.445, 23.5, 0.325, 0.04, 15.97, 0, 0, roll)
      }
      b(
        white,
        u,
        (floor + y) * 0.5 + 0.015,
        23.5,
        0.118,
        0.023,
        15.86,
        0,
        0,
        -Math.atan2(floor - y, high - low),
      )
    }
  }
  if (n === 2) panel(159, 169.4, 47, 59, floor, parkingHeight(1))
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(faces)
  g.computeVertexNormals()
  const surface = new T.Mesh(g, exposed ? asphalt : poured)
  surface.receiveShadow = true
  layer.add(surface)
  if (n > 2) {
    const liner = new T.Mesh(g, soffit)
    liner.position.y = -0.354
    if (exposed) {
      liner.geometry = g.clone()
      const coords = []
      for (let j = 0; j < vertices.length; j += 3)
        coords.push(vertices[j] / 27, (vertices[j + 2] - z0) / 23.5)
      liner.geometry.setAttribute('uv', new T.Float32BufferAttribute(coords, 2))
    }
    layer.add(liner)
  }

  function railing(a, z, d, Z, solid = false) {
    const w = Math.hypot(d - a, Z - z),
      yaw = -Math.atan2(Z - z, d - a),
      x = (a + d) * 0.5,
      v = (z + Z) * 0.5
    b(concrete, x, floor + 0.103, v, w, 0.216, 0.274, yaw)
    b(solid ? steel : blue, x, floor + 0.82, v, w, 0.198, 0.108, yaw, 0, 0, false)
    b(solid ? grey : edge, x, floor + 0.448, v, w, 0.119, 0.106, yaw, 0, 0, false)
    if (!safe) b(white, x, floor + 0.976, v, w, 0.059, 0.083, yaw, 0, 0, false)
    for (let i = 0; i <= w; i += safe ? 4.6 : 2.83)
      b(
        steel,
        a + ((d - a) * i) / w,
        floor + 0.518,
        z + ((Z - z) * i) / w,
        0.075,
        0.932,
        0.086,
        yaw,
        0,
        0,
        false,
      )
    railWall(a, z, d, Z, floor - 1.13, floor + 1.11)
  }
  if (north) {
    if (n === 9) {
      railing(0.1, 0, 14.38, 0)
      railing(20.79, 0, 233, 0)
    } else railing(0.1, 0, 233, 0)
    railing(0, 0, 0, 47)
    if (n === 1) {
      railing(0, 47, 2.3, 47)
      railing(14.2, 47, 17.2, 47)
    } else railing(0, 47, 17.2, 47)
    railing(233, 0, 233, 23.5)
  } else {
    if (n === 2) {
      railing(17.2, 47, 159, 47)
      railing(169.4, 47, 233, 47)
    } else railing(17.2, 47, 233, 47)
    if (n === 6) {
      railing(233, 23.5, 233, 28.45)
      railing(233, 35.62, 233, 47)
      railWall(233, 28.45, 233, 35.62, floor - 0.9, floor + 0.94, true)
    } else railing(233, 23.5, 233, 47)
  }
  if (north) {
    for (const [a, d] of ranges) railing(a, 23.5, d, 23.5, true)
    if (n === 1) railing(left, low - 0.26, right, low - 0.26, true)
    if (n === 9) railing(inlet, low - 0.26, outlet, low - 0.26, true)
  }
  // Longitudinal beams, numbered columns and reflective guards.
  const marker = signBoard(layer, String(n), color, '#fff', 128, 140, 109)
  if (!exposed) {
    const from = north ? 0 : 17.2
    for (const row of north ? [0.27, 22.95] : [24.08, 46.71]) {
      const outer = Math.abs(row - 23.5) > 12
      for (let u = 1.21; u < 232; u += 8.26) {
        if (u < from || rampX.some((x) => Math.abs(u - x) < 10.74) || (!north && u > 155 && u < 173)) continue
        b(cream, u, floor + 1.34, row, 0.52, 2.7, 0.58)
        b(color, u, floor + 1.23, row, 0.548, 0.64, 0.606, 0, 0, 0, false)
        if (!safe) b(steel, u, floor + 0.263, row, 0.545, 0.515, 0.61, 0, 0, 0, false)
        if (!outer && u > 47 && Math.floor(u / 8.26) % 4 === 2)
          marker(u, floor + 1.35, row + (north ? -0.337 : 0.337), 0.64, 0.71, north ? Math.PI : 0)
      }
      if (outer) b(concrete, (from + 233) / 2, floor + 2.43, row, 233 - from, 0.32, 0.63)
    }
    for (let u = 4.77; u < 230; u += 13.5) {
      if (!north && u < 17.2) continue
      b(steel, u, floor + 2.405, v, 0.27, 0.088, 2.04)
      if (!safe) {
        b(grey, u + 4.65, floor + 2.36, v, 0.24, 0.168, 14.8)
        b(0x764c49, u, floor + 2.32, v - 2.32, 13.51, 0.098, 0.13)
      }
      b(bulb, u, floor + 2.343, v, 0.211, 0.067, 1.98, 0, 0, 0, false)
      if (!safe) b(0x202928, u, floor + 2.387, v + 1.34, 0.073, 0.072, 0.655)
    }
    b(0x645e52, north ? 116 : 125, floor + 2.38, v + 3.45, north ? 231 : 214, 0.079, 0.086)
  } else {
    for (let u = 26; u < 232; u += 47) {
      const side = north ? 1.49 : 45.51
      put(pole, 0x656969, u, floor + 2.25, side, 0.123, 4.5, 0.123)
      b(steel, u, floor + 4.51, side, 0.84, 0.108, 1.36)
      b(bulb, u, floor + 4.43, side, 0.76, 0.059, 1.29, 0, 0, 0, false)
      const [x, z] = parkPoint(u, side)
      lantern(x, z, floor, 4.43)
    }
  }
  // Aisles stay open near the staggered ramps at both ends.
  for (let u = 45; u <= 186; u += 2.52) {
    for (const side of [-1, 1]) {
      const row = north ? (side < 0 ? 3.77 : 19.48) : side < 0 ? 27.44 : 43.56
      if (!north && side === 1 && u > 154 && u < 174) continue
      b(white, u, floor + 0.011, row, 0.106, 0.017, 5.35, 0, 0, 0, false)
      if (!safe) b(white, u, floor + 0.011, row - side * 2.61, 0.52, 0.017, 0.101, 0, 0, 0, false)
    }
  }
  for (let u = 55; u < 188; u += 24) {
    for (const side of [-1, 1]) {
      const sign = north ? side : -side
      const row = v + (north ? 1 : -1) * side * 2.02
      const col = side === 1 ? yellow : white
      b(col, u, floor + 0.021, row, 2.72, 0.029, 0.179, 0, 0, 0, false)
      for (const s of [-1, 1])
        b(
          col,
          u + sign * 0.981,
          floor + 0.024,
          row + s * 0.324,
          1.16,
          0.032,
          0.193,
          s * sign * 0.596,
          0,
          0,
          false,
        )
    }
  }
  if (!exposed) {
    const entry = signBoard(
      layer,
      n + '     ' + (north ? '↑   UP    •    EXIT    →' : '↑   UP    •    EXIT    ←'),
      color,
      '#fff',
      690,
      88,
      54,
    )
    entry(north ? 158 : 76, floor + 2.074, v, 6.84, 0.585, north ? -Math.PI / 2 : Math.PI / 2)
    for (let i = 0; i < 2; i++)
      b(steel, north ? 158 : 76, floor + 2.385, v - 3.08 + 6.16 * i, 0.043, 0.28, 0.043)
  }
  const up = signBoard(layer, n === 9 ? '9    ROOF' : '↑    UP    ' + (n + 1), color, '#fff', 512, 128, 82)
  const down = signBoard(layer, n === 1 ? '1    EXIT' : '↓   DOWN    ' + (n - 1), blue, '#fff', 512, 128, 77)
  if (north) {
    up(219, floor + 1.41, 10, 6.1, 1.58, -Math.PI / 2)
    down(2, floor + 1.41, 10, 6.1, 1.58, Math.PI / 2)
  } else {
    up(18, floor + 1.37, 37, 6.1, 1.58, Math.PI / 2)
    down(231.92, floor + 1.4, 37, 6.1, 1.58, -Math.PI / 2)
  }
  finish()
  return layer
}

function skeleton(body, bulb) {
  const { b, put, finish } = scenery(body, true)
  const bottom = parkingHeight(1),
    roof = parkingHeight(9)
  const mid = (bottom + roof) * 0.5
  for (const [a, d] of ranges) railWall(a, 23.5, d, 23.5, bottom - 2, roof + 1.13)
  for (const x of [left, right, inlet, outlet]) {
    railWall(x, low, x, high, bottom - 1, roof + 1.32)
    for (const v of [low, high]) {
      b(cream, x, mid, v, 0.51, 11.34, 0.51)
      for (let j = 1; j <= 9; j++) {
        const y = parkingHeight(j)
        b(j % 2 === 0 ? yellow : steel, x, y + 0.453, v, 0.574, 0.9, 0.574)
      }
    }
  }
  railWall(17.2, 23.5, 17.2, 47, bottom - 1, roof + 1.15)
  for (let i = 1; i <= 9; i += 2) b(blue, 17.2, parkingHeight(i) + 0.5, 35.3, 0.26, 1, 23.5)

  const boards = signBoard(body, 'P   BRIGHTON MARINA', edge, '#fff', 896, 128, 69)
  boards(8.19, bottom + 2.88, 47.38, 11.88, 1.27)
  boards(164.21, parkingHeight(2) + 2.79, 47.35, 11.75, 1.27)
  const exit = signBoard(body, 'WAY OUT    ↑', 0x146056)
  exit(8.25, bottom + 2.08, 46.73, 5.49, 0.5, Math.PI)
  exit(164.2, parkingHeight(2) + 2.06, 46.72, 5.49, 0.5, Math.PI)
  for (const [u, n] of [
    [8.25, 1],
    [164.2, 2],
  ]) {
    const y = parkingHeight(n)
    for (const sign of [-1, 1]) {
      b(steel, u + sign * 5.32, y + 1.47, 47.3, 0.295, 2.95, 0.29)
      b(yellow, u + sign * 5.32, y + 0.51, 47.31, 0.32, 1.02, 0.33)
      b(0x1f2b33, u + sign * 5.32, y + 0.74, 47.31, 0.33, 0.153, 0.352)
    }
    for (let i = 0; i < 22; i++)
      b(i % 2 ? 0x23221c : yellow, u + (i - 10.5) * 0.49, y + 2.19, 47.324, 0.49, 0.125, 0.157)
    b(steel, u, y + 2.41, 47.24, 11.18, 0.51, 0.58)
    b(bulb, u, y + 2.124, 47.239, 4.84, 0.069, 0.086)
  }
  // The elevated access cuts into the north roof at the original service entrance.
  const sky = signBoard(body, 'P     9    ROOF', edge, '#fff', 512, 104, 66)
  sky(17.64, roof + 3.43, 0.081, 6.68, 1.16, Math.PI)
  for (const u of [14.42, 20.83]) {
    b(steel, u, roof + 1.94, 0, 0.142, 3.88, 0.152)
    b(0xffb925, u, roof + 0.718, 0, 0.22, 1.42, 0.21)
  }
  finish()
}

function towers(body, bulb) {
  const { b, put, finish } = scenery(body, true)
  const bottom = parkingHeight(1)
  const dark = 0x2a3642
  for (const x of [21.2, 91.6, 195.2]) {
    const pos = 47.4
    for (let sign of [-1, 1]) {
      b(white, x + sign * 2.994, bottom + 6.95, pos, 0.73, 14.61, 3.31)
      b(blue, x + sign * 2.88, bottom + 6.26, pos + 1.68, 0.227, 12.91, 0.062)
    }
    b(0x303a42, x, bottom + 6.79, pos - 1.38, 5.83, 14.24, 0.48)
    for (let i = 0; i < 5; i++) {
      const h = bottom + i * 2.804,
        u = i % 2 === 0 ? 1 : -1
      b(concrete, x, h, pos, 5.93, 0.25, 2.61)
      b(steel, x, h + 1.27, pos + 0.225, 6.18, 0.207, 1.77, 0, u * 0.466)
      b(blue, x, h + 2.16, pos + 1.24, 6.11, 0.119, 0.133, 0, u * 0.466)
      b(blue, x, h + 1.69, pos + 1.24, 6.09, 0.076, 0.128, 0, u * 0.466)
      if (!safe)
        for (let a = 0; a < 15; a++) {
          const d = a / 14 - 0.5
          b(0xa99e90, x + d * 5.32, h + 1.34 + u * d * 2.6, pos + 0.31, 0.384, 0.102, 1.86, 0, 0, 0, false)
          b(steel, x + d * 5.32, h + 1.749 + u * d * 2.6, pos + 1.18, 0.04, 0.887, 0.069, 0, 0, 0, false)
        }
    }
    for (let i = 0; i < 18; i++) {
      const a = ((i + 0.5) * Math.PI) / 18
      for (const [r, col] of [
        [2.86, blue],
        [3.26, white],
      ])
        b(
          col,
          x + r * Math.cos(a),
          bottom + 13.26 + r * Math.sin(a),
          pos + 1.62,
          0.48,
          r * 0.185,
          0.317,
          0,
          a,
          0,
          false,
        )
    }
    b(white, x, bottom + 16.46, pos, 6.71, 0.54, 3.48)
    b(white, x, bottom + 12.72, pos + 1.68, 6.75, 0.79, 0.33)
    railWall(x - 3.39, pos + 1.72, x + 3.39, pos + 1.72, bottom - 1, bottom + 16.5)
    for (const sign of [-1, 1])
      railWall(x + sign * 3.31, 47, x + sign * 3.31, pos + 1.72, bottom - 1, bottom + 16.5)
  }
  // Footbridge and rounded lift enclosure on the east end.
  const base = parkingHeight(6)
  b(0x777d85, 237.7, base - 0.32, 31.6, 9.7, 0.586, 9.36)
  b(white, 239.97, bottom + 7.21, 31.1, 4.97, 14.7, 9.46)
  for (const u of [233.7, 237.2, 239.7, 241.9]) {
    b(white, u, bottom + 7.27, 26.79, 0.612, 14.78, 0.724)
    b(steel, u, bottom + 7.16, 35.6, 0.231, 14.57, 0.35)
  }
  for (const v of [28.34, 33.97]) b(dark, 242.61, bottom + 7.27, v, 0.39, 14.5, 2.69)
  b(white, 242.97, bottom + 7.27, 31.04, 0.49, 14.53, 3.53)
  for (let i = 0; i < 14; i++) {
    const a = ((i + 0.5) * Math.PI) / 14
    b(
      0x52636b,
      238.1,
      bottom + 13.9 + Math.sin(a) * 2.87,
      31.19 + 5.51 * Math.cos(a),
      11.05,
      0.23,
      1.27,
      0,
      0,
      -Math.atan2(2.87 * Math.cos(a), -5.51 * Math.sin(a)),
      false,
    )
  }
  const vertical = signBoard(body, 'CAR PARK', white, '#145795', 912, 180, 146)
  vertical(243.23, bottom + 7.87, 31.04, 11.66, 2.41, Math.PI / 2).rotateZ(Math.PI / 2)
  const link = signBoard(body, '6   WATERFRONT   →', edge)
  link(235.17, base + 2.27, 31.7, 6.4, 0.94, -Math.PI / 2)
  for (const [x, z, X, Z] of [
    [233, 26.5, 243, 26.5],
    [243, 26.5, 243, 36],
    [243, 36, 238.42, 36],
    [234.7, 36, 233, 36],
    [238.42, 36, 238.42, 26.5],
  ])
    railWall(x, z, X, Z, bottom - 1, 10)
  for (let i = 2; i < walkLink.length; i++) {
    const [x, z] = walkLink[i - 1],
      [u, v] = walkLink[i]
    const d = Math.hypot(u - x, v - z),
      yaw = -Math.atan2(v - z, u - x)
    const floor = base - 0.41 * Math.max(0, Math.min(1, ((x + u) * 0.5 - 242) / 44))
    const at = (a, h, t, w, up, dep, col) =>
      b(
        col,
        x + Math.cos(yaw) * a + Math.sin(yaw) * t,
        floor + h,
        z - Math.sin(yaw) * a + Math.cos(yaw) * t,
        w,
        up,
        dep,
        yaw,
      )
    at(d / 2, -0.224, 0, d + 0.79, 0.435, 3.82, grey)
    for (const sign of [-1, 1]) {
      const t = 1.82 * sign
      at(d / 2, 1.12, t, d + 0.29, 0.134, 0.11, edge)
      at(d / 2, 0.42, t, d + 0.29, 0.143, 0.114, blue)
      at(d / 2, 0.77, t, d + 0.29, 0.047, 0.074, steel)
      const n = Math.ceil(d / 2.46)
      for (let j = 0; j <= n; j++) at((d * j) / n, 0.56, t, 0.082, 1.16, 0.1, steel)
      if (sign === -1 && i === walkLink.length - 1) continue
      railWall(
        x + Math.sin(yaw) * t,
        z + Math.cos(yaw) * t,
        u + Math.sin(yaw) * t,
        v + Math.cos(yaw) * t,
        floor - 0.74,
        floor + 1.18,
      )
    }
    if (d > 11) {
      put(pole, steel, x, floor - 3.7, z, 0.359, 6.9, 0.359)
      at(0, -0.673, 0, 0.343, 0.735, 3.54, steel)
    }
  }
  for (let i = 0; i < 34; i++)
    b(grey, 284.47, -7.52 + (6.24 * i) / 33, 29 + (17.3 * i) / 33, 4.1, 0.292, 0.554)
  for (const x of [282.53, 286.39]) {
    b(steel, x, -3.46, 37.75, 0.106, 0.14, 18.63, 0, 0, -0.342)
    railWall(x, 29, x, 46.8, -7.92, 0.01)
    for (let j = 0; j <= 8; j++) b(edge, x, -6.92 + (6.24 * j) / 8, 29 + (17.3 * j) / 8, 0.094, 1.02, 0.088)
  }
  finish()
}

export function parkingHouse(scene, tarmac) {
  let building
  const layers = []
  return (p) => {
    const d = Math.hypot(p.x - 2103, p.z - 1486)
    if (d > (mobile ? 552 : 835)) {
      if (building) building.visible = false
      return
    }
    if (!building) {
      building = group(scene, 1995.3, 0, 1434.3)
      building.rotation.y = -angle
      const bulb = deckLights(),
        poured = parkingConcrete(false),
        soffit = parkingConcrete(true)
      for (let n = 1; n <= 9; n++) layers.push(level(building, n, bulb, tarmac, poured, soffit))
      skeleton(building, bulb)
      towers(building, bulb)
    }
    building.visible = true
    const inside = insideDeck(p.x, p.z, -4.3)
    for (let i = 0; i < layers.length; i++)
      layers[i].visible = !inside || Math.abs(parkingHeight(i + 1) - p.y) < 4.75
  }
}
