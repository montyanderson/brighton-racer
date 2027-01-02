import { coachPanels, grille, exhaust, vents, spoiler, flankPoint } from './coachPanels.js'
import { cabin, moulding, surface, trimLine } from './bodywork.js'
import { bonnet, doors, blades, floor, crease } from './undercliffTrim.js'

// A low, rear-engined two-seater. Thin flying buttresses start at the
// roof edge and form the outer walls of two engine cooling channels.
function meridian(k) {
  const { c, black, chrome, part, graphite, light, tail, L, w, sides, plates, playable } = k
  coachPanels(k, [
    [-L, 0.795, 0.195, 0.417],
    [-2.236, 0.946, 0.138, 0.482, 0.038],
    [-2.029, 1.007, 0.129, 0.577, 0.071],
    [-1.644, 1.045, 0.128, 0.653, 0.136],
    [-1.339, w, 0.127, 0.689, 0.157],
    [-1.056, 1.002, 0.13, 0.73, 0.086],
    [-0.714, 0.964, 0.128, 0.746, 0.041],
    [-0.128, 0.932, 0.128, 0.733, 0.02],
    [0.543, 0.967, 0.127, 0.764, 0.032],
    [0.936, 1.036, 0.13, 0.798, 0.097],
    [1.434, w, 0.127, 0.838, 0.108],
    [1.915, 1.035, 0.171, 0.875, 0.054],
    [2.238, 1.01, 0.244, 0.859, 0.026],
    [L, 0.946, 0.322, 0.828],
  ])
  const roof = cabin(k, {
    belt: 0.745,
    start: -1.088,
    front: -0.321,
    rear: 0.483,
    end: 1.291,
    base: 0.84,
    top: 0.636,
    curve: 0.073,
    thick: 0.024,
    wide: 0.143,
    doors: 0,
    noMirrors: true,
  })
  for (const s of sides) {
    surface(
      k,
      c,
      6,
      17,
      (u, t) => {
        const [x, y, z] = roof.flank(s, 0.916 + 0.084 * u, 1)
        return [
          x * (1 - t) + s * (0.657 + 0.126 * u + 0.112 * Math.sin(Math.PI * t)) * t,
          y * (1 - t) + (0.854 + 0.053 * u) * t + 0.033 * Math.sin(Math.PI * t),
          z * (1 - t) + (1.814 + 0.119 * u) * t,
        ]
      },
      s > 0,
    )
    const inlet = (u, t) =>
      flankPoint(k, s, 0.33 + 0.413 * t, 0.278 + 0.257 * t + u * (0.489 - 0.179 * t), 0.014)
    surface(k, black, 11, 10, inlet, s > 0)
    moulding(k, c, 0.028, (t) => inlet(0, t))
    if (playable) for (let i = 1; i < 4; i++) moulding(k, graphite, 0.014, (u) => inlet(u, i * 0.222))
    trimLine(
      k,
      black,
      [
        [s * 0.831, 0.783, -0.666],
        [s * 0.995, 0.887, -0.625],
        [s * 1.045, 0.886, -0.584],
      ],
      0.027,
    )
    part(c, s * 1.061, 0.897, -0.609, 0.206, 0.079, 0.163)
    part(chrome, s * 1.06, 0.893, -0.526, 0.167, 0.05, 0.016)
    part(playable ? k.grille : black, s * 0.639, 0.334, -L + 0.013, 0.335, 0.174, 0.14).rotation.z = s * 0.194
    part(black, s * 0.71, 0.454, -L + 0.047, 0.329, 0.093, 0.191).rotation.z = s * 0.146
    part(light, s * 0.71, 0.459, -L - 0.052, 0.305, 0.023, 0.019).rotation.z = s * 0.146
    part(tail, s * 0.81, 0.657, L + 0.041, 0.069, 0.159, 0.03).rotation.z = -s * 0.38
    part(graphite, s * 0.797, 0.355, L - 0.042, 0.252, 0.132, 0.174)
    exhaust(k, s * 0.231, 0.548, L + 0.016, 0.145)
  }
  bonnet(k, black, [0.751, -2.181, 0.179], [0.764, -1.713, 0.139], 0.006)
  bonnet(k, light, [0.686, -2.171, 0.022], [0.71, -1.757, 0.022], 0.011)
  bonnet(k, graphite, [0.222, -1.924, 0.041], [0.466, -1.351, 0.132])
  doors(
    k,
    0.739,
    0.249,
    [
      [-0.776, -0.891],
      [0.449, 0.195],
    ],
    c,
  )
  floor(k, 0.135, 1.719, 1.61, 0.44, 0.91)
  grille(k, 0, 0.304, -L, 0.898, 0.183, 5)
  part(playable ? k.grille : black, 0, 0.571, L, 1.856, 0.239, 0.061)
  part(black, 0, 0.749, L + 0.009, 1.849, 0.072, 0.063)
  part(tail, 0, 0.751, L + 0.046, 1.74, 0.034, 0.023)
  part(c, 0, 0.869, L - 0.065, 1.886, 0.047, 0.157).rotation.x = -0.172
  for (let i = 0; i < 6; i++)
    part(black, 0, 0.854 + 0.007 * i, 1.428 + 0.084 * i, 1.111 - 0.042 * i, 0.046, 0.082).rotation.x = 0.174
  plates(0, 0.377, -L, L + 0.041)
}

