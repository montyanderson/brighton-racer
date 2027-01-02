import { pole, orb, blob } from '../art.js'
import { tyre, night, steel, enamel, chrome, gold, marine, darkGlass } from './kit.js'

const red = 0xbd2526,
  blue = 0x153574,
  paper = 0xe8e3d9
function dispenser(k, x, z, number) {
  const { b, sign, cord, site, ground, rod, guard, wall, light } = k
  const y = ground(x, z) + 0.089
  b(0x797772, x, y + 0.079, z, 1.136, 0.157, 3.229)
  b(blue, x, y + 0.818, z, 0.696, 1.316, 1.312)
  b(red, x, y + 1.466, z, 0.734, 0.142, 1.344)
  b(enamel, x, y + 1.972, z, 0.683, 0.981, 1.321)
  b(blue, x, y + 2.454, z, 0.827, 0.108, 1.491)
  rod(steel, x, y + 3.243, z, 0.237, 1.561)
  for (const s of [-1, 1]) {
    const u = x + s * 0.358
    b(night, u, y + 2.042, z, 0.048, 0.47, 0.773)
    b(0xc5d0b6, u + s * 0.025, y + 2.1, z, 0.036, 0.219, 0.616)
    for (let j = 0; j < 3; j++) b(steel, u + s * 0.022, y + 1.881, z + (j - 1) * 0.223, 0.05, 0.065, 0.176)
    b(0xe9e8dd, u + s * 0.017, y + 0.838, z, 0.058, 0.762, 0.683)
    for (let j = 0; j < 6; j++) b(steel, u + s * 0.045, y + 0.53 + 0.055 * j, z, 0.019, 0.025, 0.381)
    for (let q = 0; q < 2; q++) {
      const v = z + (q ? 1 : -1) * 0.552
      const c = q ? 0x238655 : night
      b(night, u, y + 1.187, v, 0.173, 0.408, 0.175)
      b(c, u + s * 0.076, y + 1.158, v, 0.115, 0.318, 0.117, 0, s * 0.172)
      cord(
        tyre,
        [
          [u + s * 0.061, y + 1.041, v],
          [u + s * 0.156, y + 0.417, v],
          [u + s * 0.102, y + 0.284, v + 0.331],
          [u + s * 0.124, y + 0.48, v + 0.443],
          [u + s * 0.11, y + 2.361, v + 0.241],
          [u, y + 2.417, v],
        ],
        0.041,
      )
    }
    sign(
      '0' + (number + (s > 0 ? 1 : 0)),
      u + s * 0.025,
      y + 2.093,
      z - 0.502,
      0.214,
      0.286,
      '#143574',
      '#ffffff',
      100,
      (s * Math.PI) / 2,
    )
    guard(x, z + 1.41 * s, y + 0.149)
    light(x + s * 1.839, 28.297 - site.level, z, 1.81)
  }
  wall(x, z - 1.509, x, z + 1.509, y + 4.024)
}

