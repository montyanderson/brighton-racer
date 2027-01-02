import * as T from 'three'
import { mesh } from './art.js'
import { coachPanels, grille, exhaust, flankPoint } from './coachPanels.js'
import { cabin, moulding, surface, trimLine } from './bodywork.js'
import { doors, crease, bonnet } from './undercliffTrim.js'
import { touringCab, tourers } from './cabriolet.js'

const leaf = new T.MeshStandardMaterial({ color: 0x305336, roughness: 0.79 })
const posy = new T.IcosahedronGeometry(0.5, 0)
const petals = new T.IcosahedronGeometry(0.5, 1)

// Three trays of cut flowers in galvanised buckets on an ash-slatted
// flatbed. Keep their layout deterministic for the packed traffic mesh.
function porter(k) {
  const { L, w, part, c, sides, black, chrome, steel, ivory, biscuit, graphite, playable, stick } = k
  coachPanels(
    k,
    [
      [-L, 0.692, 0.236, 1.039],
      [-1.765, 0.805, 0.154, 1.154],
      [-1.562, 0.848, 0.142, 1.209],
      [-1.193, w, 0.137, 1.208],
      [-0.668, 0.84, 0.152, 1.172],
      [-0.235, 0.828, 0.187, 1.159],
      [-0.143, 0.82, 0.192, 1.057],
      [-0.037, 0.798, 0.209, 0.754],
      [0.672, 0.811, 0.217, 0.727],
      [1.164, w, 0.197, 0.726],
      [1.661, 0.828, 0.218, 0.719],
      [L, 0.767, 0.239, 0.724],
    ],
    true,
  )
  const cab = cabin(k, {
    belt: 1.165,
    start: -1.759,
    front: -1.394,
    rear: -0.314,
    end: -0.182,
    base: 0.785,
    top: 0.714,
    curve: 0.053,
    screen: 0.119,
    roof: ivory,
    post: ivory,
    centre: 0.312,
    thick: 0.021,
    doors: 0,
    wide: 0.124,
  })
  doors(k, 1.15, 0.309, [
    [-1.557, -1.488],
    [-0.226, -0.224],
  ])
  grille(k, 0, 0.631, -L, 0.677, 0.301, 5, false, chrome)
  part(chrome, 0, 0.888, -L, 0.925, 0.026, 0.045)
  k.bumper(chrome, 0.386, -L, 1.559, 0.104)
  k.bumper(graphite, 0.305, L, 1.49, 0.136)
  k.plates(0.292, 0.479, -L - 0.064, L + 0.053)
  part(ivory, 0, 0.762, 0.885, 1.676, 0.11, 1.891)
  for (const s of sides) {
    k.lamps(-1, s * 0.559, 0.728, -L, 0.264)
    k.lamps(-1, s * 0.585, 0.976, -L, 0.103, k.orange)
    k.lamps(1, s * 0.594, 0.49, L, 0.161)
    k.lamps(1, s * 0.406, 0.489, L, 0.11, k.orange)
    k.sign('NORTH LAINE', '#f7e9c6', '#6e2f25', s * 0.879, 1.009, -0.856, 0.703, 0.147, (s * Math.PI) / 2)
    for (const z of [-0.02, 0.841, 1.768]) part(steel, s * 0.802, 1.02, z, 0.059, 0.527, 0.067)
    for (let j = 0; j < 3; j++) part(biscuit, s * 0.796, 0.892 + j * 0.139, 0.871, 0.048, 0.098, 1.882)
    if (playable)
      for (const z of [-0.02, 0.841, 1.768])
        for (let i = 0; i < 3; i++) k.ball(chrome, s * 0.836, 0.89 + 0.139 * i, z, 0.016, 0.025, 0.025)
    moulding(k, ivory, 0.021, (t) => cab.flank(s, 0.32, t), 8)
    stick(chrome, [s * 0.807, 1.269, 0.008], [s * 0.807, 1.269, 1.812], 0.027)
    for (const yy of [0.91, 1.101]) part(c, s * 0.759, yy, 1.826, 0.063, 0.079, 0.098)
  }
  part(c, 0, 0.996, L - 0.039, 1.584, 0.396, 0.102)
  k.sign('NORTH LAINE FLOWERS', '#fff1cb', '#73322c', 0, 1.002, L + 0.022, 1.411, 0.173)
  k.sign('FLOWERS', '#f3ead4', '#4a3725', 0, 1.029, -L - 0.024, 0.674, 0.122, Math.PI)
  exhaust(k, 0.523, 0.249, L)
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 4; j++) {
      const x = (i - 1) * 0.481,
        z = 0.194 + j * 0.452
      const h = 1.409 + 0.164 * Math.sin(4 * i + j * 2.17)
      const pigment = [k.coral, k.gold, ivory, k.orange, k.coral][(3 * i + 2 * j) % 5]
      part(steel, x, 0.995, z, 0.382, 0.396, 0.362)
      part(chrome, x, 1.166, z, 0.421, 0.048, 0.408)
      mesh(k.body, petals, leaf, x, (h + 1.111) / 2, z, 0.472, h - 1.01, 0.453)
      for (let n = 0; n < (playable ? 11 : 5); n++) {
        const r = n === 0 ? 0 : 0.119 + (n % 4) * 0.028,
          a = n * 2.399 + i * 0.148
        const px = x + r * Math.sin(a),
          pz = z + r * Math.cos(a)
        const y = h + 0.101 - r * 0.42 + 0.052 * Math.sin((n + i) * 1.422)
        const material = (i + n * 3) % 8 === 0 ? ivory : pigment
        mesh(k.body, playable ? petals : posy, material, px, y, pz, 0.124, 0.119, 0.133)
        if (!playable) continue
        mesh(k.body, posy, k.brass, px, y + 0.048, pz, 0.069, 0.041, 0.059)
        mesh(k.body, posy, leaf, px, y - 0.087, pz, 0.048, 0.226, 0.09).rotation.set(
          0.657 * Math.cos(a),
          a,
          -0.427,
        )
      }
    }
}

