import * as T from 'three'
import { batch, beam, loft, strake } from './aircraftKit.js'
import { box, canvas, group, mesh, orb, pole, tau } from './art.js'
import { mobile, safe } from './device.js'

// Kestrel 07, a high-wing Channel racer. Metres, propeller towards -Z.
// At rest the datum passes through both floats, just below the spray rails.
const snow = 0xfff6de,
  gold = 0xffb319,
  orange = 0xf24716,
  navy = 0x122b40,
  dark = 0x17232d,
  steel = 0xaebbc3,
  soot = 0x263946
const sides = [-1, 1],
  pi = Math.PI
const sections = [
  [-3.16, 0.43, 1.56, 2.53, 0.99],
  [-2.91, 0.65, 1.38, 2.71, 0.98],
  [-2.04, 0.665, 1.382, 2.679, 0.93],
  [-1.95, 0.618, 1.427, 2.633, 0.86],
  [-1.68, 0.661, 1.339, 2.634, 0.69],
  [-1.51, 0.716, 1.29, 2.69, 0.61],
  [-0.97, 0.781, 1.263, 3.281, 0.56],
  [-0.713, 0.806, 1.26, 3.395, 0.49],
  [0.84, 0.792, 1.291, 3.359, 0.49],
  [1.49, 0.726, 1.367, 3.241, 0.56],
  [1.875, 0.641, 1.47, 3.156, 0.646],
  [2.27, 0.566, 1.587, 3.015, 0.782],
  [3.2, 0.434, 1.77, 2.87, 0.81],
  [4.625, 0.243, 2.033, 2.665, 0.834],
  [5.471, 0.146, 2.109, 2.579, 0.946],
  [5.9, 0.046, 2.191, 2.426, 1],
  [5.96, 0.006, 2.27, 2.336, 1],
]
function paint(side) {
  const map = canvas(1536, 512, (g, w, h) => {
    g.scale(w / 13.8, h / 4.6)
    g.translate(4.6, 4.6)
    g.scale(1, -1)
    function poly(color, points, width) {
      g.beginPath()
      for (const p of points) g.lineTo(...p)
      if (width) {
        g.lineWidth = width
        g.strokeStyle = color
        g.stroke()
      } else {
        g.fillStyle = color
        g.fill()
      }
    }
    g.fillStyle = '#ffb319'
    g.fillRect(-4, 0, 13, 4.6)
    poly('#fff6de', [
      [-2.03, 3.8],
      [6, 3.8],
      [6, 2.41],
      [0, 1.89],
      [-2.03, 1.94],
    ])
    poly('#152d42', [
      [-3.7, 0],
      [6.2, 0],
      [6.2, 2.42],
      [0.2, 1.647],
      [-1.88, 1.745],
      [-3.7, 1.53],
    ])
    poly('#f24716', [
      [-3.7, 1.7],
      [-1.36, 1.92],
      [0.28, 1.851],
      [5.34, 2.4],
      [0.28, 1.698],
      [-1.47, 1.8],
    ])
    poly('#122b40', [
      [-3.4, 2.59],
      [-1.08, 2.535],
      [-0.82, 3.27],
      [1.66, 3.25],
      [2.253, 2.88],
      [2.32, 4.15],
      [-3.5, 4.15],
    ])
    for (const x of [-2.05, -1.88, -1.529, 0.33, 1.44, 2.41, 3.61, 4.67]) {
      poly(
        '#42221365',
        [
          [x, 1],
          [x, 3.53],
        ],
        0.011,
      )
      for (let i = 0; i < 25; i++) {
        g.fillStyle = '#42221376'
        g.fillRect(x + 0.014, 1.2 + 0.084 * i, 0.018, 0.016)
      }
    }
    for (const x of [-1.46, 0.36]) {
      g.lineWidth = 0.014
      g.strokeStyle = '#183246a1'
      g.beginPath()
      g.roundRect(x, 1.446, x > 0 ? 1.05 : 1.731, 1.779, 0.108)
      g.stroke()
      g.fillStyle = '#233645'
      g.fillRect(x + (x > 0 ? 0.76 : 1.44), 2.02, 0.179, 0.048)
      g.fillStyle = '#fff'
      g.fillRect(x + (x > 0 ? 0.76 : 1.44), 2.05, 0.162, 0.012)
    }
    const sheen = g.createLinearGradient(0, 2.065, 0.313, 3.22)
    for (const [i, col] of [
      [0, '#101f2f'],
      [0.45, '#294356'],
      [0.49, '#426a7e'],
      [0.83, '#21384a'],
      [1, '#0d1825'],
    ])
      sheen.addColorStop(i, col)
    for (const [a, b, base, cap, taper] of [
      [-1.615, -0.873, 2.63, 3.236, 0.025],
      [-0.788, 0.21, 2.227, 3.127, 0],
      [0.443, 1.314, 2.227, 3.088, 0.03],
      [1.558, 2.159, 2.32, 2.934, 0.212],
    ]) {
      g.beginPath()
      g.moveTo(a + 0.077, base)
      g.lineTo(b - 0.083, base)
      g.quadraticCurveTo(b, base, b, base + 0.081)
      g.lineTo(b - taper, cap - 0.068)
      g.quadraticCurveTo(b - taper, cap, b - 0.093 - taper, cap)
      g.lineTo(a + 0.063, cap)
      g.quadraticCurveTo(a, cap, a, cap - 0.096)
      g.lineTo(a, base + 0.089)
      g.quadraticCurveTo(a, base, a + 0.077, base)
      g.strokeStyle = '#1b2630'
      g.lineWidth = 0.055
      g.stroke()
      g.fillStyle = sheen
      g.fill()
      g.save()
      g.clip()
      poly('#bcfaff34', [
        [a + 0.12, base],
        [a + 0.24, base],
        [a + 0.63, cap],
        [a + 0.53, cap],
      ])
      g.restore()
    }
    g.save()
    g.translate(3.23, 2.54)
    g.rotate(-0.018)
    g.scale(-side, -1)
    g.fillStyle = '#132f44'
    g.textAlign = 'center'
    g.font = '900 0.315px Arial'
    g.fillText('BR–07', 0, 0.087, 1.27)
    g.restore()
    for (let i = 0; i < 8; i++) {
      g.fillStyle = '#55220f'
      g.fillRect(-2.291 + i * 0.032, 1.938, 0.019, 0.241)
    }
  })
  return new T.MeshStandardMaterial({ map, roughness: 0.31, metalness: 0.18 })
}

