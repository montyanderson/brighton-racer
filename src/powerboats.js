import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { boats } from '../worker/vehicles.mjs'
import { mobile } from './device.js'
import { damageModel } from './dynamics.js'

// Bow points to local -Z. Each station describes half-beam, sheer,
// waterline and keel. A separate sheer curve gives the foredeck its crown.
const materials = new Map()
const smooth = new RoundedBoxGeometry(1, 1, 1, 2, 0.196)
const bead = new T.SphereGeometry(0.5, 20, 13)
const axle = new T.CylinderGeometry(0.5, 0.5, 1, 16)
const hoop = new T.TorusGeometry(1, 0.094, 7, 34)
const normal = new T.Vector3(0, 1, 0)
const sides = [-1, 1]
const cache = new Map()
function surface(color, rough = 0.32, metal = 0.18, alpha = 1) {
  const key = [color, rough, metal, alpha].join()
  if (!materials.has(key))
    materials.set(
      key,
      new T.MeshStandardMaterial({
        color,
        roughness: rough,
        metalness: metal,
        side: T.DoubleSide,
        opacity: alpha,
        transparent: alpha < 1,
        depthWrite: alpha >= 1,
      }),
    )
  return materials.get(key)
}
const snow = surface(0xfff8e8),
  coal = surface(0x1a202c, 0.31),
  rubber = surface(0x171d24, 0.61),
  steel = surface(0xcfe4ed, 0.162, 0.88),
  silver = surface(0x87a0ad, 0.28, 0.67),
  navy = surface(0x142f40),
  mint = surface(0x80ddcb),
  tan = surface(0xd3a15f, 0.5),
  leather = surface(0xf5edd5, 0.57),
  wood = surface(0x854526, 0.246),
  black = surface(0x09181d),
  amber = surface(0xffaf18),
  linen = surface(0xd9cfc3),
  cherry = surface(0xb73226),
  life = surface(0xff6023)
const navGreen = new T.MeshBasicMaterial({ color: 0x00ff85 })
const navRed = new T.MeshBasicMaterial({ color: 0xff2540 })
const white = new T.MeshBasicMaterial({ color: 0xfff2ca })
const timbers = [0x9b4820, 0xb15826, 0xb75e29, 0xb65b21, 0xa55223, 0xb96526].map((n) =>
  surface(n, 0.267, 0.155),
)

function toolset() {
  const sections = new Map()
  function put(geo, m, x, y, z, w = 1, h = 1, d = 1, a = 0, b = 0, c = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone()
    g.deleteAttribute('uv')
    g.scale(w, h, d)
    if (a || b || c) g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(a, b, c, 'YXZ')))
    g.translate(x, y, z)
    if (!sections.has(m)) sections.set(m, [])
    sections.get(m).push(g)
  }
  const pad = (...a) => put(smooth, ...a)
  const ball = (...a) => put(bead, ...a)
  const disc = (m, x, y, z, d, l = 0.033, r = Math.PI / 2) => put(axle, m, x, y, z, d, l, d, r)
  const rod = (m, a, b, d) => {
    const mid = new T.Vector3(...a)
    const u = new T.Vector3(...b).sub(mid)
    const len = u.length()
    mid.addScaledVector(u, 0.5)
    const q = new T.Quaternion().setFromUnitVectors(normal, u.normalize())
    const g = axle.clone().scale(d, len, d).applyQuaternion(q)
    put(g, m, mid.x, mid.y, mid.z)
  }
  const ring = (m, x, y, z, d, a = 0) => put(hoop, m, x, y, z, d, d, d, a)
  // A continuous indexed ribbon with smooth normals along its length
  // and a crisp fold at each adjacent stripe.
  function ribbon(m, list, flip = false) {
    const verts = [],
      idx = []
    for (const [a, b] of list) {
      if (verts.length) {
        const i = verts.length / 3
        if (flip) idx.push(i - 2, i, i - 1, i - 1, i, i + 1)
        else idx.push(i - 2, i - 1, i, i - 1, i + 1, i)
      }
      verts.push(...a, ...b)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    put(g, m, 0, 0, 0)
  }
  function make() {
    const root = new T.Group()
    for (const [m, parts] of sections) {
      const geom = mergeGeometries(parts)
      const mesh = new T.Mesh(geom, m)
      mesh.castShadow = !m.transparent
      mesh.receiveShadow = true
      root.add(mesh)
    }
    return root
  }
  return { put, pad, ball, disc, rod, ring, ribbon, make }
}

