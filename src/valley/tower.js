import { mobile, safe } from '../device.js'
import { drum } from '../siteKit.js'
import { corners, towerHalf, towerLength, portal, roofs } from './plan.js'
import { arch, section, strips } from './stonework.js'
import { clock, pane } from './lights.js'
import {
  octagon,
  limestone,
  weathered,
  ash,
  shade,
  reveal,
  lead,
  pinnacle,
  pier,
  gablets,
  lancet,
  doorway,
} from './gothic.js'
const half = towerLength / 2
const halfPi = Math.PI / 2
const portland = 0xf1e8d7
function vault(f, span) {
  const { width, depth, spring, rise } = portal
  const r = width * 0.5,
    top = 16.54
  f.wall(portland, -span, -r, -0.83, top)
  f.wall(portland, r, span, -0.83, top)
  const curve = (t, d) => [...section(r, spring, rise, t), d]
  strips(
    f,
    (t) => curve(t, 0),
    (t) => [curve(t, 0)[0], top, 0],
    portland,
  )
  strips(
    f,
    (t) => curve(t, -depth),
    (t) => curve(t, 0),
    weathered,
  )
  strips(
    f,
    (t) => curve(t, -depth),
    (t) => [curve(t, 0)[0], spring, -depth],
    0xa19683,
  )
  f.wall(0xa19683, -r, r, -0.9, spring, -depth, [0.48, 0.48, 1, 1])
  for (const s of corners) {
    f.slab(0x968875, s * (r + 0.06), spring / 2, -depth / 2, 0.13, spring + 0.01, depth)
    for (const d of [0, -0.5, -1.09]) {
      f.mould(octagon, d ? weathered : limestone, s * (r + 0.025), 4.57, d, 0.324, 8.35, 0.333)
      for (const y of [0.37, 1.21, 8.62, 8.81]) f.mould(octagon, ash, s * r, y, d, 0.489, 0.148, 0.451)
    }
    const dx = s * (r + 1.092)
    f.slab(weathered, dx, 4.41, 0.107, 0.519, 9.09, 0.45)
    f.slab(limestone, dx, 4.36, 0.32, 0.12, 8.91, 0.124)
    f.slab(ash, dx, 0.62, 0.257, 0.73, 1.61, 0.616)
    f.slab(limestone, dx, 8.75, 0.225, 0.83, 0.293, 0.652)
    f.mould(octagon, ash, dx, 9.28, 0.213, 0.375, 0.977, 0.381)
    f.diagonal(ash, dx, 9.57, dx - s * 0.04, 11.942, 0.244, 0.131, 0.157)
    for (let i = 0; i < 5; i++) f.slab(limestone, dx, 9.7 + i * 0.443, 0.25, 0.421 - 0.056 * i, 0.143, 0.336)
  }
  for (const [u, d, tint, w] of [
    [-0.2, -0.961, weathered, 0.114],
    [-0.091, -0.533, limestone, 0.103],
    [0, 0.087, ash, 0.133],
    [0.175, 0.092, weathered, 0.107],
    [0.34, 0.17, limestone, 0.119],
  ]) {
    arch(f, 0, 0.041, d, r + u, spring - 0.041, rise + u, tint, w, 0.291)
  }
  // Ogee crown, crockets and the finial on the entrance hood.
  const apex = spring + rise
  for (const s of corners) {
    f.diagonal(limestone, s * 2.995, spring + 0.59, s * 1.76, apex - 0.73, 0.213, 0.143, 0.277)
    f.diagonal(limestone, s * 1.76, apex - 0.73, s * 0.37, apex + 0.55, 0.213, 0.143, 0.277)
    f.diagonal(limestone, s * 0.37, apex + 0.55, 0, apex + 1.48, 0.213, 0.143, 0.277)
    if (!safe)
      for (let j = 0; j < 7; j++) {
        const k = j / 7
        f.slab(
          weathered,
          s * (1.72 - 1.56 * k),
          apex - 0.42 + 1.488 * k,
          0.304,
          0.204,
          0.2,
          0.18,
          Math.PI / 4,
        )
      }
  }
  f.slab(ash, 0, 14.121, 0.21, 0.22, 1.36, 0.21)
  for (let j = 0; j < 3; j++)
    f.slab(limestone, 0, 13.82 + j * 0.33, 0.288, 0.432 - j * 0.091, 0.19, 0.272, Math.PI / 4)
  doorway(f, 0, 0.317, -depth + 0.029, 2.72, 3.755)
  f.slab(reveal, 0, 4.814, -depth + 0.081, 4.01, 0.213, 0.337)
  f.slab(ash, 0, 4.91, -depth + 0.17, 4.132, 0.126, 0.361)
  if (!safe) for (let i = -5; i <= 5; i++) f.slab(ash, i * 0.315, 4.58, -depth + 0.112, 0.117, 0.4, 0.213)
  lancet(f, 'porch', 0, 5.04, -depth + 0.027, 2.987, 5.72, 2.01, 3)
  for (const [y, dist] of [
    [0.11, 0.978],
    [0.19, 0.21],
    [0.275, -0.37],
  ]) {
    f.slab(0xb2a997, 0, y - 0.2, dist - 1.12, width + 0.57, 0.397, 2.38)
  }
  for (const y of [0.87, 1.37])
    for (const side of corners) f.slab(ash, (r + span) * 0.5 * side, y, 0.096, span - r, 0.211, 0.251)
  gablets(f, 0, 16.34, 0.149, span * 2 - 0.6, 6, 0.947)
}
function bellFace(f) {
  f.wall(0xf3ecdd, -4.17, 4.17, 16.3, 32.74)
  for (const y of [17.68, 22.33, 22.59, 32.19, 32.61])
    f.slab(y === 22.33 ? shade : limestone, 0, y, 0.11, 8.38, 0.212, 0.35)
  // Inset, gilt numerals and stone surround on each face of the clock.
  for (const [tint, r, d] of [
    [weathered, 3.85, 0.023],
    [limestone, 3.62, 0.103],
    [0x78634c, 3.04, 0.158],
    [0x1a1f25, 2.91, 0.209],
  ])
    f.mould(drum, tint, 0, 20.03, d, r, 0.144, r, 0, halfPi)
  clock(f, 0, 20.03, 0.294, 1.402)
  const x = 1.39,
    bottom = 22.92,
    h = 6.14,
    cap = 1.934
  pane(f, 'belfry', 0, bottom, 0.041, x * 2, h + cap, cap)
  for (const s of corners) {
    arch(f, s * 0.694, bottom, 0.069, 0.64, 5.81, 0.917, ash, 0.085, 0.209)
    const dx = s * 2.458
    f.slab(ash, dx, 26.895, 0.043, 0.912, 8.224, 0.136)
    for (const k of [-0.26, 0.26]) f.slab(weathered, dx + k, 26.725, 0.136, 0.093, 7.756, 0.127)
    f.diagonal(weathered, dx + s * 0.264, 30.61, dx, 31.17, 0.102, 0.115, 0.168)
    f.diagonal(weathered, dx - s * 0.264, 30.61, dx, 31.17, 0.102, 0.115, 0.168)
    f.diagonal(ash, s * 1.791, 29.994, 0, 31.893, 0.261, 0.165, 0.194)
  }
  f.slab(limestone, 0, 26.416, 0.195, 0.157, 6.96, 0.228)
  arch(f, 0, bottom, 0.122, x, h, cap, shade, 0.123, 0.27)
  arch(f, 0, bottom, 0.233, x + 0.126, h, cap + 0.165, limestone, 0.171, 0.348)
  if (!mobile)
    for (let i = 1; i < 25; i++) f.slab(0x4a4141, 0, bottom + 0.236 * i, 0.087, 2.663, 0.083, 0.135, 0, -0.32)
  gablets(f, 0, 32.57, 0.031, 8.251, 7, 0.596, false)
  f.slab(limestone, 0, 33.21, 0.019, 8.251, 0.193, 0.309)
}
export function tower(surf, kit) {
  const { face } = surf
  vault(face(0, 0), towerHalf)
  for (const s of corners) vault(face(s * towerHalf, -half, s * halfPi), half)
  face(0, -towerLength, Math.PI).wall(ash, -towerHalf, towerHalf, 12.1, 16.54)
  kit.b(lead, 0, 16.335, -half, towerHalf * 2, 0.25, towerLength)
  const width = 4.17
  for (let i = 0; i < 4; i++) {
    const a = i * halfPi,
      x = Math.sin(a),
      z = Math.cos(a)
    bellFace(face(x * width, -half + z * width, a))
    pinnacle(kit, x * 4.14, 32.26, -half + z * 4.14, 0.74, 3.223)
  }
  kit.b(0x626265, 0, 32.153, -half, 8.34, 0.316, 8.34)
  if (!safe) for (let i = -3; i <= 3; i++) kit.b(lead, i, 32.343, -half, 0.083, 0.092, 8.142)
  for (const x of corners)
    for (const z of corners) {
      const tx = x * (towerHalf - 0.38),
        tz = -half + z * (half - 0.38)
      const bx = x * 4.054,
        bz = -half + z * 4.054
      pier(kit, tx, tz, 17.972, 2.094)
      // The two south piers retain their low caps after the tower restoration.
      if (z < 0) pinnacle(kit, tx, 17.76, tz, 1.91, 5.77, true)
      else {
        kit.put(octagon, ash, tx, 18.625, tz, 2.003, 1.36, 2.003)
        kit.put(octagon, weathered, tx, 19.341, tz, 2.153, 0.211, 2.153)
      }
      const distance = Math.hypot(tx - bx, tz - bz)
      const angle = Math.atan2(bz - tz, tx - bx)
      for (const [tint, y, w, h] of [
        [weathered, 18.48, 1.125, 0.928],
        [limestone, 19.025, 1.222, 0.188],
      ])
        kit.b(
          tint,
          (tx + bx) / 2,
          y,
          (tz + bz) / 2,
          Math.hypot(distance, 3.505),
          h,
          w,
          angle,
          -Math.atan2(3.505, distance),
        )
      kit.put(octagon, ash, bx, 24.893, bz, 1.62, 17.671, 1.62)
      for (const y of [17.45, 22.506, 28.515, 32.513, 33.042])
        kit.put(octagon, limestone, bx, y, bz, 1.747, 0.222, 1.747)
      pinnacle(kit, bx, 32.523, bz, 1.957, roofs.finial - 32.523, true)
    }
}