function shop(k) {
  const { b, sign, light, site } = k
  // Surveyed shop wall runs from u=-20.45 to the corner at u=-5.06.
  // Pull the new frame just in front of the painted wall.
  b(steel, -12.672, 1.794, -0.206, 15.246, 3.469, 0.366)
  for (let i = 0; i < 10; i++) {
    const x = -19.382 + i * 1.504
    const door = i === 5 || i === 6
    b(chrome, x - 0.729, 1.451, -0.469, 0.068, 2.742, 0.071)
    b(door ? 0x193040 : darkGlass, x, 1.493, -0.446, 1.379, 2.593, 0.092)
    for (let j = 0; j < 4; j++) {
      const y = 0.581 + j * 0.478
      if (door) continue
      b(steel, x, y, -0.508, 1.353, 0.069, 0.08)
      for (let a = 0; a < 7; a++) {
        const tint = [0x875858, 0x475158, 0x7f7d51, 0x4d6242, 0x956e49, 0x3d4849][(a * 5 + j + i) % 6]
        b(tint, x - 0.509 + a * 0.174, y + 0.158, -0.504, 0.142, 0.242 + (a % 3) * 0.04, 0.05)
      }
    }
    b(blue, x, door ? 0.216 : 0.376, -0.537, 1.445, door ? 0.147 : 0.458, 0.043)
    b(red, x, 1.522, -0.548, 1.482, 0.059, 0.022)
    if (door) b(chrome, x + (i === 5 ? 0.573 : -0.573), 1.244, -0.634, 0.066, 0.474, 0.068)
    light(x, 2.841, -0.68, 1.206)
  }
  b(blue, -12.69, 3.283, -0.483, 15.282, 0.897, 0.479)
  b(red, -12.69, 3.73, -0.479, 15.282, 0.069, 0.489)
  sign("Shop'N Drive", -10.932, 3.305, -0.74, 5.672, 0.701, '#153574', '#ffffff', 94)
  sign('COSTA EXPRESS', -6.679, 2.052, -0.586, 2.128, 0.625, '#6b1831', '#ffffff', 53, 0, 'Costa Express')
  sign('236   •   EASTERN ROAD', -17.246, 3.302, -0.742, 4.638, 0.471, '#153574', '#ffffff', 53)
}

export function* station(k) {
  const { b, site, ground, light, sign, wall, rod } = k
  const x = -9.205,
    z = -8.155,
    h = 28.46 - site.level
  b(paper, x, h + 0.143, z, 8.206, 0.286, 16.566)
  b(enamel, x, h + 0.469, z, 8.334, 0.573, 16.641)
  b(red, x, h + 0.697, z, 8.346, 0.143, 16.652)
  b(blue, x, h + 0.181, z, 8.342, 0.063, 16.658)
  for (let i = 0; i < 33; i++) b(0xc6c3b8, x, h - 0.008, z - 8 + i * 0.5, 8.165, 0.024, 0.022)
  for (const s of [-1, 1]) {
    b(steel, x + s * 2.385, h - 0.125, z, 0.152, 0.243, 16.393)
    for (const v of [-14.203, -8.13, -2.489]) light(x + s * 1.813, h - 0.121, v, 1.931)
    sign(
      'Esso',
      x + s * 4.191,
      h + 0.441,
      -13,
      1.056,
      0.584,
      '#fcfaf4',
      '#ba2229',
      76,
      (s * Math.PI) / 2,
      'Esso',
    )
  }
  sign('Esso', x, h + 0.459, z - 8.342, 1.232, 0.628, '#fcfaf4', '#ba2229', 83, 0, 'Esso')
  wall(x - 4.1, z - 8.34, x + 4.1, z - 8.34, h + 0.849, h)
  dispenser(k, x, -11.73, 1)
  dispenser(k, x, -5.281, 3)
  yield
  shop(k)
  // Pylon stands clear of the eastern approach to the wash.
  const v = -17.836,
    u = -14.791,
    y = ground(u, v)
  b(blue, u, y + 2.178, v, 1.83, 4.42, 0.528)
  b(enamel, u, y + 3.689, v, 1.911, 1.556, 0.547)
  for (const s of [-1, 1]) {
    const a = s === 1 ? 0 : Math.PI,
      V = v - s * 0.285
    sign('Esso', u, y + 3.692, V, 1.728, 1.245, '#fcfaf4', '#c12929', 71, a, 'Esso')
    sign('Synergy', u, y + 2.492, V, 1.679, 0.609, '#153574', '#ffffff', 66, a)
    sign('CAR WASH', u, y + 1.816, V, 1.749, 0.441, '#bd2526', '#ffffff', 64, a)
    sign('OPEN', u, y + 1.192, V, 1.393, 0.518, '#153574', '#ffffff', 82, a)
  }
  wall(u - 0.893, v, u + 0.893, v, y + 4.739)
  rod(chrome, u - 0.929, y + 2.287, v, 0.078, 4.473)
  rod(chrome, u + 0.929, y + 2.287, v, 0.078, 4.473)
}
