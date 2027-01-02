import * as T from 'three'
import { pole, orb, canvas } from './art.js'
import { safe, mobile } from './device.js'
import { fixedWall } from './streets.js'
import { illuminated, lantern } from './illumination.js'
import { archStaff } from './archStaff.js'
import { pumpRoom, pumpWalls } from './pumpRoom.js'
import { cafeWalls } from './archCafe.js'
import { archRooms } from './archRooms.js'
import { archStone } from './archStone.js'
import {
  archTenants,
  bayU,
  widthOfBay,
  centrePoint,
  edgePoint,
  edgeAngle,
  terraceY,
  stairsY,
  parapet,
  footOfRamp,
  headOfRamp,
  eastFoot,
  eastLanding,
  end,
  laneY,
  edgeAt,
} from './piazzaPlan.js'

export const archSite = { id: 'kingArches', x: -924, z: 569, w: 247, a: 0 }
const start = 38.5,
  head = 164,
  half = 0.952,
  spring = 2.023
const face = -edgeAngle,
  ochre = 0xb45636,
  lime = 0xf1e8d8,
  green = 0x228d88,
  ink = 0x252931
const deckSlope = Math.atan(0.00451)
const rampSlope = Math.atan((laneY(headOfRamp) - laneY(footOfRamp)) / (headOfRamp - footOfRamp))
const base = -2.65
const apron = -3.79
const points = [73, 76, 82, 85, 91, 97, 103, 106]
const plaqueH = 2.61

export function archWalls() {
  cafeWalls()
  pumpWalls()
  const wall = (u, d, U, D, lo, hi, cars) => fixedWall(edgePoint(u, d), edgePoint(U, D), lo, hi, cars)
  // The upper rail is an independent obstacle. Drivers on the promenade
  // can pass under it but cannot enter the pedestrian doorways.
  wall(start, 0.014, head, 0.014, -1.17, 2.2)
  wall(start, 0.02, bayU(72.5), 0.02, -4, 1.1)
  wall(bayU(105.5), 0.02, head, 0.02, -4, 1.1)
  wall(bayU(72.5), apron, bayU(105.5), apron, -4, -0.46)
  for (const n of points) wall(bayU(n - 0.5), apron, bayU(n - 0.5), 0.113, -4, -0.45)
  for (let n = 73; n <= 105; n++) {
    const u = bayU(n)
    const entrance = archTenants.some((t) => t.door === n)
    if (!entrance) wall(u - widthOfBay * 0.5, 0.011, u + widthOfBay * 0.5, 0.011, -4, -0.45)
    else {
      wall(u - widthOfBay * 0.5, 0.01, u + widthOfBay * 0.5, 0.01, -4, -0.45, true)
      for (const side of [-1, 1]) wall(u + side * widthOfBay * 0.5, 0.01, u + side * 0.819, 0.01, -4, -0.45)
    }
    if (n % 3 === 1) {
      const [x, z] = edgePoint(u, -1.6)
      lantern(x, z, base, 2.38, 2)
    }
  }
  // The inner ramp wall meets the pavement. The opposite side runs all
  // the way down to the plaza. Clip at local handrail height for jumps.
  for (let u = footOfRamp; u < eastFoot; u += 2.5) {
    const next = Math.min(eastFoot, u + 2.5)
    wall(u, 4.26, next, 4.26, -5, Math.max(laneY(next), laneY(u)) + 1.05)
  }
  wall(eastLanding, 0.015, 243.6, 0.015, -5, 2.46)
  wall(252, 0.015, end, 0.015, -5, 2.74)
  wall(start, -1.1, start, 13.63, -4, 1.57)
  fixedWall(centrePoint(35.31, -18), centrePoint(35.31, -4.2), -4, 1.7)
}

