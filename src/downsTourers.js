import { coachPanels, grille, exhaust, flankPoint } from './coachPanels.js'
import { surface, moulding, trimLine } from './bodywork.js'
import { doors, crease } from './undercliffTrim.js'
import { touringCab, tourers } from './cabriolet.js'

function body(k, rows, interior, edge, back = false, angular = false) {
  const { start: front, end: rear } = tourers[k.type]
  coachPanels(k, rows, angular, { front: front + 0.009, rear: rear - 0.019, floor: k.spec.seat[1] - 0.214 })
  touringCab(k, interior, edge, back)
}
// Shallow Y-shaped daytime lights, deep side channels, two exhausts in
// the valance and a grille between the rear lights under a raised lip.
function adur(k) {
  const { c, L, w, sides, part, black, playable, tail, light, graphite, panel } = k
  body(
    k,
    [
      [-L, 0.829, 0.137, 0.454],
      [-2.119, 0.915, 0.099, 0.529, 0.039],
      [-1.924, 0.976, 0.112, 0.566, 0.116],
      [-1.54, w, 0.147, 0.641, 0.151],
      [-1.24, 1.003, 0.156, 0.704, 0.117],
      [-0.942, 0.935, 0.141, 0.804, 0.026],
      [-0.417, 0.928, 0.133, 0.816, 0.012],
      [0.264, 0.925, 0.123, 0.797, 0.032],
      [0.759, 0.998, 0.128, 0.839, 0.042],
      [1.362, w, 0.132, 0.874, 0.059],
      [1.86, 1.01, 0.182, 0.873, 0.049],
      [2.12, 0.961, 0.222, 0.896, 0.027],
      [L, 0.856, 0.265, 0.864],
    ],
    graphite,
    black,
  )
  doors(
    k,
    0.792,
    0.224,
    [
      [-0.791, -0.839],
      [0.554, 0.243],
    ],
    black,
  )
  k.mirrors(1.016, 0.898, -0.617)
  grille(k, 0, 0.272, -L - 0.002, 0.811, 0.214, 8, true, graphite)
  part(black, 0, 0.142, -L + 0.003, 1.735, 0.062, 0.223)
  part(black, 0, 0.714, L + 0.008, 1.63, 0.25, 0.076)
  grille(k, 0, 0.704, L + 0.049, 0.699, 0.123, 13, true, graphite)
  part(tail, 0, 0.808, L + 0.062, 1.52, 0.021, 0.021)
  part(black, 0, 0.349, L, 1.688, 0.211, 0.081)
  k.plates(0, 0.485)
  part(c, 0, 0.893, L - 0.018, 1.72, 0.051, 0.141).rotation.x = 0.147
  for (const s of sides) {
    part(black, s * 0.621, 0.337, -L + 0.011, 0.397, 0.313, 0.09).rotation.z = s * 0.122
    for (let j = 0; j < 3; j++)
      panel(graphite, s * 0.627, 0.241 + j * 0.081, -L - 0.046, 0.331, 0.021, 0.037).rotation.z = s * 0.139
    // Let the light pods grow out of the wings. The Y follows the
    // negative rake of the lens as it wraps over the shoulder.
    k.ball(c, s * 0.688, 0.459, -2.074, 0.448, 0.245, 0.397)
    part(black, s * 0.676, 0.469, -2.189, 0.369, 0.109, 0.142).rotation.set(0.116, s * 0.112, s * 0.145)
    trimLine(
      k,
      light,
      [
        [s * 0.512, 0.457, -2.282],
        [s * 0.713, 0.492, -2.264],
        [s * 0.836, 0.545, -2.209],
      ],
      0.013,
    )
    trimLine(
      k,
      light,
      [
        [s * 0.713, 0.492, -2.264],
        [s * 0.805, 0.46, -2.257],
      ],
      0.01,
    )
    if (playable)
      for (let i = 0; i < 3; i++)
        k.disc(light, s * (0.564 + i * 0.052), 0.444 + i * 0.007, -2.271 + 0.006 * i, 0.024, 0.015)
    const pt = (z, y, off) => flankPoint(k, s, y, z, off)
    surface(
      k,
      black,
      13,
      9,
      (u, t) => {
        const z = 0.12 + 0.781 * u - 0.111 * t * u
        const y = 0.243 + (0.174 + 0.263 * u) * t + 0.071 * u
        return pt(z, y, 0.019 + 0.031 * t)
      },
      s > 0,
    )
    if (playable)
      for (let n = 1; n <= 4; n++) {
        const x = 0.518 + 0.068 * n
        moulding(k, graphite, 0.009, (t) => pt(x - 0.051 * t, 0.337 + (0.191 + 0.03 * n) * t, 0.049), 7)
      }
    moulding(k, c, 0.027, (t) => pt(0.124 + 0.651 * t, 0.411 + 0.34 * t, 0.049), 23)
    moulding(k, black, 0.024, (t) => pt(-0.932 + t * 1.775, 0.208 + 0.084 * t * t, 0.007))
    part(black, s * 0.952, 0.174, 0.002, 0.086, 0.088, 1.851)
    part(graphite, s * 0.58, 0.697, L + 0.052, 0.517, 0.143, 0.064)
    for (let i = 0; i < 4; i++) {
      const x = s * (0.417 + i * 0.099)
      panel(tail, x, 0.708, L + 0.089, 0.041, 0.122, 0.03).rotation.z = -s * 0.42
      if (playable) panel(light, x, 0.653, L + 0.093, 0.055, 0.014, 0.022)
    }
    exhaust(k, s * 0.682, 0.347, L + 0.045, 0.164)
    for (const u of [0.144, 0.29, 0.435])
      panel(black, s * u, 0.249, L - 0.112, 0.028, 0.205, 0.341).rotation.x = -0.154
    // High shoulders meet the rear vent channels on the engine cover.
    part(black, s * 0.792, 0.915, 1.446, 0.188, 0.046, 0.899)
    for (let n = 0; n < 8; n++)
      panel(c, s * 0.792, 0.952, 1.107 + n * 0.094, 0.189, 0.017, 0.044).rotation.x = 0.241
    if (playable)
      moulding(k, black, 0.0043, (t) => [s * (0.177 + 0.277 * t), 0.479 + 0.336 * t, -2.168 + 1.226 * t])
  }
  part(graphite, 0, 0.885, 1.754, 1.207, 0.066, 0.481)
  for (let i = 0; i < 7; i++) part(black, 0, 0.936, 1.531 + i * 0.066, 1.156, 0.019, 0.039).rotation.x = 0.295
  k.sign('A D U R', '#15191c', '#dfdfdd', 0, 0.545, L + 0.019, 0.251, 0.039)
}

