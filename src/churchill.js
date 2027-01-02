import { mobile, safe } from './device.js'
import { streamPeople } from './pedestrians/stream.js'
import { attend } from './pedestrians/motion.js'
import smallMarks from './phone/marks.jpg?no-inline'
import smallViews from './phone/views.jpg?no-inline'
import * as T from 'three'
import { paintMark } from './frontage.js'
import { scenery, label, clamp, pole, orb } from './art.js'
import shops from './retail.json'
import marks from './textures/coast/marks.jpg?no-inline'
import views from './textures/coast/views.jpg?no-inline'
import { character } from './people.js'
import { mallDoor } from './coast.js'

const stone = 0xeae8df,
  silver = 0x8b989d,
  black = 0x242629,
  bronze = 0xb28b58
const level = 5.4
export function mallEntrance(along, put, surf) {
  const [x, z, a] = mallDoor
  const b = along(x, z, a)
  const glass = new T.MeshStandardMaterial({ color: 0x6a8996, roughness: 0.15, metalness: 0.68 })
  const pos = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, z + Math.sin(a) * u + Math.cos(a) * v]
  for (let side of [-1, 1]) {
    b(stone, side * 26.9, 5, 0.13, 42, 14, 0.5)
    for (let j = 0; j < 8; j++) {
      const u = side * (8.7 + 5.1 * j)
      b(black, u, 5, 0.48, 3.8, 12, 0.33)
      b(glass, u, 5, 0.67, 3.42, 11.7, 0.12)
      for (let k = 0; k < 4; k++) b(silver, u, 1.4 + k * 2.68, 0.75, 3.56, 0.081, 0.14)
      b(black, u, 3.86, 0.83, 4.01, 1.14, 0.21)
    }
    b(stone, side * 5.53, 5.5, 0.45, 0.9, 13, 0.89)
    for (let j = 0; j < 3; j++) {
      const u = side * (0.86 + j * 1.68)
      b(glass, u, 1.52, 0.42, 1.66, 3.2, 0.24)
      b(silver, u + 0.815, 1.6, 0.599, 0.075, 3.12, 0.086)
      b(silver, u, 1.2, 0.61, 1.64, 0.06, 0.085)
      b(black, u, 1.51, 0.587, 1.52, 2.91, 0.054)
      for (const h of [0.52, 1.68, 2.56]) b(0xb8a588, u, h, 0.626, 1.37, 0.058, 0.044)
      b(silver, u + side * 0.49, 1.3, 0.716, 0.061, 0.68, 0.083)
    }
  }
  b(glass, 0, 7.41, 0.28, 10.32, 8.21, 0.32)
  for (let j = -2; j <= 2; j++) b(silver, j * 1.94, 7.9, 0.5, 0.055, 7.22, 0.073)
  b(black, 0, 3.69, 0.69, 10.5, 1.18, 0.56)
  b(black, 0, 4.03, 0.92, 3.9, 1.56, 0.46)
  const main = label('CHURCHILL SQUARE', '#262326', '#ffffff', 'bold 62px Arial', 696, 283)
  paintMark(mallDoor, main.map.image.getContext('2d'), main.map, '#262326', 348, 141.5, 676, 270)
  b(main, 0, 3.94, 1.17, 3.68, 1.49, 0.043)
  // The projecting frontage covers bays from 13.8m to 31.3m on the east
  // return. Line up these signs with the open bays on either side.
  for (const [u, t] of [
    [8.7, 'Urban Outfitters'],
    [-13.8, 'Zara'],
    [34.2, 'H&M'],
    [-29.1, 'Uniqlo'],
  ]) {
    const sign = label(t.toUpperCase(), '#222222', '#ffffff', 'bold 83px Georgia', 640, 128)
    paintMark(t, sign.map.image.getContext('2d'), sign.map, '#222222', 320, 64, 634, 120)
    b(sign, u, 3.94, 0.98, 5.6, 1.12, 0.1)
  }
  const [X, Z] = pos(24, 1)
  put(pole, glass, X, 5.3, Z, 11.2, 13, 11.2)
  for (let k = 0; k < 13; k++) {
    const angle = (k * Math.PI) / 12
    put(pole, black, X + 5.54 * Math.cos(angle + a), 5.3, Z + 5.54 * Math.sin(angle + a), 0.23, 13, 0.23)
  }
  for (const y of [3.2, 9.26, 11.83]) put(pole, black, X, y, Z, y > 11 ? 14 : 11.7, 0.38, y > 11 ? 14 : 11.7)
}

