import * as T from 'three'
import { nearest } from './streets.js'
import { relief } from './grade.js'
import { pole, orb, label } from './art.js'
import { mobile } from './device.js'
import layer from './streetscape.json'
export const [streetObjects, railways, transit] = layer
const metal = 0x283037,
  alloy = 0x929896,
  white = 0xf4efe2,
  red = 0xc71d25
const paint = new T.MeshLambertMaterial({ color: 0xf5f0dc, side: T.DoubleSide })
paint.userData.floor = true
const windowPane = new T.MeshStandardMaterial({
  color: 0x92a9ac,
  transparent: true,
  opacity: 0.34,
  depthWrite: false,
  roughness: 0.23,
})
const bus = label('BUS STOP', '#fff8e7', '#b61b29', '900 74px Arial')
const shelter = label('BRIGHTON & HOVE', '#bb182b', '#fffdf6', 'bold 79px Arial', 1024, 116)
const taxi = label('TAXIS', '#142038', '#fff')
const amber = new T.MeshBasicMaterial({ color: 0xffba25 })
const go = new T.MeshBasicMaterial({ color: 0x58efb1 })
const stop = new T.MeshBasicMaterial({ color: 0xff422f })
const phone = label('TELEPHONE', '#f9ebcb', '#311e16', 'bold 67px Georgia')
export function streetDetail([k, x, z], surf, along, put) {
  const r = nearest(x, z, true)
  if (!r.width || r.distance > 21 || k === 'rail') return
  const a = r.angle - Math.PI / 2,
    c = Math.cos(a),
    s = Math.sin(a)
  const side = Math.sign((z - r.z) * c - (x - r.x) * s) || 1
  const width = Math.min(15, r.width) * 0.5
  if (['ped', 'signal', 'zebra', 'dropped'].includes(k)) {
    if (r.distance > width || r.width < 4 || r.name === 'Gardner Street') return
    const pt = (u, v) => [r.x + c * u - s * v, r.z + s * u + c * v]
    function line(u, v, l, w) {
      surf.flat(
        paint,
        [
          pt(u - l / 2, v - w / 2),
          pt(u + l / 2, v - w / 2),
          pt(u + l / 2, v + w / 2),
          pt(u - l / 2, v + w / 2),
        ],
        0.111,
        3,
        [],
        false,
      )
    }
    for (const dir of [-1, 1]) {
      const [X, Z] = pt(dir * (k === 'signal' ? 1.9 : 0), dir * (width + 0.42))
      const b = along(X, Z, a)
      surf.datum = relief(X, Z)
      if (k === 'zebra') {
        put(pole, metal, X, 1.34, Z, 0.095, 2.68, 0.095)
        for (let i = 0; i < 4; i++) put(pole, white, X, 0.45 + i * 0.54, Z, 0.107, 0.27, 0.107)
        put(orb, amber, X, 2.81, Z, 0.324, 0.324, 0.324)
      } else if (k === 'ped' || k === 'signal') {
        put(pole, metal, X, 1.84, Z, 0.12, 3.68, 0.12)
        b(metal, 0, 3.19, 0, 0.165, 1.12, 0.46)
        b(white, 0, 3.19, 0, 0.18, 1.08, 0.414)
        b(0x131b21, 0, 3.19, 0, 0.22, 1.024, 0.365)
        for (let j = -1; j <= 1; j++) {
          put(
            orb,
            j === (k === 'signal' ? 1 : -1) ? (j === 1 ? stop : go) : 0x292929,
            X - dir * c * 0.128,
            3.18 + j * 0.3,
            Z - dir * s * 0.128,
            0.237,
            0.237,
            0.237,
          )
          b(metal, -dir * 0.135, 3.318 + j * 0.3, 0, 0.22, 0.027, 0.251)
        }
        b(0xffbf27, 0, 1.22, 0, 0.172, 0.304, 0.191)
        b(metal, 0, 1.22, -dir * 0.107, 0.138, 0.264, 0.064)
        line(-dir * 2.25, dir * width * 0.5, 0.19, width * 0.89)
      }
      if (k === 'ped' || k === 'dropped')
        for (let i = -width + 0.37; i < width; i += 0.61) line(dir * 1.39, i, 0.13, 0.159)
    }
    if (k === 'zebra') for (let d = -width + 0.51; d < width - 0.21; d += 0.92) line(0, d, 2.91, 0.46)
    surf.datum = null
    return
  }
  // Some stops are mapped at a vehicle's stopping point. Keep the pole on the kerb.
  if (r.distance < width + 0.37) {
    x = r.x - side * s * (width + 0.65)
    z = r.z + side * c * (width + 0.65)
  }
  const b = along(x, z, a)
  surf.datum = relief(x, z)
  if (k === 'post_box') {
    put(pole, red, x, 0.785, z, 0.504, 1.397, 0.504)
    put(pole, metal, x, 0.17, z, 0.522, 0.316, 0.522)
    put(pole, red, x, 1.48, z, 0.606, 0.115, 0.606)
    put(orb, red, x, 1.51, z, 0.536, 0.14, 0.536)
    b(metal, 0, 1.21, -side * 0.237, 0.278, 0.071, 0.037)
    b(white, 0, 0.912, -side * 0.244, 0.173, 0.224, 0.025)
    b(red, 0, 1.274, -side * 0.235, 0.344, 0.056, 0.125)
  } else if (k === 'telephone') {
    b(red, 0, 1.23, 0, 0.885, 2.48, 0.882)
    put(orb, red, x, 2.42, z, 0.99, 0.39, 0.99)
    b(0x273843, 0, 1.16, 0, 0.91, 1.94, 0.91)
    for (let h = 0.22; h < 2.2; h += 0.242) b(red, 0, h, 0, 0.932, 0.035, 0.931)
    for (const i of [-0.425, -0.16, 0.16, 0.425]) {
      b(red, i, 1.18, 0, 0.041, 1.99, 0.946)
      b(red, 0, 1.18, i, 0.946, 1.99, 0.041)
    }
    b(phone, 0, 2.305, 0, 0.813, 0.193, 0.922)
  } else {
    put(pole, metal, x, 1.63, z, 0.08, 3.26, 0.08)
    b(k === 'taxi' ? taxi : bus, 0, 3.18, 0, 0.675, 0.261, 0.092)
    b(red, 0, 3.38, 0, 0.69, 0.157, 0.096)
    b(red, 0, 2.938, 0, 0.681, 0.168, 0.096)
    b(white, 0, 1.65, 0, 0.32, 0.622, 0.1)
    for (let j = 0; j < 5; j++) b(j === 0 ? red : alloy, 0, 1.858 - j * 0.09, 0, 0.291, 0.03, 0.106)
    if (k === 'shelter') {
      b(metal, 1.95, 2.505, side * 0.64, 3.55, 0.091, 1.42)
      b(shelter, 1.95, 2.407, 0, 3.58, 0.231, 0.14)
      b(windowPane, 1.95, 1.267, side * 1.22, 3.32, 2.28, 0.056)
      for (let i = 0; i <= 2; i++) b(metal, 0.31 + i * 1.64, 1.22, side * 1.23, 0.088, 2.49, 0.086)
      b(red, 1.92, 1.03, side * 1.18, 3.24, 0.067, 0.088)
      b(0x966446, 1.95, 0.575, side * 0.895, 2.86, 0.093, 0.439)
      for (const u of [0.72, 3.15]) b(alloy, u, 0.321, side * 0.957, 0.08, 0.61, 0.27)
      if (!mobile) b(windowPane, 3.6, 1.262, side * 0.66, 0.06, 2.28, 1.17)
    }
  }
  surf.datum = null
}
