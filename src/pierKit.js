import * as T from 'three'
import { canvas, pole, cube, scenery } from './art.js'
import { fixedWall } from './streets.js'
import { pierPoint } from './pierPlan.js'
import { deckLevel } from './palacePlan.js'
import { mobile } from './device.js'
export const porcelain = 0xf7f1db,
  ivory = 0xffefd1,
  glass = 0x344659,
  teal = 0x35645e,
  green = 0x175048,
  gold = 0xce9c53,
  navy = 0x142f49,
  scarlet = 0xb7242e,
  night = 0x141c26
export const light = new T.MeshBasicMaterial({ color: new T.Color(2.76, 2.169, 1.541) })
export const lamps = new T.SphereGeometry(0.5, mobile ? 6 : 11, mobile ? 4 : 7)
export const ring = new T.TorusGeometry(0.5, 0.031, mobile ? 5 : 7, mobile ? 16 : 36)
export const disc = new T.CircleGeometry(0.5, mobile ? 16 : 32)
export const plane = new T.PlaneGeometry()
export const taper = new T.CylinderGeometry(0.36, 0.5, 1, mobile ? 8 : 14)
export const cap = new T.SphereGeometry(0.5, mobile ? 12 : 28, 8, 0, Math.PI * 2, 0, Math.PI / 2)
export const eight = new T.CylinderGeometry(0.5, 0.5, 1, 8).rotateY(Math.PI / 8)
export const bulb = new T.SphereGeometry(0.5, 5, 3)
export const drumRoof = new T.CylinderGeometry(0.256, 0.54, 1, 8).rotateY(Math.PI / 8)
export const shadow = new T.MeshBasicMaterial({
  color: 0x0a0e16,
  transparent: true,
  opacity: 0.303,
  depthWrite: false,
})
export const windowPane = new T.MeshStandardMaterial({
  color: 0x8ee3ff,
  roughness: 0.09,
  metalness: 0.32,
  opacity: 0.159,
  transparent: true,
  depthWrite: false,
})
export const signs = new Map()
export function lettering(
  name,
  bg = '#143443',
  ink = '#ffeccc',
  w = 1024,
  h = 197,
  font = '900 155px "Barlow Condensed"',
  bright = true,
) {
  const k = [name, bg, ink, w, h, font, bright].join()
  if (!signs.has(k)) {
    const map = canvas(w, h, (g) => {
      g.fillStyle = bg
      g.fillRect(0, 0, w, h)
      g.fillStyle = ink
      g.font = font
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(name, w * 0.5, h * 0.476, w * 0.945)
    })
    signs.set(k, bright ? new T.MeshBasicMaterial({ map }) : new T.MeshLambertMaterial({ map }))
  }
  return signs.get(k)
}
export function pierKit(root, range = 0) {
  const lod = {
    add(o) {
      const { center, radius } = o.boundingSphere
      o.userData.viewRange = { x: center.x, z: center.z, r: range + radius }
      root.add(o)
    },
  }
  const { put, finish } = scenery(range ? lod : root, !!range)
  function form(geo, col, u, y, v, w = 1, h = 1, d = 1, a = 0, roll = 0, tilt = 0, cast = true) {
    const [x, z] = pierPoint(u, v)
    put(geo, col, x, y + deckLevel, z, w, h, d, -0.092 - a, roll, tilt, cast)
  }
  const b = (...args) => form(cube, ...args)
  const post = (m, u, y, v, r, h) => form(pole, m, u, y, v, r, h, r)
  const globe = (m, u, y, v, r) => form(lamps, m, u, y, v, r, r, r, 0, 0, 0, false)
  function beam(col, [x, y, z], [X, Y, Z], h, d = h, cast = !mobile) {
    const u = X - x,
      v = Z - z,
      H = Y - y,
      L = Math.hypot(u, v)
    b(
      col,
      (x + X) / 2,
      (y + Y) / 2,
      (z + Z) / 2,
      Math.hypot(L, H) + 0.002,
      h,
      d,
      Math.atan2(v, u),
      Math.atan2(H, L),
      0,
      cast,
    )
  }
  // Front elevation. Positive depth faces the spectator.
  function front(x, z, a = 0) {
    const c = Math.cos(a),
      s = Math.sin(a)
    function point(u, v) {
      return [x + c * u - s * v, z + c * v + s * u]
    }
    function m(geo, col, u, y, v, w, h, d, yaw = 0, roll = 0, tilt = 0, cast = true) {
      const [X, Z] = point(u, v)
      form(geo, col, X, y, Z, w, h, d, a + yaw, roll, tilt, cast)
    }
    function b(...args) {
      m(cube, ...args)
    }
    function bulb(u, y, v, r = 0.079, col = light) {
      m(lamps, col, u, y, v, r, r, r, 0, 0, 0, false)
    }
    function sign(map, u, y, v, w, h) {
      m(plane, map, u, y, v, w, h, 1, 0, 0, 0, false)
    }
    return { m, b, bulb, sign, point }
  }
  return { form, b, post, globe, beam, front, finish }
}
export function fence([u, v], [x, z], height = 3.8, low = -0.046) {
  fixedWall(pierPoint(u, v), pierPoint(x, z), deckLevel + low, deckLevel + height)
}
export function enclose(u, v, w, d, height) {
  const p = [
    [u - w / 2, v - d / 2],
    [u + w / 2, v - d / 2],
    [u + w / 2, v + d / 2],
    [u - w / 2, v + d / 2],
  ]
  for (let j = 0; j < 4; j++) fence(p[j], p[(j + 1) % 4], height)
}