function duke(k) {
  const { w, c, L, part, ball, sides, chrome, brass, black, orange, playable } = k
  body(
    k,
    [
      [-L, 0.559, 0.251, 0.554, 0.016],
      [-1.997, 0.701, 0.217, 0.694, 0.019],
      [-1.858, 0.826, 0.171, 0.771, 0.029],
      [-1.503, w, 0.16, 0.789, 0.06],
      [-1.245, 0.881, 0.141, 0.814, 0.055],
      [-0.871, 0.827, 0.143, 0.806, 0.012],
      [-0.424, 0.789, 0.143, 0.773, 0.017],
      [0.126, 0.793, 0.143, 0.739, 0.024],
      [0.767, 0.858, 0.137, 0.75, 0.039],
      [1.211, w, 0.147, 0.773, 0.053],
      [1.639, 0.854, 0.2, 0.737, 0.063],
      [1.831, 0.794, 0.274, 0.688, 0.054],
      [L, 0.61, 0.362, 0.608],
    ],
    k.biscuit,
    chrome,
  )
  doors(
    k,
    0.732,
    0.227,
    [
      [-0.328, -0.297],
      [0.871, 0.727],
    ],
    chrome,
  )
  crease(k, chrome, [0.252, -0.908], [0.242, 0.868], 0.013)
  ball(chrome, 0, 0.513, -L, 0.974, 0.324, 0.127)
  ball(black, 0, 0.516, -L - 0.021, 0.917, 0.248, 0.146)
  for (let j = -6; j <= 6; j++)
    k.panel(
      chrome,
      j * 0.062,
      0.518,
      -L - 0.092 + 0.019 * Math.abs(j / 6),
      0.011,
      0.192 - 0.037 * (j / 6) ** 2,
      0.012,
    )
  k.bumper(chrome, 0.301, -L - 0.039, 1.482, 0.117)
  k.bumper(chrome, 0.355, L, 1.469, 0.112)
  k.plates(0.226, 0.487, -L - 0.093, L + 0.06)
  ball(c, 0, 0.803, -1.252, 0.455, 0.182, 1.223)
  for (const s of sides) {
    ball(c, s * 0.664, 0.609, -1.881, 0.312, 0.349, 0.343)
    k.lamps(-1, s * 0.678, 0.646, -2.016, 0.229)
    k.lamps(-1, s * 0.796, 0.423, -1.979, 0.081, orange)
    const x = 0.586 * s
    ball(c, x, 0.564, 1.975, 0.291, 0.249, 0.214)
    k.lamps(1, x, 0.555, L + 0.018, 0.142)
    k.lamps(1, x, 0.688, L - 0.006, 0.077, orange)
    for (const z of [-2.135, 2.079]) part(chrome, 0.427 * s, 0.376, z, 0.089, 0.219, 0.104)
    k.stick(chrome, [0.756 * s, 0.782, -0.577], [0.883 * s, 0.874, -0.581], 0.021)
    ball(chrome, 0.914 * s, 0.902, -0.58, 0.119, 0.113, 0.092)
    if (playable) {
      for (let i = 0; i < 6; i++) {
        const z = -1.128 + i * 0.054
        part(black, s * 0.338, 0.826, z, 0.142, 0.017, 0.023).rotation.x = 0.097
        part(chrome, s * 0.338, 0.836, z, 0.144, 0.014, 0.012).rotation.x = 0.097
      }
      moulding(k, brass, 0.006, (t) => [
        s * (0.491 + 0.07 * t),
        0.793 + 0.041 * Math.sin(t * Math.PI),
        -1.85 + t * 1.264,
      ])
    }
  }
  for (const x of [0.498, 0.61]) exhaust(k, -x, 0.236, L, 0.098)
  k.sign('DUKE  SIX', '#234242', '#f1d491', 0, 0.598, L + 0.013, 0.245, 0.047)
}

