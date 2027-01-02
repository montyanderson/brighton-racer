import { coachPanels, grille, exhaust, vents, spoiler, flankPoint } from './coachPanels.js'
import { cabin, moulding, surface, trimLine } from './bodywork.js'
import { doors, crease, bonnet } from './undercliffTrim.js'

// Electric hillclimber. A central canopy sits between two scalloped
// front wings. Each rear tunnel has a ducted impeller and a wire guard.
function fulmar(k) {
  const { w, L, sides, black, c, glass, chrome, steel, graphite, playable, part, panel, disc, tube, tail } = k
  coachPanels(k, [
    [-L, 0.773, 0.084, 0.251],
    [-1.913, 0.94, 0.068, 0.333, 0.117],
    [-1.662, 1.009, 0.077, 0.435, 0.259],
    [-1.335, w, 0.066, 0.567, 0.287],
    [-1.106, 1.021, 0.074, 0.648, 0.174],
    [-0.769, 0.911, 0.078, 0.662, 0.066],
    [-0.296, 0.877, 0.081, 0.671, -0.023],
    [0.453, 0.883, 0.067, 0.616, 0.028],
    [0.798, 0.969, 0.067, 0.682, 0.094],
    [1.286, w, 0.058, 0.75, 0.134],
    [1.676, 1.014, 0.071, 0.744, 0.113],
    [1.873, 0.972, 0.128, 0.739, 0.064],
    [L, 0.894, 0.16, 0.738, 0.008],
  ])
  cabin(k, {
    belt: 0.632,
    start: -1.27,
    front: -0.299,
    rear: 0.298,
    end: 1.488,
    base: 0.653,
    top: 0.421,
    roof: black,
    post: graphite,
    thick: 0.019,
    curve: 0.105,
    doors: 0,
    noMirrors: true,
  })
  bonnet(k, black, [0.115, -L + 0.01, 0.117], [0.088, -1.184, 0.162])
  part(black, 0, 0.078, -L - 0.008, 2.043, 0.057, 0.334)
  part(black, 0, 0.39, L, 1.806, 0.576, 0.13)
  part(c, 0, 0.716, L - 0.038, 1.884, 0.062, 0.19)
  part(black, 0, 0.097, L - 0.047, 1.926, 0.076, 0.252)
  grille(k, 0, 0.176, -L, 0.569, 0.112, 11, true, graphite)
  spoiler(k, 1.112, L - 0.204, 1.932, 0.354, 0.705)
  part(black, 0, 1.03, L - 0.289, 1.85, 0.039, 0.158).rotation.x = -0.294
  part(black, 0, 0.969, 1.193, 0.031, 0.329, 1.132).rotation.x = 0.047
  part(tail, 0, 0.516, L + 0.093, 0.103, 0.218, 0.062)
  for (let a = -3; a <= 3; a++)
    panel(black, a * 0.285, 0.117, L - 0.106, 0.031, 0.211, 0.457).rotation.x = -0.159
  for (const s of sides) {
    const x = s * 0.455
    disc(steel, x, 0.423, L + 0.061, 0.586, 0.086)
    disc(black, x, 0.423, L + 0.104, 0.545, 0.019)
    tube(graphite, x, 0.423, L + 0.126, 0.254)
    disc(chrome, x, 0.423, L + 0.163, 0.103)
    for (let j = 0; j < 12; j++) {
      const a = (Math.PI * j) / 6
      const px = x + 0.147 * Math.sin(a),
        py = 0.423 + 0.147 * Math.cos(a)
      panel(graphite, px, py, L + 0.124, 0.049, 0.199, 0.013).rotation.set(0, 0.246, -a + 0.205, 'ZXY')
      if (playable && !(j % 2)) panel(steel, px, py, L + 0.157, 0.008, 0.195, 0.011).rotation.z = -a
    }
    if (playable) for (const r of [0.115, 0.18]) tube(black, x, 0.423, L + 0.148, r)
    part(tail, s * 0.551, 0.722, L + 0.05, 0.701, 0.029, 0.056)
    part(black, s * 0.918, 0.28, L - 0.347, 0.071, 0.383, 0.436).rotation.x = 0.316
    part(black, s * 0.938, 0.283, 0.018, 0.116, 0.422, 1.798)
    part(c, s * 0.933, 0.164, 0.034, 0.147, 0.046, 1.903)
    part(black, s * 0.986, 0.139, -1.862, 0.036, 0.191, 0.45).rotation.x = 0.377
    part(black, s * 0.562, 0.205, -2.029, 0.479, 0.12, 0.142)
    panel(c, s * 0.51, 0.141, -2.077, 0.514, 0.016, 0.083).rotation.z = s * 0.083
    part(black, s * 0.721, 0.532, -1.732, 0.306, 0.12, 0.446).rotation.set(-0.68, 0.134 * s, 0.16 * s)
    for (let i = 0; i < 3; i++) {
      part(
        k.light,
        s * (0.708 + 0.014 * i),
        0.488 + 0.049 * i,
        -1.883 + 0.059 * i,
        0.196,
        0.023,
        0.062,
      ).rotation.set(-0.6, 0.113 * s, 0.115 * s)
    }
    vents(k, 0.797 * s, 0.811, -1.355, 5, 0.054, 0.205, -0.109)
    trimLine(
      k,
      black,
      [
        [s * 0.549, 0.697, -0.628],
        [s * 0.806, 0.857, -0.688],
        [s * 0.928, 0.891, -0.692],
      ],
      0.021,
    )
    part(c, s * 0.956, 0.903, -0.695, 0.173, 0.069, 0.13)
    panel(glass, s * 0.946, 0.9, -0.621, 0.145, 0.046, 0.015)
    const inlet = (u, t) =>
      flankPoint(k, s, 0.231 + 0.378 * t, 0.142 + 0.612 * u + 0.257 * t * (1 - u), 0.014)
    surface(k, black, 11, 10, inlet, s > 0)
    moulding(k, c, 0.032, (t) => inlet(0, t))
    part(black, 0.832 * s, 0.89, 1.386, 0.184, 0.023, 0.566)
    vents(k, 0.83 * s, 0.913, 1.139, 7, 0.072, 0.159, -0.064)
    k.sign('FX 1', '#13171c', '#e9d4ae', s * 1.001, 0.282, -0.311, 0.418, 0.113, (s * Math.PI) / 2)
  }
}