function shell(k, jet, paint) {
  const { ribbon, rod } = k
  const rows = jet
    ? [
        [-1.535, 0.051, 0.448, 0.361],
        [-1.453, 0.284, 0.428, 0.185],
        [-1.134, 0.497, 0.417, -0.084],
        [-0.676, 0.594, 0.394, -0.21],
        [-0.248, 0.611, 0.342, -0.295],
        [0.292, 0.603, 0.241, -0.313],
        [0.874, 0.586, 0.231, -0.255],
        [1.277, 0.547, 0.213, -0.19],
        [1.476, 0.479, 0.177, -0.172],
      ]
    : [
        [-3.62, 0.038, 0.946, 0.899],
        [-3.51, 0.249, 0.86, 0.373],
        [-3.198, 0.549, 0.792, -0.133],
        [-2.63, 0.871, 0.716, -0.397],
        [-1.79, 1.116, 0.67, -0.566],
        [-0.828, 1.221, 0.619, -0.594],
        [0.074, 1.252, 0.574, -0.559],
        [1.53, 1.232, 0.493, -0.51],
        [2.45, 1.181, 0.458, -0.47],
        [3.21, 1.086, 0.442, -0.403],
        [3.463, 1.006, 0.43, -0.367],
      ]
  const n = mobile ? 34 : 67
  const wp = new T.CatmullRomCurve3(
    rows.map(([z, w, h]) => new T.Vector3(w, h, z)),
    false,
    'catmullrom',
    0.38,
  )
  const keel = new T.CatmullRomCurve3(
    rows.map(([z, , , y]) => new T.Vector3(0, y, z)),
    false,
    'catmullrom',
    0.38,
  )
  const stations = Array.from({ length: n + 1 }, (_, i) => {
    const { x: w, y: h, z } = wp.getPoint(i / n)
    const bottom = keel.getPoint(i / n).y
    return { z, w, h, bottom }
  })
  const stripes = jet
    ? [coal, coal, rubber, snow, paint, rubber, coal, paint, paint]
    : [navy, navy, snow, paint, snow, wood, steel, wood, tan]
  for (const side of sides) {
    const bands = stations.map(({ z, w, h, bottom }) => {
      const p = (r, y) => [side * w * r, bottom + (h - bottom) * y, z]
      return [
        p(0, 0),
        p(0.42, 0.102),
        p(0.844, 0.24),
        p(0.884, 0.325),
        p(0.924, 0.422),
        p(0.947, 0.49),
        p(0.996, 0.858),
        p(1, 0.912),
        p(0.982, 1),
        p(0.856, 1.008),
      ]
    })
    stripes.forEach((m, j) =>
      ribbon(
        m,
        bands.map((b) => [b[j], b[j + 1]]),
        side < 0,
      ),
    )
    for (const i of [0, n]) {
      const edge = bands[i]
      ribbon(
        i === 0 ? paint : jet ? coal : wood,
        edge.map((p) => [[0, p[1], p[2]], p]),
        side > 0 === (i === 0),
      )
    }
    // Strakes sit proud of the chine.
    const step = mobile ? 4 : 2
    for (let i = step + 3; i <= n; i += step)
      rod(jet ? coal : snow, bands[i - step][2], bands[i][2], jet ? 0.025 : 0.031)
  }
  const top = ({ w, h, z }, u) => [w * u, h + (0.862 - Math.abs(u)) * (jet ? 0.059 : 0.074), z]
  if (jet) {
    for (const side of sides)
      ribbon(
        paint,
        stations.map((b) => [top(b, 0), top(b, side * 0.862)]),
        side > 0,
      )
  } else {
    // Mirrored varnished planks and narrow caulk seams. Stop the inner
    // boards at the cockpit combing, leaving the footwell below deck.
    for (let i = -10; i <= 10; i++) {
      const active = Math.abs(i) < 8 ? stations.filter((b) => b.z < -0.533 || b.z > 1.612) : stations
      for (const portion of Math.abs(i) < 8
        ? [active.filter((b) => b.z < 0), active.filter((b) => b.z > 0)]
        : [active]) {
        ribbon(
          timbers[Math.abs(i) % 6],
          portion.map((b) => [top(b, (i - 0.49) * 0.082), top(b, (i + 0.49) * 0.082)]),
          true,
        )
        ribbon(
          leather,
          portion.map((b) => [top(b, (i + 0.472) * 0.082), top(b, (i + 0.516) * 0.082)]),
          true,
        )
      }
    }
  }
}
function jetSki(k, paint, glass) {
  const { pad, ball, disc, ring, rod, ribbon } = k
  // Recessed standing pads and a rising, stitched two-person saddle.
  pad(rubber, 0, 0.235, 0.606, 1.004, 0.074, 1.746)
  pad(black, 0, 0.259, 1.352, 0.923, 0.054, 0.299)
  ball(paint, 0, 0.391, 0.341, 0.676, 0.565, 1.742)
  ball(coal, 0, 0.56, 0.399, 0.582, 0.205, 1.373)
  ball(rubber, 0, 0.614, 0.708, 0.533, 0.155, 0.765)
  pad(coal, 0, 0.64, 0.708, 0.466, 0.092, 0.493, -0.106)
  for (let j = 0; j < 7; j++) pad(rubber, 0, 0.683 + j * 0.003, 0.51 + j * 0.056, 0.411, 0.025, 0.018)
  ball(paint, 0, 0.473, -0.799, 1.132, 0.483, 1.339)
  ball(coal, 0, 0.553, -0.873, 0.78, 0.321, 1.081)
  pad(glass, 0, 0.725, -0.809, 0.554, 0.114, 0.52, -0.34)
  pad(black, 0, 0.759, -0.576, 0.497, 0.155, 0.183, -0.341)
  pad(white, 0, 0.793, -0.486, 0.246, 0.055, 0.01, -0.341)
  rod(steel, [0, 0.473, -0.465], [0, 0.94, -0.258], 0.111)
  pad(black, 0, 0.905, -0.285, 0.292, 0.141, 0.138)
  pad(paint, 0, 0.93, -0.309, 0.284, 0.083, 0.14)
  for (const s of sides) {
    pad(rubber, 0.411 * s, 0.31, 0.343, 0.181, 0.067, 1.534)
    for (let i = 0; i < 10; i++) pad(coal, 0.41 * s, 0.347, -0.064 + 0.113 * i, 0.174, 0.021, 0.084)
    ball(paint, s * 0.561, 0.327, -0.323, 0.194, 0.191, 1.206, -0.133)
    ball(black, s * 0.482, 0.569, -0.728, 0.125, 0.135, 0.625, -0.105)
    pad(white, s * 0.309, 0.535, -1.276, 0.219, 0.046, 0.075, -0.11, s * -0.516)
    pad(amber, s * 0.523, 0.478, -0.808, 0.083, 0.033, 0.133, -0.266, s * -0.188)
    rod(coal, [s * 0.42, 0.59, -0.712], [s * 0.584, 0.686, -0.532], 0.037)
    pad(coal, s * 0.576, 0.683, -0.541, 0.203, 0.086, 0.11, 0, 0.303 * s)
    pad(steel, s * 0.576, 0.688, -0.484, 0.168, 0.068, 0.016, 0, 0.303 * s)
    rod(steel, [0, 0.918, -0.277], [s * 0.334, 0.924, -0.187], 0.046)
    rod(rubber, [s * 0.251, 0.928, -0.215], [s * 0.414, 0.93, -0.163], 0.062)
    rod(s > 0 ? navGreen : navRed, [s * 0.41, 0.928, -0.164], [s * 0.429, 0.93, -0.156], 0.065)
    rod(steel, [s * 0.236, 0.903, -0.24], [s * 0.353, 0.874, -0.229], 0.016)
    rod(coal, [s * 0.216, 0.537, 0.917], [s * 0.224, 0.607, 1.048], 0.042)
    rod(coal, [s * 0.224, 0.607, 1.048], [0, 0.571, 1.094], 0.043)
    ribbon(
      snow,
      [
        [
          [s * 0.44, 0.395, -1.124],
          [s * 0.433, 0.424, -1.124],
        ],
        [
          [s * 0.57, 0.436, -0.705],
          [s * 0.575, 0.468, -0.705],
        ],
        [
          [s * 0.602, 0.388, -0.477],
          [s * 0.596, 0.427, -0.477],
        ],
        [
          [s * 0.587, 0.313, -0.203],
          [s * 0.586, 0.318, -0.203],
        ],
      ],
      s < 0,
    )
    pad(coal, s * 0.401, 0.166, 1.405, 0.2, 0.081, 0.124)
    disc(navRed, s * 0.384, 0.185, 1.475, 0.063)
  }
  disc(steel, 0, 0.02, 1.43, 0.27, 0.124)
  disc(coal, 0, 0.02, 1.512, 0.219, 0.129)
  disc(black, 0, 0.02, 1.576, 0.18)
  ring(silver, 0, 0.02, 1.58, 0.103)
}
function classic(k, paint, glass) {
  const { pad, ball, rod, ring, disc, ribbon } = k
  pad(navy, 0, 0.331, 0.423, 1.858, 0.149, 2.682)
  pad(wood, 0, 0.545, -0.629, 1.899, 0.312, 0.321)
  pad(wood, 0, 0.428, 1.608, 1.92, 0.297, 0.337)
  // A low split windscreen, curved in plan and raked towards the bow.
  for (const s of sides) {
    const shield = []
    for (let i = 0; i <= 12; i++) {
      const u = i / 12
      const xx = 1.017 * s * Math.sin(u * 1.534)
      const low = [xx, 0.653 - 0.042 * u, -0.864 + 0.846 * (1 - Math.cos(1.51 * u))]
      const high = [xx * 0.976, 0.994 - 0.138 * u ** 4, -0.656 + 0.899 * (1 - Math.cos(1.51 * u))]
      if (i) {
        rod(steel, shield[i - 1][0], low, 0.041)
        rod(steel, shield[i - 1][1], high, 0.026)
      }
      shield.push([low, high])
    }
    ribbon(glass, shield, s === 1)
    rod(steel, ...shield.at(-1), 0.037)
    rod(steel, shield.at(-1)[1], [s * 1.034, 0.563, 0.675], 0.031)
    ribbon(
      glass,
      [
        shield.at(-1),
        [
          [s * 1.034, 0.555, 0.679],
          [s * 1.034, 0.563, 0.675],
        ],
      ],
      s === 1,
    )
    // Individual seats with piping and pleated backs.
    const x = s * 0.453
    pad(leather, x, 0.492, 0.248, 0.784, 0.231, 0.741)
    pad(leather, x, 0.674, 0.591, 0.793, 0.527, 0.212, 0.125)
    pad(mint, x, 0.67, 0.484, 0.619, 0.399, 0.057, 0.125)
    for (let j = -3; j <= 3; j++) pad(leather, x + j * 0.08, 0.661, 0.454, 0.012, 0.372, 0.023, 0.125)
    for (const side of sides) pad(leather, x + side * 0.352, 0.597, 0.224, 0.083, 0.164, 0.682)
    pad(wood, s * 0.864, 0.49, 0.452, 0.148, 0.23, 2.272)
    pad(leather, s * 0.818, 0.597, 0.39, 0.098, 0.058, 2.245, -0.062)
    pad(silver, s * 0.896, 0.549, 1.745, 0.128, 0.043, 0.44, -0.026)
    for (let i = 0; i < 7; i++) pad(black, s * 0.894, 0.593, 1.604 + i * 0.048, 0.103, 0.018, 0.025, -0.062)
    rod(steel, [s * 0.82, 0.737, -1.705], [s * 0.583, 0.813, -2.59], 0.038)
    rod(steel, [s * 0.659, 0.786, -2.296], [s * 0.677, 0.916, -2.287], 0.035)
    rod(steel, [s * 0.649, 0.918, -2.292], [s * 0.826, 0.873, -1.686], 0.035)
    rod(steel, [s * 0.826, 0.873, -1.686], [s * 0.82, 0.711, -1.71], 0.036)
    // Sunpad, grab rail, mooring bollards, exhausts and water-level trim tabs.
    pad(paint, s * 0.973, 0.543, 2.497, 0.155, 0.052, 1.197, -0.069)
    pad(steel, s * 0.914, 0.578, 1.956, 0.096, 0.082, 0.088)
    pad(steel, s * 0.887, 0.52, 3.016, 0.088, 0.104, 0.078)
    rod(steel, [s * 0.914, 0.623, 1.965], [s * 0.887, 0.566, 3.016], 0.039)
    pad(steel, s * 0.897, 0.494, 3.194, 0.135, 0.063, 0.112)
    rod(steel, [s * 0.897, 0.537, 3.084], [s * 0.897, 0.537, 3.307], 0.041)
    disc(steel, s * 0.653, 0.121, 3.453, 0.191, 0.131)
    disc(black, s * 0.653, 0.121, 3.533, 0.14)
    ring(steel, s * 0.653, 0.121, 3.554, 0.084)
    pad(silver, s * 0.682, -0.063, 3.488, 0.423, 0.053, 0.27)
    disc(navRed, 0.86 * s, 0.289, 3.467, 0.091)
    pad(steel, s * 0.795, 0.753, -1.913, 0.13, 0.113, 0.233)
    pad(s > 0 ? navGreen : navRed, s * 0.795, 0.789, -1.962, 0.127, 0.067, 0.158)
  }
  rod(steel, [0, 0.693, -0.863], [0, 0.995, -0.654], 0.031)
  pad(navy, 0, 0.69, -0.501, 1.756, 0.202, 0.122, -0.182)
  for (const [x, d] of [
    [-0.533, 0.066],
    [-0.41, 0.063],
    [-0.261, 0.092],
    [0.253, 0.085],
    [0.403, 0.135],
    [0.581, 0.119],
    [0.718, 0.063],
  ]) {
    disc(steel, x, 0.703, -0.427, d)
    disc(black, x, 0.703, -0.405, d * 0.82, 0.021)
    pad(snow, x + 0.008, 0.707, -0.387, 0.008, d * 0.593, 0.012, 0, 0, -1.05)
  }
  rod(steel, [0.453, 0.679, -0.441], [0.453, 0.841, -0.177], 0.087)
  ring(wood, 0.453, 0.831, -0.164, 0.188, -0.58)
  for (const a of [-1.41, 1.41, Math.PI]) {
    rod(
      steel,
      [0.453, 0.831, -0.164],
      [0.453 + Math.sin(a) * 0.174, 0.831 + Math.cos(a) * 0.152, -0.164 - Math.cos(a) * 0.093],
      0.027,
    )
  }
  disc(silver, 0.453, 0.831, -0.158, 0.078, 0.036, Math.PI * 0.5 - 0.58)
  rod(steel, [0, 0.422, -0.101], [0, 0.706, -0.124], 0.03)
  ball(wood, 0, 0.715, -0.125, 0.082, 0.079, 0.093)
  pad(wood, 0, 0.468, 1.553, 1.847, 0.189, 0.441, -0.07)
  pad(mint, 0, 0.464, 1.131, 1.621, 0.166, 0.57)
  pad(leather, 0, 0.667, 1.408, 1.709, 0.438, 0.191, 0.16)
  for (let j = -6; j <= 6; j++) {
    const x = 0.124 * j
    pad(j === 0 ? mint : leather, x, 0.576, 2.412, 0.124, 0.127, 1.405, -0.063)
    pad(mint, x, 0.681, 1.316, 0.104, 0.266, 0.037, 0.14)
  }
  pad(wood, 0, 0.011, 3.532, 0.821, 0.068, 0.201)
  for (let i = -3; i <= 3; i++) pad(tan, 0.096 * i, 0.049, 3.528, 0.084, 0.018, 0.213)
  // Water-ski pennant and central bow navigation lamp.
  rod(steel, [0, 0.468, 3.096], [0, 1.24, 3.311], 0.029)
  ball(white, 0, 1.24, 3.313, 0.061, 0.081, 0.062)
  for (let i = 0; i < 3; i++) {
    const y = 1.198 - i * 0.064
    ribbon(i === 1 ? snow : cherry, [
      [
        [0.004, y, 3.303],
        [0.004, y - 0.064, 3.29],
      ],
      [
        [0.029, y - 0.015, 3.531],
        [0.029, y - 0.08, 3.531],
      ],
      [
        [0, y - 0.005, 3.694],
        [0, y - 0.069, 3.694],
      ],
    ])
  }
  pad(steel, 0, 0.861, -3.034, 0.167, 0.126, 0.265)
  ball(white, 0, 0.919, -3.082, 0.134, 0.074, 0.137)
}
function helm(k, spec, color) {
  const { pad, ball, rod } = k
  const [x, y, z] = spec.seat
  pad(life, x, y + 0.201, z, 0.382, 0.453, 0.286, -0.069)
  for (const off of [0.12, 0.263]) pad(coal, x, y + off, z, 0.384, 0.04, 0.298)
  ball(coal, x, y + 0.555, z, 0.274, 0.31, 0.271)
  ball(color, x, y + 0.614, z, 0.287, 0.217, 0.292)
  pad(black, x, y + 0.562, z - 0.105, 0.254, 0.11, 0.107)
  for (const s of sides) {
    rod(navy, [x + s * 0.17, y + 0.375, z], [x + s * 0.196, y + 0.199, z - 0.154], 0.114)
    rod(navy, [x + s * 0.196, y + 0.199, z - 0.154], [x + s * 0.172, y + 0.244, z - 0.43], 0.102)
    rod(coal, [x + s * 0.087, y + 0.047, z], [x + s * 0.208, y - 0.108, z - 0.287], 0.157)
    rod(coal, [x + s * 0.208, y - 0.108, z - 0.287], [x + s * 0.235, y - 0.333, z - 0.232], 0.122)
  }
}
function blueprint(kind, other) {
  const key = kind * 10 + other
  if (cache.has(key)) return cache.get(key)
  const spec = boats[kind]
  const paint = surface(
    [spec.jet ? 0xffb30a : 0x119495, 0xe74344, 0x146fd1, 0x56bea3][other % 4],
    0.197,
    0.453,
  )
  const glass = surface(0x1a4153, 0.154, 0.521, spec.jet ? 0.877 : 0.54)
  const k = toolset()
  shell(k, spec.jet, paint)
  if (spec.jet) jetSki(k, paint, glass)
  else classic(k, paint, glass)
  if (other) helm(k, spec, paint)
  const root = k.make()
  root.userData = { spec, type: spec.jet ? 'jet-ski' : 'speedboat', i: kind }
  const data = { root, paint, glass }
  cache.set(key, data)
  return data
}
export function watercraft(kind, other = 0) {
  const { root, paint, glass } = blueprint(kind, other)
  const spec = boats[kind]
  const model = root.clone()
  model.userData = root.userData
  if (other) return model
  const skin = new T.Group()
  skin.add(model)
  skin.userData = root.userData
  const { wear, strike } = damageModel(false, spec)
  // The hull and deck share immutable geometry. Return them to the
  // boathouse without disposing the materials used by other players.
  return {
    root: skin,
    body: model,
    shadowMesh: new T.Group(),
    spec,
    wheels: [],
    bags: [],
    paint,
    glass,
    wear,
    deform: strike,
    dispose() {
      skin.removeFromParent()
    },
  }
}
