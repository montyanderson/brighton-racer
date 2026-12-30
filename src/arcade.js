import * as T from 'three'
import { pole, orb, tile, canvas } from './art.js'
import { sides, brass, drum } from './siteKit.js'
import { beam, board } from './esplanadeKit.js'
import { mobile, safe } from './device.js'

export const pitch = 4.2,
  bays = 15,
  length = pitch * bays
const half = pitch / 2,
  spring = 2.91,
  cream = 0xf0dbaf,
  flint = 0x645762
const stone = [
  0xb66cf5, 0xe95dbd, 0xec5348, 0xea5942, 0xea7e38, 0xefb047, 0xffd559, 0xadcd49, 0x38df8b, 0x36cece,
  0x467bee, 0x6857f7, 0xad47ef, 0xf550ac, 0xff6248,
]
const rgb = (n) => new T.Color(stone[Math.min(14, n)])
const rise = (d) => spring + 0.858 * Math.sqrt(Math.max(0, 4 * half * half - (Math.abs(d) + half) ** 2))
const ribSections = safe ? 5 : mobile ? 7 : 12

// A square bay formed by the intersection of two pointed barrel vaults.
// A separate rib follows each groin and another one outlines each arch.
function vault() {
  const v = [],
    uv = [],
    idx = []
  const n = ribSections * 2
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      const dx = (i / n - 0.5) * 2,
        dz = (j / n - 0.5) * 2
      const x = half * Math.sign(dx) * (1 - (1 - Math.abs(dx)) ** 1.956)
      const z = half * Math.sign(dz) * (1 - (1 - Math.abs(dz)) ** 1.956)
      const y = Math.max(rise(x), rise(z))
      v.push(x, y, z)
      uv.push(x * 0.53 + y * 0.16, z * 0.53 + y * 0.25)
      if (i === n || j === n) continue
      const k = j * (n + 1) + i
      idx.push(k, k + 1, k + n + 2, k, k + n + 2, k + n + 1)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
function bricks() {
  const t = canvas(512, 512, (c, w, h) => {
    c.fillStyle = '#6a5254'
    c.fillRect(0, 0, w, h)
    for (let k = 0; k < 16; k++)
      for (let j = -1; j < 8; j++) {
        const x = j * 64 + (k % 2) * 32,
          y = k * 32
        c.fillStyle = ['#a17b71', '#d3b29c', '#d0977e', '#ae796d', '#c8907b', '#dc9b83'][
          (k * 11 + j * j + k * j + 201) % 6
        ]
        c.fillRect(x + 1, y + 1, 62, 30)
        c.fillStyle = '#522e2773'
        c.fillRect(x + 2, y + 28, 60, 2)
      }
    for (let i = 0; i < 26000; i++) {
      c.fillStyle = i % 2 ? '#4b1d2526' : '#e3baa520'
      c.fillRect((i * 133.5) % 512, (i * 13.88) % 511, 2, 1)
    }
  })
  t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}
function tiles() {
  const t = canvas(512, 512, (c, w, h) => {
    c.fillStyle = '#524760'
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < 12; j++)
      for (let k = 0; k < 12; k++) {
        c.fillStyle = (j + k) % 2 ? '#e5d7bf' : '#cabeb6'
        c.fillRect((j * w) / 12, (k * h) / 12, w / 12 - 0.96, h / 12 - 0.96)
      }
    for (const u of [11, 444]) {
      c.fillStyle = '#433a45'
      c.fillRect(u, 0, 54, h)
      c.fillStyle = '#b49272'
      c.fillRect(u + 6, 0, 40, h)
      for (let j = 0; j < 16; j++) {
        c.fillStyle = '#4a404c'
        c.beginPath()
        c.moveTo(u + 26, j * 32)
        c.lineTo(u + 44, j * 32 + 16)
        c.lineTo(u + 26, j * 32 + 31)
        c.lineTo(u + 8, j * 32 + 16)
        c.fill()
      }
    }
  })
  t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}