const fenceMesh = new T.PlaneGeometry()
let screen
function railingTexture() {
  if (screen) return screen
  const map = canvas(1024, 384, (g) => {
    g.lineCap = 'round'
    function hoop(x, y, r, l, ink) {
      g.lineWidth = l
      g.strokeStyle = ink
      g.beginPath()
      g.arc(x, y, r, 0, Math.PI * 2)
      g.stroke()
    }
    const stroke = (a, b, c, d, w, t) => {
      g.strokeStyle = t
      g.lineWidth = w
      g.beginPath()
      g.moveTo(a, b)
      g.lineTo(c, d)
      g.stroke()
    }
    // Four spandrels and the little central cartwheel in the seafront ironwork.
    for (const [offset, tone] of [
      [5, '#12605a'],
      [0, '#4ca99e'],
      [-2, '#9ed9cb'],
    ]) {
      const w = offset === -2 ? 4 : 13
      for (const y of [8, 100, 368]) stroke(-2, y + offset, 1027, y + offset, w, tone)
      for (const side of [-1, 1]) {
        const x = 512 + side * 505
        stroke(x, 113 + offset, 512 + side * 37, 224 + offset, w, tone)
        stroke(x, 358 + offset, 512 + side * 37, 248 + offset, w, tone)
      }
      hoop(512, 237 + offset, 38, w, tone)
      if (offset >= 0) {
        for (let j = 0; j < 8; j++)
          stroke(
            512,
            237 + offset,
            512 + 34 * Math.sin(j * 0.7854),
            237 + offset + 34 * Math.cos(j * 0.7854),
            6,
            tone,
          )
      }
    }
  })
  screen = illuminated(new T.MeshLambertMaterial({ map, side: T.DoubleSide, alphaTest: 0.36 }))
  return screen
}
function rail(f, from, to, d, h, tilt) {
  const count = Math.round((to - from) / 2.42),
    span = (to - from) / count
  const angle = Math.atan(tilt || 0)
  const ht = angle ? angle : h === parapet ? deckSlope : 0
  for (let j = 0; j <= count; j++) {
    const u = from + span * j,
      y = h(u)
    f.make(pole, green, u, d, y + 0.53, 0.071, 1.087, 0.071)
    f.block(0x439c8c, u, d, y + 0.092, 0.137, 0.185, 0.137)
    f.make(orb, green, u, d, y + 1.008, 0.11, 0.11, 0.11)
    if (!mobile) for (const a of [0.17, 0.756]) f.make(pole, 0x378578, u, d, y + a, 0.109, 0.047, 0.109)
    if (j === count) continue
    const p = u + span * 0.5
    f.block(0x389c92, p, d, h(p) + 1.056, span + 0.064, 0.051, 0.063, ht)
    f.make(fenceMesh, railingTexture(), p, d, h(p) + 0.569, span, 0.883, 1, ht, 0, false)
  }
}

function sheets(f) {
  const { flags, brick, stone } = f
  const strip = (t, u, U, d, D, shade = 1) => flags.deck(t, u, d, U, D, terraceY, shade)
  const side = footOfRamp
  // Gently sloping sandy-coloured concrete, granite borders, drains and a
  // herringbone band outside the workshops. No z-fighting with mapped walks.
  for (const [u, U] of [
    [start, 119],
    [119, side],
  ]) {
    for (const [d, D, t, shade] of [
      [apron, 0.07, 0xb7b0a0, 0.6],
      [0.07, 0.3, 0x998773, 0.67],
      [0.3, 4.75, 0xe8bd8f, 1],
      [4.75, 4.884, 0x4e4a44, 0.85],
      [4.884, 7.9, 0xd2c2ae, 1],
      [7.9, 8.34, 0x887e72, 0.92],
      [8.34, 27.11, 0xebcd9e, 1],
      [27.11, 27.75, 0x857d70, 0.92],
      [27.75, 28.6, 0xd7c4a5, 1],
    ])
      strip(t, u, U, d, D, shade)
  }
  strip(0xd7c4a5, side, 165, 4.26, 14.3)
  for (const [u, U] of [
    [165, 173],
    [173, 183],
    [183, eastFoot],
    [eastFoot, 225],
    [225, end],
  ]) {
    if (u >= eastFoot) strip(0xd7c4a5, u, U, 0.01, 4.26)
    strip(0xd7c4a5, u, U, 4.26, 7.45)
    strip(0xc1b29b, u, U, 7.45, 27.54)
    strip(0xa09281, u, U, 27.54, 28.6)
  }
  flags.deck(0xc1b7a9, start, -7.2, end, -0.472, parapet)
  flags.deck(0xe4e1d8, start, -0.472, end, 0.09, parapet)
  for (const [u, U] of [
    [start, bayU(72.5)],
    [bayU(105.5), end],
  ]) {
    brick.wall(
      ochre,
      u,
      0,
      U,
      0,
      terraceY(u, 0.1) - 0.38,
      parapet(u) - 0.128,
      terraceY(U, 0.1) - 0.38,
      parapet(U) - 0.128,
    )
  }
  // Cover the ends of the retaining wall, including the underside of
  // the pavement and the landward (hidden) side of the vaulted rooms.
  brick.wall(0x754731, start, -7.2, start, 0.104, base - 0.3, parapet(start))
  brick.wall(0x92543f, end, 0.075, end, -7.2, -4.34, parapet(end))
  brick.wall(0xaa795d, bayU(72.5), apron, bayU(105.5), apron, base - 0.05, base + 2.72)
  stone.deck(0x65544c, start, -6.8, end, -0.31, () => base + 2.778, 0.71)
  const u = (start + end) / 2
  f.block(0xf3ecda, u, -0.092, parapet(u) - 0.119, end - start + 0.07, 0.213, 0.426, deckSlope)
  f.block(0x292b29, u, 0.082, parapet(u) - 0.265, end - start + 0.05, 0.103, 0.124, deckSlope)
  f.block(0x67594e, u, 0.112, parapet(u) - 0.304, end - start + 0.05, 0.044, 0.142, deckSlope)
  for (let m = start + 0.051; m < end; m += 1.49)
    f.block(0x898579, m, 0.124, parapet(m) - 0.106, 0.014, 0.19, 0.016)
  rail(f, start, head, -0.081, parapet)
  rail(f, eastLanding, 243.6, -0.081, parapet)
  rail(f, 252, end, -0.081, parapet)
}