// Rubber ring with long flat sides and round ends. Tiny drive wheels
// underneath, one central seat and an illuminated pickup mast.
function dodger(k) {
  const { c, black, chrome, ivory, rubber, part, sides, L, graphite, stick, playable } = k
  const shape = (a) => Math.sign(a) * Math.abs(a) ** 0.704
  const rim = (a, d, h) => [shape(Math.sin(a)) * (0.75 + d), h, shape(Math.cos(a)) * (1.176 + d)]
  surface(k, rubber, 92, 22, (u, t) => {
    const a = t * Math.PI * 2
    return rim(u * Math.PI * 2, 0.097 * Math.cos(a) - 0.051, 0.264 + 0.146 * Math.sin(a))
  })
  for (const y of [0.216, 0.31]) moulding(k, black, 0.015, (t) => rim(t * 2 * Math.PI, 0.041, y), 72)
  moulding(k, chrome, 0.021, (t) => rim(t * 2 * Math.PI, -0.056, 0.417), 68)
  coachPanels(
    k,
    [
      [-L, 0.299, 0.296, 0.476],
      [-1.043, 0.479, 0.278, 0.575, 0.03],
      [-0.877, 0.573, 0.278, 0.684, 0.044],
      [-0.593, 0.631, 0.268, 0.791, 0.054],
      [-0.496, 0.655, 0.258, 0.779, 0.038],
      [-0.261, 0.681, 0.233, 0.725, 0.036],
      [0.172, 0.672, 0.217, 0.69, 0.027],
      [0.532, 0.648, 0.229, 0.803, 0.039],
      [0.871, 0.534, 0.243, 0.914],
      [1.082, 0.421, 0.266, 0.727],
      [L, 0.241, 0.265, 0.526],
    ],
    false,
    { front: -0.505, rear: 0.517, floor: 0.191 },
  )
  part(black, 0, 0.259, 0, 1.065, 0.182, 1.234)
  k.cockpit({ x: 0, y: 0.428, z: 0.128, mat: k.leather, one: true, dash: 0.882, wheelZ: -0.243 })
  part(k.leather, 0, 0.671, 0.434, 0.828, 0.508, 0.174).rotation.x = 0.167
  for (let j = -3; j <= 3; j++)
    part(k.leather, j * 0.103, 0.678, 0.339, 0.089, 0.409, 0.091).rotation.x = 0.13
  part(chrome, 0, 0.829, -0.55, 0.904, 0.038, 0.057)
  part(k.tint, 0, 0.903, -0.51, 0.803, 0.138, 0.022).rotation.x = 0.281
  for (const s of sides) {
    const f = s * 0.371
    k.ball(ivory, f, 0.596, -0.972, 0.305, 0.131, 0.208)
    k.ball(k.light, f, 0.614, -1.026, 0.221, 0.084, 0.121)
    k.ball(black, s * 0.317, 0.695, 1.076, 0.263, 0.214, 0.117)
    k.lamps(1, s * 0.317, 0.706, 1.124, 0.133, k.tail)
    moulding(
      k,
      chrome,
      0.021,
      (t) => flankPoint(k, s, 0.697 + 0.075 * Math.cos(5 * t), -0.618 + 1.393 * t),
      25,
    )
    if (playable)
      for (let j = 0; j < 9; j++) {
        const a = 0.584 + j * 0.242
        const [x, y, z] = rim(a * s, -0.059, 0.441)
        k.ball(j % 2 === 0 ? k.light : k.orange, x, y, z, 0.044, 0.054, 0.049)
      }
    stick(chrome, [s * 0.472, 0.641, 0.553], [s * 0.436, 0.995, 0.612], 0.037)
  }
  stick(chrome, [-0.441, 0.998, 0.61], [0.441, 0.998, 0.61], 0.047)
  k.disc(ivory, 0, 0.648, -1.103, 0.216)
  k.sign('26', '#f5e5c3', '#34211d', 0, 0.653, -1.123, 0.145, 0.126, Math.PI)
  stick(black, [0.387, 0.823, 0.674], [0.387, 1.711, 0.867], 0.027)
  stick(chrome, [0.387, 1.622, 0.841], [0.387, 1.984, 0.929], 0.021)
  k.ball(k.orange, 0.387, 1.974, 0.925, 0.108, 0.148, 0.108)
  part(graphite, 0.387, 1.894, 0.907, 0.127, 0.039, 0.14)
  for (const dx of [-0.149, 0.149]) part(black, dx, 0.506, -1.085, 0.124, 0.032, 0.031)
  k.sign('PALACE PIER', '#411c17', '#fff6cc', 0, 0.618, L + 0.003, 0.443, 0.081)
}
export function downsStreet(k) {
  return { porter, dodger, southdown, skipper }[k.type](k)
}