// A short-wheelbase gravel coupe with a six-lamp night stage pod,
// roof scoop, pace-note numbers and flared wings over mud flaps.
function coombe(k) {
  const { L, part, black, c, ivory, sides, graphite, chrome, w, gold, panel, playable, tail, orange } = k
  coachPanels(
    k,
    [
      [-L, 0.798, 0.233, 0.786],
      [-2.054, 0.883, 0.177, 0.81, 0.022],
      [-1.826, 0.933, 0.162, 0.854, 0.037],
      [-1.382, w, 0.156, 0.884, 0.039],
      [-1.011, 0.93, 0.151, 0.909, 0.012],
      [-0.691, 0.87, 0.165, 0.921],
      [0.581, 0.885, 0.169, 0.964],
      [1.038, 0.951, 0.15, 0.99, 0.026],
      [1.386, w, 0.15, 1.007, 0.031],
      [1.854, 0.911, 0.175, 0.991],
      [L, 0.817, 0.219, 0.932],
    ],
    true,
  )
  cabin(k, {
    belt: 0.904,
    start: -1.082,
    front: -0.366,
    rear: 0.579,
    end: 1.53,
    base: 0.821,
    top: 0.678,
    centre: 0.242,
    thick: 0.027,
    doors: 1,
    roof: ivory,
  })
  doors(
    k,
    0.89,
    0.24,
    [
      [-0.782, -0.82],
      [0.38, 0.357],
    ],
    black,
  )
  bonnet(k, gold, [0.423, -L, 0.122], [0.69, -1.026, 0.063])
  part(c, 0, 0.941, -1.433, 0.627, 0.125, 0.469).rotation.x = -0.047
  grille(k, 0, 0.955, -1.658, 0.515, 0.082, 3)
  vents(k, 0, 1.013, -1.511, 4, 0.071, 0.472, 0.032)
  part(ivory, 0, 1.464, -0.017, 0.673, 0.104, 0.494)
  part(black, 0, 1.464, -0.26, 0.586, 0.065, 0.021)
  part(black, 0, 0.663, -L, 1.583, 0.214, 0.051)
  part(black, 0, 0.746, L + 0.004, 1.607, 0.245, 0.052)
  grille(k, 0, 0.383, -L, 0.793, 0.224, 9, true, graphite)
  part(graphite, 0, 0.245, -L + 0.015, 1.583, 0.084, 0.16)
  part(chrome, 0, 0.196, -L + 0.068, 1.227, 0.061, 0.211)
  part(black, 0, 0.342, L, 1.592, 0.148, 0.135)
  spoiler(k, 1.31, 1.926, 1.638, 0.328, 0.953, c)
  part(c, 0, 1.18, 1.847, 1.616, 0.043, 0.203)
  k.plates(0, 0.663, -L, L + 0.047)
  k.sign('COOMBE', '#184895', '#fff1cc', 0, 1.287, 2.117, 0.731, 0.084)
  for (const s of sides) {
    for (let i = 0; i < 3; i++) {
      const x = s * (0.118 + 0.229 * i)
      const y = 0.77 - 0.061 * i * i
      k.ball(black, x, y, -L - 0.022, 0.241, 0.249, 0.229)
      k.lamps(-1, x, y, -L - 0.118, 0.211, i === 2 ? gold : k.light)
      if (playable)
        for (let a = -1; a <= 1; a++) panel(graphite, x + a * 0.046, y, -L - 0.189, 0.006, 0.155, 0.005)
    }
    k.lamps(-1, 0.723 * s, 0.665, -L - 0.013, 0.151)
    part(orange, 0.798 * s, 0.61, -L, 0.065, 0.185, 0.081)
    k.lamps(-1, s * 0.586, 0.349, -L, 0.169, gold)
    part(tail, s * 0.593, 0.765, L + 0.041, 0.371, 0.131, 0.058)
    panel(orange, s * 0.708, 0.71, L + 0.076, 0.139, 0.046, 0.019)
    panel(ivory, s * 0.528, 0.71, L + 0.076, 0.165, 0.046, 0.019)
    exhaust(k, 0.625 * s, 0.276, L + 0.018, 0.138)
    for (const z of [-0.93, 1.716]) {
      panel(k.coral, s * 0.826, 0.251, z, 0.261, 0.387, 0.024).rotation.x = -0.083
      panel(black, s * 0.826, 0.359, z + 0.018, 0.265, 0.049, 0.019)
    }
    part(black, s * 0.867, 0.194, -0.008, 0.119, 0.122, 1.733)
    part(gold, s * 0.915, 0.224, -0.008, 0.028, 0.033, 1.695)
    for (let i = 0; i < 2; i++) {
      surface(
        k,
        gold,
        23,
        3,
        (u, v) => flankPoint(k, s, 0.274 + 0.261 * u + 0.068 * i + 0.039 * v, -0.855 + 2.019 * u, 0.021),
        s > 0,
      )
    }
    k.sign(' 27 ', '#fff7e0', '#191b22', s * 0.906, 0.634, -0.27, 0.453, 0.371, (s * Math.PI) / 2)
    if (playable) {
      k.sign('NIGHT  STAGE', '#22272a', '#ebdaac', s * 0.909, 0.855, -0.269, 0.458, 0.069, (s * Math.PI) / 2)
      k.sign('27', '#1c2329', '#ffd627', s * 0.857, 1.052, 0.615, 0.253, 0.155, (s * Math.PI) / 2)
    }
  }
  k.stick(black, [0, 1.415, 0.469], [0, 1.784, 0.689], 0.009)
}

