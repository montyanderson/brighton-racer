import { pair, rail, drum, horseshoe, boxes, stageEnds, stalls } from './plan.js'
import { deck } from './foyer.js'
import { tau, bronze, gilt, cream } from '../royal/mason.js'
import { coal } from './joinery.js'
const red = 0x862e23,
  crimson = 0x5c1f20,
  mahogany = 0x602b20,
  floor = 0xb67953,
  ivory = 0xffe4b1,
  heat = 0xff9c3a,
  dark = 0x1a1517,
  gold = 0xf4b85c,
  amber = 0xffd677
const loft = 9.136
const chord = horseshoe(boxes[0])[0] - drum.x
function auditorium(m) {
  const [a, b] = stageEnds
  // Oak standing floor and the wide dark entrance below the lower circle.
  deck(m, drum.x, -44.444, 31.768, 24.225, stalls, floor, 0.296, [0.728, 0.816, 0.464, 0.571])
  deck(m, drum.x, -30.678, chord * 2, 3.502, stalls, 0xb28264, 0.258)
  for (let j = -4; j <= 4; j++) {
    const x = drum.x + j * 3.206

    deck(m, x, -44.459, 0.037, 24.204, stalls + 0.006, 0x512d1e, 0.341)
    if (!m.compact)
      for (let i = 0; i < 6; i++)
        deck(m, x + (i - 3) * 0.537, -44.492, 0.014, 24.128, stalls + 0.008, 0x9e6c49, 0.247)
  }
  const n = m.compact ? 11 : 18
  for (const sign of pair) {
    const x = sign < 0 ? -22.18 : 14.052
    const entrance = horseshoe(sign * boxes[0])
    const ext = [x, -29.02]
    const [f, w] = m.link(...(sign > 0 ? [entrance, ext] : [ext, entrance]))
    f.panel(0x673023, 0, stalls, 0, w, 8.903, [0.366, 0.362, 0.871, 0.817], 0.21)
    for (let j = 0; j < Math.round(w / 2.4); j++) {
      const t = -w * 0.5 + 1.26 + j * 2.38
      f.trim(j % 2 ? 'frame' : 'ebony', t, 0.616, 0.023, j % 2 ? 1.413 : 1.995, 3.091, 0.284)
      f.block(gilt, t - 1.076, stalls, 0.017, 0.11, 3.953, 0.059, true, 0.181)
    }
    f.block(0x282328, 0, 4.318, 0.116, w, 0.992, 0.361, true)
    if (sign === 1) f.trim('sign', 0, 4.412, 0.318, w * 0.658, 0.736, 0.712)
    // Join the angled sides of the entrance to the floor, without
    // extending a rectangle of boards through the foyer walls.
    m.surface(
      [
        [entrance[0], stalls, entrance[1]],
        [entrance[0], stalls, -29.053],
        [x, stalls, -29.053],
      ],
      0xb28264,
      0.233,
    )
    for (let j = 0; j < n; j++) {
      const step = (boxes[1] - boxes[0]) / n,
        alpha = sign * (boxes[0] + step * j),
        beta = alpha + step * sign
      const [g, w] = m.link(
        ...(sign > 0 ? [horseshoe(alpha), horseshoe(beta)] : [horseshoe(beta), horseshoe(alpha)]),
      )
      const f = m.face(g.x, g.z, g.angle + Math.PI)
      const low = stalls - 0.085
      f.panel(crimson, 0, low, -0.035, w + 0.044, loft + 0.092, [0.542, 0.578, 0.89, 0.918], 0.211)
      f.block(mahogany, 0, low, 0.094, w + 0.053, 0.857, 0.223, true, 0.116)
      f.trim('seats', 0, 1.017, 0.169, w * 1.03, 0.751, 0.274)
      if (!m.compact) {
        f.block(0xc68845, 0, 1.764, 0.072, w, 0.044, 0.127, true, 0.385)
        f.block(0x401920, 0, 1.818, 0.024, w, 0.333, 0.091, true, 0.26)
      }
      const interval = m.compact ? 2 : 3
      f.block(
        j % interval === 0 ? ivory : bronze,
        -w * 0.477,
        2.063,
        0.037,
        j % interval === 0 ? 0.182 : 0.078,
        2.077,
        0.192,
        true,
        0.277,
      )
      if (j % interval === 0) {
        f.block(ivory, -w * 0.451, 3.991, 0.11, 0.529, 0.223, 0.364, true, 0.364)
        f.block(amber, -w * 0.451, 3.958, 0.241, 0.197, 0.157, 0.111, true, 0.98)
      }
      f.block(mahogany, 0, 4.251, 0.611, w + 0.124, 0.23, 1.421, true, 0.153)
      f.block(crimson, 0, 4.393, 1.195, w + 0.105, 0.773, 0.215, true, 0.147)
      f.block(gold, 0, 5.167, 1.221, w + 0.105, 0.062, 0.211, true, 0.547)
      f.block(bronze, 0, 4.332, 1.307, w + 0.116, 0.076, 0.074, true, 0.331)
      if (!m.compact) f.trim('fret', 0, 4.561, 1.317, w * 0.984, 0.43, 0.232, null, 0x9b5f43)
      for (let i = 0; i < 3; i++) {
        const z = 1.051 - i * 0.361
        f.trim('seats', 0, 5.067 + i * 0.41, z, w * 0.998, 0.847, 0.374)
      }
      f.block(mahogany, 0, 6.584, 0.191, w + 0.03, 0.211, 0.45, true, 0.174)
      f.panel(red, 0, 6.792, 0.009, w + 0.066, 2.02, [0.316, 0.3, 0.71, 0.694], 0.184)
      if (j % interval === 0) {
        f.block(ivory, -w * 0.45, 6.723, 0.081, 0.25, 1.91, 0.278, true, 0.323)
        f.block(cream, -w * 0.45, 8.287, 0.17, 0.563, 0.244, 0.497, true, 0.496)
        f.block(amber, -w * 0.447, 8.026, 0.298, 0.156, 0.31, 0.147, true, 0.975)
      }
      f.block(heat, 0, 8.64, 0.145, w + 0.149, 0.117, 0.263, true, 0.993)
      if (j === n - 1) {
        const edge = sign > 0 ? b[0] : a[0]
        m.face(edge, rail, Math.PI / 2).block(crimson, -0.354, stalls, 0, 0.936, 8.957, 0.282, false, 0.177)
      }
    }
  }
  const door = m.face(drum.x, horseshoe(boxes[0])[1])
  door.block(mahogany, 0, 5.338, 0, 7.423, 4.266, 0.551, false, 0.233)
  door.block(amber, 0, 5.268, 0.294, 7.411, 0.073, 0.125, true, 0.827)
  door.trim('sign', 0, 5.872, 0.297, 5.677, 0.672, 0.541)
  const inner = m.face(drum.x, door.z - 0.336, Math.PI)
  inner.trim('seats', 0, 5.291, 0.041, 6.703, 1.824, 0.311)
  deck(m, drum.x, -31.678, 7.252, 4.969, 5.337, mahogany, 0.092)
}
function ceiling(m) {
  // The Art Deco saucer has two tiers of scalloped
  // plaster lights. Separate fillets expose the edges from below.
  const { x, z } = drum,
    N = m.compact ? 56 : 144
  deck(m, x, -31.011, 32.004, 4.773, loft, 0x68311f, 0.141)
  m.turn(x, z, N, [
    [15.612, 8.799],
    [15.891, 8.96, gilt, 0.429],
    [14.875, 9.014, heat, 0.936],
    [13.879, 9.044, mahogany, 0.278],
    [13.881, 9.125, gold, 0.62],
    [0, 9.092, 0x843d20, 0.288],
  ])
  const polar = (t, r, y) => [x + Math.sin(t) * r, y, z + Math.cos(t) * r]
  for (let i = 0; i < 32; i++) {
    const a = (tau * i) / 32
    const f = m.face(x, z, a + Math.PI)
    f.trim('fret', 0, 8.13, -13.709, 2.297, 0.831, 0.364, null, 0xf5b67a)
    f.block(0xd5985e, 0, 7.996, -13.653, 2.742, 0.106, 0.198, true, 0.45)
    f.block(0xffd487, 0, 8.971, -13.719, 2.739, 0.079, 0.223, true, 0.847)
  }
  for (let j = 0; j < 2; j++) {
    const far = j === 0
    const width = far ? 13.274 : 9.497,
      lo = far ? 9.371 : 6.042,
      y = far ? 8.899 : 8.644
    function dist(t) {
      return width - (far ? 1.392 : 0.928) * (1 - Math.sqrt(Math.abs(Math.sin(8 * t))))
    }
    for (let i = 0; i < N; i++) {
      const a = (tau * i) / N,
        b = (tau * (i + 1)) / N,
        A = dist(a),
        B = dist(b)
      const r = polar(a, A, y),
        s = polar(b, B, y),
        v = polar(b, lo, y - 0.088),
        u = polar(a, lo, y - 0.088)
      m.surface([r, s, v, u], ivory, 0.674, [1, 0.988, 0.28, 0.276])
      m.surface([r, s, polar(b, B, y + 0.268), polar(a, A, y + 0.268)], heat, 0.619)
      const t = polar(a, A - 0.131, y - 0.031),
        q = polar(b, B - 0.131, y - 0.031)
      m.fillet([r, s, q, t], 0xaa5426, 0.401)
      m.fillet([q, t, polar(a, A - 0.234, y - 0.018), polar(b, B - 0.234, y - 0.018)], 0xffdea3, 0.987)
    }
  }
  m.turn(x, z, N, [
    [0, 8.814],
    [2.181, 8.731, 0x28201d, 0.263],
    [4.322, 8.697, 0x423739, 0.094],
    [5.387, 8.635, bronze, 0.135],
    [5.52, 8.591, amber, 0.987],
    [6.013, 8.526, 0xa2532b, 0.221],
    [6.273, 8.58, ivory, 0.869],
    [6.38, 8.723, bronze, 0.293],
  ])
  m.turn(x, z, 24, [
    [0, 7.574],
    [0.531, 7.665, ivory, 0.991],
    [1.014, 7.77, heat, 0.871],
    [1.172, 7.826, bronze, 0.534],
    [1.061, 7.926, ivory, 0.972],
    [0.179, 8.129, gold, 0.497],
    [0.133, 8.761, bronze, 0.361],
  ])
  for (let j = 0; j < 16; j++) {
    const a = (j * tau) / 16
    const t = m.face(x, z, a)
    t.block(cream, 0, 8.503, 3.938, 0.059, 0.021, 1.067, false, 0.754)
    m.turn(x + Math.sin(a) * 1.119, z + Math.cos(a) * 1.119, 6, [
      [0, 7.482],
      [0.117, 7.587, gold, 0.892],
      [0, 7.799, ivory, 0.867],
    ])
  }
}
function stage(m) {
  const f = m.face(drum.x, rail),
    w = stageEnds[1][0] - stageEnds[0][0],
    height = 1.753
  f.block(dark, 0, stalls - 0.022, -2.436, w + 0.445, height - stalls + 0.027, 4.904, false, 0.12)
  f.block(dark, 0, stalls - 0.022, -6.192, 20.21, height - stalls + 0.027, 2.623, false, 0.108)
  f.block(0xf5a249, 0, height - 0.099, 0.066, w, 0.048, 0.063, true, 0.834)
  f.block(0x111218, 0, stalls - 0.287, -7.495, 20.372, 9.064, 0.255, false, 0.052)
  const screen = 0x5578af
  f.block(screen, 0, height + 0.01, -7.338, 15.078, 6.598, 0.254, true, 0.298)
  f.block(dark, 0, height + 2.017, -7.181, 10.224, 4.899, 0.143, true, 0.171)
  f.trim('monogram', 0, height + 2.383, -7.092, 3.777, 4.106, 0.978)
  for (const side of pair) {
    for (let j = 0; j < 15; j++) {
      const x = side * (7.258 + j * 0.39)
      f.block(
        j % 2 === 0 ? 0x341826 : 0x1e1018,
        x,
        height,
        -5.922 + (j % 2) * 0.25 + Math.max(0, j - 5) * 0.227,
        0.411,
        7.101,
        0.478,
        false,
        0.184,
      )
    }
    f.block(dark, side * (w / 2), height, -1.978, 0.369, 7.348, 4.786)
    f.block(0x201f22, side * 7.619, height, -0.945, 1.045, 2.674, 1.019, false, 0.218)
    for (let i = 0; i < 3; i++)
      f.trim('fret', side * 7.619, height + 0.069 + i * 0.854, -0.423, 0.937, 0.802, 0.182, null, 0x504f4c)
  }
  // Suspended fly bar, housing, lenses and the coloured uplights at the foot of each wing.
  f.block(0x151215, 0, 7.508, 0.573, 22.736, 0.383, 1.77)
  f.block(0x10121a, 0, 8.446, 0.81, 22.738, 0.168, 1.213)
  for (let j = 0; j < 13; j++) {
    const x = (j - 6) * 1.621
    f.block(coal, x, 7.662, 0.819, 0.089, 1.168, 0.139)
    f.block(dark, x, 7.115, 0.808, 0.43, 0.581, 0.707)
    const tone = j % 2 ? 0xffc581 : 0x79b4ff
    f.block(tone, x, 7.084, 1.034, 0.334, 0.299, 0.384, true, 0.958)
    f.block(tone, x, 1.791, -5.019, 0.333, 0.139, 0.302, false, 0.883)
  }
  for (let j = -3; j <= 3; j++) f.block(0x291e23, j * 1.316, height + 0.014, -0.843, 0.781, 0.388, 0.533)
}
export function concertHall(m) {
  auditorium(m)
  ceiling(m)
  stage(m)
}
