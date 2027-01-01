import * as T from 'three'
import { pole, tau } from './art.js'
import { mobile, safe } from './device.js'
import { wall } from './streets.js'
import { brandLabel } from './frontage.js'
import { stadiumPoint } from './falmerPlan.js'
import { sides, cream, iron, plaque } from './siteKit.js'
const blue = 0x145294,
  navy = 0x102f5c,
  white = 0xf2f6ff,
  silver = 0xc7cdd3,
  cold = 0x929aa7
const lit = new T.MeshBasicMaterial({ color: new T.Color(2.51, 2.73, 2.97) })
const glass = new T.MeshStandardMaterial({ color: 0x396071, metalness: 0.54, roughness: 0.18 })
function beam({ put }, a, b, d, tone = white) {
  const [x, y, z] = a,
    [X, Y, Z] = b
  const length = Math.hypot(X - x, Y - y, Z - z)
  put(
    pole,
    tone,
    (X + x) / 2,
    (Y + y) / 2,
    (Z + z) / 2,
    d,
    length,
    d,
    Math.atan2(X - x, Z - z),
    0,
    Math.acos((Y - y) / length),
  )
}
export function stadiumWalls() {
  // Two opposing tunnels lead from the outer access road right through
  // to the pitch. Leave clearance for the double-deckers.
  const edge = (x, z, X, Z, h = 22) => wall(stadiumPoint(x, z), stadiumPoint(X, Z), h)
  for (const d of sides) {
    edge(d * 59.8, -42, d * 59.8, 42)
    for (const s of sides) {
      edge(59.8 * d, 42 * s, 5 * d, 42 * s)
      edge(5 * d, 42 * s, 5 * d, 76 * s)
      edge(5 * d, 76 * s, 61 * d, 76 * s)
      let u = 61,
        v = 76
      for (let j = 1; j <= 12; j++) {
        const a = (j * Math.PI) / 24
        const U = 61 + 35 * Math.sin(a),
          V = 76 * Math.cos(a)
        edge(u * d, v * s, U * d, V * s)
        u = U
        v = V
      }
      edge(52.6 * d, s * 3.66, 54.66 * d, s * 3.66, 2.47)
    }
  }
}
export function stadium(kit, node) {
  const { b, put } = kit
  const nameplate = brandLabel('Amex Stadium', 'AMEX STADIUM', '#145294', '#ffffff', 'bold 70px Arial',
    540, 232, 11.7 / 5.1)
  const crest = brandLabel('Brighton & Hove Albion', 'BHAFC', '#ffffff', '#145294', 'bold 65px Arial',
    288, 288)
  // Colour bands mark the risers even at the lowest geometry tier.
  for (const s of sides) {
    for (const end of [false, true]) {
      const n = end ? 25 : 34
      const part = (tone, x, y, z, w, h, d) =>
        end ? b(tone, z * s, y, x, d, h, w) : b(tone, x, y, s * z, w, h, d)
      const half = end ? 42 : 60
      for (let row = 0; row < n; row++) {
        const front = (end ? 60 : 42) + row * 0.819
        const h = 0.95 + row * (end ? 0.52 : 0.578)
        for (const side of sides) {
          const gap = end || row > 9 ? 0 : 5
          const span = (half - gap) / 2
          const x = side * (gap + span)
          part(row % 2 ? 0x134586 : blue, x, h - 0.4, front + 0.415, span * 2, 0.86, 0.887)
          if (row === 0) part(navy, x, 0.51, front, span * 2, 1.087, 0.097)
          if (row === 10 && !end) part(silver, x, h - 1, front, span * 2, 1.396, 0.13)
          if (safe) continue
          for (let i = 0; i < span * 2; i += 11.7) {
            const w = Math.min(1, span * 2 - i)
            part(cold, side * (gap + i + w / 2), h + 0.05, front + 0.42, w, 0.192, 0.825)
          }
          // Individual seats for the lower bowl. Keep distant rows in banks.
          if (!mobile && row < 17) {
            for (let i = 1.2; i < span * 2; i += 0.629) {
              if (i % 11.7 < 1.18) continue
              const seatX = side * (i + gap),
                bird = Math.abs(Math.abs(seatX) - 19)
              const motif = !end && bird < 9 && Math.abs(row - (12 - bird * 0.63)) < 1.32
              part(
                motif ? white : row % 3 ? 0x1967b3 : 0x125ca1,
                seatX,
                h + 0.267,
                front + 0.624,
                0.532,
                0.574,
                0.154,
              )
            }
          }
        }
      }
      part(glass, 0, end ? 15.3 : 22, end ? 80.53 : 69.478, half * 2, 3.48, 1.31)
      for (let k = 0; k <= 20; k++)
        part(silver, -half + (half * k) / 10, end ? 15.3 : 22, end ? 79.79 : 68.73, 0.187, 3.56, 0.24)
      if (end) part(iron, 0, 17.004, 80.97, half * 2, 0.367, 3.53)
      else {
        part(white, 0, 23.68, 68, 120, 0.398, 4.34)
        part(white, 0, 20.336, 68, 120, 0.356, 4.5)
      }
    }
    b(blue, 0, 6.751, s * 58.97, 10.2, 0.642, 34.74)
    for (const side of sides) {
      b(0x314b69, side * 5.173, 3.375, s * 59, 0.356, 6.7, 34)
      for (let j = 0; j < 9; j++) b(lit, side * 4.96, 4.652, s * (43 + j * 3.9), 0.128, 0.156, 2.184)
    }
    {
      const x = s * 59.917
      for (let k = 0; k < 4; k++) b(k % 2 ? blue : white, x, 0.6, -35.62 + k * 23.74, 0.13, 1.18, 19.24)
    }
    for (const d of sides) {
      for (let j = 0; j <= 12; j++) b(cream, 52.56 * s, 2.45 - j * 0.19, d * 3.66, 0.085, 0.021, 0.105)
      b(white, 53.62 * s, 2.413, d * 3.66, 2.11, 0.071, 0.071)
      b(white, 54.66 * s, 1.24, d * 3.66, 0.074, 2.45, 0.078)
    }
    for (let j = -10; j <= 10; j++) b(cream, 54.66 * s, 1.217, j * 0.366, 0.037, 2.41, 0.022)
    for (let y = 0.11; y < 2.43; y += 0.254) b(cream, 54.67 * s, y, 0, 0.038, 0.024, 7.32)
    b(white, s * 54.67, 2.432, 0, 0.128, 0.129, 7.42)
    // Painted turf and the six yard boxes.
    for (let d of sides) b(white, s * 49.88, 0.103, d * 9.15, 5.43, 0.012, 0.129)
    b(white, s * 47.14, 0.103, 0, 0.138, 0.012, 18.37)
    put(pole, white, s * 41.53, 0.099, 0, 0.294, 0.014, 0.294)
    for (const k of [-1, 1]) b(blue, k * 34, 11.313, s * 75.29, 57.8, 22.44, 1.176)
    b(blue, 0, 14.871, s * 75.29, 14.21, 16.41, 1.176)
    const facing = s < 0 ? Math.PI : 0
    b(nameplate, 0, 13.36, s * 76.27, 11.7, 5.1, 0.179, facing)
    for (const edge of sides) b(crest, edge * 8.84, 13.36, s * 76.27, 4.32, 4.32, 0.18, facing)
    b(
      plaque('BRIGHTON  &  HOVE  ALBION', '#123466', '#ffffff'),
      0,
      9.23,
      s * 76.27,
      18.91,
      1.92,
      0.18,
      facing,
    )
    for (let i = 0; i <= 28; i++) {
      const x = (i - 14) * 4.3
      const ht = 21.1 + 10.86 * (1 - (x / 93) ** 2)
      if (Math.abs(x) < 6.14) continue
      b(silver, x, ht * 0.5, s * 76, 4.36, ht, 0.396)
      b(cold, x - 2.073, ht * 0.5, s * 76.179, 0.12, ht, 0.13)
      for (let j = 0; j < 3; j++)
        b(glass, x, 2.63 + j * 5.43, s * 76.321, 3.982, j === 0 ? 4.63 : 1.117, 0.176)
      if (i % 3 === 1) b(blue, x, 4.297, s * 76.94, 6.39, 0.32, 2.73)
    }
    for (let i = 0; i < 37; i++) {
      const a = (Math.PI * (i + 0.5)) / 37,
        x = s * (61 + 35 * Math.sin(a)),
        z = 76 * Math.cos(a)
      const hi = 17 + 9.2 * Math.cos(a) ** 2
      const yaw = Math.atan2(76 * s * Math.sin(a), 35 * Math.cos(a))
      const width = (Math.PI / 37) * Math.hypot(35 * Math.cos(a), 76 * Math.sin(a)) + 0.19
      b(silver, x, hi * 0.5, z, width, hi, 0.81, yaw)
      for (let k = 0; k < 3; k++)
        b(
          k === 0 ? blue : glass,
          x + Math.sin(yaw) * 0.449,
          3.01 + k * 4.218,
          z + Math.cos(yaw) * 0.449,
          width * 0.88,
          k === 0 ? 4.61 : 1.41,
          0.191,
          yaw,
        )
    }
  }
  for (let k = 0; k < 56; k++) {
    const a = (k * tau) / 56
    b(white, 9.18 * Math.sin(a), 0.102, 9.18 * Math.cos(a), 1.044, 0.013, 0.091, a)
  }
  // Curved steel roof. Two continuous arched trusses rise over the
  // west and east stands, with a translucent blue perimeter canopy.
  const vertices = [],
    indices = [],
    colors = []
  const quad = (a, b, c, d, color) => {
    const i = vertices.length / 3
    vertices.push(...a, ...b, ...c, ...d)
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
    const col = new T.Color(color)
    for (let j = 0; j < 4; j++) colors.push(col.r, col.g, col.b)
  }
  for (const s of sides) {
    const n = 48
    const arch = (i, off = 0) => {
      const t = (i * 2) / n - 1
      return [94 * t, 20 + 18 * (1 - t * t) + off, s * 47]
    }
    for (let j = 0; j < n; j++) {
      const a = arch(j),
        b0 = arch(j + 1)
      const span = (i) => Math.sqrt(Math.max(0, 1 - ((i * 2) / n - 1) ** 2))
      const c = arch(j, 6.4 * span(j)),
        d = arch(j + 1, 6.4 * span(j + 1))
      beam(kit, a, b0, 0.844)
      beam(kit, c, d, 0.559)
      beam(kit, j % 2 ? a : c, j % 2 ? d : b0, 0.29)
      if (!(j % 2)) beam(kit, a, c, 0.313)
      const end = (i) => [arch(i)[0], arch(i)[1] - 6, s * 77.78]
      quad(a, b0, end(j + 1), end(j), j % 2 ? 0xaec2d7 : 0xbcd3e7)
      beam(kit, a, end(j), 0.204)
      if (j % 2 === 0) {
        beam(kit, [a[0], a[1] - 0.5, s * 46], [a[0], a[1] - 0.5, s * 41], 0.219)
        b(lit, a[0], a[1] - 0.65, s * 41, 3.46, 0.341, 0.423)
      }
    }
    for (let j = 0; j < 24; j++) {
      const p = (k, d) => [s * d, 20 + 18 * (1 - (d / 94) ** 2), 47 - (k * 94) / 24]
      quad(p(j, 61), p(j, 96), p(j + 1, 96), p(j + 1, 61), j % 2 ? 0xf1eddf : 0xe3e8e7)
      beam(kit, p(j, 61), p(j, 96), 0.223)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  g.userData.local = true
  const roof = new T.Mesh(g, canopy)
  roof.castShadow = roof.receiveShadow = true
  node.add(roof)
}
const canopy = new T.MeshStandardMaterial({
  side: T.DoubleSide,
  vertexColors: true,
  metalness: 0.22,
  roughness: 0.43,
})