function monarch(k) {
  const { c, w, L, sides, part, chrome, ivory, black, tail, light, panel } = k
  body(
    k,
    [
      [-L, 0.904, 0.209, 0.792],
      [-2.68, 1.026, 0.201, 0.868, 0.039],
      [-2.194, w, 0.173, 0.895, 0.032],
      [-1.721, w, 0.152, 0.901, 0.031],
      [-0.964, 1.022, 0.152, 0.934, 0.029],
      [-0.23, 0.994, 0.149, 0.899, 0.036],
      [0.738, 1.006, 0.152, 0.886, 0.045],
      [1.331, 1.06, 0.151, 0.89, 0.058],
      [1.709, w, 0.161, 0.932, 0.039],
      [2.447, 1.048, 0.195, 0.888, 0.061],
      [L, 0.968, 0.239, 0.794, 0.081],
    ],
    ivory,
    chrome,
    true,
  )
  doors(
    k,
    0.883,
    0.282,
    [
      [-0.81, -0.69],
      [0.626, 0.598],
    ],
    chrome,
  )
  crease(k, chrome, [0.287, -1.171], [0.276, 1.158], 0.022)
  k.mirrors(1.077, 1.006, -0.641, chrome)
  part(chrome, 0, 0.577, -L, 1.887, 0.417, 0.092)
  grille(k, 0, 0.546, -L - 0.059, 0.997, 0.291, 18, true, chrome)
  k.bumper(chrome, 0.287, -L - 0.063, 2.045, 0.162)
  k.bumper(chrome, 0.329, L + 0.038, 2.018, 0.166)
  part(ivory, 0, 0.638, L, 1.901, 0.21, 0.059)
  for (const s of sides) {
    for (const a of [0.635, 0.858]) k.lamps(-1, s * a, 0.606, -L - 0.05, 0.202, light)
    panel(k.orange, s * 0.767, 0.434, -L - 0.081, 0.306, 0.065, 0.041)
    part(chrome, s * 0.702, 0.323, -L - 0.136, 0.172, 0.222, 0.201)
    const fin = (u, t) => [
      s * (0.877 + 0.018 * u + 0.107 * t),
      0.811 + 0.371 * t * u + 0.045 * u,
      1.293 + 1.482 * u,
    ]
    for (const wide of [0, 0.08])
      surface(
        k,
        c,
        18,
        7,
        (u, t) => {
          const [x, y, z] = fin(u, t)
          return [x - s * wide * (1.1 - t), y, z]
        },
        s > 0 === !!wide,
      )
    moulding(k, chrome, 0.017, (u) => fin(u, 1))
    part(c, s * 0.931, 0.997, L - 0.013, 0.098, 0.356, 0.106).rotation.z = -0.196 * s
    for (let i = 0; i < 2; i++) {
      const y = 0.921 + i * 0.161
      k.ball(chrome, s * (0.923 + 0.039 * i), y, L + 0.032, 0.139, 0.142, 0.124)
      k.ball(tail, s * (0.923 + 0.039 * i), y, L + 0.091, 0.108, 0.106, 0.147)
    }
    for (const y of [0.556, 0.723]) part(chrome, s * 0.74, y, L + 0.048, 0.377, 0.026, 0.033)
    k.lamps(1, 0.844 * s, 0.357, L + 0.098, 0.119, light)
    exhaust(k, 0.748 * s, 0.206, L, 0.117)
    if (k.playable) {
      moulding(
        k,
        chrome,
        0.012,
        (t) => flankPoint(k, s, 0.816 - 0.301 * Math.sin(Math.PI * t) + 0.179 * t, -2.51 + t * 5.219, 0.016),
        34,
      )
      for (let j = 0; j < 4; j++) panel(chrome, 1.031 * s, 0.46 + j * 0.041, -0.898, 0.032, 0.019, 0.16)
    }
  }
  k.plates(0.31, 0.54, -L - 0.161, L + 0.077)
  part(chrome, 0, 0.782, L + 0.032, 1.922, 0.027, 0.045)
  k.sign('M O N A R C H', '#f5e6ca', '#492827', 0, 0.68, L + 0.038, 0.492, 0.043)
}