// Blown V8 hardtop. The belt-driven scoop stands proud of the
// split bonnet. The side pipes run inside the cut-back sills.
function howler(k) {
  const { c, L, w, black, chrome, steel, graphite, sides, orange, tail, part, panel, disc, playable } = k
  coachPanels(
    k,
    [
      [-L, 0.929, 0.298, 0.897],
      [-2.438, 0.966, 0.227, 0.91, 0.035],
      [-2.186, 0.989, 0.196, 0.934, 0.037],
      [-1.462, 1.009, 0.187, 0.968, 0.04],
      [-0.841, 0.969, 0.179, 0.967, 0.029],
      [-0.308, 0.95, 0.183, 0.915, 0.031],
      [0.638, 0.939, 0.18, 0.884, 0.014],
      [1.071, 1.013, 0.177, 0.937, 0.038],
      [1.558, w, 0.188, 0.964, 0.035],
      [1.984, 1.009, 0.202, 0.947, 0.032],
      [2.443, 0.991, 0.219, 0.931, 0.011],
      [L, 0.952, 0.248, 0.944],
    ],
    true,
  )
  cabin(k, {
    belt: 0.923,
    start: -0.935,
    front: -0.273,
    rear: 0.75,
    end: 1.86,
    base: 0.889,
    top: 0.737,
    curve: 0.074,
    doors: 0,
    roof: black,
    post: black,
    thick: 0.032,
    lip: 0.064,
  })
  doors(k, 0.866, 0.281, [
    [-0.634, -0.719],
    [0.839, 0.722],
  ])
  crease(k, chrome, [0.829, -2.391], [0.833, 2.471], 0.011)
  for (const [a, b] of [
    [-2.536, -0.883],
    [1.822, L],
  ])
    bonnet(k, black, [0.214, a, 0.303], [0.211, b, 0.303])
  part(black, 0, 0.66, -L, 1.846, 0.396, 0.091)
  part(black, 0, 0.642, L, 1.887, 0.369, 0.087)
  grille(k, 0, 0.674, -L - 0.036, 0.815, 0.298, 9, false, graphite)
  k.bumper(chrome, 0.437, -L - 0.016, 1.964, 0.137)
  k.bumper(chrome, 0.381, L + 0.002, 1.965, 0.138)
  part(chrome, 0, 0.862, -L, 1.923, 0.041, 0.124)
  part(black, 0, 0.943, L - 0.017, 1.91, 0.056, 0.172).rotation.x = -0.339
  k.plates(0.295, 0.579, -L - 0.074, L + 0.089)
  // A ribbed polished case, three red butterflies and the pulleys.
  part(black, 0, 0.965, -1.529, 0.711, 0.096, 0.795)
  part(steel, 0, 1.039, -1.513, 0.598, 0.178, 0.671)
  part(chrome, 0, 1.184, -1.559, 0.536, 0.141, 0.614)
  part(black, 0, 1.186, -1.865, 0.475, 0.129, 0.037)
  for (let i = -1; i <= 1; i++) {
    disc(chrome, 0.151 * i, 1.183, -1.891, 0.149)
    disc(k.coral, 0.151 * i, 1.183, -1.918, 0.117)
    panel(black, 0.151 * i, 1.183, -1.937, 0.118, 0.011, 0.006)
  }
  for (const y of [0.978, 1.056]) {
    disc(black, 0, y, -1.89, 0.129)
    disc(chrome, 0, y, -1.913, 0.097)
  }
  for (const s of sides) {
    for (let j = 0; j < 2; j++) k.lamps(-1, s * (0.529 + 0.224 * j), 0.664, -L - 0.053, 0.211)
    panel(black, 0.067 * s, 1.02, -1.902, 0.017, 0.098, 0.026)
    k.lamps(-1, 0.728 * s, 0.304, -L, 0.095, orange)
    for (let i = 0; i < 3; i++) {
      const x = s * (0.388 + 0.166 * i)
      part(chrome, x, 0.657, L + 0.053, 0.153, 0.253, 0.039)
      part(tail, x, 0.661, L + 0.082, 0.128, 0.214, 0.028)
      panel(black, x, 0.661, L + 0.098, 0.128, 0.022, 0.011)
    }
    for (let j = 0; j < 4; j++) {
      const z = -0.977 + j * 0.068
      k.stick(steel, [s * 0.909, 0.416, z - 0.112], [s * 0.997, 0.234, z], 0.041)
      k.stick(chrome, [s * 0.997, 0.234, z], [s * 0.992, 0.173, z + 0.177], 0.044)
      panel(chrome, s * 0.309, 1.043, -1.682 + j * 0.125, 0.029, 0.155, 0.02)
    }
    k.stick(chrome, [s * 0.989, 0.177, -0.831], [s * 0.989, 0.177, 0.767], 0.109)
    k.stick(black, [s * 0.994, 0.178, 0.752], [s * 0.999, 0.178, 0.777], 0.085)
    if (playable) {
      for (let j = 0; j < 5; j++)
        panel(black, s * 0.961, 0.572, 0.696 + j * 0.052, 0.043, 0.212, 0.023).rotation.x = 0.214
      k.sign('R / T', '#191d23', '#ffca91', s * 0.989, 0.586, -0.829, 0.186, 0.061, (s * Math.PI) / 2)
    }
  }
}

