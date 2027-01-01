import * as T from 'three'
import { paintMark } from './frontage.js'
import { sirius, orion, quays, pavement } from './quayPlan.js'
import { leisureY } from './leisurePlan.js'
import { parkPoint } from './deckPlan.js'
import { scenery, group, mesh, pole, label, canvas } from './art.js'
import { lantern } from './illumination.js'
import { mobile, safe } from './device.js'
import { windows } from './shopfront.js'

const Y = pavement - leisureY
const glass = 0x527180,
  black = 0x2c343c,
  ivory = 0xede9df,
  steel = 0xa5b5bc,
  rail = 0x424950,
  slate = 0x5d6167,
  edge = 0xb6b4aa
function sides(pts, visit) {
  for (let i = 0; i < pts.length; i++) visit(...pts[i], ...pts[(i + 1) % pts.length], i)
}
export function quaySolids(border) {
  for (const [x, z] of beds) {
    const r = x > 264 && x < 292 ? 1.4 : 0.24,
      d = r > 1 ? 0.377 : 1.44
    border(x - r, z - d, x + r, z + d, Y + 1.014)
  }
  border(295.07, 160.54, 295.07, 175.37, Y + 0.98)
  for (const q of [sirius, orion]) sides(q, (x, z, u, v) => border(x, z, u, v, 35.2))
  for (const [x, z, u, v] of [
    [248.5, 135, 248.5, 252],
    [263.46, 90, 263.46, 192],
    [263.5, 90, 282, 90],
    [282, 73, 282, 90],
    [248.5, 252, 263.51, 252],
    [263.5, 252, 263.5, 261],
    [263.5, 261, 292, 261],
    [292, 261, 292, 258],
    [292, 258, 298.76, 258],
    [298.76, 258, 298.76, 233.69],
    [298.76, 233.69, 305.84, 233.69],
    [305.84, 233.69, 305.84, 213.31],
    [305.84, 213.31, 298.76, 213.31],
    [298.76, 213.31, 298.76, 74],
  ])
    border(x, z, u, v, Y + 1.055)
  for (const [x, z, w, d] of [
    [301.45, 223.76, 7.33, 17.49],
    [295.56, 250.32, 5.64, 14.13],
  ]) {
    const a = w / 2,
      b = d / 2
    sides(
      [
        [x - a, z - b],
        [x - a, z + b],
        [x + a, z + b],
        [x + a, z - b],
      ],
      (X, Z, U, V) => border(X, Z, U, V, Y + 6.2),
    )
  }
}
const beds = [
  [295.87, 119.1],
  [295.87, 151.44],
  [295.87, 187.77],
  [295.87, 204.38],
  [265.74, 194.47],
  [270.77, 194.47],
  [283.44, 194.47],
  [266.92, 203.9],
  [274.01, 203.99],
  [281.12, 204.26],
  [250.02, 216.72],
  [250.02, 241.65],
  [262.21, 163.55],
  [261.97, 178.11],
]
function seating(base, fine) {
  const wood = 0x9b6645
  const sprig = new T.IcosahedronGeometry(0.495, 0)
  for (let i = 0; i < beds.length; i++) {
    const [x, z] = beds[i]
    const u = x > 264 && x < 292
    const y = z > 160 && z < 189 && x < 263.5 ? (Y * (z - 124)) / 74 : Y
    const bit = (c, a, h, d, w, r, t) =>
      fine.b(c, x + (u ? d : a), y + h, z + (u ? a : d), u ? t : w, r, u ? w : t, 0, 0, 0, false)
    base.b(0x39454b, x, y + 0.339, z, u ? 2.98 : 0.96, 0.636, u ? 0.96 : 2.98)
    for (let k = -1; k <= 1; k++) {
      bit(wood, k * 0.395, 0.384, 0, 0.234, 0.395, 2.991)
      bit(edge, 0, 0.65, k * 1.45, 0.98, 0.055, 0.092)
    }
    for (let j = 0; j < 12; j++) {
      const a = ((j % 2) - 0.5) * 0.481,
        b = (j % 6) * 0.401 - 1.05
      fine.put(
        sprig,
        [0x58683d, 0x83833c, 0x4e6036, 0x638053][(j + i) % 4],
        x + (u ? b : a),
        y + 0.749 + Math.sin(j * 7 + i) * 0.109,
        z + (u ? a : b),
        0.78,
        0.67 + 0.16 * Math.sin(j * 12),
        0.86,
        j,
        0,
        0,
        false,
      )
    }
    const d = x > 291 || (z < 200 && x < 264) ? -1 : 1
    if ((x < 292 && x > 264) || x < 260) {
      for (const s of [-0.967, 0.967]) bit(rail, d * 0.81, 0.201, s, 0.49, 0.4, 0.083)
      for (let j = 0; j < 5; j++) {
        bit(wood, d * (0.598 + j * 0.111), 0.43, 0, 0.083, 0.064, 2.242)
      }
    }
  }
  const way = new T.MeshBasicMaterial({
    map: canvas(512, 768, (g) => {
      g.fillStyle = '#174454'
      g.fillRect(0, 0, 512, 768)
      g.textAlign = 'center'
      g.fillStyle = '#ebe6da'
      g.font = 'bold 44px Arial'
      g.fillText('THE BOARDWALK', 256, 106)
      g.font = 'bold 25px Arial'
      g.fillStyle = '#9dd7d0'
      g.fillText('B R I G H T O N    M A R I N A', 256, 162)
      const rows = ['Sirius & Orion', 'West Quay', 'The Boulevard', 'Car Park']
      for (let j = 0; j < rows.length; j++) {
        g.fillStyle = '#72bbc0'
        g.fillRect(37, 252 + j * 103, 438, 2)
        g.textAlign = 'left'
        g.fillStyle = '#ebe6da'
        g.font = 'bold 37px Arial'
        g.fillText(rows[j], 52, 317 + j * 103)
      }
    }),
  })
  paintMark('Brighton Marina', way.map.image.getContext('2d'), way.map, '#174454', 256, 177, 410, 111)
  for (const [x, z, a] of [
    [296.79, 108.1, Math.PI],
    [250.43, 201.7, Math.PI],
    [296.7, 194.1, Math.PI * 0.5],
  ]) {
    base.b(0x244454, x, Y + 1.264, z, 1.591, 2.5, 0.293, a)
    fine.b(way, x + Math.sin(a) * 0.163, Y + 1.268, z + Math.cos(a) * 0.163, 1.502, 2.372, 0.057, a)
  }
  for (let i = 0; i < 4; i++) {
    const x = 295.07,
      z = 161.28 + i * 4.38
    fine.put(pole, rail, x, Y + 0.49, z, 0.117, 0.939, 0.117)
    fine.put(pole, wood, x, Y + 0.928, z, 1.354, 0.077, 1.354)
    for (const side of [-1, 1]) {
      const a = z + side * 0.771
      fine.b(wood, x, Y + 0.494, a, 1.422, 0.079, 0.277)
      for (const t of [-1, 1]) fine.b(rail, x + 0.51 * t, Y + 0.225, a, 0.123, 0.48, 0.264)
    }
  }
  // Retaining wall and service vents along the coach park ramp.
  base.b(0x92948d, 263.43, Y - 3.813, 146, 0.309, 7.659, 91.979)
  for (let i = 0; i < 18; i++) {
    fine.b(0x74726d, 263.22, Y - 2.62, 103.45 + i * 4.87, 0.139, 5.21, 0.171)
    if (i < 11) fine.b(rail, 263.21, Y - 2.893, 105.883 + i * 4.87, 0.151, 0.47, 2.121)
  }
}

