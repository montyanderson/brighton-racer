import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { box, group, mesh, pole, orb, clamp, canvas, tau } from './art.js'
import { mobile, safe } from './device.js'

const navy = 0x192735,
  ice = 0xf2f5f2,
  teal = 0x138b8e,
  ink = 0x101923,
  black = 0x171a20,
  zinc = 0x97a4a6,
  iron = 0x53626c,
  safety = 0xe43931,
  amber = 0xffcc3a
const sides = [1, -1]
const signPower = (a, p) => Math.sign(a) * Math.pow(Math.abs(a), p)
const pi = Math.PI
// Longitudinal stations in metres from the rotor axis. Each section
// defines its beam, keel, crown and the roundness of the corners. Form
// the boom in the same loft so the tail comes cleanly out of the cabin.
const fuselage = [
  [-4.372, 0.024, 1.216, 1.321, 0.94],
  [-4.301, 0.311, 1.123, 1.479, 0.9],
  [-4.125, 0.532, 1.044, 1.583, 0.83],
  [-3.867, 0.748, 0.982, 1.666, 0.77],
  [-3.53, 0.883, 0.94, 1.737, 0.73],
  [-3.376, 0.967, 0.893, 1.848, 0.64],
  [-3.158, 1.051, 0.844, 2.116, 0.628],
  [-2.851, 1.118, 0.762, 2.415, 0.642],
  [-2.486, 1.157, 0.701, 2.724, 0.594],
  [-2.209, 1.194, 0.666, 2.818, 0.536],
  [-1.833, 1.227, 0.63, 2.866, 0.519],
  [-1.367, 1.239, 0.615, 2.884, 0.491],
  [-0.864, 1.253, 0.601, 2.912, 0.493],
  [-0.191, 1.26, 0.594, 2.966, 0.487],
  [0.82, 1.247, 0.61, 2.977, 0.494],
  [1.377, 1.195, 0.658, 2.92, 0.51],
  [1.902, 1.052, 0.843, 2.853, 0.61],
  [2.408, 0.844, 1.054, 2.742, 0.74],
  [2.954, 0.658, 1.265, 2.707, 0.81],
  [3.514, 0.587, 1.401, 2.649, 0.794],
  [4.136, 0.491, 1.535, 2.621, 0.836],
  [5.754, 0.35, 1.775, 2.585, 0.798],
  [6.943, 0.237, 1.953, 2.543, 0.843],
  [7.716, 0.17, 2.144, 2.582, 0.9],
  [7.842, 0.024, 2.361, 2.485, 0.924],
]
function bodyPaint(side) {
  return new T.MeshStandardMaterial({
    roughness: 0.346,
    metalness: 0.104,
    map: canvas(3072, 1024, (g, w, h) => {
      g.scale(w / 13.8, h / 4.6)
      g.translate(4.6, 4.6)
      g.scale(1, -1)
      const line = (colour, width, points) => {
        g.beginPath()
        for (const p of points) g.lineTo(...p)
        if (width) {
          g.strokeStyle = colour
          g.lineWidth = width
          g.stroke()
        } else {
          g.closePath()
          g.fillStyle = colour
          g.fill()
        }
      }
      const title = (x, y, str, size, tint, weight = 800) => {
        g.save()
        g.translate(x, y)
        g.scale(-side * 0.001, -0.001)
        g.font = weight + ' ' + size + 'px Arial'
        g.textAlign = 'center'
        g.fillStyle = tint
        g.fillText(str, 0, 0)
        g.restore()
      }
      const white = '#f0f4ef',
        blue = '#192739',
        green = '#12858a'
      g.fillStyle = white
      g.fillRect(-4.6, 0, 14, 5)
      line(blue, 0, [
        [-4.6, 0.1],
        [-4.6, 1.909],
        [-3.481, 1.741],
        [-2.643, 0.955],
        [-1.127, 0.69],
        [1.396, 0.65],
        [2.757, 2.767],
        [6.723, 3],
        [7.691, 2.8],
        [6.236, 0.1],
      ])
      line(green, 0, [
        [-2.288, 3.46],
        [1.444, 3.46],
        [0.213, 1.165],
        [-2.006, 2.773],
      ])
      for (const [x, y, col] of [
        [-1.847, 1.36, green],
        [-0.276, 1.315, blue],
      ]) {
        line(col, 0, [
          [x, y],
          [x - 0.484, 0.801],
          [x + 0.484, 0.801],
        ])
      }
      for (const y of [0.928, 2.523])
        line('#4b697a', 0.012, [
          [-1.519, y],
          [1.442, y],
        ])
      for (const [x, w] of [
        [-2.863, 1.316],
        [-1.505, 1.86],
        [0.453, 0.98],
      ]) {
        g.strokeStyle = '#142f3b'
        g.lineWidth = 0.014
        g.beginPath()
        g.roundRect(x, 0.895, w, 1.745, 0.107)
        g.stroke()
        g.fillStyle = '#23353d'
        g.fillRect(x + w - 0.211, 1.26, 0.156, 0.045)
      }
      for (const n of [-1, 1]) {
        const d = n * 0.203
        line(n < 0 ? '#71b9af' : '#f7fbf8', 0, [
          [3.81 + d, 2.103],
          [3.942 + d, 1.978],
          [4.069 + d, 2.103],
          [3.942 + d, 2.235],
        ])
        line(n > 0 ? '#71b9af' : '#e8f3ed', 0, [
          [3.807, 2.102 + d],
          [3.942, 1.976 + d],
          [4.075, 2.102 + d],
          [3.942, 2.238 + d],
        ])
      }
      title(5.162, 2.163, 'Air Rescue', 201, white, 800)
      title(5.16, 1.977, 'B R I G H T O N', 115, white, 700)
      title(-0.304, 2.577, 'BR   01', 221, '#eef9f6')
      title(1.211, 1.19, 'RESCUE', 81, '#1d323d')
      for (const y of [1.546, 2.022, 2.411])
        for (let i = 0; i < 49; i++) {
          const z = 3.03 + i * 0.079
          g.fillStyle = '#dae2e780'
          g.fillRect(z, y, 0.008, 0.014)
        }
      for (const x of [-1.535, 0.473, 1.441, 1.656, 1.838, 2.09]) {
        g.fillStyle = '#46586a'
        for (let j = 0; j < 19; j++) g.fillRect(x, 0.917 + 0.085 * j, 0.011, 0.013)
      }
      for (let i = 0; i < 3; i++) {
        g.fillStyle = blue
        g.beginPath()
        g.roundRect(1.131 + i * 0.147, 2.363, 0.077, 0.368, 0.037)
        g.fill()
      }
    }),
  })
}
function loft(parent, rows, colour, textured = false) {
  const n = safe ? 12 : mobile ? 19 : 32
  for (const side of sides) {
    const pos = [],
      uv = [],
      idx = []
    for (let j = 0; j < rows.length; j++) {
      const [z, w, low, high, shape] = rows[j]
      for (let i = 0; i <= n; i++) {
        const a = pi * (i / n - 0.5)
        const x = side * w * signPower(Math.cos(a), shape),
          y = (low + high + (high - low) * signPower(Math.sin(a), shape)) * 0.5
        const k = pos.length / 3
        pos.push(x, y, z)
        uv.push((z + 4.6) / 13.8, y / 4.6)
        if (i < n && j < rows.length - 1) {
          const u = k + n + 1
          if (side > 0) idx.push(k, k + 1, u, k + 1, u + 1, u)
          else idx.push(k, u, k + 1, k + 1, u, u + 1)
        }
      }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    mesh(parent, geo, textured ? bodyPaint(side) : colour, 0, 0, 0)
  }
}
function beam(p, m, x, y, z, X, Y, Z, width = 0.06, profile = pole) {
  const v = new T.Vector3(X - x, Y - y, Z - z)
  const b = mesh(p, profile, m, (x + X) * 0.5, (y + Y) * 0.5, (z + Z) * 0.5, width, v.length(), width)
  b.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())
  return b
}
function strake(parent, colour, coords, thickness, dir = 0) {
  const face = new T.Shape()
  for (let i = 0; i < coords.length; i++) {
    const [x, y] = coords[i]
    if (i === 0) face.moveTo(x, y)
    else face.lineTo(x, y)
  }
  const geo = new T.ExtrudeGeometry(face, {
    depth: thickness,
    bevelThickness: 0.013,
    bevelSize: 0.014,
    bevelSegments: safe ? 1 : 3,
  })
  geo.translate(0, 0, -thickness / 2)
  // Map the outline onto the vertical or horizontal plane of the craft.
  if (dir === 1) geo.rotateY(-pi / 2)
  if (dir === 2) geo.rotateX(pi / 2)
  return mesh(parent, geo, colour, 0, 0, 0)
}
// Project each side window onto the curved body. A thin second surface
// outside the painted skin carries the rubber surround and specular glass.
function windshield(p, side, glass) {
  // The glazed arc follows the cross-section at each sample. This avoids
  // the body in front of the pilot poking through a flat windshield.
  const N = 23,
    M = 18
  const geo = new T.PlaneGeometry(1, 1, N, M)
  const pos = geo.attributes.position
  function at(u, v) {
    const z = -3.539 + v * 1.067 + (0.536 - 0.177 * v) * u * u
    let j = 1
    while (fuselage[j][0] < z) j++
    const l = fuselage[j - 1],
      r = fuselage[j],
      t = (z - l[0]) / (r[0] - l[0])
    const m = (k) => l[k] + t * (r[k] - l[k])
    const x = 0.016 + u * m(1) * (0.853 - 0.081 * v ** 6)
    const e = m(4)
    const y = (m(2) + m(3) + (m(3) - m(2)) * (1 - (x / m(1)) ** (2 / e)) ** (e * 0.5)) * 0.5
    return [side * x, y + 0.023, z - 0.023]
  }
  for (let j = 0; j <= M; j++)
    for (let i = 0; i <= N; i++) {
      pos.setXYZ(j * (N + 1) + i, ...at(side === 1 ? i / N : 1 - i / N, j / M))
    }
  geo.computeVertexNormals()
  mesh(p, geo, glass, 0, 0, 0)
  for (let i = 0; i < 12; i++) {
    const a = i / 12,
      b = a + 1 / 12
    for (const u of [0, 1]) beam(p, ink, ...at(u, a), ...at(u, b), u ? 0.045 : 0.034)
    for (const v of [0, 1]) beam(p, ink, ...at(a, v), ...at(b, v), 0.035)
  }
  const point = (u, v) => {
    const [x, y, z] = at(u, v)
    return [x, y + 0.036, z - 0.031]
  }
  beam(p, black, ...point(0.736, 0.05), ...point(0.342, 0.354), 0.024)
  beam(p, black, ...point(0.286, 0.152), ...point(0.389, 0.532), 0.039)
}
function windowPane(p, side, z0, z1, y0, y1, glass, slant = 0) {
  const w = z1 - z0,
    h = y1 - y0
  function xAt(z, y) {
    let j = 1
    while (j < fuselage.length - 1 && fuselage[j][0] < z) j++
    const l = fuselage[j - 1],
      r = fuselage[j],
      u = (z - l[0]) / (r[0] - l[0])
    const m = (i) => l[i] + u * (r[i] - l[i])
    const f = clamp(Math.abs((2 * (y - m(2))) / (m(3) - m(2)) - 1), 0, 0.996)
    return m(1) * (1 - f ** (2 / m(4))) ** (m(4) / 2)
  }
  for (let k = 0; k < 2; k++) {
    const geo = new T.PlaneGeometry(1, 1, 8, 10)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const v = pos.getY(i),
        u = -side * pos.getX(i)
      const y = y0 + h * 0.5 + v * (h - 0.085 * k)
      const shrink = (Math.max(0, Math.abs(v) - 0.285) / 0.215) ** 2
      const z = z0 + w * 0.5 + u * (w - 0.083 * k - 0.174 * shrink) + slant * v
      pos.setXYZ(i, side * (xAt(z, y) + 0.015 + 0.019 * k), y, z)
    }
    geo.computeVertexNormals()
    mesh(p, geo, k ? glass : ink, 0, 0, 0)
  }
}
function cockpit(p, glass) {
  for (const s of sides) {
    windowPane(p, s, -2.633, -1.754, 1.456, 2.451, glass, 0.215)
    windowPane(p, s, -1.329, -0.646, 1.497, 2.35, glass)
    windowPane(p, s, -0.546, 0.16, 1.497, 2.35, glass)
    windowPane(p, s, 0.68, 1.105, 1.722, 2.161, glass)
    windowPane(p, s, -2.83, -2.343, 1.057, 1.309, glass, 0.127)
    windshield(p, s, glass)
    beam(p, zinc, s * 1.243, 0.572, -1.55, s * 1.243, 0.572, 0.567, 0.07)
    for (const z of [-1.51, 0.511]) beam(p, iron, s * 0.918, 0.742, z, s * 1.237, 0.572, z, 0.054)
  }
}

