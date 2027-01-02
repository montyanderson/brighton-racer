import { grille, exhaust, spoiler } from './coachPanels.js'
import { trimLine, moulding, surface } from './bodywork.js'

// Twin wishbones, long-travel strut and coil at each corner, open cage
// clear of the driver's head and a battery of lamps across the roof.
function sandcat(k) {
  const {
    c,
    chrome,
    black,
    graphite,
    gold,
    steel,
    tail,
    light,
    part,
    panel,
    stick,
    sign,
    skin,
    sides,
    playable,
  } = k
  const [x, y, z] = k.spec.seat
  const base = 1.686
  skin(c, [
    [-1.891, 0.318, 0.539, 0.711],
    [-1.731, 0.544, 0.37, 0.811],
    [-1.391, 0.617, 0.328, 0.87],
    [-0.842, 0.713, 0.333, 0.95],
    [-0.572, 0.802, 0.356, 0.931],
  ])
  skin(c, [
    [0.549, 0.762, 0.324, 0.878],
    [0.67, 0.813, 0.324, 0.924],
    [1.007, 0.656, 0.31, 0.887],
    [1.508, 0.567, 0.352, 0.846],
    [1.731, 0.494, 0.427, 0.829],
  ])
  part(black, 0, 0.539, 0.086, 1.632, 0.269, 1.729)
  part(graphite, 0, 0.988, 0.685, 1.22, 0.628, 0.143).rotation.x = 0.169
  k.cockpit({ x, y, z, mat: graphite, dash: 1.393, wheelZ: -0.349 })
  part(black, 0, 0.784, -0.531, 1.483, 0.191, 0.172)
  const fly = (u, t) => [
    (2 * u - 1) * (0.73 - 0.057 * t),
    0.959 + 0.262 * t,
    -0.787 + 0.184 * t + 0.054 * (2 * u - 1) ** 2,
  ]
  surface(k, k.tint, 17, 5, fly, true)
  moulding(k, black, 0.016, (u) => fly(u, 1))
  for (const s of sides) {
    trimLine(
      k,
      graphite,
      [
        [s * 0.547, 0.749, -1.672],
        [s * 0.748, 0.937, -0.782],
        [s * 0.616, base, -0.314],
        [s * 0.583, base, 0.738],
        [s * 0.631, 1.023, 1.482],
        [s * 0.637, 0.349, 0.817],
        [s * 0.631, 0.344, -0.741],
        [s * 0.547, 0.749, -1.672],
      ],
      0.082,
    )
    stick(graphite, [s * 0.704, 0.342, 0.759], [s * 0.583, base, 0.738], 0.084)
    stick(graphite, [s * 0.611, base, 0.728], [-s * 0.611, 1.073, 0.692], 0.044)
    stick(graphite, [s * 0.739, 0.737, -0.716], [s * 0.778, 1.109, 0.703], 0.069)
    stick(black, [s * 0.791, 0.855, -0.563], [s * 0.794, 1.067, 0.37], 0.035)
    panel(c, s * 0.803, 0.711, 0.083, 0.054, 0.473, 1.428)
    sign('98', '#fff9da', '#221d1e', s * 0.839, 0.717, 0.091, 0.439, 0.343, (s * Math.PI) / 2)
    for (const zz of [-1.365, 1.365]) {
      for (const a of sides) {
        stick(black, [s * 0.377, 0.473, zz + a * 0.362], [s * 0.851, 0.434, zz], 0.077)
        stick(steel, [s * 0.412, 0.772, zz + a * 0.294], [s * 0.819, 0.577, zz], 0.059)
      }
      stick(steel, [s * 0.481, 1.067, zz], [s * 0.822, 0.414, zz], 0.078)
      stick(chrome, [s * 0.513, 0.967, zz], [s * 0.822, 0.424, zz], 0.057)
      stick(graphite, [s * 0.316, 0.831, zz - 0.148], [s * 0.481, 1.067, zz], 0.069)
      stick(graphite, [s * 0.316, 0.831, zz + 0.148], [s * 0.481, 1.067, zz], 0.069)
      if (playable)
        moulding(
          k,
          gold,
          0.017,
          (t) => {
            const phase = 13.5 * Math.PI * t
            return [
              s * (0.509 + 0.227 * t + 0.056 * Math.sin(phase)),
              1.016 - 0.44 * t + 0.029 * Math.sin(phase),
              zz + 0.063 * Math.cos(phase),
            ]
          },
          94,
        )
      else stick(gold, [s * 0.509, 0.992, zz], [s * 0.718, 0.587, zz], 0.128)
      const fender = (u, t) => {
        const a = (t - 0.5) * 2.073
        return [
          s * (0.631 + u * 0.407),
          0.447 + (0.563 - 0.037 * Math.abs(2 * u - 1) ** 3) * Math.cos(a),
          zz + 0.562 * Math.sin(a),
        ]
      }
      surface(k, c, 8, 21, fender, s > 0)
      moulding(k, black, 0.029, (t) => fender(1, t), 19)
      for (const t of [0.227, 0.773]) stick(graphite, [s * 0.432, 0.778, zz], fender(0.498, t), 0.043)
    }
    trimLine(
      k,
      black,
      [
        [s * 0.569, 0.656, -1.65],
        [s * 0.523, 0.568, -1.919],
        [s * 0.337, 0.328, -1.836],
        [s * 0.508, 0.37, -1.392],
      ],
      0.087,
    )
    k.lamps(-1, s * 0.369, 0.729, -1.877, 0.175, light, black)
    part(tail, s * 0.469, 0.852, 1.745, 0.251, 0.076, 0.067)
    stick(steel, [s * 0.284, 0.826, 1.572], [s * 0.468, 0.754, 1.859], 0.092)
    exhaust(k, s * 0.456, 0.753, 1.869, 0.127)
    part(graphite, s * 0.369, 0.781, 1.576, 0.209, 0.338, 0.514).rotation.z = -s * 0.37
    for (let j = 0; j < 3; j++)
      stick(chrome, [s * 0.454, 0.881, 1.426 + 0.113 * j], [s * 0.506, 0.659, 1.543 + 0.119 * j], 0.048)
    k.lamps(-1, s * 0.443, 1.737, -0.369, 0.128, light, black)
    k.lamps(-1, s * 0.223, 1.737, -0.369, 0.128, light, black)
    moulding(k, graphite, 0.039, (t) => [s * 0.689, 0.438 + 0.102 * t, -0.834 + 1.609 * t], 12)
  }
  for (const zz of [-0.312, 0.733]) stick(graphite, [-0.617, base, zz], [0.617, base, zz], 0.072)
  part(c, 0, base, -0.021, 1.213, 0.062, 0.733)
  part(black, 0, 0.633, -1.883, 1.074, 0.083, 0.099)
  part(black, 0, 0.32, -1.813, 0.713, 0.078, 0.117)
  part(black, 0, 0.458, 1.741, 1.31, 0.126, 0.171)
  grille(k, 0, 0.784, 1.741, 0.536, 0.296, 5)
  k.plates(0.466, 0.527, -1.891, 1.879)
}

