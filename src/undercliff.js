import * as T from 'three'
import { crestWidth } from './marinePlan.js'
import survey from './foreshore.json' with { type: 'json' }
import { mobile, safe } from './device.js'
import { canvas, pole } from './art.js'
import { relief } from './grade.js'
import { wall } from './streets.js'
import { meadow } from './outdoors.js'
import { shingle } from './channel.js'
import { start, rows, step, blend, cliffHeight } from './cliffPlan.js'
import { cream, plaque } from './siteKit.js'

const stone = 0xaaa89d,
  rail = 0x465760
let cliffs, pavement
function geology(concrete = false) {
  let seed = 4
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const map = canvas(concrete ? 512 : 1536, concrete ? 512 : 1536, (g, w, h) => {
    g.fillStyle = concrete ? '#c5bdae' : '#e7daca'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < (concrete ? 12000 : 62000); i++) {
      const x = random() * w,
        y = random() * h
      g.fillStyle = random() < 0.47 ? '#fffff142' : '#745e4220'
      g.fillRect(x, y, 1 + random() * 3, 1 + random() * (concrete ? 3 : 10))
    }
    if (concrete) {
      g.fillStyle = '#413e386f'
      g.fillRect(0, 0, 2, h)
      g.fillStyle = '#f3ece448'
      g.fillRect(2, 0, 3, h)
      g.fillStyle = '#6e6b694c'
      g.fillRect(0, 0, w, 2)
      return
    }
    // Seams of flint and fine joints broken vertically by rainfall.
    for (let j = 0; j < 43; j++) {
      const base = random() * h,
        amp = 3 + random() * 11
      for (let x = 0; x < w; x += 4) {
        const y = base + amp * Math.sin((x * Math.PI * 4) / w + j) + random() * 3.1
        g.fillStyle = j % 5 ? '#674a3330' : '#321d1461'
        g.fillRect(x, y, 5.5, random() * 4)
        if (random() > 0.904) g.fillRect(x, y, 2.5, random() * 49)
      }
    }
    for (let i = 0; i < 360; i++) {
      let x = random() * w,
        y = random() * h
      g.strokeStyle = i % 7 ? '#57453833' : '#362c2594'
      g.lineWidth = random() * 3.1
      g.beginPath()
      g.moveTo(x, y)
      for (let j = 0; j < 10; j++) {
        x += random() * 15 - 7.5
        y += random() * 26
        g.lineTo(x, y)
      }
      g.stroke()
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  return new T.MeshStandardMaterial({
    map,
    vertexColors: true,
    bumpMap: mobile ? null : map,
    bumpScale: 0.062,
    side: T.DoubleSide,
    roughness: 0.92,
  })
}
// Shared by the sea cliffs and inland chalk cuttings.
export function chalkFace() {
  return (cliffs ??= geology())
}
export function chalkWalls() {
  // The foot of the cliff blocks uphill traffic. A driver can still jump
  // off the top and land on the promenade or in the Channel.
  for (let i = 0; i < rows.length - 1; i++) {
    const x = start + i * step
    const [z, y] = rows[i]
    if (x >= 4496 && x < 4592) continue
    const l = wall([x, z - 5.4], [x + step, rows[i + 1][0] - 5.4], 44)
    l.capY = y + 3.32
  }
}
export function chalk(f, node, site) {
  chalkFace()
  pavement ??= geology(true)
  const { first, last } = site
  // Stitch all rings by their original survey index, including the far edge
  // of a stream cell. An unloaded section never owns a neighbour's buffers.
  function strip(material, n, point, cast = false) {
    const xyz = [],
      uv = [],
      colors = [],
      indices = []
    for (let i = first; i <= last; i++) {
      const x = start + i * step
      for (let j = 0; j < n; j++) {
        const [z, y, u, v, shade = 1] = point(i, j, x, ...rows[i])
        const k = xyz.length / 3
        xyz.push(x - node.position.x, y - node.position.y, z - node.position.z)
        uv.push(u, v)
        colors.push(shade, shade, shade)
        if (j && i > first) indices.push(k - 1 - n, k - n, k, k, k - 1, k - 1 - n)
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    g.setIndex(indices)
    g.computeVertexNormals()
    g.userData.local = true
    const mesh = new T.Mesh(g, material)
    mesh.castShadow = cast
    mesh.receiveShadow = true
    node.add(mesh)
  }
  strip(meadow, 10, (i, j, x, z, y, d, h) => {
    const width = crestWidth(x, z)
    const Z = z - width + ((width - d) * j) / 9
    const Y = cliffHeight(x, Z, relief) ?? relief(x, Z)
    return [Z, (j === 9 ? h : Y) + 0.037, x / 3, Z / 3]
  })
  const levels = safe ? 10 : mobile ? 15 : 26
  strip(
    cliffs,
    levels,
    (i, j, x, z, y, d, h, toe) => {
      const t = j / (levels - 1)
      const rock = Math.sin(i * 19.5 + j * 4.3)
      const edge = Math.sin(t * Math.PI)
      const ledge = edge * (0.52 * Math.sin(i * 5.19) + 0.417 * Math.cos(i * 0.316 + j * 1.25) + 0.25 * rock)
      const Z = z - blend(d, toe, t ** 0.79) + ledge * (toe > 13 ? 0.14 : 1)
      const Y = blend(h + 0.044, y - 0.557, t) + 0.28 * edge * rock
      const hue = 0.92 + 0.057 * rock + 0.093 * Math.sin(i * 3.201)
      const ao = t > 0.81 ? 1 - (t - 0.81) * 2.536 : t < 0.09 ? 0.72 + t * 3 : 1
      return [Z, Y, x / 13.3, Y / 12.1, hue * ao]
    },
    true,
  )
  strip(pavement, 6, (i, j, x, z, y, run, h, toe) => {
    const d = [-toe - 1.5, -toe + 0.8, -3.9, 2, 3.7, 4.57][j]
    return [z + d, y, x / 4, d / 4, [0.33, 0.63, 0.92, 1, 0.95, 0.72][j]]
  })
  strip(shingle(), 6, (i, j, x, z, y) => {
    const Z = z + 4.45 + j * 1.71
    return [Z, blend(y - 0.03, relief(x, z + 13) + 0.131, j / 5), x / 3, Z / 3]
  })
  const Y = node.position.y
  for (let i = first; i < last; i++) {
    const [z, y, d, h] = rows[i],
      [q, b] = rows[i + 1]
    const x = start + i * step
    const a = Math.atan2(q - z, step),
      L = Math.hypot(q - z, step)
    const u = x + step / 2 - site.x,
      v = (q + z) * 0.5 - site.z,
      w = (b + y) * 0.5 - Y
    const lip = (tone, h, d, dy, dz) =>
      f.b(tone, u, w + h, v + d, L + 0.085, dy, dz, -a, Math.atan2(b - y, L))
    lip(stone, -0.45, 4.427, 0.958, 0.481)
    lip(0x837e74, 0.074, 4.218, 0.178, 0.611)
    if (x < 4496 || x >= 4592) lip(0x938d7f, 0.433, -5.478, 1.08, 0.32)
    if (x < 4496 || x >= 4592) lip(cream, 1.011, -5.466, 0.141, 0.443)
    if (i % 40 > 3 && i % 40 < 37) {
      if (!safe) {
        f.put(pole, rail, x - site.x, y - Y + 0.491, z + 4.166 - site.z, 0.077, 0.93, 0.077)
        lip(rail, 0.876, 4.166, 0.068, 0.066)
        lip(rail, 0.489, 4.166, 0.045, 0.066)
      }
    }
    if (x >= 4496 && x < 4592) continue
    if (i % 24 === 1) {
      const x0 = x - site.x,
        z0 = z - site.z
      f.b(0x6a5c46, x0, y - Y + 0.489, z0 - 3.872, 2.121, 0.137, 0.631, -a)
      f.b(0x594f3d, x0, y - Y + 0.799, z0 - 4.173, 2.121, 0.482, 0.118, -a, 0.012, -0.075)
      for (const s of [-1, 1])
        f.b(rail, x0 + s * 0.765, y - Y + 0.241, z0 - 3.962 + s * 0.765 * Math.sin(a), 0.093, 0.48, 0.48, -a)
    }
    if (i % 73 === 4) {
      const x0 = x - site.x,
        z0 = z - site.z
      f.put(pole, rail, x0, y - Y + 1.42, z0 - 4.68, 0.072, 2.84, 0.072)
      f.b(
        plaque('UNDERCLIFF WALK', '#25435a', '#ffffff'),
        x0,
        y - Y + 2.37,
        z0 - 4.609,
        2.475,
        0.411,
        0.1,
        -a,
      )
    }
  }
  for (const line of survey.groynes)
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1],
        b = line[i]
      if (a[0] < start + first * step || a[0] >= start + last * step) continue
      const dx = b[0] - a[0],
        dz = b[1] - a[1]
      f.b(
        0x7f7971,
        (a[0] + b[0]) * 0.5 - site.x,
        -9.106 - Y,
        (a[1] + b[1]) * 0.5 - site.z,
        Math.hypot(dx, dz),
        2.14,
        0.646,
        -Math.atan2(dz, dx),
      )
    }
}