function enginePods(p) {
  mesh(p, orb, teal, 0, 2.892, -0.365, 1.569, 0.976, 2.821)
  const intake = [
    [-1.039, 0.034, 2.903, 3.012, 0.87],
    [-0.755, 0.288, 2.724, 3.196, 0.68],
    [-0.43, 0.412, 2.698, 3.327, 0.596],
    [-0.109, 0.453, 2.667, 3.411, 0.599],
    [0.328, 0.471, 2.663, 3.386, 0.507],
    [0.749, 0.476, 2.621, 3.304, 0.632],
    [1.529, 0.451, 2.568, 3.154, 0.756],
    [1.843, 0.414, 2.581, 3.103, 0.8],
    [2.477, 0.321, 2.564, 3.011, 0.863],
    [2.822, 0.277, 2.579, 2.997, 0.897],
  ]
  for (const s of sides) {
    const pod = group(p, 0.581 * s)
    loft(pod, intake, ice)
    for (let j = 0; j < 3; j++) {
      const z = 0.464 + 0.311 * j
      mesh(pod, orb, iron, 0.391 * s, 3.052, z, 0.144, 0.314, 0.317)
      mesh(pod, orb, ink, 0.404 * s, 3.05, z, 0.149, 0.257, 0.245)
      for (let k = 0; k < 5; k++) box(pod, iron, 0.487 * s, 2.959 + 0.042 * k, z, 0.022, 0.013, 0.21)
    }
    for (let j = 0; j < 4; j++) {
      const z = 1.641 + 0.101 * j
      box(pod, iron, s * 0.404, 2.842, z, 0.024, 0.252, 0.051)
    }
    for (let k = 0; k <= 2; k++) {
      mesh(
        pod,
        pole,
        [iron, zinc, black][k],
        0,
        2.775 + 0.006 * k,
        2.874 + k * 0.178,
        [0.528, 0.507, 0.452][k],
        [0.517, 0.235, 0.138][k],
        [0.536, 0.506, 0.442][k],
      ).rotation.x = pi / 2 - 0.087
    }
    mesh(pod, orb, black, 0, 2.808, 3.061, 0.392, 0.363, 0.402)
    beam(p, iron, s * 0.212, 3.46, -0.462, s * 0.298, 3.754, -0.213, 0.023)
    beam(p, zinc, s * 1.101, 1.376, -2.289, s * 1.546, 1.263, -2.41, 0.052)
    mesh(p, orb, ice, s * 1.538, 1.323, -2.457, 0.182, 0.198, 0.332)
    mesh(p, orb, iron, s * 1.533, 1.319, -2.382, 0.168, 0.182, 0.241)
    mesh(p, orb, ice, 1.183 * s, 0.869, 1.371, 0.643, 0.384, 1.349)
    box(p, teal, 1.221 * s, 0.712, 1.415, 0.404, 0.078, 0.732)
    mesh(p, orb, black, s * 1.234, 0.727, 1.277, 0.299, 0.345, 0.532)
  }
  beam(p, ink, 0, 2.744, -2.164, 0, 3.151, -2.009, 0.044)
  box(p, ice, 0, 0.981, -3.796, 0.61, 0.244, 0.502)
  box(p, iron, 0, 0.827, -3.742, 0.493, 0.143, 0.475)
  mesh(p, orb, ice, 0, 0.732, -3.811, 0.538, 0.49, 0.506)
  mesh(p, pole, black, 0, 0.708, -3.994, 0.297, 0.208, 0.283).rotation.x = pi / 2
  mesh(p, orb, 0x406982, 0, 0.725, -4.098, 0.206, 0.2, 0.104)
  mesh(p, pole, iron, 0, 3.394, 0, 0.657, 0.371, 0.657)
  mesh(p, pole, zinc, 0, 3.621, 0, 0.347, 0.46, 0.347)
  mesh(p, pole, navy, 0, 3.663, 0, 0.378, 0.104, 0.378)
}
function tail(p) {
  strake(
    p,
    ice,
    [
      [6.642, 1.966],
      [8.413, 3.996],
      [8.927, 3.996],
      [8.611, 2.565],
      [8.063, 1.911],
      [7.145, 1.834],
    ],
    0.256,
    1,
  )
  strake(
    p,
    navy,
    [
      [6.67, 1.934],
      [7.495, 2.892],
      [7.66, 2.787],
      [7.196, 1.837],
    ],
    0.285,
    1,
  )
  for (const s of sides) {
    for (let j = 0; j < 3; j++) {
      const x = 0.144 * s,
        z = 7.858 + 0.142 * j
      box(p, [teal, zinc, navy][j], x, 3.19, z, 0.021, 0.252, 0.121).rotation.x = -0.596
    }
    const wing = strake(
      p,
      ice,
      [
        [0, 6.751],
        [s * 1.744, 7.076],
        [s * 1.76, 7.422],
        [0, 7.355],
      ],
      0.067,
      2,
    )
    wing.position.y = 2.224
    beam(p, navy, s * 1.758, 2.225, 7.306, s * 1.824, 2.375, 7.344, 0.094)
  }
  mesh(p, orb, ice, 0, 3.879, 8.527, 0.663, 0.431, 0.813)
  beam(p, zinc, -0.07, 3.87, 8.503, -0.463, 3.87, 8.503, 0.138)
  beam(p, ink, 0, 2.555, 5.378, 0, 2.898, 5.733, 0.036)
}
function wheel(p, nose) {
  const ty = new T.TorusGeometry(0.177, 0.074, 9, 26)
  for (const x of nose ? [-0.104, 0.104] : [0]) {
    mesh(p, ty, black, x, -0.568, 0).rotation.y = pi * 0.5
    for (const [r, w, m] of [
      [0.123, 0.168, zinc],
      [0.094, 0.186, iron],
      [0.05, 0.192, ice],
    ])
      mesh(p, pole, m, x, -0.568, 0, 2 * r, w, 2 * r).rotation.z = pi * 0.5
  }
  beam(p, zinc, 0, 0.03, 0.016, 0, -0.558, 0, 0.077)
  beam(p, iron, 0, 0.039, 0.006, 0, -0.203, -0.008, 0.138)
  beam(p, zinc, 0, -0.451, 0, nose ? 0 : -0.116, 0.054, 0.29, 0.046)
  if (!nose) beam(p, iron, 0, -0.561, 0, 0.126, -0.563, 0, 0.074)
}
function rotor(p, main) {
  const n = main ? 5 : 3
  mesh(p, pole, zinc, 0, 0, 0, main ? 0.642 : 0.234, main ? 0.263 : 0.135, main ? 0.642 : 0.234)
  if (main) {
    mesh(p, pole, navy, 0, 0.122, 0, 0.68, 0.146, 0.68)
    mesh(p, orb, teal, 0, 0.234, 0, 0.694, 0.247, 0.694)
  }
  for (let i = 0; i < n; i++) {
    const a = group(p)
    a.rotation.y = (tau * i) / n
    if (main) {
      mesh(a, pole, iron, 0.507, 0, 0, 0.128, 0.641, 0.128).rotation.z = pi * 0.5
      mesh(a, orb, zinc, 0.348, 0.03, 0.06, 0.177, 0.133, 0.136)
      beam(a, zinc, 0.177, -0.146, -0.12, 0.856, 0.008, -0.181, 0.044)
      strake(
        a,
        ink,
        [
          [0.701, -0.063],
          [1.317, -0.211],
          [5.814, -0.221],
          [6.029, -0.181],
          [6.044, 0.166],
          [5.703, 0.168],
          [1.421, 0.126],
          [0.663, 0.062],
        ],
        0.032,
        2,
      )
      box(a, zinc, 3.444, 0.019, -0.196, 4.672, 0.022, 0.026)
      box(a, amber, 5.921, 0.012, 0, 0.185, 0.044, 0.317)
      box(a, ice, 1.096, 0.018, 0, 0.176, 0.032, 0.189)
    } else {
      box(a, ice, 0.656, 0, 0, 1.18, 0.032, 0.135)
      for (const x of [0.69, 1.059]) box(a, safety, x, 0, 0, 0.101, 0.041, 0.137)
      box(a, amber, 1.232, 0, 0, 0.069, 0.039, 0.144)
    }
  }
}
const finish = new T.MeshStandardMaterial({
  vertexColors: true,
  metalness: 0.117,
  roughness: 0.417,
  side: T.DoubleSide,
})
function batch(rig) {
  const parts = []
  rig.updateMatrixWorld(true)
  rig.traverse((o) => {
    if (!o.isMesh || o.material.map || o.material.userData.separate) return
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    g.applyMatrix4(o.matrixWorld)
    g.deleteAttribute('uv')
    const n = g.attributes.position.count
    const colours = new Float32Array(n * 3)
    for (let j = 0; j < n; j++) o.material.color.toArray(colours, j * 3)
    g.setAttribute('color', new T.BufferAttribute(colours, 3))
    parts.push(g)
  })
  const keep = []
  rig.traverse((o) => {
    if (o.isMesh && (o.material.map || o.material.userData.separate)) keep.push(o)
  })
  rig.clear()
  for (const o of keep) rig.add(o)
  const baked = mergeGeometries(parts)
  for (const geo of parts) geo.dispose()
  return mesh(rig, baked, finish, 0, 0, 0)
}
function disc(parent, r) {
  const blur = new T.MeshBasicMaterial({
    map: canvas(512, 512, (g) => {
      g.translate(256, 256)
      for (let i = 0; i < 5; i++) {
        g.rotate(tau / 5)
        for (let j = 0; j < 26; j++) {
          g.beginPath()
          g.moveTo(24, 0)
          g.arc(253, 0, 0.7, 0, tau)
          g.lineWidth = 7
          g.strokeStyle = 'rgba(29, 44, 54, ' + (0.24 - j * 0.009) + ')'
          g.stroke()
          g.rotate(0.0132)
        }
      }
      g.beginPath()
      g.arc(0, 0, 249, 0, tau)
      g.lineWidth = 4
      g.strokeStyle = '#eee6b43c'
      g.stroke()
    }),
    transparent: true,
    opacity: 0.53,
    depthWrite: false,
    side: T.DoubleSide,
  })
  mesh(parent, new T.PlaneGeometry(2 * r, 2 * r), blur, 0, 0.049, 0, 1, 1, 1, false).rotation.x = -pi * 0.5
}
function build() {
  const root = new T.Group(),
    airframe = group(root),
    turntable = group(root),
    fin = group(root)
  const glass = new T.MeshStandardMaterial({
    color: 0x294153,
    roughness: 0.156,
    metalness: 0.31,
    side: T.DoubleSide,
  })
  glass.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    vec3 lineOfSight=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    float horizon=.084+.074*sin(lineOfSight.x*17.)+.049*sin(lineOfSight.z*31.);
    float glint=smoothstep(horizon,horizon+.047,lineOfSight.y);
    float fresnel=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
    vec3 mirrored=mix(vec3(.014,.028,.047),mix(vec3(.398,.474,.559),vec3(.049,.174,.289),smoothstep(.07,.9,lineOfSight.y)),glint);
    outgoingLight=mix(outgoingLight,mirrored,.38+.39*fresnel);
    #include <opaque_fragment>
  `,
    )
  }
  glass.userData.separate = true
  loft(airframe, fuselage, null, true)
  enginePods(airframe)
  cockpit(airframe, glass)
  tail(airframe)
  // Combine the independently curved windows into one shared draw.
  const windows = airframe.children.filter((m) => m.material === glass)
  const all = windows.map((m) => m.geometry)
  for (const m of windows) m.removeFromParent()
  mesh(airframe, mergeGeometries(all), glass, 0, 0, 0)
  batch(airframe)
  rotor(turntable, true)
  rotor(fin, false)
  batch(turntable)
  batch(fin)
  disc(turntable, 6.081)
  turntable.position.set(0, 3.855, 0)
  fin.position.set(-0.493, 3.875, 8.514)
  fin.rotation.z = pi / 2
  for (const x of [0, -1.232, 1.232]) {
    const strut = group(root)
    wheel(strut, !x)
    batch(strut)
    strut.position.set(x, 0.819, x ? 1.29 : -2.404)
  }
  const beacon = group(root)
  const luminous = (c) => new T.MeshBasicMaterial({ color: c })
  mesh(beacon, orb, luminous(0xff2639), 0, 4.113, 8.797, 0.156, 0.126, 0.153, false)
  mesh(beacon, orb, luminous(0xff483a), 0, 0.536, 0.103, 0.188, 0.128, 0.182, false)
  for (const s of sides)
    mesh(
      root,
      orb,
      luminous(s < 0 ? 0xff323e : 0x5afc87),
      s * 1.477,
      0.909,
      1.356,
      0.118,
      0.148,
      0.144,
      false,
    )
  return root
}
let prototype
const steady = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
export function rescueCraft() {
  const root = (prototype ??= build()).clone()
  root.name = 'Brighton Air Rescue'
  const [, main, fin, nose, left, right, beacon] = root.children
  root.fly = (spin, gear, time) => {
    main.rotation.y = spin
    fin.rotation.set(0, -spin * 4, pi / 2, 'ZXY')
    nose.rotation.x = -1.44 * (1 - gear)
    left.rotation.z = 1.408 * (gear - 1)
    right.rotation.z = 1.408 * (1 - gear)
    beacon.visible = steady?.matches || time % 1.04 < 0.159
  }
  return root
}