function ramp(f) {
  const { flags, brick } = f
  for (const [u, U] of [
    [footOfRamp, headOfRamp],
    [headOfRamp, eastLanding],
    [eastLanding, eastFoot],
  ]) {
    const tilt = (laneY(U) - laneY(u)) / (U - u)
    flags.deck(0xc8bbad, u, 0, U, 4.26, laneY)
    brick.wall(0x904e37, u, 4.26, U, 4.26, -4.46, laneY(u), -4.46, laneY(U))

    const a = (u + U) / 2
    f.block(
      0xe1d9c9,
      a,
      4.19,
      laneY(a) + 0.032,
      (U - u) * Math.hypot(1, tilt) + 0.047,
      0.136,
      0.267,
      Math.atan(tilt),
    )
    rail(f, u, U, 4.19, laneY, tilt)
  }
  const exit = laneY(eastFoot)
  brick.wall(ochre, eastFoot, 4.26, eastFoot, 0, exit - 0.31, exit)
  const u = footOfRamp
  brick.wall(0xaa7d61, u, 0, u, 4.26, -3.35, laneY(u))
  // Short transverse bars across the inclined surface supply the grip.
  for (let j = 0; j < 92; j++) {
    const down = eastFoot - 0.5 * j - 0.26
    f.block(
      0x9b9388,
      down,
      2.097,
      laneY(down) - 0.012,
      0.041,
      0.038,
      3.836,
      Math.atan((exit - parapet(eastLanding)) / (eastFoot - eastLanding)),
      0,
      false,
    )
  }
  for (let j = 0; j < 78; j++) {
    const m = u + j * 0.5 + 0.21
    f.block(j % 3 ? 0x9b9388 : 0x776f62, m, 2.097, laneY(m) - 0.012, 0.041, 0.038, 3.836, rampSlope, 0, false)
  }
}

function stairFlight(f) {
  const a = 35.31,
    b = start,
    top = -11.8,
    decks = -4.2,
    step = 0.4
  const run = (u, v, V, y, h, w, tone) => {
    const d = (v + V) * 0.5 - edgeAt(u)
    f.block(tone, u, d, y, h[0], h[1], Math.hypot(h[2], V - v), 0, w)
  }
  const u = (a + b) * 0.5
  const h = stairsY(top),
    bottom = stairsY(decks)
  f.block(0xb7b0a4, u, -16.4 - edgeAt(u), h - 0.211, b - a, 0.421, 9.34)
  for (let i = 0; i < 19; i++) {
    const v = top + step * i,
      y = stairsY(v + step)
    f.block(0xbeb6a3, u, v + 0.201 - edgeAt(u), y - 0.434, b - a, 0.868, 0.416)
    f.block(0x525350, u, v + 0.352 - edgeAt(u), y - 0.009, b - a - 0.02, 0.034, 0.057)
  }
  for (const s of [a, b]) {
    const box = (v, V, Y, H, w, tone, dy, rx = 0) =>
      run(s, v, V, (Y + H) * 0.5 + dy, [w, 0.061, Y - H], rx, tone)
    const rx = Math.atan((h - bottom) / (decks - top))
    for (const y of [0.47, 0.985]) {
      box(-18, top, h, h, 0.058, green, y)
      box(top, decks, h, bottom, 0.058, green, y, rx)
    }
    for (let j = 0; j <= 7; j++) {
      const v = decks - ((decks - top) * j) / 7
      f.make(pole, green, s, v - edgeAt(s), stairsY(v) + 0.356, 0.081, 1.324, 0.081)
    }
    for (const v of [-18, -16, -14]) f.make(pole, green, s, v - edgeAt(s), h + 0.513, 0.072, 1.019, 0.072)
  }
  f.block(0x925d43, a, -10.61 - edgeAt(a), -0.964, 0.216, 2.919, 12.91)
  f.block(0x64412f, a, -6.7 - edgeAt(a), -2.714, 0.232, 0.793, 5.27)
}

