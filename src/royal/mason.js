// Facets, swept ceilings and textured panels made off the main thread.
// All coordinates are local so the same batches work in the mirror pass.
import { sheet, regions } from './panes.js'
export const cream = 0xfff4dd
export const bath = 0xf5e2bd
export const buff = 0xe2cda9
export const dusk = 0xc5af8e
export const joint = 0x816f59
export const slate = 0x787971
export const gilt = 0xe4b566
export const bronze = 0x6f5f4f
export const white = 0xffffff
export const tau = 2 * Math.PI
const tint = Uint8Array.from({ length: 256 }, (_, i) =>
  Math.round(255 * (i < 11 ? i / 3294.6 : ((i / 255 + 0.055) / 1.055) ** 2.4)),
)
const shade = (c, k) => Math.min(255, Math.round(tint[c & 255] * k))
const axes = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
]
function buffer(name, atlas) {
  let size = 4096,
    count = 0,
    corners = 0
  let position = new Float32Array(size * 3)
  let uv = new Float32Array(size * 2)
  let colors = new Uint8Array(size * 3),
    lights = new Uint8Array(size)
  let normals = new Int8Array(size * 3)
  let index = new Uint32Array(size * 2)
  function extend(src) {
    const dest = new src.constructor(src.length * 2)
    dest.set(src)
    return dest
  }
  function panel(points, material, light, ao, region, map) {
    const [a, b, c] = points
    const ax = b[0] - a[0],
      ay = b[1] - a[1],
      az = b[2] - a[2],
      bx = c[0] - a[0],
      by = c[1] - a[1],
      bz = c[2] - a[2]
    const nx = ay * bz - az * by,
      ny = az * bx - ax * bz,
      nz = ax * by - ay * bx
    const d = Math.sqrt(nx * nx + ny * ny + nz * nz)
    if (d < 0.00000001) return
    const nx8 = Math.round((127 * nx) / d),
      ny8 = Math.round((127 * ny) / d),
      nz8 = Math.round((127 * nz) / d)
    if (count + points.length > size) {
      size *= 2
      position = extend(position)
      normals = extend(normals)
      colors = extend(colors)
      lights = extend(lights)
      uv = extend(uv)
      index = extend(index)
    }
    const first = count,
      flat = Math.abs(ny) > d * 0.74,
      side = Math.abs(nx) > Math.abs(nz)
    const cell = region && (atlas?.regions ?? regions)[region]
    const extent = atlas?.sheet ?? sheet
    const base = light ?? 0.146
    for (let i = 0; i < points.length; i++) {
      const p = points[i],
        j = count++,
        m = 3 * j
      position[m] = p[0]
      position[m + 1] = p[1]
      position[m + 2] = p[2]
      normals[m] = nx8
      normals[m + 1] = ny8
      normals[m + 2] = nz8
      const k = ao?.[i] ?? 1
      colors[m] = shade(material >> 16, k)
      colors[m + 1] = shade(material >> 8, k)
      colors[m + 2] = shade(material, k)
      lights[j] = Math.min(255, Math.round(255 * base))
      if (cell) {
        const [x, y, w, h] = cell
        const s = map?.[2 * i] ?? axes[i][0],
          t = map?.[2 * i + 1] ?? axes[i][1]
        uv[2 * j] = (x + 0.6 + (w - 1.2) * s) / extent[0]
        uv[2 * j + 1] = 1 - (y + 0.6 + (h - 1.2) * (1 - t)) / extent[1]
      } else {
        uv[2 * j] = (flat || !side ? p[0] : p[2]) / 3.8
        uv[2 * j + 1] = (flat ? p[2] : p[1]) / 3.8
      }
      if (i >= 2) {
        index[corners++] = first
        index[corners++] = j - 1
        index[corners++] = j
      }
    }
  }
  function bake() {
    return {
      name,
      position: position.slice(0, count * 3),
      normals: normals.slice(0, count * 3),
      uv: uv.slice(0, count * 2),
      colors: colors.slice(0, count * 3),
      lights: lights.slice(0, count),
      index: count < 65536 ? new Uint16Array(index.subarray(0, corners)) : index.slice(0, corners),
    }
  }
  return { panel, bake }
}
export function mason(compact, atlas) {
  const stone = buffer('Bath stone'),
    art = buffer('Pierced screens and lights', atlas),
    stock = atlas && buffer('Stock brick'),
    detail = buffer('Carved ornament')
  const surface = stone.panel,
    fillet = detail.panel
  function inlay(key, points, light = 0.14, ao, map, tone = white) {
    art.panel(points, tone, light, ao, key, map)
  }
  function face(x, z, angle = 0) {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    const at = (u, y, d = 0) => [x + c * u + s * d, y, z - s * u + c * d]
    function quad(u, y, d, w, h) {
      return [
        at(u - w * 0.5, y, d),
        at(u + w * 0.5, y, d),
        at(u + w * 0.5, y + h, d),
        at(u - w * 0.5, y + h, d),
      ]
    }
    function panel(tone, u, y, d, w, h, ao, light) {
      surface(quad(u, y, d, w, h), tone, light, ao)
    }
    function trim(key, u, y, d, w, h, light, ao, tone) {
      inlay(key, quad(u, y, d, w, h), light, ao, null, tone)
    }
    // y is the base, d the centre of the extrusion. No internal back
    // or soffit on a narrow string course embedded in the parent wall.
    function block(tone, u, y, d, w, h, depth, band = false, light = 0.131) {
      const a = quad(u, y, d + depth / 2, w, h),
        b = quad(u, y, d - depth / 2, w, h)
      const lift = band && h > 0.09 ? [0.76, 0.76, 1, 1] : null
      surface(a, tone, light, lift)
      surface([a[2], a[1], b[1], b[2]], tone, light)
      surface([b[3], b[0], a[0], a[3]], tone, light)
      surface([a[3], a[2], b[2], b[3]], tone, light)
      if (!band || !compact) surface([a[1], a[0], b[0], b[1]], tone, 0.055, [0.61, 0.61, 0.52, 0.52])
      if (!band) surface([b[1], b[0], b[3], b[2]], tone, light)
    }
    return { x, z, at, angle, quad, panel, trim, block }
  }
  // Lathe profile ordered from bottom to top. A radius, absolute level,
  // surface colour and optional light intensity specify each course.
  function turn(x, z, n, profile, phase = Math.PI / n, finish = false) {
    const draw = finish ? fillet : surface
    const cs = [],
      sn = []
    for (let i = 0; i <= n; i++) {
      const a = (i * tau) / n + phase
      cs.push(Math.cos(a))
      sn.push(Math.sin(a))
    }
    let lo
    for (const [r, y, tone, glow] of profile) {
      const row = sn.map((s, i) => [x + s * r, y, z + cs[i] * r])
      if (lo && tone != null)
        for (let i = 0; i < n; i++) {
          const points = r === 0 ? [lo[i], lo[i + 1], row[i]] : [lo[i], lo[i + 1], row[i + 1], row[i]]
          draw(points, tone, glow)
        }
      lo = row
    }
  }
  function link(a, b) {
    const dx = b[0] - a[0],
      dz = b[1] - a[1]
    return [face((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-dz, dx)), Math.hypot(dx, dz)]
  }
  function chain(pts, emit) {
    for (let i = 1; i < pts.length; i++) emit(...link(pts[i - 1], pts[i]), i - 1)
  }
  function shell([x, z, w, d, h], tone = bath, lo = -0.86, roof = slate) {
    for (const [a, u, v, l] of [
      [0, 0, d / 2, w],
      [Math.PI, 0, -d / 2, w],
      [Math.PI / 2, w / 2, 0, d],
      [-Math.PI / 2, -w / 2, 0, d],
    ]) {
      const f = face(x + u, z + v, a)
      f.panel(tone, 0, lo, 0, l, h - lo, [0.51, 0.54, 0.99, 0.98], 0.12)
    }
    surface(
      [
        [x - w / 2, h, z + d / 2],
        [x + w / 2, h, z + d / 2],
        [x + w / 2, h, z - d / 2],
        [x - w / 2, h, z - d / 2],
      ],
      roof,
      0.022,
    )
  }
  function bake() {
    const list = [stone.bake(), art.bake(), detail.bake()]
    if (stock) list.push(stock.bake())
    return list.filter((m) => m.index.length)
  }
  return { compact, face, chain, link, shell, turn, surface, brick: stock?.panel, fillet, inlay, bake }
}
