import * as T from 'three'
import { scenery, pole, orb, tile, label, canvas, blob } from '../art.js'
import { mobile, safe } from '../device.js'
import { fixedWall, data } from '../streets.js'
import { brandLabel } from '../frontage.js'
import { illuminated } from '../illumination.js'
import { relief } from '../grade.js'

export const night = 0x131e23,
  tyre = 0x202328,
  steel = 0x57626a,
  chrome = 0xbfc5be,
  enamel = 0xf2ede0,
  gold = 0xe9b529,
  marine = 0x136698,
  lime = 0x8dc024
const lamp = new T.MeshBasicMaterial({ color: new T.Color(2.61, 2.582, 2.303) })
const lens = new T.MeshBasicMaterial({ color: new T.Color(0.38, 1.94, 1.104) })
export const darkGlass = new T.MeshStandardMaterial({ color: 0x284048, metalness: 0.441, roughness: 0.156 })
export function siteKit(root, site) {
  const { put, b, assemble } = scenery(root, true)
  const rod = (m, x, y, z, r, h) => put(pole, m, x, y, z, r, h, r)
  function tube(m, a, end, r = 0.024) {
    const p = new T.Vector3(...a),
      q = new T.Vector3(...end)
    const dir = new T.Vector3().subVectors(q, p)
    const length = dir.length()
    if (length < 1e-5) return
    const angle = Math.atan2(dir.x, dir.z)
    p.lerp(q, 0.5)
    put(pole, m, p.x, p.y, p.z, r, length, r, angle, 0, Math.acos(dir.y / length))
  }
  const cord = (m, points, r) => {
    for (let i = 1; i < points.length; i++) tube(m, points[i - 1], points[i], r)
  }
  function wall(u, v, U, V, h, base = -0.65) {
    return fixedWall(site.point(u, v), site.point(U, V), site.level + base, site.level + h)
  }
  function ground(u, v) {
    return relief(...site.point(u, v)) - site.level
  }
  function decal(m, x, h, z, w, d, angle = 0, tilt = 0) {
    put(tile, m, x, h, z, w, 1, d, angle, 0, tilt, false)
  }
  function sign(text, x, y, z, w, h, bg = '#163750', fg = '#fcf8ec', size = 66, face = 0, mark) {
    const font = 'bold ' + size + 'px Arial'
    const width = Math.min(1536, Math.max(256, Math.round((128 * w) / h)))
    const store =
      mark && data.shops.find((a) => a[4] === mark && Math.hypot(a[0] - site.x, a[1] - site.z) < 34)
    const mat = store
      ? brandLabel(store, text, bg, fg, font, width, 128, w / h)
      : label(text, bg, fg, font, width, 128)
    b(mat, x, y, z, w, h, 0.024, face + Math.PI, 0, 0, false)
    return mat
  }
  function light(x, y, z, w) {
    b(steel, x, y, z, w + 0.123, 0.078, 0.185)
    b(lamp, x, y - 0.038, z, w, 0.048, 0.138, 0, 0, 0, false)
    for (const i of [-1, 1]) b(chrome, x + 0.5 * w * i, y - 0.015, z, 0.046, 0.087, 0.167)
  }
  function guard(x, z, y) {
    rod(night, x, y + 0.044, z, 0.238, 0.087)
    rod(gold, x, y + 0.491, z, 0.128, 0.978)
    for (let j = 0; j < 2; j++) rod(night, x, y + 0.59 + j * 0.206, z, 0.13, 0.104)
    put(orb, gold, x, y + 0.977, z, 0.128, 0.108, 0.128)
    decal(blob, x, y + 0.013, z, 0.701, 0.59)
  }
  return { put, b, assemble, rod, tube, cord, wall, ground, decal, sign, light, guard, site, lamp, lens }
}

// Bake silt, concrete aggregate, drain marks, damp patches and worn
// approach tracks in one texture reused on every lane of a forecourt.
let hardstanding
export function slab() {
  if (hardstanding) return hardstanding
  const map = canvas(768, 1280, (g, w, h) => {
    let seed = 861
    const roll = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
    g.fillStyle = '#8a908b'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 165; i++) {
      const x = roll() * w,
        y = roll() * h,
        r = 35 + roll() * 231
      const grad = g.createRadialGradient(x, y, 0, x, y, r)
      grad.addColorStop(0, i % 4 ? '#0018271f' : '#efe8d832')
      grad.addColorStop(1, 'transparent')
      g.fillStyle = grad
      g.fillRect(x - r, y - r, r * 2, r * 2)
    }
    for (let i = 0; i < (safe ? 3500 : mobile ? 8700 : 24300); i++) {
      g.fillStyle = i % 3 ? '#d5d8cd26' : '#0e1b216b'
      g.fillRect(roll() * w, roll() * h, 0.55 + roll() * 3.6, 0.6 + roll() * 2.5)
    }
    for (const dx of [-1, 1]) {
      for (let i = 0; i < 76; i++) {
        const x = w * (0.5 + dx * 0.183) + roll() * 33 - 16
        g.strokeStyle = i % 3 ? '#11191a0d' : '#a5b8b811'
        g.lineWidth = roll() * 3 + 0.6
        g.beginPath()
        g.moveTo(x, roll() * 393)
        g.quadraticCurveTo(x + roll() * 9, 641, x + 19 * dx + roll() * 17, h)
        g.stroke()
      }
      const grad = g.createLinearGradient(0, 0, 0, h)
      grad.addColorStop(0, '#000710c0')
      grad.addColorStop(0.21, '#0309061a')
      grad.addColorStop(0.68, '#65bfea10')
      grad.addColorStop(1, '#2a37371b')
      g.fillStyle = grad
      g.fillRect(0, 0, w, h)
    }
  })
  map.wrapS = map.wrapT = T.MirroredRepeatWrapping
  hardstanding = illuminated(
    new T.MeshStandardMaterial({ map, roughness: 0.251, metalness: 0.113, bumpMap: map, bumpScale: 0.009 }),
  )
  return hardstanding
}