function razorbill(k) {
  const { c, black, ivory, orange, graphite, glass, L, w, sides, part, panel, sign, playable } = k
  coachPanels(
    k,
    [
      [-L, 0.944, 0.17, 0.328],
      [-2.31, 1.012, 0.08, 0.437, 0.074],
      [-2.044, 1.03, 0.073, 0.494, 0.112],
      [-1.596, w, 0.071, 0.505, 0.278],
      [-1.351, w, 0.067, 0.511, 0.335],
      [-1.056, 1.02, 0.071, 0.537, 0.245],
      [-0.621, 0.946, 0.074, 0.582, 0.039],
      [-0.131, 0.938, 0.069, 0.594, 0.019],
      [0.706, 0.986, 0.067, 0.614, 0.064],
      [1.044, 1.026, 0.073, 0.651, 0.194],
      [1.497, w, 0.079, 0.689, 0.211],
      [1.936, w, 0.113, 0.695, 0.106],
      [2.362, 1.034, 0.218, 0.668, 0.044],
      [L, 0.997, 0.282, 0.596],
    ],
    true,
  )
  cabin(k, {
    belt: 0.57,
    start: -1.127,
    front: -0.269,
    rear: 0.547,
    end: 1.28,
    base: 0.683,
    top: 0.444,
    roof: ivory,
    post: black,
    edge: black,
    thick: 0.023,
    cap: 0.041,
    wide: 0.254,
    curve: 0.11,
    doors: 0,
    noMirrors: true,
  })
  bonnet(k, ivory, [0.164, -2.415, 0.228], [0.16, -1.101, 0.217], 0.005)
  bonnet(k, orange, [0.316, -2.41, 0.057], [0.319, -1.093, 0.054], 0.008)
  for (const s of sides) {
    grille(k, 0.68 * s, 0.267, -L, 0.396, 0.142, 6, true, graphite)
    part(ivory, s * 0.978, 0.293, 0.014, 0.056, 0.406, 1.767)
    sign('07', '#f8f7eb', '#153671', s * 1.01, 0.322, -0.244, 0.401, 0.281, (s * Math.PI) / 2)
    panel(black, s * 0.984, 0.279, 0.514, 0.061, 0.28, 0.506)
    for (let i = 0; i < 5; i++)
      panel(graphite, 0.998 * s, 0.292, 0.36 + 0.079 * i, 0.054, 0.246, 0.021).rotation.x = 0.215
    trimLine(
      k,
      black,
      [
        [s * 0.617, 0.652, -0.805],
        [s * 0.769, 0.908, -0.727],
        [s * 0.818, 0.916, -0.727],
      ],
      0.037,
    )
    part(orange, s * 0.862, 0.919, -0.72, 0.179, 0.094, 0.146)
    part(glass, s * 0.862, 0.913, -0.646, 0.131, 0.08, 0.019)
    part(black, s * 0.851, 0.893, L - 0.214, 0.056, 0.414, 0.275)
    if (playable) vents(k, s * 0.837, 0.701, -1.606, 6, 0.061, 0.16, 0.05)
    exhaust(k, s * 0.278, 0.454, L, 0.136)
  }
  floor(k, 0.071, 2.106, 1.867, 0.452, 0.897)
  blades(k, 0.724, 0.398, -L + 0.074, 0.452, 0.065, 4)
  blades(k, 0.822, 0.51, L, 0.343, 0, 3)
  spoiler(k, 1.042, L - 0.193, 2.093, 0.326, 0.646, ivory)
  part(c, 0, 0.808, 1.31, 0.129, 0.343, 1.592).rotation.x = 0.114
  part(black, 0, 1.033, 0.351, 0.391, 0.132, 0.573)
  part(c, 0, 1.068, 0.394, 0.417, 0.074, 0.536)
  sign('RAZORBILL', '#101c31', '#ffffff', 0, 0.577, L + 0.018, 0.763, 0.086)
}