// Tapered, slightly dihedral wing. Vary thickness along a cambered
// airfoil instead of making a flat box with a square leading edge.
function aerofoil(rig, side) {
  const n = safe ? 14 : mobile ? 20 : 30
  const rows = [
    0.038, 0.733, 1.21, 1.552, 2.319, 3.19, 3.97, 4.746, 5.22, 5.469, 5.81, 6.191, 6.38, 6.53, 6.647, 6.731,
    6.76,
  ]
  const pos = [],
    idx = [],
    uv = []
  for (const x of rows) {
    const t = x / 6.76,
      tip = Math.max(0, (x - 6.23) / 0.53)
    const fade = Math.sqrt(Math.max(0.0001, 1 - tip * tip))
    const chord = (2.127 - 0.37 * t) * fade
    for (let k = 0; k <= n; k++) {
      const a = (tau * k) / n,
        u = (1 - Math.cos(a)) * 0.5
      const h = 0.189 * Math.sin(a) * (1.18 - 0.74 * u) * fade * (1 - 0.39 * t)
      const y = 3.354 + 0.304 * t + 0.086 * tip + 0.157 * u * (1 - u) + h
      const z = -0.163 + 0.218 * t + chord * (u - 0.5)
      const j = pos.length / 3
      pos.push(x * side, y, z)
      uv.push(t, 1 - u)
      if (x !== rows.at(-1) && k < n) {
        const b = j + n + 1
        if (side === 1) idx.push(j, j + 1, b, b, j + 1, b + 1)
        else idx.push(j, b, j + 1, b, b + 1, j + 1)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  const map = canvas(1024, 320, (g, w, h) => {
    g.scale(w / 1024, h / 320)
    g.fillStyle = '#ffb319'
    g.fillRect(0, 0, 1024, 320)
    g.fillStyle = '#ffca34'
    g.fillRect(0, 13, 1024, 39)
    g.fillStyle = '#f68b16'
    g.fillRect(0, 245, 1024, 75)
    for (const [x, col] of [
      [698, '#132e43'],
      [719, '#fff7e2'],
      [785, '#f24716'],
      [837, '#fff7e2'],
      [850, '#132e43'],
      [966, '#ffb319'],
    ]) {
      g.fillStyle = col
      g.fillRect(x, 0, 1024 - x, 320)
    }
    g.fillStyle = '#10283d'
    g.fillRect(159, 235, 793, 4)
    g.fillRect(501, 237, 3, 83)
    g.fillRect(159, 237, 3, 83)
    g.fillStyle = '#f9fbff87'
    g.fillRect(159, 239, 793, 2)
    for (let i = 0; i < 12; i++) {
      g.fillStyle = '#4c241527'
      g.fillRect(134 + 71 * i, 0, 1.6, 320)
      for (let j = 0; j < 19; j++) {
        g.fillStyle = '#18223169'
        g.fillRect(131 + 71 * i, 12 + 16 * j, 1.82, 1.62)
      }
    }
    g.translate(439, 132)
    g.scale(side, 1)
    g.fillStyle = '#162d40'
    g.textAlign = 'center'
    g.font = 'italic 1000 153px Arial'
    g.fillText(side < 0 ? 'BR–07' : '07', 0, 53, 412)
  })
  mesh(
    rig,
    geo,
    new T.MeshStandardMaterial({ map, metalness: 0.122, roughness: 0.413, side: T.DoubleSide }),
    0,
    0,
    0,
  )
}

function pontoon(body, s) {
  const f = group(body, s * 1.302, 0, 0)
  loft(
    f,
    [
      [-4.22, 0.019, 0.437, 0.483, 1],
      [-4.06, 0.134, 0.171, 0.528, 0.74],
      [-3.61, 0.271, -0.02, 0.579, 0.708],
      [-3.14, 0.368, -0.171, 0.615, 0.651],
      [-2.35, 0.418, -0.282, 0.641, 0.62],
      [-0.51, 0.436, -0.309, 0.654, 0.611],
      [0.113, 0.423, -0.316, 0.631, 0.59],
      [0.133, 0.418, -0.162, 0.631, 0.591],
      [1.81, 0.356, -0.057, 0.579, 0.61],
      [2.77, 0.226, 0.091, 0.462, 0.64],
      [3.188, 0.149, 0.185, 0.407, 0.65],
      [3.23, 0.007, 0.28, 0.301, 1],
    ],
    snow,
  )
  for (const side of sides) {
    const rails = [
      [-4.123, 0.41, 0.09],
      [-3.602, 0.339, 0.281],
      [-3.012, 0.239, 0.396],
      [-2.31, 0.189, 0.417],
      [0.232, 0.14, 0.432],
      [1.81, 0.211, 0.349],
      [3.103, 0.282, 0.171],
    ]
    for (let i = 1; i < rails.length; i++) {
      const [z, y, x] = rails[i - 1],
        [Z, Y, X] = rails[i]
      beam(f, navy, x * side, y, z, X * side, Y, Z, 0.072)
      beam(f, orange, x * side, y + 0.089, z, X * side, Y + 0.089, Z, 0.044)
    }
  }
  box(f, soot, 0, 0.633, -0.672, 0.45, 0.052, 2.62)
  for (let i = 0; i < 10; i++) box(f, steel, 0, 0.667, -1.777 + i * 0.253, 0.417, 0.012, 0.027)
  for (const z of [-2.691, 1.51, 2.15])
    mesh(f, pole, navy, 0, 0.631 - Math.max(z, 0) * 0.045, z, 0.175, 0.044, 0.175)
  box(f, gold, 0, 0.372, 3.14, 0.212, 0.083, 0.148)
  box(f, dark, 0, 0.016, 3.19, 0.048, 0.677, 0.213).rotation.x = -0.31
  for (const z of [-1.54, 0.88]) {
    beam(body, soot, s * 1.294, 0.584, z, s * 0.514, 1.481, z * 0.79, 0.128)
    beam(body, steel, s * 1.31, 0.611, z, s * 0.533, 1.48, z * 0.79, 0.063)
    beam(body, soot, s * 1.27, 0.41, z, 0, 0.41, z, 0.106)
    beam(body, steel, s * 1.29, 0.624, z, s * 0.559, 1.417, -z * 0.751, 0.025)
  }
  for (const z of [-0.82, 0.411]) beam(body, snow, 0.63 * s, 1.581, 0.073, 4.311 * s, 3.49, z, 0.113)
  beam(body, navy, 2.742 * s, 2.64, -0.4, 2.746 * s, 3.423, -0.49, 0.049)
  beam(body, steel, 0.826 * s, 1.333, 0.47, 0.941 * s, 1.045, 0.6, 0.061)
  box(body, dark, 0.997 * s, 1.071, 0.126, 0.221, 0.08, 1.047)
}

function stabiliser(body) {
  for (const s of sides) {
    const root = group(body, 0, 2.428, 0)
    strake(
      root,
      gold,
      [
        [0, 4.109],
        [s * 1.76, 4.449],
        [s * 2.24, 4.659],
        [s * 2.37, 4.897],
        [s * 2.36, 5.184],
        [s * 2.18, 5.347],
        [0, 5.421],
      ],
      0.097,
      2,
    )
    box(root, navy, s, 0, 5.045, 1.979, 0.109, 0.027)
    beam(body, steel, s * 0.201, 2.143, 4.88, s * 1.74, 2.411, 4.873, 0.048)
    beam(body, dark, s * 1.71, 2.474, 4.847, s * 0.032, 3.719, 5.238, 0.025)
    box(root, orange, s * 1.783, 0, 4.993, 0.271, 0.13, 0.697)
  }
  strake(
    body,
    navy,
    [
      [3.432, 2.634],
      [4.293, 2.985],
      [4.931, 4.217],
      [5.121, 4.303],
      [5.674, 4.303],
      [5.844, 4.207],
      [5.971, 2.261],
      [5.318, 2.26],
    ],
    0.132,
    1,
  )
  strake(
    body,
    orange,
    [
      [4.935, 4.204],
      [5.113, 4.341],
      [5.73, 4.324],
      [5.885, 4.169],
      [5.88, 3.927],
      [4.794, 3.927],
    ],
    0.159,
    1,
  )
  strake(
    body,
    snow,
    [
      [4.83, 3.87],
      [5.836, 3.87],
      [5.836, 3.782],
      [4.775, 3.782],
    ],
    0.163,
    1,
  )
  for (const s of sides) {
    // Inlaid race numerals, readable from both sides of the tail.
    const fin = group(body, 0.081 * s, 3.25, 5.262)
    fin.rotation.y = (s * pi) / 2
    for (const x of [-0.312, -0.086]) box(fin, snow, x, 0, 0, 0.06, 0.471, 0.012)
    box(fin, snow, 0.215, 0, 0, 0.067, 0.486, 0.012).rotation.z = -0.394
    for (const y of [-0.224, 0.224]) box(fin, snow, -0.198, y, 0, 0.286, 0.062, 0.012)
    box(fin, snow, 0.18, 0.224, 0, 0.291, 0.067, 0.012)
  }
}
function build() {
  const root = new T.Group(),
    body = group(root),
    prop = group(root),
    elevator = group(root)
  loft(body, sections, paint)
  stabiliser(body)
  for (const s of sides) {
    pontoon(body, s)
    aerofoil(body, s)
    beam(body, dark, s * 0.083, 2.631, -1.591, s * 0.099, 3.34, -0.888, 0.052)
    beam(body, steel, s * 0.59, 2.59, -1.366, s * 0.672, 3.285, -0.809, 0.047)
    for (let j = 0; j < 3; j++)
      beam(
        body,
        soot,
        s * (2.03 + j * 1.63),
        3.414 + j * 0.081,
        0.251,
        s * (2.03 + j * 1.63),
        3.425 + j * 0.081,
        0.707,
        0.041,
      )
    box(elevator, gold, s * 1.157, 0, 0.142, 1.917, 0.069, 0.364).rotation.y = s * 0.033
    box(elevator, orange, s * 1.782, 0, 0.13, 0.283, 0.08, 0.411)
    beam(body, navy, s * 0.357, 1.527, -2.639, s * 0.461, 1.213, -2.058, 0.156)
    beam(body, steel, s * 0.379, 1.472, -2.644, s * 0.477, 1.22, -2.066, 0.108)
  }
  beam(body, soot, 0, 3.293, 1.194, 0, 3.879, 1.322, 0.028)
  beam(body, steel, 0, 3.855, 1.322, 0, 4.201, 5.178, 0.009)
  const centre = 2.046
  for (const [z, r, len, color] of [
    [-3.084, 1.156, 0.142, orange],
    [-3.163, 1.018, 0.029, dark],
    [-3.185, 0.523, 0.199, steel],
  ]) {
    mesh(body, new T.CylinderGeometry(r / 2, r / 2, len, 24), color, 0, centre, z).rotation.x = pi / 2
  }
  for (let i = 0; i < 9; i++) {
    const a = (tau * i) / 9
    box(
      body,
      soot,
      0.346 * Math.sin(a),
      centre + 0.346 * Math.cos(a),
      -3.193,
      0.101,
      0.283,
      0.054,
    ).rotation.z = -a
  }
  for (let i = 0; i < 3; i++) {
    const blade = group(prop)
    blade.rotation.z = (i * tau) / 3
    strake(
      blade,
      navy,
      [
        [-0.059, 0.14],
        [-0.116, 0.6],
        [-0.091, 1.194],
        [0.038, 1.249],
        [0.097, 0.52],
        [0.043, 0.151],
      ],
      0.043,
    )
    box(blade, snow, -0.025, 1.047, 0, 0.139, 0.081, 0.076)
    box(blade, gold, -0.025, 1.164, 0, 0.142, 0.123, 0.075)
  }
  mesh(prop, orb, orange, 0, 0, -0.116, 0.474, 0.477, 0.617)
  batch(body)
  batch(prop)
  batch(elevator)
  elevator.position.set(0, 2.429, 5.367)
  prop.position.set(0, centre, -3.39)
  const disc = mesh(
    root,
    new T.CircleGeometry(1.264, 48),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.126,
      side: T.DoubleSide,
      depthWrite: false,
      color: 0x2f4560,
    }),
    0,
    centre,
    -3.395,
    1,
    1,
    1,
    false,
  )
  disc.name = 'Propeller blur'
  const lights = group(root)
  for (const side of sides)
    mesh(
      lights,
      orb,
      new T.MeshBasicMaterial({ color: side < 0 ? 0xff1c14 : 0x60ff97 }),
      6.723 * side,
      3.72,
      0.051,
      0.192,
      0.144,
      0.192,
      false,
    )
  const beacon = mesh(
    root,
    orb,
    new T.MeshBasicMaterial({ color: 0xff3e2b }),
    0,
    4.374,
    5.391,
    0.144,
    0.133,
    0.13,
    false,
  )
  beacon.name = 'Beacon'
  return root
}
let master
const steady = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
export function kestrel() {
  const craft = (master ??= build()).clone()
  craft.name = 'Kestrel 07'
  const [, prop, elevator, disc, , beacon] = craft.children
  const pivot = new T.Vector3()
  craft.pose = (p, angle, bank) => {
    // The flight datum is the waterline. Bank about the wing spar so
    // a full roll keeps the fuselage on the flight path.
    craft.rotation.set(p.pitch, -angle, bank, 'YXZ')
    pivot.set(0, 2.37, 0).applyQuaternion(craft.quaternion)
    craft.position.set(p.x, p.y + 2.37, p.z).sub(pivot)
  }
  craft.fly = (spin, pitch, t, rpm = 1) => {
    prop.rotation.z = spin
    elevator.rotation.x = pitch * 0.57
    disc.visible = rpm > 0.31
    beacon.visible = steady?.matches || t % 1.3 < 0.147
  }
  return craft
}