// T-plan with a transverse arcade on Western Road, an upper entrance
// and twin open wells over the lower ground floor of Central Mall.
export function churchill(sky) {
  const room = new T.Scene()
  room.background = new T.Color(0xc3def4)
  room.environment = sky
  room.environmentIntensity = 0.65
  room.add(new T.HemisphereLight(0xfffefa, 0xe9cfb8, 1.55))
  const sun = new T.DirectionalLight(0xfff6de, 1.22)
  sun.position.set(3, 18, 8)
  room.add(sun)
  const { put, b, finish } = scenery(room),
    deck = new T.MeshStandardMaterial({ color: 0xe5e0d7, roughness: 0.32, metalness: 0.16 })
  const lit = new T.MeshBasicMaterial({ color: new T.Color(2.7, 2.55, 2.3) })
  const glazing = new T.MeshStandardMaterial({
    transparent: true,
    opacity: 0.27,
    depthWrite: false,
    color: 0x789ea9,
    roughness: 0.18,
    metalness: 0.38,
  })
  const copies = [[], []]
  const atlas = (mobile ? [smallMarks, smallViews] : [marks, views]).map((src, k) => {
    const t = new T.TextureLoader().load(src, () => {
      for (const image of copies[k]) image.needsUpdate = true
    })
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 8
    return t
  })
  function image(i, k) {
    const t = new T.Texture()
    t.source = atlas[k].source
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 8
    copies[k].push(t)
    t.repeat.set(0.123, 0.122)
    t.offset.set(((i % 8) + 0.008) / 8, 1 - (Math.floor(i / 8) + 0.988) / 8)
    // All units share the same underlying image, even if loaded after batching.
    return new T.MeshBasicMaterial({ map: t })
  }
  const brands = shops.map((s, i) => (s.logo ? image(i, 0) : label(s.name, '#fff', '#171a22')))
  const posters = shops.map((s, i) => image(i, 1))
  const reserved = [
    'IKEA',
    'Apple',
    'Next',
    'Zara',
    'H&M',
    'Uniqlo',
    'Urban Outfitters',
    'Hollister',
    "Victoria's Secret",
  ]
  const order = reserved.map((name) => shops.findIndex((s) => s.name === name))
  const rest = shops.map((_, i) => i).filter((i) => !order.includes(i))
  const plan = []
  function unit(i, x, y, z, a, w) {
    const c = Math.cos(a),
      s = Math.sin(a)
    const box = (m, u, h, v, W, H, D) => b(m, x + c * u + s * v, y + h, z - s * u + c * v, W, H, D, a)
    plan.push({ i, x, y, z, c, s, w })
    box(0xc8c5bd, 0, 2.48, -4.8, w, 5, 0.2)
    box(0x28282b, 0, 4.28, -2.38, w, 0.25, 4.84)
    box(0xeadfd3, 0, 0.031, -2.45, w, 0.05, 4.94)
    box(posters[i], 0, 2.22, -4.64, Math.min(7, w - 0.5), 3.88, 0.11)
    box(black, 0, 4.52, 0, w, 1.54, 0.33)
    box(brands[i], 0, 4.49, 0.193, 4.02, 1.48, 0.072)
    for (const side of [-1, 1]) {
      box(stone, side * (w * 0.5 - 0.13), 2.49, -2.37, 0.24, 5, 5.15)
      box(glazing, side * (w * 0.25 + 0.72), 1.93, 0.075, w * 0.5 - 1.52, 3.78, 0.056)
      box(silver, side * 1.47, 1.93, 0.08, 0.061, 3.78, 0.09)
      box(lit, side * (w * 0.5 - 0.42), 2.5, 0.21, 0.054, 4.7, 0.079)
      const u = side * (w * 0.25 + 0.46)
      box(i % 2 ? bronze : stone, u, 0.39, -1.32, 1.66, 0.76, 1.29)
      for (let j = -2; j <= 2; j++) {
        const color = [0xf4eedd, 0x3b4758, 0x8e3428, 0xa7a49a, 0x303031][(i + j + 5) % 5]
        if (i === 0) box(black, u + j * 0.297, 0.984, -1.3, 0.23, 0.4, 0.028)
        else {
          box(color, u + j * 0.294, 0.925, -1.31, 0.249, 0.311, 0.64)
          box(stone, u + j * 0.294, 1.101, -1.32, 0.18, 0.044, 0.33)
        }
      }
      for (const v of [-1, -3]) box(lit, u, 4.13, v, 2.3, 0.04, 0.175)
    }
  }
  for (const y of [level, 0]) {
    b(deck, 0, y - 0.185, 0, 128, 0.37, 32)
    b(deck, 0, y - 0.185, 24, 24, 0.37, 16)
    for (let x = -10; x <= 10; x += 2) b(0xaca69f, x, y + 0.004, 8, 0.022, 0.01, 46)
    for (let z = -14; z < 31; z += 2) b(0xaca69f, 0, y + 0.004, z, 23, 0.01, 0.022)
    for (const side of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const z = 15.6 + j * 5.8
        b(black, side * 11.68, y + 2.48, z, 0.24, 4.34, 5.64)
        b(posters[order[3 + j + (side > 0 ? 3 : 0)]], side * 11.48, y + 2.38, z, 0.16, 3.84, 5.1)
        b(lit, side * 11.31, y + 4.48, z, 0.47, 0.06, 5.38)
        put(pole, bronze, side * 10.15, y + 0.391, z, 1.04, 0.78, 1.04)
        for (let k = 0; k < 5; k++)
          put(
            orb,
            k % 2 ? 0x43663a : 0x6d914a,
            side * 10.15 + 0.33 * Math.sin(k * 2),
            y + 1.12,
            z + 0.33 * Math.cos(k * 2),
            0.62,
            0.74 + k * 0.136,
            0.61,
          )
      }
      b(0x514e48, side * 8.76, y + 0.006, 21, 0.122, 0.014, 19.8)
    }
    for (const side of [-1, 1]) {
      b(deck, side * 10.5, y - 0.185, -65, 12, 0.37, 98)
      b(stone, side * 12, y + 2.77, 24, 0.31, 5.54, 16)
      b(black, side * 64, y + 2.67, 0, 0.37, 5.35, 32)
      for (let j = 0; j < 10; j++) {
        const i = y && side < 0 && j < 4 ? order[[2, 8, 1, 7][j]] : rest.shift()
        unit(i, side * 11.6, y, -16 - j * 9.2, (-side * Math.PI) / 2, 9.2)
      }
      for (const r of [-1, 1])
        for (let j = 0; j < 2; j++) {
          const i = y && r === 1 ? (side < 0 ? order[3 + j] : order[5 + j]) : rest.shift()
          unit(i, side * (25 + j * 26), y, r * 11.2, r > 0 ? Math.PI : 0, 26)
        }
      for (let j = 0; j < 11; j++) {
        const z = -16 - j * 9.2
        put(pole, stone, side * 9.47, y + 2.68, z, 0.62, 5.36, 0.62)
        put(pole, silver, side * 9.47, y + 0.313, z, 0.656, 0.62, 0.656)
        b(lit, side * 8.47, y + 5.11, z, 1.17, 0.06, 0.32)
      }
      for (const x of [5, 8.7, 11.24]) b(silver, side * x, y + 0.012, -62, 0.054, 0.03, 92)
      for (let z = -107; z <= -14; z += 1.5) b(0xbab6b1, 8 * side, y + 0.009, z, 6.95, 0.016, 0.021)
    }
    unit(y ? order[0] : rest.shift(), 0, y, -108, 0, 23.2)
    if (!y) for (const side of [-1, 1]) unit(rest.shift(), side * 59, 0, 0, (-side * Math.PI) / 2, 22.4)
    if (!y) b(deck, 0, -0.192, -64, 9, 0.384, 98)
    for (const [z, d] of [
      [-13.96, 4.12],
      [-60, 10],
      [-107, 14],
    ])
      if (y) b(deck, 0, y - 0.185, z, 9, 0.37, d)
    b(glazing, 0, y + 2.6, 32, 24, 5.2, 0.21)
    b(label('WESTERN ROAD   ↑', '#1b3438', '#fff'), 0, y + 3.53, 31.82, 5.4, 1.13, 0.13, Math.PI)
    for (const x of [-48, -24, 24, 48]) {
      b(0x825b3b, x, y + 0.42, 0, 5, 0.84, 2.4)
      b(stone, x, y + 0.89, 0, 5.18, 0.12, 2.57)
      for (let j = -3; j <= 3; j++) put(orb, 0x547446, x + j * 0.592, y + 1.24, 0, 1.08, 1.16, 1.16)
    }
  }
  for (const side of [-1, 1]) {
    b(stone, side * 11.73, 10.96, -61, 10, 0.39, 101)
    b(lit, side * 6.79, 10.8, -61, 0.15, 0.18, 101)
    for (const [z, d] of [
      [-35.5, 39],
      [-82.5, 35],
    ]) {
      b(glazing, side * 4.5, level + 0.57, z, 0.061, 1.13, d)
      for (const h of [0.04, 1.13]) b(silver, side * 4.5, level + h, z, 0.104, 0.093, d)
      for (let j = -d / 2; j <= d / 2; j += 1.5)
        b(silver, side * 4.5, level + 0.552, z + j, 0.049, 1.1, 0.065)
    }
    for (let i = 0; i <= 6; i++) {
      const a = ((i + 0.5) * Math.PI) / 14,
        x = side * 7 * Math.cos(a),
        y = 10.9 + 4 * Math.sin(a)
      for (let z = -110; z < 15; z += 5) {
        b(
          stone,
          x,
          y,
          z,
          Math.hypot(7 * Math.sin(a), 4 * Math.cos(a)) * 0.244,
          0.154,
          0.19,
          0,
          -side * Math.atan2(4 * Math.cos(a), 7 * Math.sin(a)),
        )
      }
      b(silver, x, y, -48, 0.096, 0.103, 128)
    }
    for (const z of [-16, -55, -65, -100]) {
      const gap = z === -16 || z === -65
      b(silver, side * (gap ? 3.3 : 2.25), level + 1.13, z, gap ? 2.4 : 4.5, 0.094, 0.11)
      b(glazing, side * (gap ? 3.3 : 2.25), level + 0.51, z, gap ? 2.4 : 4.5, 1.06, 0.063)
    }
  }
  for (const x of [-39, 39]) b(stone, x, 11, 0, 64, 0.31, 32)
  b(stone, 0, 11, 24, 24, 0.32, 17)
  for (const top of [-16, -65]) {
    for (let i = 0; i < 46; i++)
      b(0x515359, 0, level * (1 - (i + 0.5) / 46) - 0.13, top - (i + 0.5) * 0.31, 4.2, 0.26, 0.33)
    for (const x of [-2.1, 0, 2.1]) {
      const a = -Math.atan2(level, 14.26)
      b(silver, x, level * 0.5 + 0.29, top - 7.13, 0.14, 1.37, 15.27, 0, 0, a)
      b(black, x, level * 0.5 + 1.04, top - 7.13, 0.175, 0.135, 15.27, 0, 0, a)
    }
    b(label('↓    LOWER GROUND', '#192427', '#fff'), 0, level + 3.22, top, 5.1, 0.82, 0.13)
  }
  // Inset floor mosaic, round directory and cafe islands in the cross arcade.
  for (const y of [0, level]) {
    for (let i = -6; i <= 6; i++) b(0xb9b3a6, 0, y + 0.012, i * 1.75, 124, 0.013, 0.025)
    for (let i = -35; i <= 35; i++) b(0xb9b3a6, i * 1.75, y + 0.012, 0, 0.025, 0.013, 21)
    for (const side of [-1, 1]) {
      const x = side * 15
      put(pole, bronze, x, y + 0.464, 0, 4.62, 0.91, 4.62)
      put(pole, black, x, y + 0.951, 0, 4.92, 0.117, 4.92)
      for (let j = -3; j <= 3; j++) b(0x926446, x + j * 0.476, y + 1.137, 1.58, 0.422, 0.257, 0.81)
      b(black, x, y + 1.99, 0, 4.215, 0.156, 0.968)
      for (const d of [-1, 1]) b(silver, x + d * 2, y + 1.41, 0, 0.091, 1.044, 0.374)
      b(
        label('CHURCHILL SQUARE', '#202326', '#fafff5', 'bold 56px Arial'),
        x,
        y + 2.27,
        0,
        4.215,
        0.618,
        0.137,
      )
      b(
        label('CENTRAL MALL    ↑', '#233438', '#fff', 'bold 60px Arial'),
        side * 6,
        y + 3.49,
        11.27,
        3.48,
        0.778,
        0.117,
      )
    }
    if (!y)
      for (const d of [-1, 1])
        for (let i = 0; i < 9; i++) {
          const z = -34 - i * 2.26
          b(0x96623d, d * 2.23, y + 0.446, z, 1.27, 0.153, 0.473)
          for (const t of [-0.43, 0.43]) b(black, d * 2.23 + t, 0.194, z, 0.074, 0.39, 0.326)
        }
  }
  // Keep the floor plan open at the central crossing and across both landings.
  const p = { x: 0, z: 19.5, y: level, a: 0, walk: true },
    help = document.querySelector('#help')
  let pitch = -0.065,
    t = 0
  function floor(x, z, y) {
    if (Math.hypot(Math.abs(x) - 15, z) < 2.72) return
    if (!y && Math.abs(Math.abs(x) - 2.23) < 0.86 && z < -33.6 && z > -52.54) return
    if ((!y && Math.abs(x) > 58.66) || Math.abs(x) > 63.55 || z > 31.4 || z < -112) return
    for (const top of [-16, -65])
      if (Math.abs(x) < 2.08 && z < top && z > top - 14.26) {
        const h = level * (1 + (z - top) / 14.26)
        return Math.abs(h - y) < 0.49 ? h : undefined
      }
    const up = y > level / 2,
      base = up ? level : 0
    if (Math.abs(base - y) > 0.42) return
    if (up && Math.abs(x) < 4.77 && ((z < -16 && z > -55) || (z < -65 && z > -100))) return
    if (z < -15 && Math.abs(x) < 2.45 && Math.abs(x) > 2.08 && [-16, -65].some((v) => z < v && z > v - 14.26))
      return
    if (z > 11 && Math.abs(x) < 11.55) return base
    if (Math.abs(z) < 10.9) {
      if (
        Math.abs(z) < 1.53 &&
        Math.abs(Math.abs(x) - Math.round(Math.abs(x) / 24) * 24) < 2.85 &&
        Math.abs(x) > 14
      )
        return
      return base
    }
    if (z <= 11 && z > -107.6 && Math.abs(x) < 11.26) {
      if (
        Math.abs(Math.abs(x) - 9.47) < 0.61 &&
        z <= -15.4 &&
        Math.abs((z + 16) / 9.2 - Math.round((z + 16) / 9.2)) < 0.066
      )
        return
      return base
    }
    if (z < -107.6 && Math.abs(x) > 1.2) return
    for (const f of plan) {
      if (f.y !== base) continue
      const u = (x - f.x) * f.c - (z - f.z) * f.s,
        v = (x - f.x) * f.s + (z - f.z) * f.c
      if (Math.abs(u) < 1.16 && v > -4.26 && v < 0.6) return base
    }
  }
  finish()
  const walkers = Array.from({ length: 22 }, (_, i) => character(false, null, 7210 + i))
  const models = streamPeople(room, { mobile, safe })
  // Parallel return paths run clear of the balustrades. Walk at a constant
  // pace around each semicircle so the feet follow the turn at either end.
  function walk(actor, i, dt, camera) {
    const pace = 1.039 + 0.049 * (i % 9)
    const radius = 0.704,
      run = 92,
      turn = run + Math.PI * radius
    const phase = (i * 53.79 + pace * t) % (turn * 2)
    const side = phase < turn ? 1 : -1
    const u = phase % turn,
      a = Math.max(0, (u - run) / radius)
    const lane = (i % 2 ? 1 : -1) * (6.767 + 0.228 * Math.sin(i * 5))
    actor.g.position.set(
      lane + side * radius * Math.cos(a),
      i % 3 ? level : 0,
      -52 + side * (Math.min(u, run) - run * 0.5 + radius * Math.sin(a)),
    )
    actor.g.rotation.y = (side === 1 ? Math.PI : 0) - a
    actor.animate(pace * dt, dt)
    attend(actor, p, dt)
    actor.g.updateMatrixWorld(true)
    models.add(actor, camera.position.distanceTo(actor.g.position))
  }
  return {
    room,
    name: 'Churchill Square',
    p,
    plan,
    look(dx, dy) {
      p.a += dx * 0.004
      pitch = clamp(pitch - dy * 0.004, -1.25, 1.15)
    },
    update(keys, dt, camera) {
      const f = +!!keys.w - +!!keys.s,
        r = +!!keys.d - +!!keys.a
      const steps = Math.ceil(dt / 0.012),
        d = ((keys.boost ? 7.1 : 3.67) * dt) / Math.max(1, Math.hypot(f, r)) / steps
      for (let i = 0; i < steps; i++)
        for (const [axis, delta] of [
          ['x', f * Math.sin(p.a) + r * Math.cos(p.a)],
          ['z', r * Math.sin(p.a) - f * Math.cos(p.a)],
        ]) {
          const x = p.x + (axis === 'x' ? delta * d : 0),
            z = p.z + (axis === 'z' ? delta * d : 0)
          const h = floor(x, z, p.y)
          if (h != null) {
            p.x = x
            p.z = z
            p.y = h
          }
        }
      t += dt
      camera.position.set(p.x, p.y + 1.67, p.z)
      camera.rotation.set(pitch, -p.a, 0, 'YXZ')
      models.start()
      for (let i = 0; i < walkers.length; i++) walk(walkers[i], i, dt, camera)
      models.finish()
      const near = plan.find((q) => q.y === p.y && Math.hypot(p.x - q.x, p.z - q.z) < 5.4)
      const msg =
        (near ? shops[near.i].name + '  ·  ' : '') +
        (p.y > 2.7 ? 'Upper ground' : 'Lower ground') +
        (p.y > 0 && p.y < level ? '  ·  Escalator' : '  ·  Central Mall') +
        '  ·  F  Leave'
      if (help.textContent !== msg) help.textContent = msg
    },
    dispose() {
      models.dispose()
      const mats = new Set()
      room.traverse((o) => {
        if (o.isInstancedMesh) o.dispose()
        if (o.material) mats.add(o.material)
      })
      for (const m of mats) {
        m.map?.dispose()
        m.dispose()
      }
      for (const tex of atlas) tex.dispose()
    },
  }
}
