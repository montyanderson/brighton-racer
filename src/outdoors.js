import { lantern } from './illumination.js'
import * as T from 'three'
import { pole, orb, canvas } from './art.js'
import { nearest, wall } from './streets.js'
import { relief } from './grade.js'
function ground(color, map = null) {
  const mat = new T.MeshLambertMaterial({ color, map, side: T.DoubleSide })
  mat.userData.floor = true
  return mat
}
let seed = 347
const random = () => (seed = Math.imul(16807, seed) >>> 0) / 4294967296
const grain = canvas(768, 768, (g) => {
  g.fillStyle = '#c7cead'
  g.fillRect(0, 0, 768, 768)
  for (let i = 0; i < 58000; i++) {
    g.fillStyle = random() < 0.55 ? '#35331e47' : '#ffffc04c'
    g.fillRect(random() * 768, random() * 768, random() * 2, random() * 6)
  }
  for (let i = 0; i < 170; i++) {
    const x = 768 * random(),
      z = 768 * random(),
      r = 40 * random() + 1
    const shade = g.createRadialGradient(x, z, 0, x, z, r)
    shade.addColorStop(0, random() < 0.5 ? '#78653230' : '#eff69830')
    shade.addColorStop(1, '#675f3200')
    g.fillStyle = shade
    g.fillRect(x - r, z - r, r * 2, r * 2)
  }
})
grain.wrapS = grain.wrapT = T.RepeatWrapping
grain.repeat.set(0.36, 0.36)
export const meadow = ground(0x8baf70, grain)
// Broad areas of sun-dried turf and alternating mowing lines over the
// fine blades. Share the existing grass map with every surveyed lawn.
meadow.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <map_fragment>',
    `
    #include <map_fragment>
    float dry=texture2D(map,vMapUv*.153).r;
    float stripes=.5+.5*sin(dot(vMapUv,vec2(7.73,3.96)));
    diffuseColor.rgb*=mix(vec3(.84,.91,.86),vec3(1.26,1.08,.93),smoothstep(.42,.69,dry));
    diffuseColor.rgb*=.93+.109*smoothstep(.15,.85,stripes);
  `,
  )
}
const path = ground(0xe3cfb8, grain),
  cycle = ground(0x925a4c),
  stripe = ground(0xf2edde),
  court = ground(0x598463),
  clay = ground(0x9c5646)
const crown = new T.IcosahedronGeometry(0.5, 2)
const pos = crown.attributes.position
for (let i = 0; i < pos.count; i++) {
  const x = pos.getX(i),
    y = pos.getY(i),
    z = pos.getZ(i)
  const f = 1 + 0.125 * Math.sin(x * 23 + y * 13) * Math.cos(z * 17 - y * 11) + 0.08 * Math.sin(z * 23)
  pos.setXYZ(i, x * f, y * f, z * f)
}
crown.computeVertexNormals()
// Break up the silhouettes of the outer tree crowns. All species share one
// dappled texture, and the lower canopy is shaded in the vertex colours.
const tints = []
for (let i = 0; i < pos.count; i++) {
  const v = 0.53 + 0.87 * (pos.getY(i) + 0.32) + random() * 0.17
  tints.push(v, v, v * 0.92)
}
crown.setAttribute('color', new T.Float32BufferAttribute(tints, 3))
const leaves = canvas(256, 256, (g) => {
  for (let j = 0; j < 2350; j++) {
    const v = 96 + random() * 135
    g.fillStyle = 'rgb(' + v + ',' + v + ',' + (v - 14) + ')'
    g.beginPath()
    g.ellipse(
      random() * 256,
      random() * 256,
      random() * 6 + 1.7,
      random() * 3 + 1.4,
      random() * Math.PI,
      0,
      Math.PI * 2,
    )
    g.fill()
  }
})
leaves.wrapS = leaves.wrapT = T.RepeatWrapping
leaves.repeat.set(3, 2)
const canopies = [0x6e933c, 0x83a647, 0x99b055, 0x66864a].map(
  (color) =>
    new T.MeshLambertMaterial({
      map: leaves,
      color,
      vertexColors: true,
      alphaTest: 0.43,
      side: T.DoubleSide,
    }),
)
const wood = 0x805137,
  iron = 0x263535,
  cream = 0xeee6d0
