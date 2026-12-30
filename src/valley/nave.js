import { mobile, safe } from '../device.js'
import { corners, roofs } from './plan.js'
import {
  lancet,
  doorway,
  pinnacle,
  gablets,
  gableRoof,
  octagon,
  ash,
  weathered,
  lead,
  limestone,
  shade,
} from './gothic.js'
const stone = 0xe2d9c9,
  sandstone = 0xcfb990,
  trims = 0xe3cfa6
const right = Math.PI / 2
function buttress(f, kit, x, top, scale = 1, color = ash) {
  for (const [y, next, w, proj] of [
    [-0.61, 0.98, 1.12, 1.14],
    [0.98, 3.61, 0.95, 0.96],
    [3.61, 9.94, 0.777, 0.752],
    [9.94, top - 0.4, 0.65, 0.546],
  ]) {
    if (y > top) break
    const hi = Math.min(top, next)
    f.slab(color, x, (y + hi) / 2, (proj * 0.5 - 0.058) * scale, w * scale, hi - y, proj * scale)
    f.slab(
      limestone,
      x,
      hi,
      (proj * 0.5 - 0.056) * scale,
      (w + 0.091) * scale,
      0.176,
      (proj + 0.084) * scale,
      0,
      -0.16,
    )
  }
  f.slab(color, x, top - 0.04, 0.222, 0.731 * scale, 0.686, 0.68 * scale)
  const [X, , Z] = f.at(x, top, 0.244)
  pinnacle(kit, X, top - 0.12, Z, 1.041 * scale, 2.842 * scale)
}
function aisle(surf, kit, sign) {
  const count = 5,
    start = 14.79,
    len = 25.52,
    width = len / count
  const x = sign > 0 ? 10.9 : -12.38
  const f = surf.face(x, -start, sign * right)
  const p = (u) => sign * u
  const span = (a, b) => (sign > 0 ? [a, b] : [-b, -a])
  const extent = span(0, len)
  f.wall(stone, ...extent, -0.65, 15.57)
  for (const [a, b] of [
    [0, width * 0.5 - 1.14],
    [width * 0.5 + 1.14, len],
  ]) {
    const mid = p((a + b) / 2)
    f.slab(0xa89b88, mid, 0.307, 0.041, b - a, 1.862, 0.25)
    f.slab(ash, mid, 1.37, 0.129, b - a, 0.239, 0.453)
    f.slab(0xab9e87, mid, 1.255, 0.084, b - a, 0.124, 0.311)
  }
  for (const h of [11.84, 13.062, 15.3]) f.slab(ash, p(len / 2), h, 0.129, len, 0.239, 0.453)
  for (const h of [11.64, 15.129]) f.slab(0xab9e87, p(len / 2), h, 0.084, len, 0.124, 0.311)
  for (let i = 0; i < count; i++) {
    const k = p((i + 0.5) * width)
    if (i === 0) {
      doorway(f, k, 0.24, 0.081, 1.87, 3.588)
      lancet(f, 'porch', k, 4.989, 0.062, 2.697, 5.858, 1.758, 3)
    } else lancet(f, 'aisle', k, 1.533, 0.076, 3.193, 9.442, 2.348, 3, true)
    lancet(f, 'arcade', k, 13.423, 0.051, 3.488, 1.211, 0.275, 4)
    gablets(f, k, 15.54, 0.052, width, 3, 0.763, false)
    if (!mobile)
      for (let j = -2; j <= 2; j++) {
        f.slab(weathered, k + j * 0.775, 12.458, 0.078, 0.648, 0.779, 0.128)
        f.slab(ash, k + j * 0.775, 12.46, 0.133, 0.53, 0.63, 0.139)
      }
  }
  for (let i = 0; i <= count; i++) buttress(f, kit, p(i * width), 15.852, 0.98)
  // Ends of the aisles flank the tower. Keep the narrow stone spurs
  // continuous from the footings up to the outer corner pinnacles.
  const widthEnd = Math.abs(x) - 7.4
  const end = surf.face(x, -start)
  end.wall(stone, ...span(-widthEnd, 0), -0.75, 15.6)
  for (const y of [11.82, 13.14, 15.38])
    end.slab(limestone, (-sign * widthEnd) / 2, y, 0.088, widthEnd, 0.26, 0.387)
  const u = sign > 0 ? -1.45 : 2.16
  doorway(end, u, 0.243, 0.052, sign > 0 ? 1.36 : 1.58, 3.448)
  lancet(end, 'porch', u, 4.849, 0.058, sign > 0 ? 1.52 : 1.986, 5.78, 1.277, 2)
  gablets(end, (-sign * widthEnd) / 2, 15.54, 0.075, widthEnd, 2, 0.733, false)
  // The parapet screens the shallow lead roof. Use a closed end on the
  // outside edge so even a low pass looks good from above.
  const main = sign > 0 ? 5.39 : -6.4
  const strip = Math.abs(main - x)
  kit.b(lead, (x + main) / 2, roofs.aisle - 0.133, -start - len / 2, strip, 0.236, len)
  kit.b(0x99907d, (x + main) / 2, 15.352, -start - len, strip, 0.232, 0.44)
  const clerestory = surf.face(main, -start, sign * right)
  clerestory.wall(stone, ...extent, roofs.aisle - 0.3, 15.65)
  for (let k = 0; k <= 5; k++) {
    kit.b(0x979181, (x + main) / 2, 11.272, -start - k * width, strip, 0.136, 0.144)
  }
}
function choir(surf, kit, sign) {
  const x = sign > 0 ? 5.52 : -6.48
  const f = surf.face(x, -40.23, sign * right)
  f.wall(sandstone, Math.min(0, 23.39 * sign), Math.max(0, 23.39 * sign), -1.42, 16.324)
  for (const y of [11.98, 15.994, 16.279]) f.slab(trims, 11.665 * sign, y, 0.118, 23.4, 0.159, 0.421)
  for (let i = 0; i < 8; i++) {
    const k = sign * (i * 2.584 + 1.411 + (i >= 2 ? 2.24 : 0))
    lancet(f, 'arcade', k, 12.432, 0.066, 2.052, 3.088, 0.651, 3, false, trims)
  }
  const [cx, , cz] = f.at(sign * 6.366, 0, 0.413)
  kit.put(octagon, sandstone, cx, 12.712, cz, 2.572, 8.28, 2.572)
  for (const h of [11.1, 12.19, 15.616, 16.863]) kit.put(octagon, trims, cx, h, cz, 2.756, 0.257, 2.756)
  kit.put(octagon, lead, cx, 17.036, cz, 2.386, 0.104, 2.386)
  if (sign === 1) {
    const chapel = surf.face(11.38, -40.25, right)
    chapel.wall(sandstone, 0, 17.94, -0.85, 11.16)
    for (const y of [1.052, 1.453, 10.654, 11.048]) chapel.slab(trims, 8.97, y, 0.122, 17.94, 0.19, 0.393)
    for (let j = 0; j < 4; j++) {
      const k = 2.245 + j * 4.482
      if (j === 1) {
        chapel.slab(sandstone, k, 4.565, 0.514, 4.426, 10.312, 1.25)
        doorway(chapel, k, 0.212, 1.162, 2.357, 4.02)
        lancet(chapel, 'arcade', k, 6.245, 1.164, 2.632, 2.301, 0.631, 3, false, trims)
        chapel.slab(lead, k, 9.953, 0.747, 4.631, 0.198, 2.231, 0, 0.36)
      } else lancet(chapel, 'chapel', k, 1.889, 0.056, 3.347, 7.75, 1.453, 4, false, trims)
      for (const dx of [-1.42, -0.213, 1.125]) chapel.slab(trims, k + dx, 11.375, 0.001, 0.813, 0.693, 0.422)
    }
    for (let j = 0; j < 5; j++) buttress(chapel, kit, j * 4.489, 11.437, 0.799, trims)
    const rear = surf.face(8.45, -58.19, Math.PI)
    rear.wall(sandstone, -2.941, 2.941, -0.64, 11.1)
    lancet(rear, 'chapel', 0, 1.765, 0.043, 3.823, 7.78, 1.471, 5, false, trims)
    kit.b(lead, 8.45, 10.873, -49.238, 5.87, 0.29, 18.023)
  } else {
    // West side of the vestry and the link from the aisle to the hall.
    surf.shell(0xb4a589, -9.32, -49.177, 5.74, 17.735, -0.9, 10.96, lead)
    const back = surf.face(-8.782, -58.1, Math.PI)
    lancet(back, 'porch', 0, 2.14, 0.077, 2.64, 6.88, 1.161, 3)
  }
}
function east(surf, kit) {
  const f = surf.face(-0.48, -63.62, Math.PI)
  f.wall(sandstone, -6, 6, -1.41, 16.326)
  for (let k = 0; k < 5; k++) {
    const w = 11.916 - 2.298 * k
    const y = 16.323 + 0.64 * k
    f.slab(sandstone, 0, y + 0.32, -0.085, w, 0.651, 0.674)
    f.slab(weathered, 0, y + 0.597, -0.085, w + 0.061, 0.141, 0.771)
  }
  f.slab(ash, 0, 19.921, 0.176, 0.142, 1.011, 0.16)
  f.slab(ash, 0, 20.054, 0.176, 0.673, 0.155, 0.162)
  for (const s of corners) {
    buttress(f, kit, s * 5.3, 16.42, 1.23, trims)
    f.slab(trims, s * 5.47, 7.334, 0.739, 1.151, 16.032, 1.962)
    f.slab(trims, s * 6.317, 7.297, -0.674, 2.583, 15.824, 1.322)
    for (const y of [1.146, 4.848, 10.74, 14.614]) f.slab(ash, s * 5.456, y, 0.789, 1.34, 0.28, 2.066)
    f.diagonal(trims, s * 4.273, 14.26, 0, 16.783, 0.221, 0.152, 0.331)
  }
  f.slab(weathered, 0, 1.215, 0.139, 11.838, 0.271, 0.371)
  f.slab(trims, 0, 4.943, 0.152, 11.647, 0.167, 0.354)
  lancet(f, 'east', 0, 5.14, 0.104, 8.243, 10.327, 3.352, 11, false, trims)
}
function memorial(surf, kit) {
  const x = -16.471,
    z = -52.88,
    w = 10.783,
    d = 24.736
  surf.shell(0xd1cabb, x, z, w, d, -1.39, 5.413)
  gableRoof(kit, x, z, w + 0.325, d + 0.47, 5.397, roofs.hall)
  for (const s of corners) {
    const end = surf.face(x, z + (s * d) / 2, s === 1 ? 0 : Math.PI)
    end.stone.patch(
      [end.at(-w / 2, 5.4), end.at(w / 2, 5.4), end.at(0, 8.234)],
      0xd1cabb,
      [-1, 1, 1, 1, 0, 1.4],
    )
    lancet(end, 'hall', 0, 1.204, 0.063, 4.691, 5.488, 1.154, 5, true)
    for (const k of corners) {
      end.slab(0xb6ad9d, k * 2.914, 2.524, 0.148, 0.538, 6.521, 0.498)
      end.diagonal(weathered, 0, 8.397, k * (w / 2 + 0.077), 5.579, 0.036, 0.193, 0.314)
    }
  }
  const side = surf.face(x - w / 2, z, -right)
  for (let i = 0; i < 6; i++) {
    const u = 10.103 - 4.043 * i
    if (i === 1) doorway(side, u, 0.185, 0.061, 1.634, 3.192, false)
    else lancet(side, 'chapel', u, 1.443, 0.045, 2.133, 3.323, 0.672, 3)
    if (!safe) side.slab(weathered, u + 1.737, 2.424, 0.122, 0.322, 5.911, 0.386)
  }
}
export function nave(surf, kit) {
  for (const s of corners) {
    aisle(surf, kit, s)
    choir(surf, kit, s)
  }
  gableRoof(kit, -0.512, -27.481, 12.123, 25.694, 15.402, roofs.nave)
  gableRoof(kit, -0.479, -51.928, 12.065, 23.424, 16.148, roofs.chancel)
  surf.face(-0.48, -40.251).wall(sandstone, -6, 6, 15.427, 18.21)
  east(surf, kit)
  memorial(surf, kit)
}