function juggernaut(k) {
  const { L, c, w, black, chrome, tail, light, ivory, coral, sides, part, panel, stick, sign, playable } = k
  part(black, 0, 0.575, 0.116, 1.787, 0.548, 5.318)
  part(c, 0, 0.608, -2.593, 2.236, 0.812, 0.894)
  part(c, 0, 1.23, -1.799, 2.256, 0.341, 2.311)
  part(c, 0, 1.706, -0.845, 2.207, 1.307, 0.579)
  const screen = (u, t) => {
    const a = 2 * u - 1
    return [
      a * (1.071 - 0.149 * t),
      1.351 + 1.039 * t - 0.025 * (1 - t) * (1 - a * a),
      -L + 0.023 + 0.148 * a * a + 0.399 * t - 0.202 * t * (1 - t),
    ]
  }
  surface(k, k.glass, 28, 10, screen, true)
  moulding(k, black, 0.065, (t) => screen(t, 0), 21)
  moulding(k, c, 0.071, (t) => screen(t, 1), 21)
  part(c, 0, 2.403, -1.648, 2.041, 0.14, 1.807)
  part(black, 0, 1.565, -1.757, 1.795, 0.521, 1.429)
  part(ivory, 0, 2.4, -2.544, 2.181, 0.151, 0.365).rotation.x = 0.096
  sign('J U G G E R N A U T', '#edece6', '#102943', 0, 2.391, -2.731, 1.868, 0.147, Math.PI)
  grille(k, 0, 0.924, -L - 0.077, 1.253, 0.696, 11)
  grille(k, 0, 0.397, -L - 0.057, 1.199, 0.244, 21, true)
  part(black, 0, 0.181, -L - 0.017, 2.357, 0.09, 0.326)
  part(black, 0, 1.212, -0.596, 1.918, 1.392, 0.444)
  part(c, 0, 1.026, 1.517, 1.719, 0.168, 2.692)
  for (const s of sides) {
    const side = (u, t) => {
      const p = screen(s < 0 ? 0 : 1, t)
      return [p[0] + s * u * 0.101, p[1], p[2] * (1 - u) - 1.051 * u]
    }
    surface(k, k.glass, 13, 7, side, s > 0)
    for (const u of [0, 0.684, 1]) moulding(k, black, 0.046, (t) => side(u, t))
    moulding(k, c, 0.069, (t) => side(t, 1))
    moulding(k, ivory, 0.057, (t) => side(t, 0))
    part(black, s * 1.111, 2.03, -2.331, 0.378, 0.148, 0.169)
    part(chrome, s * 1.111, 2.032, -2.245, 0.325, 0.116, 0.036)
    panel(coral, s * 1.129, 1.138, -1.807, 0.027, 0.087, 2.196)
    part(black, s * 0.897, 0.731, -L - 0.023, 0.454, 0.218, 0.132)
    part(light, s * 0.915, 0.759, -L - 0.094, 0.364, 0.092, 0.047)
    part(black, s * 0.886, 0.398, -L - 0.026, 0.394, 0.254, 0.124)
    k.lamps(-1, s * 0.871, 0.396, -L - 0.108, 0.134)
    for (const r of [-1, 1]) {
      const a = r * 1.712
      const brow = (u, t) => [
        s * (0.791 + 0.378 * u),
        0.507 + 0.586 * Math.sin(Math.PI * t),
        a + 0.636 * Math.cos(Math.PI * t),
      ]
      surface(k, c, 5, 31, brow, s < 0)
      moulding(k, black, 0.046, (t) => brow(1, t), 32)
    }
    part(c, s * 1.031, 0.714, 0.051, 0.218, 1.025, 2.101)
    panel(black, s * 1.109, 0.219, 0.037, 0.174, 0.114, 2.317)
    part(coral, s * 1.114, 0.282, 0.04, 0.106, 0.052, 2.223)
    sign('99', '#fbf1cc', '#151e31', s * 1.151, 0.783, -0.547, 0.716, 0.651, (s * Math.PI) / 2)
    part(black, s * 1.141, 0.746, 0.451, 0.074, 0.528, 0.956)
    for (let j = 0; j < 6; j++)
      panel(chrome, s * 1.184, 0.75, 0.114 + 0.127 * j, 0.042, 0.452, 0.033).rotation.x = -0.347
    part(c, s * 0.962, 0.709, 2.609, 0.391, 0.781, 0.518)
    k.lamps(1, s * 0.976, 0.739, 2.877, 0.198, tail)
    k.lamps(1, s * 0.976, 0.497, 2.869, 0.134, k.orange)
    stick(chrome, [s * 0.676, 0.933, -0.254], [s * 0.691, 2.157, -0.283], 0.222)
    stick(black, [s * 0.67, 2.072, -0.282], [s * 0.677, 2.316, -0.289], 0.186)
    if (playable) {
      for (let j = 0; j < 8; j++) panel(black, s * 0.429, 1.126, 0.442 + j * 0.248, 0.38, 0.054, 0.046)
      for (let j = 0; j < 7; j++)
        k.disc(chrome, s * 0.684, 1.28 + j * 0.092, -0.276, 0.25, 0.034).rotation.x = 0
    }
    stick(black, [s * 0.627, 1.024, 2.016], [s * 0.667, 1.698, 2.538], 0.099)
    exhaust(k, s * 0.637, 0.393, 2.924, 0.213)
  }
  spoiler(k, 1.679, 2.586, w * 1.93, 0.433, 1.076, ivory)
  part(black, 0, 0.572, 2.794, 2.218, 0.19, 0.241)
  grille(k, 0, 0.834, 2.798, 1.486, 0.388, 14, true)
  part(black, 0, 1.226, 0.817, 0.639, 0.319, 1.532)
  for (let i = 0; i < 7; i++) panel(chrome, 0, 1.397, 0.787 + 0.107 * i, 0.458, 0.059, 0.051)
  grille(k, 0, 1.246, 1.568, 0.541, 0.216, 6)
  k.plates(0.593, 0.54, -L - 0.148, 2.937)
}