export function undercliffSport(k) {
  if (k.type === 'meridian') meridian(k)
  else if (k.type === 'razorbill') razorbill(k)
  else if (k.type === 'flux') flux(k)
  else arrow(k)
}

// Electric fastback. Wrap the rear lamps over the quarters and recess
// the charging flap into the panel behind the nearside rear door.
function flux(k) {
  const { c, black, graphite, chrome, glass, light, tail, part, panel, L, w, sides, plates } = k
  coachPanels(k, [
    [-L, 0.844, 0.214, 0.635],
    [-2.284, 0.92, 0.182, 0.719, 0.026],
    [-2.011, 0.973, 0.154, 0.803, 0.046],
    [-1.43, w, 0.141, 0.855, 0.041],
    [-0.945, 0.966, 0.145, 0.865, 0.024],
    [0, 0.952, 0.135, 0.912, 0.034],
    [0.868, 0.976, 0.134, 0.943, 0.047],
    [1.437, w, 0.157, 0.968, 0.061],
    [2.081, 0.963, 0.195, 0.995, 0.018],
    [2.259, 0.928, 0.237, 0.983],
    [L, 0.832, 0.311, 0.939],
  ])
  const shape = cabin(k, {
    belt: 0.904,
    start: -1.374,
    front: -0.594,
    rear: 0.687,
    end: 2.134,
    base: 0.888,
    top: 0.721,
    centre: 0.451,
    post: black,
    thick: 0.028,
    edge: graphite,
    wide: 0.154,
    doors: 0,
  })
  surface(k, glass, 20, 16, (u, t) => shape.topPanel(0.107 + 0.786 * u, 0.021 + 0.91 * t, 0.008), true)
  crease(k, graphite, [0.286, -0.995], [0.263, 0.986], 0.022)
  doors(
    k,
    0.882,
    0.287,
    [
      [-1.008, -0.968],
      [0.172, 0.187],
      [1.139, 0.955],
    ],
    chrome,
  )
  floor(k, 0.165, 1.774, 1.608)
  part(black, 0, 0.301, -L + 0.019, 1.204, 0.14, 0.092)
  for (let j = -2; j <= 2; j++) panel(graphite, 0, 0.296 + j * 0.021, -L - 0.031, 1.18, 0.006, 0.017)
  part(graphite, 0, 0.579, -L, 1.698, 0.074, 0.065)
  part(light, 0, 0.583, -L - 0.038, 1.651, 0.018, 0.014)
  part(black, 0, 0.847, L, 1.709, 0.148, 0.061)
  part(tail, 0, 0.862, L + 0.036, 1.673, 0.025, 0.017)
  part(c, 0, 0.991, 2.26, 1.778, 0.059, 0.268).rotation.x = -0.169
  part(graphite, 0, 0.338, L - 0.022, 1.314, 0.118, 0.064)
  for (const s of sides) {
    const ribbon = (x, z) => [s * x, 0.862, z]
    trimLine(k, tail, [ribbon(0.818, L + 0.04), ribbon(0.959, 2.286), ribbon(0.976, 2.022)], 0.032)
    part(black, s * 0.74, 0.422, -L, 0.118, 0.341, 0.086)
    for (let j = 0; j < 4; j++) {
      panel(light, s * 0.742, 0.339 + j * 0.056, -L - 0.046, 0.072, 0.036, 0.016)
      panel(tail, s * (0.484 + j * 0.093), 0.807, L + 0.038, 0.063, 0.027, 0.019)
    }
    panel(tail, s * 0.68, 0.423, L + 0.012, 0.248, 0.03, 0.033)
  }
  const p = flankPoint(k, -1, 0.865, 1.819)
  part(graphite, ...p, 0.022, 0.122, 0.161)
  part(c, p[0] - 0.004, p[1], p[2], 0.024, 0.106, 0.148)
  plates(0.435, 0.589)
}