function ceilingRib(f, x, z, a, b, c, r) {
  let px = x + a * half,
    pz = z + b * half,
    h = spring
  for (let i = 1; i <= ribSections; i++) {
    const d = half * (1 - (i / ribSections) ** 2)
    const u = x + a * d,
      v = z + b * d,
      y = rise(d)
    beam(f, c, px, h - 0.035, pz, u, y - 0.035, v, r)
    if (!mobile && i % 3 === 0)
      beam(
        f,
        0xb18b6c,
        px,
        h - 0.038,
        pz,
        px + (u - px) * 0.145,
        h - 0.038 + (y - h) * 0.145,
        pz + (v - pz) * 0.145,
        r + 0.032,
      )
    px = u
    pz = v
    h = y
  }
}
const pedestal = new T.LatheGeometry(
  [
    [0.317, 0],
    [0.316, 0.14],
    [0.251, 0.179],
    [0.243, 0.254],
    [0.197, 0.277],
    [0.184, 0.558],
    [0.178, 2.25],
    [0.203, 2.296],
    [0.201, 2.384],
    [0.291, 2.46],
    [0.304, 2.67],
    [0.393, 2.712],
    [0.392, 2.826],
    [0.34, 2.881],
    [0.34, 2.941],
  ].map((p) => new T.Vector2(...p)),
  mobile ? 9 : 18,
)
const gem = new T.IcosahedronGeometry(0.5, 0)
const archLoop = new T.TorusGeometry(0.5, 0.078, 6, 21)
const archBand = new T.TorusGeometry(0.5, 0.043, 5, 20, Math.PI)
const lampGeo = new T.SphereGeometry(0.5, 12, 7, 0, Math.PI * 2, 0, Math.PI * 0.5)
function column(f, x, z, color) {
  const { b, put } = f
  put(pedestal, color, x, 0, z, 1, 1, 1)
  put(drum, flint, x, 1.456, z, 0.403, 1.622, 0.403)
  b(color, x, 0.138, z, 0.692, 0.277, 0.692)
  for (const h of [0.511, 0.616, 2.251, 2.372, 2.688, 2.811])
    put(
      pole,
      h === 0.616 || h === 2.372 ? brass : color,
      x,
      h,
      z,
      h > 2.42 ? 0.832 : 0.52,
      0.073,
      h > 2.42 ? 0.832 : 0.52,
    )
  if (!safe)
    for (let j = 0; j < 8; j++) {
      const a = j * 0.7854
      put(
        gem,
        j % 2 ? brass : color,
        x + 0.301 * Math.cos(a),
        2.505,
        z + 0.301 * Math.sin(a),
        0.263,
        0.339,
        0.261,
      )
    }
}
function exhibit(f, x, z, c, i, glass, background) {
  const { b, put } = f
  const s = Math.sign(x),
    id = (i + (s > 0 ? 1 : 0)) % 4
  const title = ['Clownfish', 'Blue tang', 'Butterflyfish', 'Jellyfish'][id]
  b(0x14496b, x + 1.823 * s, 0.643, z, 3.64, 0.232, 3.49)
  b(0x317eb3, x + 1.664 * s, 2.661, z, 3.332, 0.134, 3.429)
  b(background, x + s * 2.134, 1.764, z, 0.051, 2.451, 3.474)
  b(glass, x + 0.065 * s, 1.654, z, 0.032, 1.83, 3.231)
  for (const v of [0.693, 2.612]) {
    b(0x152434, x - 0.064 * s, v, z, 0.221, 0.147, 3.52)
    b(brass, x - 0.17 * s, v + 0.024, z, 0.044, 0.051, 3.448)
  }
  for (const d of sides) {
    b(0x0f3242, x - 0.07 * s, 1.626, z + 1.659 * d, 0.179, 1.951, 0.104)
    b(c, x + s * 0.194, 1.891, z + 1.877 * d, 0.967, 4.01, 0.364)
    b(c.clone().multiplyScalar(0.703), x + s * 1.194, 1.726, z + 1.712 * d, 2.21, 2.069, 0.139)
  }
  b(c, x, 4.452, z, 0.492, 3.474, 4.203)
  b(0x22303f, x, 2.786, z, 0.398, 0.168, 3.631)
  b(c, x, 0.303, z, 0.426, 0.606, 4.193)
  b(0x563540, x - 0.219 * s, 0.075, z, 0.191, 0.152, 4.22)
  b(0x927553, x - 0.24 * s, 0.651, z, 0.329, 0.069, 3.527)
  b(
    board(title, '#063c55', '#ffefcf', 'bold 76px Georgia', 512),
    x - 0.34 * s,
    0.483,
    z,
    1.219,
    0.316,
    0.063,
    (-s * Math.PI) / 2,
  )
  put(pole, 0x391d2d, x - 0.138 * s, 4.176, z, 0.894, 0.297, 0.894, 0, Math.PI / 2)
  put(pole, 0x201425, x - 0.254 * s, 4.211, z, 0.714, 0.313, 0.714, 0, Math.PI / 2)
  put(archLoop, brass, x - 0.391 * s, 4.211, z, 0.792, 0.795, 0.551, Math.PI / 2)
  put(archBand, c.clone().multiplyScalar(1.53), x - 0.289 * s, 3.035, z, 3.542, 4.805, 1, Math.PI / 2)
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3
    put(
      archLoop,
      c,
      x - 0.417 * s,
      4.211 + 0.203 * Math.cos(a),
      z + 0.203 * Math.sin(a),
      0.215,
      0.216,
      0.158,
      Math.PI / 2,
    )
  }
  if (!safe) for (let k = 0; k < 5; k++) b(0x734348, x - 0.216 * s, 0.174 + k * 0.087, z, 0.067, 0.032, 4.19)
  for (const h of [0.062, 0.272, 0.469, 0.606]) b(c, x - 0.247 * s, h, z, 0.097, 0.069, 4.193)
  for (let k = 0; k < 13; k++) {
    const h = 0.36 + ((i * 2.181 + k * 6.27) % 1.287),
      v = -1.41 + k * 0.237
    put(gem, [0x193e57, 0x264452, 0x524365][k % 3], x + 1.952 * s, 0.528 + h * 0.357, v + z, 0.462, h, 0.529)
  }
  for (let k = 0; k < 3; k++) {
    const v = 1.21 - k * 1.27 + Math.sin(i * 2.769 + k) * 0.168
    for (let j = 0; j < 6; j++)
      put(
        gem,
        k === 2 ? 0xff916d : 0xcf6e97,
        x + 1.299 * s,
        0.86 + 0.058 * j,
        z + v + 0.117 * Math.sin(j * 6.562),
        0.079 + j * 0.007,
        0.29,
        0.29,
        0,
        0.415 * (j - 3),
      )
  }
  for (let k = 0; k < (safe ? 6 : 13); k++) {
    const h = (k * 5.241 + i * 1.117) % 1,
      d = -1.37 + (k * 2.81) / (safe ? 5 : 12)
    put(
      gem,
      [0x706c95, 0x4b6973, 0x927061][k % 3],
      x + (0.54 + 0.379 * h) * s,
      0.683,
      d + z,
      0.659,
      0.136 + 0.516 * h,
      0.544,
    )
    if (k % 2 === 0)
      for (let j = 0; j < 3; j++) {
        const q = k % 3 ? 0x34a875 : 0xb74c83
        put(
          gem,
          q,
          x + 1.19 * s,
          0.813 + 0.321 * h,
          d + z - 0.19 + j * 0.14,
          0.172,
          0.561 + h * 0.815,
          0.178,
          0.611 * (j - 1),
        )
      }
  }
}