function ground(base, fine) {
  seating(base, fine)
  const { b, put } = base
  for (const [a, c, r, t, l, h] of quays) {
    const w = c - a,
      len = Math.hypot(t - r, h - l),
      rx = -Math.atan2(h - l, t - r),
      y = (l + h) * 0.5 - leisureY
    const draw = (color, x, width, dy, d) =>
      b(color, x, y + dy - (d * 0.5) / Math.cos(rx), (r + t) * 0.5, width, d, len, 0, 0, rx, false)
    draw(0xbdb5a6, (c + a) * 0.5, w, 0, 0.52)
    for (const x of [a + 0.26, c - 0.26]) draw(0x8b847b, x, 0.49, 0.013, 0.024)
    if (t - r > 9) {
      for (let u = a + 1.87; u < c; u += 2.88) draw(0x978e81, u, 0.038, 0.021, 0.014)
      for (let v = r + 0.73; v < t; v += 1.18) {
        const level = l - leisureY + ((h - l) * (v - r)) / (t - r)
        fine.b(0x9d9487, (a + c) * 0.5, level + 0.004, v, w - 0.98, 0.015, 0.036, 0, 0, rx, false)
      }
    }
  }
  // Steel piles and battered faces above the waterline. Keep the former
  // restaurant pavilions astride the two projections of the real deck.
  for (const [x, z, u, v, y = Y, h = Y] of [
    [248.5, 135, 248.5, 198, 0.665, Y],
    [248.5, 198, 248.5, 252],
    [248.5, 252, 263.5, 252],
    [263.5, 252, 263.5, 261],
    [263.5, 261, 292, 261],
    [292, 261, 292, 258],
    [292, 258, 298.8, 258],
    [298.8, 258, 298.8, 233.7],
    [298.8, 233.7, 305.84, 233.7],
    [305.84, 233.7, 305.84, 213.3],
    [305.84, 213.3, 298.8, 213.3],
    [298.8, 213.3, 298.8, 106],
    [298.8, 106, 298.8, 68, Y, 0.38],
    [263.5, 90, 263.5, 192, 2.71, Y],
    [263.5, 90, 282, 90, 2.71, 2.71],
    [282, 68, 282, 90, 0.38, 2.71],
  ]) {
    const len = Math.hypot(u - x, v - z),
      n = Math.ceil(len / 2.61),
      rot = -Math.atan2(v - z, u - x)
    const mid = (h + y) * 0.5,
      rx = Math.atan2(h - y, len)
    const line = (color, dy, w, d) =>
      b(color, (x + u) * 0.5, mid + dy, (z + v) * 0.5, Math.hypot(len, h - y) + 0.031, w, d, rot, rx)
    line(rail, -0.63, 1.27, 0.53)
    if ((x >= 292 && u >= 292) || (v > 250 && z > 250) || (x < 249 && z >= 198))
      line(0x363637, -4.9, 8.1, 0.16)
    line(edge, -0.3, 0.62, 0.57)
    line(steel, 1.061, 0.066, 0.074)
    for (const dy of [0.32, 0.61, 0.89]) line(rail, dy, 0.027, 0.023)
    for (let j = 0; j <= n; j++) {
      const t = j / n,
        level = y + (h - y) * t,
        U = x + (u - x) * t,
        V = z + (v - z) * t
      b(rail, U, level + 0.532, V, 0.064, 1.069, 0.069, rot)
      put(pole, j % 4 === 1 ? 0x756050 : 0x55524f, U, (level - 5.25) / 2, V, 0.64, level + 4.35, 0.64)
      put(pole, 0x45413b, U, -1.97, V, 0.68, 0.65, 0.68)
    }
  }
  for (const x of [249.4, 297.71])
    for (let v = x < 255 ? 149 : 111; v < 251; v += 20.88) {
      if (v > 212 && v < 244) continue
      const level = x < 255 && v < 198 ? (Y * (v - 124)) / 74 : Y
      put(pole, rail, x, level + 2.16, v, 0.117, 4.35, 0.117)
      put(pole, ivory, x, level + 4.32, v, 0.494, 0.18, 0.494)
      put(pole, rail, x, level + 4.42, v, 0.62, 0.073, 0.62)
      lantern(...parkPoint(x, v), level + leisureY, 4.32)
    }
  for (const [x, z, w, d] of [
    [301.45, 223.76, 7.33, 17.49],
    [295.56, 250.32, 5.64, 14.13],
  ]) {
    b(black, x, Y + 2.7, z, w, 5.45, d)
    b(0x948e83, x, Y + 5.35, z, w + 0.441, 0.421, d + 0.53)
    for (let v = z - d * 0.5 + 0.84; v < z + d * 0.5; v += 1.66) {
      b(glass, x, Y + 2.38, v, w + 0.1, 4.291, 1.53)
      fine.b(windows, x, Y + 2.43, v, w + 0.17, 4.26, 1.5, 0, 0, 0, false)
    }
  }
}
function cap(parent, pts, level) {
  const roof = new T.ShapeGeometry(new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z)))).rotateX(
    -Math.PI * 0.5,
  )
  mesh(parent, roof, slate, 0, Y + level, 0)
}

