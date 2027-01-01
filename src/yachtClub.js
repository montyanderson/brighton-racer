import { brandLabel } from './frontage.js'
import * as T from 'three'
import { cube, pole, label, scenery, tau } from './art.js'
import { clubPoint, clubhouse, pontoonLevel } from './harbourPlan.js'
import { lantern } from './illumination.js'
import { safe } from './device.js'
import { wall } from './streets.js'

const porcelain = 0xf8f6ee,
  rail = 0xdbdcda,
  black = 0x24313a,
  panel = 0x969fa5,
  timber = 0x936652,
  red = 0xd72d30,
  chrome = 0xb1b8ba,
  glass = 0x426678
// The mapped footprint includes the floating terrace. A passage down each
// side reaches the tables from the gangway off West Jetty.
export function clubBarriers() {
  for (const [u, v, U, V] of [
    [-7, -9.7, 7, -9.7],
    [7, -9.7, 7, 5.1],
    [7, 5.1, -7, 5.1],
    [-7, 5.1, -7, -9.7],
  ]) {
    const edge = wall(clubPoint(u, v), clubPoint(U, V), 6.5)
    edge.capY = pontoonLevel + 5.36
  }
}
let pars, ring, sign, staff
export function yachtClub(parent) {
  const g = new T.Group()
  g.name = 'Brighton Marina Yacht Club'
  g.position.set(clubhouse.x, pontoonLevel, clubhouse.z)
  g.rotation.y = -clubhouse.a
  const { put, b, finish } = scenery(g, true)
  parent.add(g)
  ring ??= new T.TorusGeometry(0.29, 0.045, 6, 22)
  pars ??= new T.CylinderGeometry(0.146, 1.32, 0.45, 9)
  sign ??= brandLabel('Brighton Marina Yacht Club', 'BRIGHTON MARINA YACHT CLUB', '#fffefa', '#13344f', 'bold 49px Georgia', 1060, 148, 5.9 / 0.677)
  staff ??= label('B M Y C', '#24465a', '#fff7e4', 'bold 72px Georgia', 364, 123)
  b(black, 0, -0.389, 0.1, 18.49, 0.611, 23.76)
  b(rail, 0, -0.132, 0.1, 18.54, 0.18, 23.84)
  b(timber, 0, -0.035, 0.1, 18.49, 0.128, 23.78)
  if (!safe) {
    for (let i = -42; i <= 42; i++) b(i % 3 ? 0xbf916b : 0xb78b69, i * 0.215, 0.032, 0.1, 0.201, 0.021, 23.68)
  }
  // Timber base, whole-height sliding lights, three wave-shaped bays.
  b(panel, 0, 1.77, -2.26, 14.25, 3.61, 14.98)
  for (const s of [-1, 1]) {
    b(black, 0, 0.178, -2.26 + s * 7.53, 14.29, 0.256, 0.12)
    for (let j = -6; j <= 6; j++) {
      b(j % 3 ? glass : 0x305266, j * 1.062, 1.37, -2.26 + s * 7.542, 1.03, 2.223, 0.108)
      b(rail, j * 1.062 + 0.511, 1.37, -2.26 + s * 7.62, 0.079, 2.39, 0.091)
      if (!safe) b(0x8eadaf, j * 1.062, 1.711, -2.26 + s * 7.601, 0.942, 0.066, 0.04)
    }
    b(rail, 0, 2.56, -2.26 + s * 7.59, 14.28, 0.132, 0.14)
    b(porcelain, 0, 0.272, -2.26 + s * 7.59, 14.31, 0.122, 0.14)
    for (let k = -1; k <= 1; k++) {
      const x = k * 4.76
      put(pole, black, x, 3.281, -2.26 + s * 7.54, 0.617, 0.097, 0.617, 0, 0, Math.PI / 2)
      put(ring, porcelain, x, 3.281, -2.26 + s * 7.637, 1.1, 1.1, 1)
    }
    for (let j = -6; j <= 6; j++) {
      const v = j * 1.13 - 2.26
      b(glass, s * 7.159, 1.42, v, 0.113, 2.135, 1.1)
      b(rail, s * 7.232, 1.42, v - 0.546, 0.096, 2.214, 0.072)
    }
    for (const h of [0.31, 2.53, 3.22]) b(porcelain, 7.184 * s, h, -2.26, 0.15, 0.126, 15.2)
  }
  for (let j = -30; j < 30; j++) {
    const x = (j + 0.5) * 0.261
    const y = 3.9 + 0.259 * Math.cos((x * tau) / 4.76)
    const slope = Math.atan(((-0.259 * tau) / 4.76) * Math.sin((x * tau) / 4.76))
    b(0x626d75, x, y, -2.26, 0.315, 0.136, 16.12, 0, slope)
    if (Math.abs(x) < 7.08) b(panel, x, (3.58 + y) / 2, -2.26, 0.265, y - 3.58, 15)
    for (const s of [-1, 1]) b(rail, x, y - 0.088, -2.26 + s * 8.08, 0.31, 0.253, 0.14, 0, slope)
  }
  b(sign, 0, 2.644, 5.446, 5.9, 0.677, 0.116)
  for (let j = 0; j < 5; j++) {
    const x = (j - 2) * 3.15,
      z = j % 2 ? 8.872 : 8.24
    const white = j % 2 ? rail : timber
    b(white, x, 0.806, z, 1.36, 0.096, 0.833)
    for (const s of [-1, 1]) {
      for (const d of [-1, 1]) b(chrome, x + s * 0.614, 0.432, z + d * 0.334, 0.064, 0.779, 0.066)
      const n = z + s * 0.836
      b(timber, x, 0.475, n, 1.216, 0.067, 0.398)
      b(chrome, x, 0.764, n + s * 0.178, 1.179, 0.284, 0.062)
      for (const d of [-1, 1]) b(rail, x + d * 0.503, 0.26, n, 0.077, 0.481, 0.273)
    }
    if (j % 2 === 0) {
      const u = x - 0.17
      put(pole, chrome, u, 1.438, z, 0.06, 2.83, 0.06)
      put(pars, red, u, 2.696, z, 1, 1, 1)
      put(pole, black, u, 2.964, z, 0.103, 0.12, 0.103)
      for (let k = 0; k < 9; k++) {
        const a = ((k + 0.5) * tau) / 9
        b(0xb82124, u + 1.214 * Math.sin(a), 2.415, z + 1.214 * Math.cos(a), 0.933, 0.156, 0.036, a)
      }
    }
    b(rail, x + 0.431, 0.905, z - 0.157, 0.183, 0.144, 0.183)
  }
  for (const s of [-1, 1]) {
    for (let i = -6; i <= 6; i++) {
      if (s > 0 && i > 4) continue
      put(pole, chrome, 9.083 * s, 0.582, i * 1.928, 0.068, 1.176, 0.068)
    }
    for (const h of [0.32, 0.729, 1.142]) {
      b(h > 1 ? timber : chrome, s * 9.08, h, s > 0 ? -1.84 : 0, 0.052, 0.057, s > 0 ? 19.28 : 23.314)
      b(h > 1 ? timber : chrome, 0, h, s * 11.788, 18.28, 0.057, 0.051)
    }
    for (let i = -5; i <= 5; i++) put(pole, chrome, i * 1.818, 0.578, s * 11.78, 0.062, 1.16, 0.062)
    put(ring, 0xe36122, s * 5.45, 0.74, 11.844, 1.2, 1.2, 1.84)
    const [X, Z] = clubPoint(s * 3.33, 5.45)
    lantern(X, Z, pontoonLevel + 2.8, 3.25, 1)
  }
  put(pole, porcelain, 8.58, 4.6, -10.962, 0.123, 9.3, 0.123)
  b(staff, 7.61, 8.638, -10.961, 1.863, 0.656, 0.033)
  finish()
  return g
}