// Inspired by post-war coaches on the South Coast. Two-tone
// waist rails, split screens, roof lights and a roller blind.
function southdown(k) {
  const { c, L, w, part, panel, sides, ivory, black, chrome, steel, orange, playable, brass } = k
  coachPanels(
    k,
    [
      [-L, 0.883, 0.437, 1.582],
      [-3.692, 1.034, 0.398, 1.567],
      [-3.513, 1.146, 0.341, 1.537],
      [-3.182, 1.197, 0.309, 1.521],
      [-2.171, w, 0.308, 1.512],
      [-1.648, 1.198, 0.304, 1.514],
      [0.292, 1.196, 0.301, 1.508],
      [1.566, 1.196, 0.306, 1.519],
      [2.16, w, 0.312, 1.536],
      [3.173, 1.183, 0.324, 1.572],
      [3.631, 1.091, 0.375, 1.637],
      [L, 0.815, 0.506, 1.681],
    ],
    true,
  )
  const { strip, flank, topPanel } = cabin(k, {
    belt: 1.536,
    start: -3.769,
    front: -3.437,
    rear: 3.346,
    end: 3.673,
    base: 1.151,
    top: 1.081,
    curve: 0.236,
    screen: 0.28,
    lip: 0.238,
    cap: 0.231,
    wide: 0.032,
    post: ivory,
    edge: chrome,
    roof: ivory,
    thick: 0.041,
    doors: 0,
    noMirrors: true,
  })
  for (const s of sides) {
    moulding(k, ivory, 0.039, (t) => strip(s, 0.5, t), 14)
    moulding(k, steel, 0.014, (t) => strip(s, 0.5, t), 14)
    moulding(k, ivory, 0.047, (t) => flank(s, t, 0.976), 26)
    moulding(k, chrome, 0.031, (t) => flank(s, t, 0.815), 26)
    moulding(k, ivory, 0.057, (t) => flank(s, t, 0.006), 29)
    // Narrow front bay for the entrance and six big passenger bays.
    for (let i = 0; i < 7; i++) {
      const u = 0.117 + i * 0.126
      moulding(k, ivory, i === 0 ? 0.041 : 0.033, (t) => flank(s, u, t), 9)
      if (playable) moulding(k, chrome, 0.012, (t) => flank(s, u + 0.043 * t, 0.831), 6)
    }
    if (playable)
      for (let j = 0; j < 5; j++) {
        const u = 0.194 + 0.142 * j
        surface(
          k,
          k.glass,
          6,
          6,
          (t, v) => topPanel(s < 0 ? 0.026 + 0.069 * t : 0.905 + 0.069 * t, u + 0.113 * v, 0.011),
          true,
        )
      }
    part(ivory, s * 1.207, 1.367, -0.042, 0.063, 0.124, 6.414)
    part(brass, s * 1.229, 1.247, -0.042, 0.031, 0.019, 6.336)
    k.sign('S O U T H D O W N', '#27543f', '#f9db91', s * 1.212, 1.053, 0.206, 2.05, 0.174, (s * Math.PI) / 2)
    k.lamps(-1, s * 0.751, 0.898, -L, 0.236)
    k.lamps(-1, s * 0.895, 1.142, -L + 0.024, 0.088, orange)
    k.lamps(-1, s * 0.623, 0.547, -L, 0.117, ivory)
    part(ivory, s * 0.742, 1.453, -L, 0.323, 0.045, 0.03)
    k.lamps(1, s * 0.695, 0.892, L, 0.141)
    k.lamps(1, s * 0.698, 1.067, L, 0.127, k.orange)
    k.lamps(1, s * 0.698, 0.708, L, 0.1, ivory)
    k.stick(chrome, [s * 1.076, 2.38, -3.232], [s * 1.339, 2.325, -3.491], 0.026)
    part(c, s * 1.343, 2.186, -3.487, 0.142, 0.287, 0.092)
    part(chrome, s * 1.343, 2.186, -3.436, 0.12, 0.235, 0.023)
    if (playable) {
      for (const z of [-1.409, -0.269, 0.771, 1.421]) {
        panel(black, s * 1.196, 0.624, z, 0.016, 0.58, 0.012)
        part(chrome, s * 1.206, 0.855, z + 0.086, 0.034, 0.046, 0.137)
      }
      panel(chrome, s * 1.196, 0.375, 0, 0.034, 0.032, 3.013)
    }
  }
  // Split entrance doors and recessed running board by the front axle.
  for (const z of [-3.413, -3.039, -2.711]) {
    const x = z < -3.2 ? -1.165 : -1.203
    panel(black, x, 0.96, z, 0.036, 1.277, 0.034)
    panel(steel, x - 0.018, 0.946, z - 0.039, 0.018, 1.286, 0.03)
  }
  part(black, -1.181, 0.288, -3.058, 0.21, 0.109, 0.795)
  part(chrome, -1.237, 0.285, -3.058, 0.17, 0.049, 0.783)
  part(ivory, 0, 2.753, -3.393, 1.674, 0.413, 0.39)
  part(black, 0, 2.754, -3.597, 1.457, 0.276, 0.042)
  k.sign('52   BRIGHTON', '#151d18', '#fff1c1', 0, 2.749, -3.622, 1.38, 0.209, Math.PI)
  k.sign('52', '#131f18', '#fcebc4', 0, 2.712, 3.562, 0.411, 0.203)
  part(ivory, 0, 2.707, 3.408, 0.821, 0.282, 0.285)
  k.bumper(chrome, 0.417, -L - 0.041, 1.992, 0.177)
  k.bumper(chrome, 0.523, L, 1.916, 0.187)
  part(chrome, 0, 0.983, -L, 1.02, 0.692, 0.104)
  grille(k, 0, 0.982, -L - 0.059, 0.951, 0.623, 17, true, steel)
  part(black, 0, 1.191, -L - 0.11, 0.536, 0.119, 0.047)
  k.sign('Southdown', '#184132', '#f7efa2', 0, 1.197, -L - 0.14, 0.532, 0.105, Math.PI)
  for (const s of sides) k.stick(chrome, [0.603 * s, 1.452, -L - 0.039], [0, 1.318, -L - 0.067], 0.029)
  grille(k, 0, 1.09, L, 0.966, 0.516, 9)
  k.plates(0.516, 0.707, -L - 0.146, L + 0.089)
  exhaust(k, 0.757, 0.387, L)
}

