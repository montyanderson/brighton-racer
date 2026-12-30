import * as T from 'three'
import { canvas, cube, orb, pole, scenery, group, mesh, label } from './art.js'
import { mobile } from './device.js'
import { lamp, mark } from './strip.js'
import { strip } from './clutch.js'
import { grade } from './surface.js'
import { railCrowd } from './railCrowd.js'

const midnight = 0x0d2332,
  ivory = 0xfff5d9,
  silver = 0xabb9c4,
  yellow = 0xffbd21,
  fire = 0xd54332
const banner = (headline, detail, tint = '#142d3d', w = 2048, h = 272) => {
  const map = canvas(w, h, (g) => {
    g.fillStyle = tint
    g.fillRect(0, 0, w, h)
    const unit = h / 5
    for (const edge of [0, w - unit * 5])
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 5; i++) {
          g.fillStyle = (j + i) % 2 ? '#0c1d28' : '#fffae4'
          g.fillRect(edge + i * unit, j * unit, unit + 1, unit + 1)
        }
    g.fillStyle = '#ffd051'
    g.fillRect(h, 0, w - 2 * h, h * 0.037)
    g.fillRect(h, h * 0.963, w - 2 * h, h * 0.037)
    g.save()
    g.translate(w / 2, 0)
    g.transform(1, 0, -0.109, 1, 0, 0)
    g.textAlign = 'center'
    g.fillStyle = '#fffcec'
    g.font = '900 ' + h * (detail ? 0.73 : 0.937) + 'px "Barlow Condensed", Impact, sans-serif'
    g.fillText(headline, h * 0.032, detail ? h * 0.655 : h * 0.833, w - h * 2.365)
    if (detail) {
      g.fillStyle = '#ffd051'
      g.font = '800 ' + h * 0.242 + 'px Barlow,Arial,sans-serif'
      g.fillText(detail, h * 0.079, h * 0.885, w - h * 2.56)
    }
    g.restore()
  })
  return new T.MeshBasicMaterial({ map })
}
const cone = new T.CylinderGeometry(0.09, 0.5, 1, 8)
const shade = new T.CylinderGeometry(0.121, 0.714, 1, 4).rotateY(Math.PI / 4)
const physical = 0x18252b
export function paddock(scene) {
  const root = group(scene)
  root.name = 'Madeira speed meeting'
  const { put, finish } = scenery(root)
  const angle = -mark(0)[2]
  const tag = banner('MADEIRA', 'B R I G H T O N    /    ¼    M I L E')
  const line = banner('FINISH', null, '#17464a', 1536, 229)
  const loop = banner('BRIGHTON RACER', null, '#123a49', 1216, 156)
  const coast = banner('SPEED WEEK', null, '#bc3930', 1024, 154)
  const xplane = new T.PlaneGeometry()
  const height = (d, u) => grade(...mark(d, u).slice(0, 2))
  function item(geo, color, d, u, y, w, h, l, r = 0, z = 0, x = 0, shadow = true, base = height(d, u)) {
    const [X, Z] = mark(d, u)
    put(geo, color, X, y + base, Z, w, h, l, angle + r, z, x, shadow)
  }
  const b = (...args) => item(cube, ...args)
  function arch(d, bill) {
    const floor = height(d, 0)
    for (const s of [-1, 1]) {
      const u = s * (d === strip ? 4.95 : 4.47)
      // Square scaffold, foot weights, hoarding and lamp boxes.
      for (const p of [-1, 1]) {
        b(physical, d + p * 0.55, u, 0.128, 0.92, 0.26, 0.635)
        b(ivory, d + p * 0.56, u, 0.266, 0.816, 0.049, 0.649)
        for (const j of [-1, 1]) item(pole, silver, d + p * 0.43, u + j * 0.266, 2.84, 0.085, 5.765, 0.085)
        for (let i = 0; i < 10; i++)
          b(
            silver,
            d + p * 0.43,
            u,
            0.315 + i * 0.52,
            0.056,
            0.736,
            0.059,
            0,
            i % 2 ? 0.762 : -0.762,
            0,
            !mobile,
            floor,
          )
      }
      for (let j = 0; j < 7; j++)
        b(physical, d, u, 0.39 + j * 0.746, 0.716, 0.07, 1.02, 0, 0, 0, !mobile, floor)
      b(midnight, d, u, 2.81, 0.768, 5.018, 1.058, 0, 0, 0, true, floor)
      for (let j = 0; j < 7; j++)
        b(
          j % 2 ? fire : ivory,
          d - 0.538,
          u,
          0.61 + 0.22 * j,
          0.741,
          0.196,
          0.029,
          0,
          -0.16 * s,
          0,
          false,
          floor,
        )
      for (const side of [-1, 1])
        b(yellow, d - 0.535, u + 0.326 * side, 3.29, 0.051, 2.22, 0.021, 0, 0, 0, false, floor)
      for (const y of [4.739, 5.952])
        item(pole, silver, d, u, y, 0.168, 1.279, 0.167, 0, 0, Math.PI / 2, true, floor)
      b(physical, d + 0.18, u, 6.071, 0.638, 0.387, 0.175, 0, 0, -0.13, true, floor)
      b(ivory, d + 0.063, u, 6.051, 0.54, 0.281, 0.04, 0, 0, -0.13, false, floor)
    }
    const width = d === strip ? 10.678 : 9.677
    b(midnight, d, 0, 5.348, width, 1.225, 1.072)
    for (const f of [-1, 1]) {
      item(xplane, bill, d + f * 0.54, 0, 5.348, width, 1.225, 1, f === 1 ? Math.PI : 0, 0, 0, false, floor)
    }
    for (let k = 0; k < 20; k++) {
      b(
        k % 2 === 0 ? ivory : midnight,
        d - 0.384,
        ((k - 9.5) * width) / 20,
        4.667,
        width / 20,
        0.112,
        0.245,
        0,
        0,
        0,
        false,
        floor,
      )
    }
  }
  arch(13, tag)
  arch(strip, line)
  railCrowd(root)

  // Gantry projection, boundary blocks and hay wrapped in red webbing.
  const haze = new T.MeshBasicMaterial({
    color: 0x08171c,
    transparent: true,
    opacity: 0.205,
    depthWrite: false,
  })
  for (let d = -22; d < 470; d += 4) {
    for (const side of [-1, 1]) {
      const u = side > 0 ? 5.842 : -4.712
      const tint = (d + 22) % 16 < 8 ? fire : ivory
      const base = height(d, u)
      b(midnight, d, u, 0.107, 0.521, 0.239, 3.99, 0, 0, 0, false, base)
      b(tint, d, u, 0.474, 0.34, 0.692, 3.988, 0, 0, 0, true, base)
      b(tint, d, u, 0.171, 0.554, 0.21, 3.983, 0, 0, 0, true, base)
      b(haze, d, u - side * 0.42, 0.048, 0.477, 0.011, 3.991, 0, 0, 0, false)
      for (const n of [-1, 1]) b(physical, d + n * 1.385, u, 0.83, 0.037, 0.034, 0.285, 0, 0, 0, false, base)
      if (d < 56 || d > 353 || (d + 2) % 36 < 16) {
        b(silver, d, u, 0.96, 0.057, 0.054, 3.982)
        item(pole, silver, d - 1.98, u, 0.734, 0.056, 0.49, 0.056)
        item(
          xplane,
          (d + 22) % 20 === 0 ? coast : loop,
          d,
          u - side * 0.176,
          0.534,
          3.676,
          0.527,
          1,
          (-side * Math.PI) / 2,
          0,
          0,
          false,
          base,
        )
      }
      if (d > 456 || d < 0) continue
      if ((d + 2) % 16 === 0) {
        const k = side * 3.66
        b(midnight, d, k, 0.061, 0.427, 0.071, 0.422)
        item(cone, 0xec572e, d, k, 0.367, 0.344, 0.616, 0.354)
        item(cone, 0xfffdef, d, k, 0.363, 0.206, 0.103, 0.214, 0, 0, 0, false)
      }
    }
  }
  for (const meters of [0, 18.288, 100.584, 201.168, 301.752, strip]) {
    const finish = meters === strip
    const sign = meters ? (finish ? '402 m' : meters < 50 ? '60 ft' : Math.round(meters) + ' m') : 'START'
    const legend = label(sign, '#0c2c3a', '#feefbe', '900 100px Barlow Condensed', 428, 127)
    for (const side of [-1, 1]) {
      const a = side * (meters === 0 ? 3.56 : 3.91)
      const base = height(meters, a)
      b(midnight, meters, a, 0.35, 0.626, 0.78, 0.47)
      b(yellow, meters - 0.129, a, 0.602, 0.653, 0.076, 0.39)
      item(xplane, legend, meters - 0.243, a, 0.367, 0.62, 0.269, 1, 0, 0, 0, false, base)
    }
    for (let i = -8; i <= 7; i++) {
      const l = (i + 0.5) * 0.43
      if (finish || meters === 0) {
        for (let j = 0; j < 2; j++)
          b((i + j) % 2 ? physical : ivory, meters + j * 0.374, l, 0.061, 0.43, 0.015, 0.377, 0, 0, 0, false)
      } else b(0xfff8cf, meters, l, 0.057, 0.43, 0.01, 0.061, 0, 0, 0, false)
    }
  }
  for (const side of [-1, 1]) {
    for (let lane = 0; lane < 2; lane++) {
      const u = side * 1.65 + (lane === 0 ? -0.821 : 0.821)
      for (let d = -4; d < 33; d += 1.52) {
        const base = height(d, u) + 0.062
        const slope = Math.atan2(height(d + 0.77, u) - height(d - 0.77, u), 1.54)
        for (const belt of [-1, 1])
          b(haze, d, u + 0.063 * belt, 0, 0.111, 0.003, 1.512, 0, 0, slope, false, base)
      }
    }
  }
  const bulbs = []
  const dark = 0x30271e
  for (const side of [-1, 1]) {
    const u = side * 1.68
    b(physical, 12.88, u, 4.338, 2.064, 0.695, 0.417)
    for (const p of [-1, 1]) b(silver, 12.88, u + p * 0.774, 4.74, 0.075, 0.435, 0.07)
    for (let j = -1; j <= 1; j++) {
      const [x, z] = mark(12.64, u + j * 0.641)
      b(midnight, 12.613, u + j * 0.641, 4.641, 0.593, 0.092, 0.303)
      item(pole, 0x414f57, 12.67, u + j * 0.641, 4.312, 0.536, 0.17, 0.531, 0, 0, Math.PI / 2)
      const bulb = mesh(
        root,
        orb,
        new T.MeshBasicMaterial({ color: dark }),
        x,
        height(13, 0) + 4.312,
        z,
        0.439,
        0.434,
        0.202,
        false,
      )
      bulb.rotation.y = angle
      bulbs.push(bulb)
    }
  }
  // Pop-up scrutineering bays, timing staff and wind-bent flags.
  const textile = new T.PlaneGeometry(1, 1, 3, 12)
  const vertex = textile.attributes.position
  for (let j = 0; j < vertex.count; j++) {
    const y = vertex.getY(j) + 0.5
    vertex.setX(j, vertex.getX(j) * (1 - y ** 9 * 0.32) + y * y * 0.42)
    vertex.setZ(j, Math.sin(y * 8) * 0.088)
  }
  textile.computeVertexNormals()
  vertex.setUsage(T.DynamicDrawUsage)
  const print = banner('BRIGHTON', 'R A C E R', '#193640', 1024, 286)

  const where = [
    [0, 10.15],
    [19, 10.73],
    [48, 9.18],
    [207, 10.05],
    [390, 10.16],
    [409, 10.716],
  ]
  for (const [d, u] of where) {
    const cover = d % 2 === 0 ? 0x146971 : fire
    const ground = height(d, u)
    item(shade, cover, d, u, 2.997, 5.07, 1.67, 5.371, 0, 0, 0, true, ground)
    b(cover, d, u, 2.22, 5.051, 0.334, 5.36, 0, 0, 0, true, ground)
    b(ivory, d, u, 2.079, 5.086, 0.057, 5.427, 0, 0, 0, false, ground)
    item(xplane, print, d, u - 2.572, 2.21, 2.53, 0.482, 1, -Math.PI / 2, 0, 0, false, ground)
    b(ivory, d, u + 1.697, 1.103, 0.087, 2.18, 4.85, 0, 0, 0, true, ground)
    b(midnight, d, u - 0.98, 0.852, 1.061, 0.125, 3.73, 0, 0, 0, true, ground)
    for (const s of [-1, 1]) {
      for (const f of [-1, 1])
        item(pole, ivory, d + s * 2.413, u + f * 2.299, 1.145, 0.096, 2.341, 0.096, 0, 0, 0, false, ground)
      b(silver, d + s * 1.74, u - 0.98, 0.425, 0.683, 0.85, 0.068, 0, 0, 0, true, ground)
      b(physical, d + s * 0.929, u - 0.835, 1.228, 0.125, 0.567, 0.87, 0, 0, 0, true, ground)
      b(0x294554, d + s * 0.929, u - 0.903, 1.228, 0.021, 0.478, 0.785, 0, 0, 0, false, ground)
    }
  }
  const cloth = [0x198378, yellow, fire].map(
    (color) => new T.MeshLambertMaterial({ color, side: T.DoubleSide }),
  )
  for (let i = -1; i <= 21; i++) {
    const d = i * 20 + 4
    const u = 6.081
    item(pole, midnight, d, u, 2.438, 0.067, 4.924, 0.067)
    item(textile, cloth[(i + 3) % 3], d + 0.341, u + 0.261, 3.316, 0.816, 3.135, 1, 0.93, 0, 0, false)
    b(silver, d, u, 0.56, 0.185, 1.073, 0.18)
  }
  finish()
  root.visible = false
  return {
    show() {
      root.visible = true
    },
    hide() {
      root.visible = false
    },
    draw(book, p, time) {
      if (p.x < 718) {
        const wind = time * 4.42
        for (let i = 0; i < vertex.count; i++) {
          const y = vertex.getY(i) + 0.5
          const gain = vertex.getX(i) + 0.5
          vertex.setZ(i, gain * (0.129 * Math.sin(y * 8 + wind) + 0.073 * Math.cos(wind * 1.54 - gain * 4)))
        }
        vertex.needsUpdate = true
      }
      const n = lamp(book)
      bulbs.forEach((m, i) => m.material.color.setHex(n === 4 ? 0x5aff8c : i % 3 < n ? 0xffa51e : dark))
    },
  }
}