// A long-wheelbase field truck. The tent and poles sit in a shallow
// cage. The spare, folded ladder and water cans share the rear door.
function stanmer(k) {
  const {
    L,
    w,
    part,
    panel,
    stick,
    sides,
    black,
    graphite,
    steel,
    orange,
    c,
    chrome,
    rubber,
    playable,
    ivory,
  } = k
  coachPanels(
    k,
    [
      [-L, 0.777, 0.419, 1.214],
      [-2.32, 0.964, 0.334, 1.299],
      [-1.991, 1.019, 0.323, 1.298, 0.023],
      [-1.417, w, 0.296, 1.297, 0.033],
      [-0.951, 0.983, 0.32, 1.281],
      [-0.569, 0.96, 0.271, 1.288],
      [0.694, 0.966, 0.272, 1.276],
      [1.442, w, 0.312, 1.263, 0.012],
      [1.949, 0.987, 0.327, 1.259],
      [2.226, 0.958, 0.333, 1.246],
      [L, 0.861, 0.398, 1.241],
    ],
    true,
  )
  const canopy = cabin(
    { ...k, h: 2.028 },
    {
      belt: 1.242,
      start: -1.113,
      front: -0.692,
      rear: 2.124,
      end: 2.392,
      base: 0.926,
      top: 0.849,
      curve: 0.032,
      lip: 0.099,
      centre: 0.322,
      pillar: ivory,
      roof: ivory,
      thick: 0.044,
      doors: 0,
      wide: 0.059,
    },
  )
  doors(
    k,
    1.195,
    0.411,
    [
      [-0.816, -0.809],
      [0.094, 0.085],
      [0.936, 0.829],
    ],
    black,
  )
  crease(k, steel, [1.105, -1.044], [1.096, 2.277], 0.017)
  grille(k, 0, 0.979, -L, 0.872, 0.513, 9, false, graphite)
  part(black, 0, 0.536, -L, 1.966, 0.203, 0.242)
  part(black, 0, 0.462, L, 1.907, 0.181, 0.206)
  part(graphite, 0, 0.433, -L, 1.201, 0.183, 0.154)
  part(steel, 0, 0.54, -L - 0.129, 0.428, 0.178, 0.039)
  part(black, 0, 0.545, -L - 0.154, 0.303, 0.058, 0.024)
  k.tube(orange, 0, 0.497, -L - 0.187, 0.051)
  part(black, 0, 2.071, 0.748, 1.606, 0.053, 2.512)
  part(k.biscuit, 0, 2.206, 0.869, 1.376, 0.218, 1.768)
  part(k.leather, 0, 2.21, -0.251, 1.345, 0.211, 0.358)
  for (const s of sides) {
    moulding(k, ivory, 0.036, (t) => canopy.flank(s, 0.608, t), 8)
    moulding(k, steel, 0.012, (t) => canopy.flank(s, t, 0.745), 12)
    part(black, s * 0.971, 0.292, 0.008, 0.241, 0.066, 1.756)
    for (const z of [-0.784, 0.762]) part(steel, s * 0.906, 0.324, z, 0.198, 0.151, 0.039)
    part(c, s * 0.641, 1.008, -L + 0.02, 0.416, 0.462, 0.141)
    k.lamps(-1, 0.655 * s, 1.048, -L - 0.054, 0.263)
    k.lamps(-1, 0.817 * s, 0.867, -L - 0.045, 0.086, orange)
    stick(graphite, [s * 0.512, 0.589, -L - 0.114], [s * 0.427, 1.23, -L - 0.147], 0.061)
    k.lamps(-1, s * 0.297, 0.787, -L - 0.156, 0.201, k.light, black)
    for (const y of [0.728, 0.921, 1.108])
      k.lamps(1, 0.769 * s, y, L, 0.129, y > 1 ? k.orange : k.tail, black)
    for (const z of [-0.456, 1.936]) stick(black, [s * 0.787, 2.053, z], [s * 0.787, 2.235, z], 0.031)
    stick(black, [s * 0.787, 2.235, -0.456], [s * 0.787, 2.235, 1.936], 0.032)
    part(black, s * 0.457, 2.319, 0.871, 0.059, 0.02, 1.787)
    panel(black, s * 0.457, 2.206, -0.026, 0.062, 0.213, 0.014)
    for (const a of [0.169, 0.463, 0.734]) k.lamps(-1, s * a, 2.166, -0.526, 0.162, k.light, graphite)
    if (playable)
      for (const z of [-0.74, 0.156])
        for (const y of [0.481, 0.998]) part(steel, s * 0.963, y, z, 0.063, 0.051, 0.127)
  }
  stick(graphite, [-0.444, 1.227, -L - 0.147], [0.444, 1.227, -L - 0.147], 0.059)
  stick(black, [-0.823, 1.231, -1.181], [-0.946, 1.88, -0.763], 0.094)
  stick(black, [-0.946, 1.88, -0.763], [-0.946, 2.102, -0.763], 0.091)
  part(graphite, -0.947, 2.091, -0.759, 0.145, 0.115, 0.237)
  grille(k, -0.949, 2.088, -0.883, 0.136, 0.093, 4)
  k.disc(rubber, 0.268, 1.141, L + 0.039, 0.881, 0.244)
  k.disc(steel, 0.268, 1.141, L + 0.164, 0.508, 0.027)
  k.disc(graphite, 0.268, 1.141, L + 0.186, 0.373, 0.023)
  k.disc(black, 0.268, 1.141, L + 0.218, 0.135, 0.049)
  for (let j = 0; j < 24; j++) {
    const a = (j * Math.PI) / 12
    panel(
      black,
      0.268 + 0.433 * Math.cos(a),
      1.141 + 0.433 * Math.sin(a),
      L + 0.056,
      0.054,
      0.096,
      0.217,
    ).rotation.z = a
    if (!(j % 4)) k.disc(chrome, 0.268 + 0.122 * Math.cos(a), 1.141 + 0.122 * Math.sin(a), L + 0.206, 0.041)
  }
  for (const x of [-0.623, -0.288]) part(black, x, 1.49, L + 0.109, 0.031, 1.303, 0.047)
  for (let j = 0; j < 6; j++) panel(steel, -0.455, 1.007 + j * 0.205, L + 0.116, 0.353, 0.032, 0.064)
  part(k.brass, -0.455, 0.796, L + 0.173, 0.365, 0.491, 0.168)
  for (const s of sides)
    stick(k.leather, [-0.455 + s * 0.124, 0.626, L + 0.248], [-0.455 - s * 0.124, 0.957, L + 0.248], 0.027)
  k.plates(0.337, 0.447, -L - 0.099, L + 0.108)
}

export function downsSport(k) {
  return { fulmar, coombe, howler, stanmer }[k.type](k)
}