function block(parent, pts, base, detail, sign) {
  const lower = pts === sirius,
    step = 2.954,
    bottom = 4.815,
    rows = lower ? 7 : 6
  const roof = bottom + step * rows + 0.093
  cap(parent, pts, roof)
  sides(pts, (x, z, u, v, i) => {
    const length = Math.hypot(u - x, v - z),
      dx = (u - x) / length,
      dz = (v - z) / length,
      ry = -Math.atan2(dz, dx)
    // Outward normal of the clockwise outline in plan view.
    const project =
      (batch) =>
      (c, t, y, d, w, h, b, cast = false) =>
        batch.b(c, x + t * dx - d * dz, Y + y, z + t * dz + d * dx, w, h, b, ry, 0, 0, cast)
    const f = project(base),
      close = project(detail),
      m = length * 0.5
    const front = dz < -0.4
    f(ivory, m, (roof + bottom) * 0.5, -0.222, length + 0.061, roof - bottom, 0.45, true)
    f(0x9c998f, m, roof - 0.087, 0.05, length + 0.08, 0.195, 0.11)
    f(black, m, 2.321, -0.336, length + 0.115, 5.138, 0.676, true)
    f(slate, m, bottom - 0.302, 0.348, length + 0.213, 0.519, 0.871)
    f(edge, m, bottom - 0.595, 0.461, length + 0.083, 0.08, 0.72)
    if (length < 2.3) return
    const count = Math.max(1, Math.round(length / 3.387)),
      pitch = length / count

    for (let j = 0; j < count; j++) {
      const t = (j + 0.5) * pitch
      f(rail, t, 1.85, 0.078, pitch - 0.054, 3.94, 0.089)
      for (const side of [-1, 1]) {
        const at = t + side * pitch * 0.25
        f(glass, at, 2.084, 0.149, pitch * 0.5 - 0.087, 3.749, 0.061)
        close(windows, at, 2.08, 0.202, pitch * 0.5 - 0.106, 3.731, 0.047)
        close(steel, at, 3.442, 0.195, pitch * 0.5, 0.029, 0.04)
      }
      if (j % 4 === 2 && front) close(sign, t, 1.89, 0.312, 2.67, 1.411, 0.085)
      if ((i === 1 && j === 3) || (!lower && i === 0 && j === 2))
        close(lower ? signs.sirius : signs.orion, t, 3.92, 0.744, 3.49, 0.714, 0.094)
      for (let k = 0; k < rows; k++) {
        const y = bottom + k * step,
          r = (i * 17 + j * 13 + k * 23 + 9) % 29
        const deck = front ? (j + (k % 2) * 1 + i) % 3 === 1 : (j + 2 * i + (k % 2)) % 5 === 1
        const door = deck || r % 7 === 3
        const w = door ? Math.min(pitch - 0.47, 2.035) : r % 3 === 1 ? 1.34 : 0.948
        const h = door ? 2.248 : 1.569
        const cy = y + 2.492 - h / 2
        f(black, t, cy, 0.058, w + 0.137, h + 0.119, 0.161)
        f(
          r % 6 === 1 ? 0x7a8d93 : r % 2 === 0 ? 0x405363 : 0x526171,
          t,
          cy,
          0.156,
          w - 0.098,
          h - 0.088,
          0.061,
        )
        if (r % 8 === 6) close(0xc5b8a1, t + 0.08, cy + 0.172, 0.211, w * 0.59, h - 0.477, 0.022)
        close(black, t, cy, 0.212, 0.061, h, 0.039)
        close(steel, t, cy - h * 0.5, 0.173, w + 0.18, 0.067, 0.193)
        if (deck) {
          const d = 1.761,
            W = Math.min(pitch + 0.032, 3.341)
          f(0x57564f, t, y + 0.053, d * 0.51, W, 0.227, d + 0.143, true)
          f(0x78bbb9, t, y + 0.692, d, W, 1.071, 0.089)
          f(0x507d84, t, y + 0.224, d + 0.018, W, 0.189, 0.109)
          f(0xbdd4d3, t, y + 1.223, d, W, 0.044, 0.107)
          for (const dir of [-1, 1]) {
            f(0x61a2a3, t + dir * (W / 2 - 0.043), y + 0.693, d / 2, 0.08, 1.049, d)
            close(steel, t + dir * W * 0.274, y + 0.702, d + 0.057, 0.022, 1.07, 0.021)
            close(steel, t + dir * (W / 2 - 0.044), y + 1.224, d / 2, 0.066, 0.043, d)
          }
        }
      }
    }
    for (let k = 0; k <= rows; k++) close(0xc8c3b9, m, bottom + k * step, 0.023, length, 0.024, 0.021)
    for (let t = pitch * 0.5; t < length; t += pitch * 0.5)
      close(0xcfc9be, t, (bottom + roof) / 2, 0.012, 0.021, roof - bottom, 0.019)
  })
  // Recessed dark zinc upper storeys step with the main building line.
  for (const [x, z, w, d, ry, n] of lower
    ? [
        [276.9, 123, 13.34, 22, 0.06, 1],
        [275.5, 145.7, 15.8, 10.46, 0.045, 1],
        [274.5, 158.7, 13.95, 12.81, 0.002, 2],
        [275.86, 177.26, 16.052, 19.74, 0.127, 2],
      ]
    : [
        [274.89, 216.03, 21.45, 13.51, -0.025, 2],
        [274.43, 232.21, 19.96, 16.01, -0.019, 2],
        [272.67, 245.38, 12.82, 8.22, 0.15, 1],
      ]) {
    const c = Math.cos(ry),
      s = Math.sin(ry)
    base.b(0x888988, x, Y + roof + 1.495 * n, z, w, 2.99 * n, d, ry)
    base.b(slate, x, Y + roof + 2.99 * n, z, w + 0.164, 0.144, d + 0.168, ry)
    for (const side of [-1, 1])
      for (let j = -d / 2 + 1.711; j < d / 2 - 0.87; j += 3.238)
        for (let k = 0; k < n; k++) {
          const u = side * (w / 2 + 0.055)
          base.b(
            black,
            x + u * c + s * j,
            Y + roof + k * 2.99 + 1.474,
            z - u * s + c * j,
            0.16,
            2.209,
            1.873,
            ry,
          )
          detail.b(
            glass,
            x + (u + 0.083 * side) * c + s * j,
            Y + roof + k * 2.99 + 1.478,
            z - (u + 0.083 * side) * s + c * j,
            0.051,
            2.065,
            1.624,
            ry,
          )
        }
  }
}
let signs
export function boardwalk(outer) {
  const parent = group(outer),
    near = group(parent)
  const base = scenery(parent, true),
    detail = scenery(near, true)
  signs ??= {
    sirius: label('S I R I U S', '#31333a', '#eeecdd'),
    orion: label('O R I O N', '#31333a', '#eeecdd'),
  }
  const sign = new T.MeshBasicMaterial({
    map: canvas(512, 256, (g) => {
      g.fillStyle = '#164359'
      g.fillRect(0, 0, 512, 256)
      g.textAlign = 'center'
      g.fillStyle = '#fff7de'
      g.font = '800 49px Arial'
      g.fillText('TO LET', 256, 104)
      g.fillStyle = '#8cdae0'
      g.font = 'bold 26px Arial'
      g.fillText('THE BOARDWALK', 256, 165)
      g.fillRect(73, 204, 364, 4)
    }),
  })
  ground(base, detail)
  for (const pts of [sirius, orion]) block(parent, pts, base, detail, sign)
  base.finish()
  detail.finish()
  for (const obj of parent.children) if (obj.isInstancedMesh) obj.layers.enable(7)
  return (u, v) => {
    const d = Math.hypot(u - 275, Math.max(0, Math.abs(v - 175) - 76))
    parent.visible = d < (mobile ? 274 : 525)
    near.visible = d < (safe ? 58 : mobile ? 83 : 142)
  }
}