export function arcade(f, own, paints) {
  const vaultGeo = own(vault()),
    brick = own(bricks()),
    tileMap = own(tiles())
  const { put, b } = f
  // Bake the spectrum along the arcade into the instanced colours rather
  // than asking a phone GPU to shade the entire hall from dozens of lights.
  const lantern = own(new T.MeshBasicMaterial({ color: 0xffdc93 }))
  for (let j = 0; j < bays; j++) {
    const z = -(j + 0.5) * pitch,
      c = rgb(j),
      trim = c.clone().multiplyScalar(1.526)
    const floor = own(
      new T.MeshPhongMaterial({
        map: tileMap,
        color: c.clone().lerp(new T.Color(cream), 0.341),
        shininess: 53,
      }),
    )
    const vaultPaint = own(
      new T.MeshLambertMaterial({
        map: brick,
        color: c,
        emissive: c.clone().multiplyScalar(0.071),
        side: T.DoubleSide,
      }),
    )
    for (let k = -1; k <= 1; k++) {
      const x = k * pitch
      put(vaultGeo, vaultPaint, x, 0, z, 1, 1, 1)
      put(tile, floor, x, 0, z, pitch + 0.001, 1, pitch + 0.001)
      for (const s of sides) {
        for (const t of sides) ceilingRib(f, x, z, s, t, trim, 0.224)
        ceilingRib(f, x, z + half, s, 0, trim, 0.275)
        if (k) ceilingRib(f, x - half * k, z, 0, s, trim, 0.235)
      }
      put(orb, brass, x, rise(0) - 0.082, z, 0.383, 0.349, 0.373)
      if (k) exhibit(f, k * half * 3, z, c, j, paints.glass, paints.background)
    }
    for (const s of sides) {
      column(f, s * half, z + half, trim)
      if (j % 3 === 1) {
        put(pole, brass, s * pitch, 4.155, z, 0.021, 1.937, 0.021)
        put(lampGeo, lantern, s * pitch, 3.278, z, 0.649, 0.621, 0.649)
        put(pole, brass, s * pitch, 3.277, z, 0.683, 0.068, 0.684)
        put(orb, lantern, s * pitch, 3.217, z, 0.306, 0.325, 0.312)
      }
      if (j % 4 === 1) {
        const u = s * (half + 0.973)
        b(0x382335, u, 0.239, z, 0.72, 0.426, 2.197)
        b(0x955c43, u, 0.469, z, 0.792, 0.11, 2.293)
        for (const v of sides) b(brass, u, 0.284, z + 0.887 * v, 0.811, 0.071, 0.068)
      }
    }
  }
  for (const s of sides) column(f, s * half, -length, rgb(14))
  b(0x48293d, 0, 3.287, 0.2, 12.81, 6.735, 0.402)
  b(0x222338, 0, 1.244, -0.016, 2.781, 2.576, 0.19)
  b(board('WAY  OUT', '#18383b'), 0, 2.842, -0.151, 2.612, 0.556, 0.177)
  for (const s of sides) {
    b(0x172434, s * 4.357, 2.325, -length, 4.65, 5.211, 0.316)
    b(0x294878, s * 4.205, 1.741, -length + 0.182, 3.714, 2.874, 0.104)
    b(board('OCEAN   TUNNEL', '#003d53'), s * 4.205, 2.327, -length + 0.278, 3.449, 0.678, 0.129)
    b(
      board(s > 0 ? '←' : '→', '#003d53', '#ffc459', 'bold 121px Arial', 184),
      s * 4.205,
      1.317,
      -length + 0.327,
      1.519,
      0.881,
      0.18,
    )
  }
  b(0x132432, 0, 5.021, -length, 12.82, 3.813, 0.471)
  b(
    board('DAY  &  NIGHT', '#0a2942', '#e2fff2', 'bold 83px Arial', 768),
    0,
    3.955,
    -length + 0.271,
    2.813,
    0.539,
    0.123,
  )
}
