// Loosely based on the Marina's Pirates Cave. The timber walkways,
// ropes and barrels surround two rows of six playable greens.
import * as T from 'three'
import { parkPoint } from './deckPlan.js'
import { leisureY } from './leisurePlan.js'
import { canvas, cube, shadow, scenery, group, mesh, pole, orb, label, tile, blob, tau } from './art.js'
import { safe } from './device.js'
import { holes, putt, roll, height, radius } from './putting.js'
import { illuminated, lantern } from './illumination.js'

const timber = 0x8c5732,
  light = 0xc89a62,
  tan = 0xe3c691,
  rope = 0xe9d6a5,
  coal = 0x232329
const trim = 0x6e492f,
  ruby = 0xab2736,
  brass = 0xde9b3a,
  sea = 0x0e5a67
export const ground = 0.104
const at = (h, x, z) => [h.u + h.dir * x, h.v - h.dir * z]
const base = (h, x, z) => height(h, x, z) + ground
export function pirateBounds(border) {
  border(93.7, 62.02, 119.96, 62.02, 1.14)
  border(119.96, 66.19, 123.47, 66.19, 1.49)
  border(123.47, 66.19, 123.47, 74.54, 1.49)
  border(123.47, 74.54, 119.96, 74.54, 1.49)
  border(93.7, 78.931, 119.96, 78.931, 1.14)
  border(119.96, 62.02, 119.96, 78.931, 1.14)
  border(93.7, 62.02, 93.7, 78.93, 1.14)
  border(89.36, 71.86, 89.36, 76.91, 3.17)
  border(93.51, 71.86, 93.51, 76.91, 3.17)
  border(89.36, 71.86, 93.51, 71.86, 3.17)
  border(89.36, 76.91, 93.51, 76.91, 3.17)
  border(77.36, 62.12, 88.83, 62.12, 1.16)
  border(88.83, 62.12, 88.83, 76.53, 1.16)
  border(77.36, 76.53, 88.83, 76.53, 1.16)
  border(77.36, 62.12, 77.36, 76.53, 1.16)
}
function grain(a, b, density = 9400) {
  const map = canvas(512, 512, (g, w, h) => {
    g.fillStyle = a
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < density; i++) {
      g.fillStyle = i % 3 ? b : '#fff4db22'
      g.fillRect((i * 136.38) % w, (i * 614.35) % h, 0.9 + (i % 3) * 0.68, 2.52)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  return illuminated(new T.MeshLambertMaterial({ map }))
}
function turf(kit) {
  const { put } = kit
  const positions = [],
    index = [],
    uv = [],
    colors = []
  for (const h of holes) {
    // Subdivide along the perimeter intervals. Hills and contact shadows
    // are sampled directly on this surface in both quality modes.
    const nx = h.hills.length ? (safe ? 9 : 17) : 8
    for (let j = 1; j < h.rows.length; j++) {
      const [Z, U, W] = h.rows[j - 1],
        [z, u, w] = h.rows[j]
      const nz = Math.ceil((z - Z) * (h.hills.length ? (safe ? 4 : 7) : 2.7))
      for (let k = 0; k <= nz; k++) {
        const f = k / nz,
          y = Z + f * (z - Z)
        for (let i = 0; i <= nx; i++) {
          const x = U + f * (u - U) + ((2 * i) / nx - 1) * (W + f * (w - W))
          const [a, b] = at(h, x, y)
          const q = positions.length / 3
          positions.push(a, base(h, x, y), b)
          uv.push(a * 0.39, b * 0.39)
          const edge = Math.min(1, i, nx - i, 4 * y, (h.rows.at(-1)[0] - y) * 4)
          const tint = (0.59 + 0.41 * edge) * (1 + height(h, x, y) * 1.48)
          colors.push(tint, tint, tint)
          if (k && i) index.push(q - nx - 2, q - nx - 1, q, q - nx - 2, q, q - 1)
        }
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  const mat = grain('#2c854c', '#13372738', 15100)
  mat.vertexColors = true
  put(geo, mat, 0, 0, 0, 1, 1, 1, 0, 0, 0, false)
}
function line(kit, c, x, y, z, X, Y, Z, r, solid = false) {
  const dx = X - x,
    dz = Z - z,
    dy = Y - y
  const len = Math.hypot(dx, dy, dz)
  if (len < 0.0001) return
  kit.put(
    solid ? cube : pole,
    c,
    (x + X) * 0.5,
    (y + Y) * 0.5,
    (z + Z) * 0.5,
    r,
    len + 0.01,
    r,
    Math.atan2(dx, dz),
    0,
    Math.acos(dy / len),
    false,
  )
}
function edges(kit, h) {
  const { b, put } = kit
  for (const { x, z, dx, dz, len } of h.sides) {
    const n = h.hills.length ? Math.max(1, Math.ceil(len / 0.594)) : 1
    for (let j = 0; j < n; j++) {
      const d = ((j + 0.5) * len) / n,
        a = x + dx * d - 0.044 * dz,
        v = z + dz * d + 0.044 * dx
      const [u, w] = at(h, a, v),
        y = base(h, a, v)
      const diff =
        height(h, a + (dx * 0.5 * len) / n, v + (dz * 0.5 * len) / n) -
        height(h, a - (dx * 0.5 * len) / n, v - (dz * 0.5 * len) / n)
      const ay = Math.atan2(dz * h.dir, dx * h.dir),
        az = Math.atan2(diff, len / n)
      b(trim, u, y - 0.098, w, len / n + 0.069, 0.352, 0.092, ay, az, 0, false)
      b(light, u, y + 0.071, w, len / n + 0.082, 0.045, 0.099, ay, az, 0, false)
    }
  }
  const [u, v] = at(h, ...h.cup),
    [x, z] = at(h, ...h.tee)
  const y = base(h, ...h.cup)
  put(pole, 0xf7d88a, u, y + 0.005, v, 0.319, 0.024, 0.319, 0, 0, 0, false)
  put(pole, 0x101a18, u, y + 0.021, v, 0.275, 0.015, 0.275, 0, 0, 0, false)
  put(pole, 0xffecbd, x, base(h, ...h.tee) + 0.005, z, 0.204, 0.017, 0.204, 0, 0, 0, false)
  put(pole, 0x21553c, x, base(h, ...h.tee) + 0.017, z, 0.169, 0.011, 0.169, 0, 0, 0, false)
  const a = h.u + h.dir * 1.59
  put(pole, trim, a, 0.539, v, 0.099, 1.24, 0.099)
  b(ruby, a + h.dir * 0.202, 1.041, v, 0.427, 0.231, 0.049)
  b(tan, a + h.dir * 0.226, 0.994, v - 0.033 * h.dir, 0.291, 0.036, 0.024)
  put(orb, brass, a, 1.191, v, 0.14, 0.14, 0.14, 0, 0, 0, false)
  for (const p of h.props) {
    const [x, z] = at(h, p.x, p.z),
      w = p.r * 2,
      y = base(h, p.x, p.z)
    put(tile, blob, x, y + 0.017, z, w * 1.78, 1, w * 1.72, 0, 0, 0, false)
    if (p.kind === 'barrel') {
      put(pole, timber, x, y + w * 0.532, z, w, w * 1.13, w)
      for (const k of [0.202, 0.956]) put(pole, coal, x, y + w * k, z, w * 1.048, 0.073, w * 1.048)
      put(pole, light, x, y + w * 1.114, z, w * 0.914, 0.041, w * 0.914)
      for (let j = -2; j <= 2; j++)
        b(
          trim,
          x + w * j * 0.143,
          y + w * 1.122 + 0.019,
          z,
          0.023,
          0.015,
          w * (0.914 - 0.064 * j * j),
          0,
          0,
          0,
          false,
        )
    } else if (p.kind === 'rock') {
      put(orb, 0x9c927e, x, y + 0.068, z, w * 1.03, w * 0.91, w, h.i * 0.481, 0.17, 0.29)
      put(
        orb,
        0xc4ac88,
        x - w * 0.23,
        y + 0.142,
        z + w * 0.171,
        w * 0.469,
        w * 0.55,
        w * 0.477,
        0,
        0.28,
        0.29,
      )
    } else {
      put(pole, 0x85472a, x, y + 0.197, z, w, 0.491, w)
      put(pole, rope, x, y + 0.375, z, w * 1.081, 0.126, w * 1.081)
      put(pole, light, x, y + 0.445, z, w, 0.058, w)
    }
  }
}
function fence(kit, x, z, X, Z, h = 0.978) {
  const { put } = kit
  const n = Math.ceil(Math.hypot(X - x, Z - z) / 1.62)
  for (let i = 0; i <= n; i++) {
    const u = x + ((X - x) * i) / n,
      v = z + ((Z - z) * i) / n
    put(pole, timber, u, h * 0.49, v, 0.107, h * 1.11, 0.107)
    put(pole, tan, u, h * 0.991, v, 0.144, 0.115, 0.144)
    if (i === n) continue
    const nx = (X - x) / n,
      nz = (Z - z) / n,
      steps = safe ? 2 : 5
    for (let k = 0; k < steps; k++) {
      const p = (f) => [u + nx * f, h * (0.953 - 0.198 * Math.sin(Math.PI * f)), v + nz * f]
      line(kit, rope, ...p(k / steps), ...p((k + 1) / steps), 0.041, true)
    }
  }
}
function ship(kit) {
  const { b, put } = kit
  const x = 121.71,
    z = 70.37
  // Black flag, bowsprit, crow's nest, ratlines and a clutch of timber ribs.
  put(pole, 0x623e2d, x, 2.663, z, 0.258, 5.521, 0.258)
  for (let i = 0; i < 6; i++) {
    put(pole, i % 2 ? trim : timber, x, 0.326 + i * 0.175, z, 1.74 + i * 0.34, 0.217, 5.243 + i * 0.604)
  }
  put(pole, tan, x, 1.341, z, 3.62, 0.166, 8.471)
  put(pole, trim, x, 1.458, z, 3.391, 0.126, 8.141)
  for (const s of [-1, 1]) {
    b(trim, x + s * 1.556, 1.616, z, 0.146, 0.123, 4.025)
    for (let k = -3; k <= 3; k++) b(trim, x + s * 1.452, 1.489, z + k * 0.572, 0.112, 0.32, 0.108)
    line(kit, rope, x, 4.56, z, x + s * 1.31, 1.62, z + 2.032, 0.043)
    line(kit, rope, x, 4.56, z, x + s * 1.31, 1.62, z - 2.032, 0.043)
    line(kit, timber, x, 3.791, z, x + s * 1.94, 3.791, z, 0.102)
  }
  put(pole, timber, x, 4.216, z, 1.47, 0.439, 1.47)
  put(pole, tan, x, 4.47, z, 1.55, 0.09, 1.55)
  const flag = new T.MeshBasicMaterial({
    map: canvas(384, 240, (g, w, h) => {
      g.fillStyle = '#191b21'
      g.fillRect(0, 0, w, h)
      g.lineWidth = 13
      g.strokeStyle = g.fillStyle = '#f8e6c7'
      for (const s of [-1, 1]) {
        g.beginPath()
        g.moveTo(81, 171 + s * 32)
        g.lineTo(303, 171 - s * 32)
        g.stroke()
        g.beginPath()
        g.arc(80, 168 + s * 31, 13, 0, tau)
        g.arc(302, 169 - s * 31, 13, 0, tau)
        g.fill()
      }
      g.beginPath()
      g.arc(192, 82, 57, 0, tau)
      g.fill()
      g.fillRect(162, 115, 61, 32)
      g.fillStyle = '#161b22'
      for (const u of [171, 213]) {
        g.beginPath()
        g.arc(u, 88, 16, 0, tau)
        g.fill()
      }
      g.fillRect(187, 102, 11, 15)
      for (const u of [176, 191, 206]) g.fillRect(u, 130, 6, 17)
    }),
  })
  b(flag, x + 0.868, 5.05, z, 1.77, 0.971, 0.075, -0.29)
  for (let j = 0; j < 6; j++) {
    const u = 121.53 + Math.cos(j * 3.567) * 1.481,
      v = z + Math.sin(j * 3.567) * 3.817
    put(orb, 0x9f8667, u, 0.43, v, 1.454, 1.31, 1.329)
  }
}
function stall(kit) {
  const { b, put } = kit
  b(0x71472f, 91.43, 1.245, 74.34, 3.986, 2.736, 4.872)
  for (let i = 0; i < 15; i++) b(i % 3 ? timber : 0x845330, 91.43, i * 0.193, 74.34, 4.136, 0.179, 4.89)
  b(coal, 91.372, 1.757, 76.804, 2.681, 1.521, 0.194)
  b(light, 91.367, 1.016, 77.14, 3.184, 0.149, 0.939)
  for (const s of [-1, 1]) b(0x3b776a, 91.437 + s * 1.104, 2.941, 74.349, 2.514, 0.181, 5.426, 0, -0.263 * s)
  const sign = label('PIRATES CAVE', '#24242a', '#ffce59', '900 67px Georgia', 653, 134)
  b(sign, 91.403, 2.683, 76.972, 4.146, 0.911, 0.181)
  b(sign, 91.403, 2.683, 71.722, 4.146, 0.911, 0.181)
  for (let i = 0; i < 3; i++) {
    b(0xb18759, 90.61 + i * 0.431, 1.293, 76.93, 0.16, 0.45, 0.091)
    put(orb, ruby, 90.61 + i * 0.431, 1.51, 76.93, 0.188, 0.188, 0.188)
  }
  // Ring of six outdoor trampolines and a striped inflatable slide.
  for (let i = 0; i < 6; i++) {
    const x = 79.36 + (i % 3) * 3.711,
      v = 64.413 + Math.floor(i / 3) * 3.815
    put(pole, i % 2 ? sea : 0x197679, x, 0.624, v, 3.652, 0.311, 3.652)
    put(pole, coal, x, 0.803, v, 3.149, 0.079, 3.149)
    for (let k = 0; k < 6; k++) {
      const a = (k * tau) / 6,
        u = x + 1.764 * Math.cos(a),
        z = v + 1.764 * Math.sin(a)
      put(pole, timber, u, 1.214, z, 0.093, 2.679, 0.093)
      put(pole, i % 2 ? amber : 0xe64232, u, 1.666, z, 0.149, 1.563, 0.149)
      line(
        kit,
        coal,
        u,
        2.53,
        z,
        x + 1.764 * Math.cos(a + tau / 6),
        2.53,
        v + 1.764 * Math.sin(a + tau / 6),
        0.047,
        true,
      )
    }
  }
  for (let i = 0; i < 7; i++) {
    const z = 70.932 + i * 0.896
    put(pole, [ruby, brass, sea][i % 3], 86.46, 2.349, z, 1.02, 4.819, 1.029)
    put(pole, i % 2 ? 0xffbf23 : 0xdc3a28, 82.855, 2.4, z, 1.012, 8.104, 1.012, 0, -1.051)
  }
  for (let i = 0; i < 3; i++)
    put(pole, i % 2 ? sea : ruby, 79.115 + i * 0.708, 0.362, 73.61, 0.709, 6.417, 0.758, 0, 0, Math.PI / 2)
}
const amber = 0xe5be2c
function sceneryFor(parent) {
  const kit = scenery(parent, true),
    { put, b, finish } = kit
  turf(kit)
  b(0x846950, 106.83, -0.137, 70.47, 26.32, 0.313, 16.867)
  put(tile, grain('#c1a779', '#5e472b73'), 106.83, 0.031, 70.47, 26.322, 1, 16.971, 0, 0, 0, false)
  for (const h of holes) {
    edges(kit, h)
    const shade = 0x9f8968
    for (const d of [-1, 1]) {
      if (h.i % 6 === 0 && d === -h.dir) continue
      const x = h.u + d * 1.964
      for (let j = 0; j < 14; j++) {
        b(
          j % 3 ? light : shade,
          x,
          0.029,
          h.v - h.dir * (j * 0.554 + 0.161),
          0.691,
          0.087,
          0.537,
          0,
          0,
          0,
          false,
        )
      }
    }
    for (let i = 0; i < 10; i++) {
      const k = h.i * 29 + i * 13
      const x = h.u + (1.225 + 0.273 * Math.sin(k * 31)) * (i % 2 === 1 ? -1 : 1)
      const z = h.v - h.dir * (i < 6 ? 0.21 + 0.15 * Math.sin(k * 14) : 6.395 + 0.14 * Math.sin(k * 11))
      const r = 0.217 + 0.122 * Math.cos(k * 0.39)
      put(orb, k % 4 === 1 ? 0x958573 : 0xdacaaa, x, 0.09, z, r, 0.199, r + 0.037, k, 0, 0, false)
    }
  }
  for (let i = 0; i < 45; i++)
    b(i % 3 ? 0xbd965e : 0xd6b582, 94.265 + i * 0.572, 0.063, 70.52, 0.558, 0.111, 1.369, 0, 0, 0, false)
  for (const x of [93.71, 119.96]) fence(kit, x, 62.11, x, 78.927)
  for (const z of [62.11, 78.927]) fence(kit, 93.707, z, 119.959, z)
  finish()
  const world = scenery(parent, true)
  ship(world)
  stall(world)
  world.finish()
  lantern(...parkPoint(91.33, 77.03), leisureY, 2.84)
  lantern(...parkPoint(121.7, 70.37), leisureY, 4.41)
}

// Draw one set of live pieces irrespective of how often the game restarts.
export function pirates(parent) {
  const hull = group(parent)
  sceneryFor(hull)
  const live = group(hull)
  // Only the course and apron are needed in the overhead game camera.
  const apron = mesh(live, tile, grain('#b1956c', '#74623e6a'), 106.65, -0.245, 70, 76, 1, 49, false)
  const pearl = new T.MeshStandardMaterial({ color: 0xfffcf4, roughness: 0.32, emissive: 0x34302c })
  const sun = new T.DirectionalLight(0xffeecc, 1.55)
  sun.position.set(114, 18, 78)
  sun.target.position.set(105, 0, 70)
  const sky = new T.HemisphereLight(0xfff7e8, 0xcfb192, 1.924)
  sun.layers.set(5)
  sky.layers.set(5)
  hull.add(sky, sun, sun.target)
  const sphere = mesh(live, new T.SphereGeometry(radius, 24, 16), pearl, 0, 0, 0)
  const mark = shadow(live, 0.371, 0.298)
  const cue = group(live)
  mesh(cue, pole, 0xaabcc9, -0.139, 0.46, 0.175, 0.028, 1.09, 0.028).rotation.z = 0.26
  mesh(cue, cube, 0x243543, -0.031, 0.075, 0.159, 0.278, 0.125, 0.063)
  mesh(cue, cube, 0xffc035, -0.038, 0.14, 0.146, 0.104, 0.01, 0.031)
  const dots = new T.InstancedMesh(pole, new T.MeshBasicMaterial({ color: 0xffed92 }), 26)
  dots.instanceMatrix.setUsage(T.DynamicDrawUsage)
  dots.frustumCulled = false
  live.add(dots)
  const stamp = new T.Object3D()
  hull.traverse((obj) => {
    if (!obj.isLight) obj.layers.enable(5)
  })
  apron.layers.set(5)
  live.visible = false
  function update(b, a, aim, power) {
    const h = b.hole
    const [x, z] = at(h, b.x, b.z),
      y = base(h, b.x, b.z)
    sphere.position.set(x, y + radius, z)
    sphere.visible = mark.visible = !b.sunk
    mark.position.set(x, y + 0.024, z)
    cue.rotation.y = -a + (h.dir === 1 ? 0 : Math.PI)
    cue.position.set(x - 0.279 * power * h.dir * Math.sin(a), y, z + 0.279 * power * h.dir * Math.cos(a))
    cue.visible = dots.visible = aim
    if (!aim) return
    const guide = { ...b }
    putt(guide, a, 0.78)
    let n = 0
    while (n < 26 && guide.rolling) {
      roll(guide, 0.037)
      const [u, v] = at(h, guide.x, guide.z)
      stamp.position.set(u, base(h, guide.x, guide.z) + 0.033, v)
      const w = 0.064 - n * 0.001
      stamp.scale.set(w, 0.012, w)
      stamp.updateMatrix()
      dots.setMatrixAt(n++, stamp.matrix)
    }
    dots.count = n
    dots.instanceMatrix.needsUpdate = true
  }
  return { hull, live, update }
}