// Short-wheelbase roadster with an exposed cockpit, two formed head
// fairings, a low wrap-around screen and a centre exhaust.
function arrow(k) {
  const { c, black, chrome, graphite, light, tail, tint, L, w, sides, part, panel, plates, playable } = k
  coachPanels(
    k,
    [
      [-L, 0.714, 0.192, 0.436],
      [-1.941, 0.808, 0.152, 0.459, 0.032],
      [-1.781, 0.899, 0.139, 0.533, 0.067],
      [-1.476, 0.917, 0.126, 0.616, 0.097],
      [-1.18, w, 0.122, 0.659, 0.116],
      [-0.726, 0.855, 0.116, 0.704, 0.063],
      [-0.391, 0.84, 0.112, 0.742, 0.021],
      [0.386, 0.848, 0.109, 0.733, 0.034],
      [0.978, 0.917, 0.118, 0.737, 0.079],
      [1.19, w, 0.129, 0.748, 0.101],
      [1.613, 0.916, 0.178, 0.773, 0.074],
      [1.868, 0.882, 0.239, 0.738],
      [L, 0.822, 0.297, 0.72],
    ],
    false,
    { front: -0.397, rear: 0.497, floor: 0.358 },
  )
  k.cockpit({ x: 0.38, y: 0.44, z: 0.156, mat: graphite, wheelZ: -0.226, dash: 1.26 })
  const glass = (u, t) => {
    const x = 2 * u - 1
    return [x * (0.747 - 0.041 * t), 0.704 + (0.331 - 0.05 * x * x) * t, -0.717 + 0.358 * t + 0.298 * x * x]
  }
  surface(k, tint, 28, 10, glass, true)
  moulding(k, black, 0.018, (u) => glass(u, 0), 23)
  moulding(k, black, 0.019, (u) => glass(u, 1), 23)
  for (const s of sides) {
    moulding(k, c, 0.029, (t) => glass(s > 0 ? 1 : 0, t))
    moulding(
      k,
      black,
      0.037,
      (t) => [s * 0.38 + 0.201 * Math.cos(Math.PI * t), 0.714 + 0.413 * Math.sin(Math.PI * t), 0.518],
      26,
    )
    k.skin(
      c,
      [
        [0.543, 0.171, 0.702, 1.038],
        [0.701, 0.205, 0.699, 1.042],
        [1.151, 0.181, 0.732, 0.893],
        [1.647, 0.091, 0.724, 0.796],
      ],
      k.roofProfile,
    ).position.x = s * 0.381
    part(black, s * 0.571, 0.371, -L + 0.015, 0.242, 0.15, 0.072)
    k.ball(c, s * 0.559, 0.454, -L + 0.157, 0.243, 0.237, 0.413)
    k.lamps(-1, s * 0.552, 0.477, -L + 0.006, 0.184, light, graphite)
    k.panel(k.orange, s * 0.548, 0.385, -L - 0.038, 0.154, 0.021, 0.025)
    part(black, s * 0.526, 0.574, L, 0.452, 0.166, 0.063)
    k.lamps(1, s * 0.629, 0.581, L + 0.028, 0.154, tail, black)
    k.lamps(1, s * 0.432, 0.581, L + 0.028, 0.116, tail, black)
    part(graphite, s * 0.121, 0.599, -1.534, 0.139, 0.042, 0.37).rotation.x = -0.212
    if (playable)
      for (let i = 0; i < 6; i++)
        panel(chrome, 0.127 * s, 0.559 + 0.013 * i, -1.67 + i * 0.05, 0.137, 0.009, 0.016)
    part(black, s * 0.852, 0.437, 0.504, 0.074, 0.33, 0.303).rotation.x = 0.24
  }
  doors(
    k,
    0.711,
    0.249,
    [
      [-0.714, -0.64],
      [0.288, 0.252],
    ],
    black,
  )
  k.mirrors(0.919, 0.826, -0.331, graphite)
  floor(k, 0.131, 1.57, 1.527, 0.286)
  part(playable ? k.grille : black, 0, 0.302, -L, 0.791, 0.212, 0.053)
  exhaust(k, 0, 0.308, L + 0.046, 0.16)
  plates(0, 0.502)
}