export function beachRacers(k) {
  if (k.type === 'sandcat') sandcat(k)
  else if (k.type === 'juggernaut') juggernaut(k)
  else fuse(k)
}

function fuse(k) {
  const {
    L,
    c,
    graphite,
    black,
    chrome,
    steel,
    ivory,
    tail,
    gold,
    part,
    panel,
    skin,
    stick,
    sides,
    sign,
    playable,
  } = k
  skin(c, [
    [-L, 0.227, 0.162, 0.216],
    [-2.963, 0.29, 0.132, 0.311],
    [-2.446, 0.288, 0.132, 0.374],
    [-1.759, 0.31, 0.139, 0.409],
    [-0.677, 0.341, 0.131, 0.452],
    [0.537, 0.428, 0.152, 0.513],
    [0.767, 0.483, 0.146, 0.622],
  ])
  skin(c, [
    [1.509, 0.499, 0.163, 0.594],
    [1.799, 0.514, 0.157, 0.634],
    [2.368, 0.445, 0.193, 0.523],
    [2.774, 0.314, 0.243, 0.478],
  ])
  part(graphite, 0, 0.262, 1.104, 0.823, 0.179, 1.536)
  const fly = (u, t) => [0.384 * (2 * u - 1), 0.608 + 0.324 * t, 0.646 + 0.193 * t + 0.094 * (2 * u - 1) ** 2]
  surface(k, k.tint, 18, 5, fly, true)
  moulding(k, black, 0.021, (u) => fly(u, 1))
  part(black, 0, 0.464, 1.119, 0.861, 0.198, 0.827)
  part(c, 0, 0.334, 0.546, 0.841, 0.388, 0.387)
  part(black, 0, 0.763, 1.538, 0.743, 0.726, 0.169)
  const [x, y, z] = k.spec.seat
  k.cockpit({ x, y, z, mat: graphite, dash: 0.633, one: true, wheelZ: 0.799 })
  panel(black, 0, 0.161, -2.853, 1.926, 0.051, 0.388).rotation.x = -0.117
  panel(ivory, 0, 0.202, -2.683, 1.931, 0.066, 0.041)
  panel(black, 0, 0.201, -2.746, 0.611, 0.056, 0.541)
  // Slim lamps in pods on the front wing for road runs.
  for (const side of sides) {
    panel(graphite, 0.653 * side, 0.234, -2.838, 0.262, 0.087, 0.154)
    panel(k.light, 0.653 * side, 0.239, -2.917, 0.217, 0.041, 0.024)
  }
  part(graphite, 0, 0.536, 0.086, 0.623, 0.428, 0.897)
  part(chrome, 0, 0.788, 0.084, 0.442, 0.162, 0.641)
  part(black, 0, 0.898, 0.034, 0.32, 0.136, 0.542)
  part(c, 0, 1.003, 0.021, 0.541, 0.178, 0.552)
  for (let j = -1; j <= 1; j++) {
    k.disc(black, j * 0.155, 0.998, -0.256, 0.127)
    k.disc(gold, j * 0.155, 0.998, -0.269, 0.093)
    panel(chrome, j * 0.155, 0.99, -0.287, 0.103, 0.016, 0.01)
  }
  k.disc(steel, 0, 0.581, -0.393, 0.298)
  k.disc(black, 0, 0.58, -0.414, 0.239)
  k.disc(chrome, 0, 0.582, -0.435, 0.158)
  k.disc(black, 0, 0.82, -0.282, 0.162)
  part(black, 0, 0.586, 2.738, 0.313, 0.322, 0.317)
  part(graphite, 0, 0.491, 2.938, 0.431, 0.392, 0.208)
  k.plates(0, 0.426, -L, 3.06)
  for (const s of sides) {
    for (const j of sides) {
      stick(black, [s * 0.197, 0.247, -2.072 + j * 0.639], [s * 0.905, 0.25, -2.109], 0.052)
      stick(chrome, [s * 0.214, 0.137, -2.133 + j * 0.319], [s * 0.842, 0.211, -2.109], 0.033)
      stick(black, [s * 0.411, 0.226, 1.984 + j * 0.537], [s * 0.839, 0.428, 2.109], 0.089)
      stick(steel, [s * 0.411, 0.53, 1.984 + j * 0.24], [s * 0.841, 0.426, 2.109], 0.07)
    }
    part(c, s * 0.952, 0.191, -2.818, 0.046, 0.216, 0.513)
    stick(chrome, [s * 0.233, 0.347, -1.819], [s * 0.827, 0.334, -2.107], 0.023)
    part(c, s * 0.413, 0.393, 1.158, 0.148, 0.478, 1.204)
    part(chrome, s * 0.434, 0.566, 0.069, 0.266, 0.34, 0.806).rotation.z = -s * 0.441
    part(c, s * 0.398, 0.672, 0.053, 0.219, 0.16, 0.839).rotation.z = -s * 0.547
    part(black, s * 0.52, 0.513, 0.067, 0.143, 0.152, 0.817)
    // Eight open headers bend independently and terminate outside the block.
    for (let i = 0; i < 4; i++) {
      const z = -0.216 + 0.194 * i
      const curve = (t) => [
        s * (0.523 + 0.292 * t + 0.037 * Math.sin(Math.PI * t)),
        0.523 - 0.11 * Math.sin(Math.PI * t) + 0.196 * t * t,
        z + 0.193 * t * t,
      ]
      moulding(k, chrome, 0.062, curve, 12)
      const p = curve(1)
      const cap = k.disc(black, ...p, 0.106, 0.012)
      cap.rotation.set(0.826, s * 0.432, 0, 'YXZ')
      if (playable) {
        stick(black, [s * 0.227, 0.827, z], [s * 0.403, 0.734, z + 0.08], 0.018)
        panel(chrome, s * 0.475, 0.746, z, 0.014, 0.02, 0.066)
      }
    }
    trimLine(
      k,
      graphite,
      [
        [s * 0.38, 0.546, 0.711],
        [s * 0.394, 0.761, 1.494],
        [s * 0.31, 1.243, 1.537],
        [s * 0.413, 0.529, 2.119],
      ],
      0.063,
    )
    stick(steel, [s * 0.398, 0.698, 1.456], [s * 0.347, 0.45, 1.914], 0.06)
    stick(graphite, [s * 0.264, 0.373, 2.309], [s * 0.513, 1.108, 2.668], 0.042)
    stick(black, [s * 0.373, 0.642, 1.892], [s * 0.513, 1.109, 2.661], 0.039)
    part(tail, s * 0.391, 0.506, 2.537, 0.136, 0.061, 0.119)
    sign('100', '#fff4de', '#221f23', s * 0.492, 0.412, 1.167, 0.531, 0.284, (s * Math.PI) / 2)
    panel(black, s * 0.324, 0.282, -1.463, 0.025, 0.126, 1.161)
    sign('F U S E', '#282426', '#f3e9e4', s * 0.345, 0.284, -1.446, 0.873, 0.105, (s * Math.PI) / 2)
    stick(k.coral, [s * 0.134, 0.478, 2.669], [s * 0.618, 0.151, 3.013], 0.041)
    part(black, s * 0.629, 0.104, 3.013, 0.106, 0.177, 0.182)
  }
  moulding(k, graphite, 0.037, (t) => [(2 * t - 1) * 0.314, 1.241 + 0.044 * Math.sin(Math.PI * t), 1.537])
  spoiler(k, 1.143, 2.651, 1.798, 0.478, 0.558, black)
  part(c, 0, 1.205, 2.669, 1.84, 0.052, 0.403).rotation.x = -0.134
  sign('1 0   0 0 0', '#1e2228', '#fce9ca', 0, 1.196, 2.923, 0.931, 0.135)
}