export function tree(put, x, z, forest = false) {
  const yaw = x * 35 + z * 31,
    h = (forest ? 6 : 4.5) + 4 * Math.abs(Math.cos(yaw))
  put(pole, 0x614833, x, h * 0.28, z, h * 0.037, h * 0.56, h * 0.037)
  const col = canopies[Math.abs(Math.floor(yaw)) % canopies.length]
  put(crown, col, x, h * 0.69, z, h * 0.69, h * 0.68, h * 0.67, yaw)
  if (!forest)
    for (let i = 0; i < 3; i++) {
      const a = yaw + i * 2.094
      put(
        crown,
        i === 0 ? canopies[2] : col,
        x + Math.cos(a) * h * 0.216,
        h * (0.54 + i * 0.055),
        z + Math.sin(a) * h * 0.216,
        h * 0.45,
        h * 0.43,
        h * 0.41,
        a,
      )
    }
}
export function outside([kind, x, z, a, w, d, sport], surf, along, put, register) {
  if (['wall', 'fence', 'flowers', 'hedge', 'row'].includes(kind)) {
    const len = Math.hypot(a - x, w - z),
      angle = Math.atan2(w - z, a - x)
    const count = Math.ceil(len / (kind === 'row' ? 8 : kind === 'flowers' ? 1.12 : 3.48))
    const step = len / count
    for (let j = 0; j < count; j++) {
      const x0 = x + ((a - x) * j) / count,
        z0 = z + ((w - z) * j) / count
      const X = x0 + (0.5 * (a - x)) / count,
        Z = z0 + (0.5 * (w - z)) / count
      if (nearest(X, Z, true).distance < 2.7) continue
      if (kind === 'row') {
        tree(put, X, Z)
        surf.close?.({ kind: 'tree', x: X, z: Z, outer: true })
        continue
      }
      const tilt = Math.atan2(relief(x0 + (a - x) / count, z0 + (w - z) / count) - relief(x0, z0), step)
      const add = along(X, Z, angle),
        width = step / Math.cos(tilt) + 0.036
      if (kind === 'fence') {
        add(iron, -step * 0.5, 0.649, 0, 0.063, 1.29, 0.063)
        for (const y of [0.47, 1.11]) add(iron, 0, y, 0, width, 0.05, 0.05, tilt)
      } else if (kind === 'wall') {
        add(0x977866, 0, 0.42, 0, width, 1.01, 0.239, tilt)
        add(0xbfb7a4, 0, 0.972, 0, width, 0.112, 0.297, tilt)
      } else if (kind === 'hedge') {
        add(0x375932, 0, 0.61, 0, width, 1.37, 0.79, tilt)
        put(crown, 0x4b7236, X, 1.216, Z, width * 1.28, 0.59, 1.068, -angle, tilt)
      } else {
        put(crown, 0x507537, X, 0.263, Z, width * 1.31, 0.479, 0.79, -angle, tilt)
        const hue = [0xe37052, 0xe4c254, 0xb57ea8, 0xffefcc][j % 4]
        for (const k of [-1, 0, 1])
          put(orb, hue, X + 0.221 * k, 0.459 + 0.041 * k, Z + 0.13 * k, 0.214, 0.162, 0.215)
      }
    }
    return
  }
  if (kind === 'copse') {
    if (nearest(x, z, true).distance > 6) {
      tree(put, x, z, true)
      surf.close?.({ kind: 'tree', x, z, outer: true, forest: true })
    }
    return
  }
  if (kind === 'path' || kind === 'cycle' || kind === 'walk') {
    const len = Math.hypot(a - x, w - z)
    const u = (w - z) / len,
      v = (x - a) / len
    const m = kind === 'cycle' ? 1.38 : 0.93
    if (nearest((x + a) / 2, (z + w) / 2, true).distance < 3.1) return
    surf.flat(
      kind === 'cycle' ? cycle : path,
      [
        [x - u * m + v * 0.2, z - v * m - u * 0.2],
        [a - u * m - v * 0.2, w - v * m + u * 0.2],
        [a + u * m - v * 0.2, w + v * m + u * 0.2],
        [x + u * m + v * 0.2, z + v * m - u * 0.2],
      ],
      kind === 'walk' ? 0.167 : kind === 'cycle' ? 0.129 : 0.118,
    )
    return
  }
  const c = Math.cos(a),
    s = Math.sin(a),
    b = along(x, z, a)
  const pt = (u, v) => [x + u * c - v * s, z + u * s + v * c]
  if (kind === 'court') {
    const panel = (m, y, u, v, l, t) =>
      surf.flat(
        m,
        [
          pt(u - l / 2, v - t / 2),
          pt(u + l / 2, v - t / 2),
          pt(u + l / 2, v + t / 2),
          pt(u - l / 2, v + t / 2),
        ],
        y,
      )
    const base = x > -2250 && x < 2670 && z > -897 && z < 1590 ? 0.085 : 0
    const tennis = sport === 'tennis',
      football = sport === 'soccer'
    panel(sport === 'basketball' ? clay : court, base + 0.077, 0, 0, w, d)
    const line = (...args) => panel(stripe, base + 0.097, ...args)
    line(0, 0, 0.108, d)
    for (let k of [-1, 1]) {
      line(0, k * (d / 2 - 0.24), w - 0.43, 0.1)
      line(k * (w / 2 - 0.24), 0, 0.1, d - 0.43)
      if (football) {
        const gw = Math.min(7.32, d * 0.28),
          gh = gw / 3
        for (let side of [-1, 1]) b(cream, k * (w / 2 - 0.23), gh * 0.5, side * gw * 0.5, 0.14, gh, 0.14)
        b(cream, k * (w / 2 - 0.23), gh, 0, 0.14, 0.16, gw + 0.12)
        line(k * w * 0.345, 0, 0.11, d * 0.55)
        for (let side of [-1, 1]) line(k * w * 0.421, side * d * 0.275, w * 0.155, 0.11)
      }
      if (tennis) {
        line(0, k * d * 0.38, w - 0.5, 0.08)
        line(k * w * 0.26, 0, 0.08, d * 0.76)
        b(iron, 0, 0.55, k * d * 0.486, 0.068, 1.14, 0.068)
      }
    }
    if (tennis) {
      b(cream, 0, 1.03, 0, 0.047, 0.06, d * 0.97)
      for (let i = 0; i < 5; i++) b(iron, 0, 0.22 + i * 0.16, 0, 0.027, 0.028, d * 0.97)
    }
    return
  }
  if (kind === 'hut') {
    const tone = [0x2780a1, 0xf9bc42, 0x259080, 0x355b93, 0xd25241, 0xb081a2, 0xf0e7d6][
      Math.floor(Math.abs(x * 3)) % 7
    ]
    surf.datum = relief(x, z)
    b(0x347967, 0, 1, 0, 2.64, 2.33, 2.19)
    b(tone, 0, 1.14, 1.12, 2.37, 2.12, 0.083)
    for (let i = -6; i <= 6; i++) b(0x21413c, i * 0.18, 1.14, 1.167, 0.013, 2.08, 0.013)
    for (let k of [-1, 1]) {
      b(cream, k * 1.23, 1.12, 1.17, 0.112, 2.21, 0.098)
      b(0x37404a, k * 0.66, 2.4, 0, 1.56, 0.133, 2.52, 0, -k * 0.36)
      b(cream, k * 0.66, 2.4, 1.26, 1.56, 0.14, 0.11, 0, -k * 0.36)
    }
    b(0x335e52, 0, 2.24, 0, 1.86, 0.34, 2.18)
    b(cream, 0, 1.12, 1.18, 0.049, 2.07, 0.043)
    b(0xc39d54, 0, 1.04, 1.22, 0.29, 0.118, 0.073)
    if (register)
      for (const k of [-1, 1]) {
        wall(pt(-1.32, k * 1.14), pt(1.32, k * 1.14), 2.8)
        wall(pt(k * 1.32, -1.14), pt(k * 1.32, 1.14), 2.8)
      }
    surf.datum = null
  } else if (kind === 'bench' || kind === 'picnic_table') {
    for (const k of [-1, 1]) {
      b(iron, k * 0.72, 0.29, 0, 0.08, 0.58, 0.49)
      b(iron, k * 0.72, 0.73, -0.21, 0.08, 0.58, 0.064, 0, 0, -0.16)
    }
    for (let j = 0; j < 4; j++) {
      b(wood, 0, 0.535, j * 0.14 - 0.2, 1.92, 0.076, 0.125)
      b(wood, 0, 0.66 + j * 0.119, -0.195 - j * 0.021, 1.92, 0.102, 0.066)
    }
    if (kind === 'picnic_table') {
      b(wood, 0, 0.84, 0.78, 1.97, 0.11, 0.86)
      for (const k of [-1, 1]) b(wood, k * 0.64, 0.47, 0.78, 0.15, 0.82, 0.66)
      b(wood, 0, 0.53, 1.54, 1.91, 0.088, 0.46)
    }
  } else if (kind === 'street_lamp') {
    if (register) lantern(x, z, relief(x, z), 5.13, 1)
    put(pole, iron, x, 2.53, z, 0.122, 5, 0.122)
    put(pole, iron, x, 0.58, z, 0.26, 1.17, 0.26)
    put(orb, 0xfff4cd, x, 5.13, z, 0.47, 0.65, 0.47)
    put(pole, iron, x, 5.44, z, 0.51, 0.09, 0.51)
  } else if (kind === 'playground' || kind === 'swing' || kind === 'slide') {
    for (const k of [-1, 1]) {
      for (const t of [-1, 1]) b(0x216c85, k * 1.95, 1.31, t * 0.52, 0.115, 2.79, 0.115, 0, 0, -t * 0.395)
      b(0xd1a247, k * 0.89, 0.55, 0, 0.72, 0.107, 0.37)
      for (const t of [-1, 1]) b(iron, k * 0.89 + t * 0.32, 1.57, 0, 0.037, 2.04, 0.037)
    }
    b(0xcc4f39, 0, 2.58, 0, 4.36, 0.16, 0.17)
    if (kind !== 'swing') {
      b(0xe6ab3f, 3.74, 1.56, 0, 1.47, 0.14, 1.42)
      for (const k of [-1, 1])
        for (const j of [-1, 1]) b(0x14627d, 3.74 + k * 0.65, 1.39, j * 0.62, 0.13, 2.76, 0.13)
      b(0xae3943, 3.74, 2.83, 0, 1.73, 0.17, 1.59)
      b(0xe6aa34, 3.74, 0.93, 1.83, 0.84, 0.139, 2.84, 0, 0, 0.535)
    }
  } else if (kind === 'bicycle_parking') {
    for (let j = -1; j <= 1; j++) {
      b(iron, j * 0.85, 0.94, 0, 0.069, 0.069, 1.03)
      for (let k of [-1, 1]) b(iron, j * 0.85, 0.48, k * 0.5, 0.07, 0.93, 0.07)
    }
  } else if (kind === 'shelter') {
    b(iron, 0, 2.5, 0, 3.76, 0.14, 1.66)
    for (const k of [-1, 1]) b(iron, k * 1.76, 1.26, 0, 0.11, 2.51, 0.11)
    b(wood, 0, 0.57, 0, 3.52, 0.12, 0.42)
  } else {
    put(pole, 0x204335, x, 0.48, z, 0.51, 0.96, 0.51)
    put(pole, iron, x, 1, z, 0.568, 0.115, 0.568)
    put(pole, 0xb39359, x, 0.77, z, 0.52, 0.039, 0.52)
  }
}