function brickArc(f, n) {
  const { brick, stone } = f
  const u = bayU(n),
    left = u - widthOfBay * 0.5,
    right = u + widthOfBay * 0.5
  const baseline = base + spring
  const upper = (a) => parapet(a) - 0.271
  const R = 1.361,
    alpha = Math.asin(half / R),
    rise = R * Math.cos(alpha)
  const count = mobile ? 11 : 19
  let x = u - half,
    y = baseline
  // The crown and soffit are segmental. Every voussoir tapers around
  // the same centre, with a thin lime joint between adjacent units.
  for (let j = 1; j <= count; j++) {
    const t = -alpha + (j * 2 * alpha) / count
    const a = Math.sin(t),
      c = Math.cos(t)
    const X = u + R * a,
      Y = baseline - rise + R * c
    brick.wall(ochre, x, 0, X, 0, y, upper(x), Y, upper(X), 0.79, 0.84)
    const shell = (x, y, A, B, offset) => {
      const h = ((x - u) * offset) / R,
        k = ((y - baseline + rise) * offset) / R
      return [x + h + A, 0.027, y + k + B]
    }
    const color = [0xc97b55, 0xb16848, 0xbf6a44, 0xaf6548, 0xc57352][(n + j * 3) % 5]
    stone.surface(0x884934, [x, -0.456, y], [x, 0.031, y], [X, 0.031, Y], [X, -0.456, Y], 0.73)
    const dx = (X - x) * 0.032,
      dy = (Y - y) * 0.032
    stone.wall(0xcc845f, x, 0.018, X, 0.018, y, y + 0.241, Y, Y + 0.241, 1, 1)
    stone.surface(
      color,
      shell(x, y, dx, dy, 0),
      shell(X, Y, -dx, -dy, 0),
      shell(X, Y, -dx, -dy, 0.221),
      shell(x, y, dx, dy, 0.221),
    )
    x = X
    y = Y
  }
  for (const s of [-1, 1]) {
    const a = u + s * half,
      b = s === 1 ? right : left
    brick.wall(0x994b30, a, 0, a, -0.49, base - 0.251, baseline, base - 0.251, baseline, 0.41, 0.58)
    brick.wall(
      ochre,
      Math.min(a, b),
      0,
      Math.max(a, b),
      0,
      base - 0.39,
      upper(a),
      base - 0.39,
      upper(b),
      0.73,
      0.94,
    )
  }
  // Cream diamond imposts and black gutter downpipes.
  const cap = bayU(n - 0.5)
  f.block(lime, cap, 0.043, baseline - 0.073, 0.489, 0.252, 0.18)
  f.block(lime, cap, 0.055, baseline + 0.051, 0.338, 0.338, 0.179, Math.PI * 0.25)
  f.make(pole, 0x373333, cap, 0.132, baseline - 0.097, 0.034, 0.091, 0.034)
  if ((n - 73) % 6 === 3 || n === 97) {
    const y = parapet(cap) - 0.306
    f.make(pole, ink, cap, 0.167, (y + base) / 2, 0.108, y - base, 0.108)
    for (const k of [0.13, 0.75, 1.821, 2.422])
      f.make(pole, 0x30383a, cap, 0.17, base + k, 0.151, 0.079, 0.151)
  }
  if (points.includes(n)) {
    f.brick.wall(
      0xae7459,
      cap,
      -0.24,
      cap,
      apron,
      base - 0.04,
      base + 2.82,
      base - 0.04,
      base + 2.82,
      0.5,
      0.66,
    )
  }
}

export function kingArches({ put, b }, node) {
  node.position.set(0, 0, 0)
  const stone = archStone(node)
  function block(mat, u, d, y, w, h, l, rz = 0, rx = 0, cast = true) {
    const [x, z] = edgePoint(u, d)
    b(mat, x, y, z, w, h, l, face, rz, rx, cast)
  }
  function make(geo, mat, u, d, y, w, h, l, rz = 0, rx = 0, cast = true) {
    const [x, z] = edgePoint(u, d)
    put(geo, mat, x, y, z, w, h, l, face, rz, rx, cast)
  }
  const f = { ...stone, block, make, put, b }
  sheets(f)
  stairFlight(f)
  ramp(f)
  for (let n = 73; n <= 105; n++) brickArc(f, n)
  pumpRoom(f)
  archRooms(f, node)
  stone.finish()
  archStaff(node)
}