// Amphibious launch. The wraparound rubbing strake sits just above
// its loaded waterline. Twin shrouded screws below the counter.
function skipper(k) {
  const { c, L, w, chrome, ivory, brass, part, sides, black, graphite, playable, stick } = k
  const { start, end } = tourers.skipper
  coachPanels(
    k,
    [
      [-L, 0.327, 0.573, 0.943],
      [-2.188, 0.626, 0.396, 0.972],
      [-2.011, 0.817, 0.276, 1.006],
      [-1.776, 0.966, 0.198, 1.027],
      [-1.319, w, 0.197, 1.083],
      [-0.872, 0.969, 0.182, 1.043],
      [-0.461, 0.958, 0.177, 0.988],
      [0.404, 0.956, 0.173, 0.951],
      [0.951, 0.983, 0.183, 0.969],
      [1.361, w, 0.195, 0.992],
      [1.843, 0.992, 0.216, 1.004],
      [2.227, 0.872, 0.226, 0.979],
      [L, 0.765, 0.279, 0.963],
    ],
    false,
    { front: start + 0.022, rear: end - 0.033, floor: 0.377 },
  )
  touringCab(k, ivory, chrome, true)
  doors(
    k,
    0.938,
    0.574,
    [
      [-0.523, -0.474],
      [0.71, 0.604],
    ],
    chrome,
  )
  crease(k, ivory, [0.913, -2.194], [0.827, 2.241], 0.041, 0.019)
  crease(k, chrome, [0.856, -2.075], [0.762, 2.219], 0.017, 0.022)
  bonnet(k, ivory, [0.054, -2.307, 0.052], [0.631, -0.706, 0.14])
  k.bumper(chrome, 0.517, L, 1.608, 0.104)
  k.plates(0, 0.724, -L, L + 0.059)
  k.mirrors(0.957, 1.113, -0.522, chrome)
  part(chrome, 0, 0.934, -L, 0.486, 0.067, 0.103)
  part(black, 0, 0.803, -L, 0.362, 0.1, 0.064)
  k.sign('S K  4 A', '#21333b', '#f9edd2', 0, 0.801, -L - 0.043, 0.346, 0.076, Math.PI)
  grille(k, 0, 0.998, 1.726, 0.902, 0.071, 13, true, chrome)
  part(graphite, 0, 1.031, 1.734, 0.947, 0.062, 0.679)
  for (let i = 0; i < 9; i++) part(c, 0, 1.074, 1.446 + i * 0.072, 0.939, 0.023, 0.043).rotation.x = 0.243
  for (const s of sides) {
    k.ball(c, s * 0.688, 0.918, -2.015, 0.337, 0.416, 0.473)
    k.lamps(-1, s * 0.689, 0.963, -2.225, 0.257)
    k.lamps(-1, s * 0.688, 0.762, -2.166, 0.093, k.orange)
    trimLine(
      k,
      chrome,
      [
        [s * 0.233, 0.69, -L],
        [s * 0.579, 0.678, -2.198],
        [s * 0.857, 0.681, -1.927],
      ],
      0.041,
    )
    k.ball(c, s * 0.674, 0.931, L - 0.132, 0.215, 0.399, 0.198)
    k.lamps(1, s * 0.667, 0.91, L, 0.159)
    k.lamps(1, s * 0.667, 0.746, L, 0.09, k.orange)
    k.disc(black, 0.431 * s, 0.338, L, 0.296, 0.185)
    k.disc(graphite, 0.431 * s, 0.338, L + 0.11, 0.248, 0.062)
    k.tube(chrome, 0.431 * s, 0.338, L + 0.133, 0.138)
    k.disc(brass, 0.431 * s, 0.338, L + 0.137, 0.067, 0.065)
    for (let j = 0; j < 4; j++) {
      const a = (j * Math.PI) / 2
      part(
        brass,
        0.431 * s + 0.067 * Math.cos(a),
        0.338 + 0.067 * Math.sin(a),
        L + 0.142,
        0.106,
        0.048,
        0.017,
      ).rotation.z = a + 0.319
    }
    exhaust(k, 0.72 * s, 0.486, L + 0.071, 0.073)
    if (playable) {
      for (const z of [-1.271, 1.461]) {
        const h = z < 0 ? 1.094 : 1.015
        for (const dx of [-0.044, 0.044])
          stick(chrome, [s * 0.708, h - 0.062, z + dx], [s * 0.708, h + 0.023, z + dx], 0.024)
        part(chrome, s * 0.708, h + 0.031, z, 0.047, 0.029, 0.203)
      }
      for (let j = 0; j < 4; j++)
        part(ivory, s * 0.965, 0.69, -0.304 + j * 0.073, 0.033, 0.187, 0.047).rotation.x = 0.144
    }
  }
  part(chrome, 0, 1.101, -1.909, 0.083, 0.174, 0.084)
  part(k.coral, -0.054, 1.168, -1.919, 0.099, 0.067, 0.113)
  part(leaf, 0.054, 1.168, -1.919, 0.099, 0.067, 0.113)
}