function selsey(k) {
  const { c, L, w, black, part, panel, sides, tail, light, orange } = k
  body(
    k,
    [
      [-L, 0.783, 0.207, 0.694],
      [-1.745, 0.847, 0.173, 0.741, 0.014],
      [-1.493, w, 0.151, 0.786, 0.027],
      [-1.181, w, 0.148, 0.809, 0.022],
      [-0.843, 0.85, 0.142, 0.851, 0.017],
      [-0.271, 0.849, 0.153, 0.847, 0.02],
      [0.499, 0.86, 0.15, 0.849, 0.018],
      [1.114, w, 0.161, 0.86, 0.022],
      [1.608, 0.858, 0.182, 0.878, 0.02],
      [L, 0.797, 0.211, 0.86],
    ],
    k.graphite,
    black,
    true,
    true,
  )
  doors(
    k,
    0.834,
    0.201,
    [
      [-0.711, -0.649],
      [0.536, 0.472],
    ],
    black,
  )
  crease(k, black, [0.442, -0.795], [0.451, 0.786], 0.028)
  k.mirrors(0.921, 0.907, -0.576, black)
  grille(k, 0, 0.597, -L - 0.02, 0.853, 0.203, 6, false, black)
  k.bumper(black, 0.33, -L, 1.716, 0.147)
  k.bumper(black, 0.336, L, 1.693, 0.167)
  part(black, 0, 0.629, L, 1.511, 0.246, 0.059)
  for (const s of sides) {
    part(black, s * 0.61, 0.603, -L - 0.012, 0.362, 0.234, 0.062)
    part(light, s * 0.554, 0.607, -L - 0.051, 0.228, 0.181, 0.031)
    part(orange, s * 0.726, 0.609, -L - 0.051, 0.087, 0.181, 0.026)
    part(light, s * 0.517, 0.312, -L - 0.075, 0.219, 0.077, 0.024)
    part(black, s * 0.858, 0.307, 0.02, 0.077, 0.114, 1.571)
    for (let i = 0; i < 4; i++) {
      const x = s * (0.383 + i * 0.102)
      part(i === 3 ? orange : tail, x, 0.643, L + 0.043, 0.094, 0.173, 0.038)
      if (i === 1) part(light, x, 0.591, L + 0.066, 0.079, 0.046, 0.02)
    }
    if (k.playable) {
      for (let i = 0; i <= 6; i++)
        panel(black, s * (0.513 + i * 0.023), 0.61, -L - 0.067, 0.003, 0.144, 0.003)
      moulding(k, black, 0.004, (t) => [s * 0.601, 0.748 + t * 0.109, -1.74 + t * 0.884])
    }
  }
  k.plates(0.321, 0.607, -L - 0.089, L + 0.047)
  part(black, 0, 0.853, L, 1.623, 0.033, 0.07)
  k.sign('SELSEY', '#202326', '#e1ddd4', 0.437, 0.802, L + 0.008, 0.212, 0.051)
}

export function downsTourers(k) {
  return { adur, duke, monarch, selsey }[k.type](k)
}
