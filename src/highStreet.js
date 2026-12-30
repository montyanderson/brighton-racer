import { coachPanels, flankPoint, paintLine, grille, exhaust, vents } from './coachPanels.js'
import { cabin, moulding, surface } from './bodywork.js'

function skylark(k) {
  const {
    w,
    L,
    c,
    chrome,
    black,
    tail,
    light,
    orange,
    part,
    panel,
    disc,
    ball,
    sides,
    plates,
    stick,
    playable,
  } = k
  const rows = [
    [-L, 0.609, 0.278, 0.624, 0.067],
    [-2.153, 0.792, 0.202, 0.676, 0.142],
    [-1.935, 0.883, 0.184, 0.743, 0.146],
    [-1.572, 0.922, 0.151, 0.821, 0.103],
    [-1.253, w, 0.151, 0.847, 0.064],
    [-0.968, 0.911, 0.155, 0.864, 0.009],
    [-0.577, 0.879, 0.16, 0.837, 0.004],
    [0.266, 0.853, 0.16, 0.822, 0.02],
    [1.179, w, 0.159, 0.818, 0.067],
    [1.649, 0.921, 0.189, 0.774, 0.013],
    [2.021, 0.849, 0.225, 0.681, 0.046],
    [2.189, 0.731, 0.272, 0.645, 0.057],
    [L, 0.616, 0.317, 0.61, 0.061],
  ]
  coachPanels(k, rows)
  const roof = cabin(k, {
    belt: 0.847,
    base: 0.799,
    start: -0.636,
    front: -0.163,
    rear: 0.606,
    end: 1.442,
    top: 0.66,
    centre: 0.68,
    post: chrome,
    edge: chrome,
    cap: 0.076,
    wide: 0.196,
    thick: 0.015,
  })
  // Door shuts wrap over a domed roof. Slender chrome brows above all
  // four arches follow the fender rather than the flat axle plane.
  for (const s of sides) {
    const u = 0.5 + s * 0.151
    moulding(k, black, 0.005, (t) => roof.topPanel(u, t, 0.003), 15)
    for (const t of [0, 1]) moulding(k, black, 0.005, (v) => roof.topPanel(u + s * 0.312 * v, t, 0.003), 9)
    for (const direction of sides) {
      moulding(
        k,
        c,
        (t) => 0.017 + 0.036 * Math.sin(Math.PI * t),
        (t) => {
          const z = 1.293 * direction + (t - 0.5) * 1.246
          return flankPoint(k, s, 0.677 + 0.117 * Math.sin(Math.PI * t), z, 0.016)
        },
        26,
      )
    }
    ball(c, s * 0.689, 0.654, -1.966, 0.326, 0.428, 0.469)
    k.lamps(-1, s * 0.694, 0.687, -2.138, 0.245, light, chrome)
    k.lamps(-1, s * 0.696, 0.496, -2.111, 0.074, orange, chrome)
    part(chrome, s * 0.593, 0.526, 2.189, 0.318, 0.129, 0.099).rotation.y = s * 0.407
    part(tail, s * 0.593, 0.532, 2.211, 0.277, 0.101, 0.111).rotation.y = s * 0.407
    part(orange, s * 0.715, 0.536, 2.154, 0.056, 0.099, 0.118).rotation.y = s * 0.4
    moulding(k, chrome, 0.018, (t) => paintLine(rows, s * (0.166 + 0.052 * t), -2.063 + 1.425 * t), 22)
    part(black, s * 0.896, 0.54, -0.589, 0.042, 0.181, 0.401).rotation.y = s * -0.097
    for (let i = -1; i < 2; i++) panel(chrome, s * 0.921, 0.548 + 0.059 * i, -0.613, 0.021, 0.017, 0.433)
    for (let i = -2; i < 3; i++)
      panel(chrome, s * 0.921, 0.548, -0.589 + 0.044 * i, 0.021, 0.194, 0.012).rotation.x = -0.289
    moulding(k, chrome, 0.022, (t) => flankPoint(k, s, 0.239, -0.883 + 1.748 * t, 0.023), 13)
    if (playable) {
      for (const z of [-0.341, 0.71])
        moulding(k, black, 0.005, (t) => flankPoint(k, s, 0.326 + t * 0.44, z - 0.071 * t), 9)
      moulding(k, black, 0.006, (t) => flankPoint(k, s, 0.326, -0.342 + t * 1.069), 14)
      stick(chrome, [s * 0.765, 0.897, -0.368], [s * 0.791, 1.021, -0.363], 0.021)
    }
    panel(chrome, s * 0.526, 0.329, -L - 0.051, 0.04, 0.164, 0.099)
  }
  for (const s of sides)
    moulding(
      k,
      chrome,
      0.043,
      (t) => [(t * 2 - 1) * 0.87, 0.328, s * (L + 0.012 - 0.235 * (2 * t - 1) ** 4)],
      34,
    )
  part(chrome, 0, 0.526, -L - 0.014, 1.147, 0.317, 0.059)
  grille(k, 0, 0.526, -L - 0.048, 1.072, 0.242, 8, false, k.graphite)
  panel(chrome, 0, 0.525, -L - 0.089, 1.057, 0.05, 0.027)
  k.tube(chrome, 0, 0.524, -L - 0.099, 0.097)
  disc(chrome, 0, 0.522, -L - 0.094, 0.081, 0.021)
  exhaust(k, -0.526, 0.206, L - 0.072, 0.078)
  exhaust(k, -0.421, 0.206, L - 0.056, 0.078)
  plates(0.237, 0.501, -L - 0.068, L + 0.036)
}
export function highStreet(k) {
  if (k.type === 'skylark') skylark(k)
  else if (k.type === 'cherry') cherry(k)
  else if (k.type === 'belmont') belmont(k)
  else if (k.type === 'mullet') mullet(k)
  else kite(k)
}

function cherry(k) {
  const { w, L, c, chrome, black, light, ivory, tail, orange, part, panel, sides, stick, lamps, playable } = k
  const rows = [
    [-L, 0.592, 0.202, 0.689],
    [-1.503, 0.735, 0.137, 0.719, 0.037],
    [-1.241, w, 0.129, 0.748, 0.044],
    [-0.807, w, 0.128, 0.818, 0.016],
    [-0.631, 0.761, 0.127, 0.829],
    [-0.344, 0.757, 0.128, 0.831],
    [0.567, 0.754, 0.128, 0.824],
    [1.206, w, 0.133, 0.808],
    [1.434, 0.742, 0.134, 0.81],
    [L, 0.673, 0.18, 0.782],
  ]
  coachPanels(k, rows, true)
  const shell = cabin(k, {
    belt: 0.817,
    start: -0.716,
    front: -0.426,
    rear: 0.916,
    end: 1.266,
    top: 0.62,
    base: 0.697,
    centre: 0.624,
    wide: 0.104,
    thick: 0.023,
    lip: 0.072,
    screen: 0.083,
    curve: 0.047,
    edge: chrome,
    roof: ivory,
    cap: 0.04,
  })
  for (const s of sides) {
    // Overhanging roof gutter and external seams on the flanks.
    moulding(k, ivory, 0.027, (t) => shell.topPanel(0.5 + s * 0.5, t))
    moulding(k, chrome, 0.014, (t) => shell.flank(s, t, 1))
    moulding(k, ivory, 0.027, (t) => shell.topPanel(t, s < 0 ? 0 : 1))
    moulding(k, chrome, 0.018, (t) => flankPoint(k, s, 0.782, -1.032 + 2.48 * t, 0.015), 29)
    for (const z of [-0.642, 0.523, 1.366]) {
      moulding(k, z > 0.8 ? c : black, 0.007, (t) => flankPoint(k, s, 0.196 + 0.567 * t, z, 0.008), 17)
    }
    for (const z of [-1.31, 1.419])
      moulding(k, c, 0.022, (t) => flankPoint(k, s, 0.58 + t * 0.178, z - 0.059 * t))
    surface(
      k,
      ivory,
      4,
      22,
      (u, t) => paintLine(rows, s * (0.187 + 0.109 * u + 0.049 * t), -L + 0.897 * t),
      s > 0,
    )
    lamps(-1, s * 0.562, 0.604, -L - 0.01, 0.232, light)
    lamps(-1, s * 0.589, 0.429, -L - 0.025, 0.082, orange)
    lamps(-1, s * 0.247, 0.427, -L - 0.111, 0.19, light, black)
    stick(chrome, [s * 0.244, 0.389, -L - 0.108], [s * 0.244, 0.255, -L - 0.054], 0.047)
    part(chrome, s * 0.643, 0.534, L, 0.131, 0.343, 0.084)
    part(tail, s * 0.643, 0.543, L + 0.034, 0.108, 0.279, 0.066)
    panel(orange, s * 0.643, 0.631, L + 0.068, 0.096, 0.078, 0.019)
    panel(light, s * 0.643, 0.442, L + 0.068, 0.096, 0.041, 0.019)
    panel(chrome, s * 0.368, 0.362, L + 0.055, 0.142, 0.029, 0.036)
    moulding(
      k,
      chrome,
      0.037,
      (t) => [0.746 * (2 * t - 1), 0.302, s * (L + 0.029 - 0.129 * (2 * t - 1) ** 6)],
      24,
    )
    for (const j of sides) part(chrome, j * 0.453, 0.306, s * (L + 0.056), 0.065, 0.159, 0.079)
    if (playable) {
      for (const y of [0.293, 0.661]) panel(chrome, s * w, y, -0.64, 0.03, 0.039, 0.111)
      moulding(k, chrome, 0.014, (t) => flankPoint(k, s, 0.169, -0.727 + 1.447 * t, 0.028), 11)
    }
  }
  part(chrome, 0, 0.509, -L - 0.012, 0.949, 0.33, 0.059)
  grille(k, 0, 0.508, -L - 0.049, 0.896, 0.292, 9, false, chrome)
  panel(chrome, 0, 0.51, -L - 0.097, 0.026, 0.305, 0.026)
  part(c, 0, 0.518, L, 0.963, 0.409, 0.074)
  part(chrome, 0, 0.685, L + 0.054, 0.232, 0.037, 0.054)
  k.disc(chrome, 0, 0.668, L + 0.073, 0.047)
  k.disc(chrome, 0, 0.701, -L - 0.034, 0.059)
  exhaust(k, -0.431, 0.166, L, 0.069)
  k.plates(0.22, 0.504, -L - 0.067, L + 0.064)
}

function belmont(k) {
  const { L, w, c, chrome, ivory, leather, part, panel, black, sides, lamps, tail, orange, playable } = k
  const rows = [
    [-L, 0.481, 0.301, 0.624],
    [-2.365, 0.726, 0.253, 0.708, 0.049],
    [-2.076, 0.846, 0.218, 0.786, 0.092],
    [-1.47, w, 0.167, 0.828, 0.088],
    [-0.997, 0.941, 0.162, 0.853, 0.036],
    [-0.426, 0.907, 0.159, 0.864],
    [-0.189, 0.9, 0.16, 0.846],
    [0.647, 0.909, 0.161, 0.838],
    [1.321, w, 0.161, 0.856, 0.071],
    [1.743, 0.926, 0.178, 0.844, 0.051],
    [2.151, 0.881, 0.197, 0.794, 0.026],
    [2.331, 0.797, 0.228, 0.764],
    [L, 0.647, 0.295, 0.687],
  ]
  coachPanels(k, rows, false, { front: -0.16, rear: 1.031, floor: 0.258 })
  cabin(k, {
    belt: 0.861,
    start: -0.409,
    front: 0.142,
    rear: 1.019,
    end: 1.317,
    cap: 0.039,
    base: 0.829,
    top: 0.658,
    edge: chrome,
    thick: 0.018,
    post: chrome,
    roof: leather,
    open: true,
    doors: 0,
  })
  const [x, y, z] = k.spec.seat
  k.cockpit({ x, y, z, mat: leather, dash: 1.44 })
  part(leather, 0, 0.51, 0.621, 0.157, 0.352, 0.841)
  part(black, 0, 0.701, 0.501, 0.122, 0.027, 0.312)
  k.stick(chrome, [0, 0.699, 0.536], [0, 0.837, 0.565], 0.017)
  k.ball(black, 0, 0.838, 0.565, 0.053, 0.054, 0.054)
  for (const s of sides) {
    moulding(k, chrome, 0.012, (t) => flankPoint(k, s, 0.804, -1.894 + 4.037 * t, 0.014), 42)
    moulding(k, chrome, 0.013, (t) => flankPoint(k, s, 0.224, -0.876 + 1.756 * t, 0.031), 12)
    moulding(k, black, 0.005, (t) => flankPoint(k, s, 0.284, t * 1.153 - 0.287), 14)
    for (const j of sides)
      moulding(k, black, 0.005, (t) => flankPoint(k, s, 0.282 + t * 0.489, 0.289 + j * 0.577 - 0.034 * t), 11)
    part(chrome, s * 0.902, 0.721, 0.737, 0.038, 0.042, 0.191)
    moulding(k, chrome, 0.012, (t) => paintLine(rows, s * (0.233 + 0.036 * t), -2.26 + 1.801 * t), 23)
    k.ball(c, s * 0.692, 0.625, -2.119, 0.288, 0.393, 0.491)
    lamps(-1, s * 0.688, 0.639, -2.334, 0.224)
    part(chrome, s * 0.611, 0.429, -2.404, 0.303, 0.09, 0.07).rotation.y = -s * 0.377
    part(orange, s * 0.656, 0.432, -2.414, 0.171, 0.059, 0.081).rotation.y = -s * 0.377
    part(chrome, s * 0.591, 0.511, L - 0.019, 0.428, 0.123, 0.101).rotation.y = s * 0.354
    part(tail, s * 0.591, 0.514, L + 0.014, 0.39, 0.092, 0.096).rotation.y = s * 0.354
    part(orange, s * 0.717, 0.515, L - 0.012, 0.083, 0.088, 0.091).rotation.y = s * 0.354
    exhaust(k, s * 0.302, 0.286, L + 0.008, 0.079)
    if (playable)
      for (let i = 0; i < 11; i++) {
        const p = paintLine(rows, s * 0.382, -1.564 + 0.051 * i)
        panel(black, ...p, 0.185, 0.014, 0.033).rotation.z = s * 0.061
      }
    for (const j of sides) {
      if (s > 0)
        moulding(
          k,
          chrome,
          0.039,
          (t) => [(2 * t - 1) * 0.839, 0.382, j * (L + 0.021 - 0.201 * (2 * t - 1) ** 4)],
          29,
        )
      part(chrome, s * 0.485, 0.376, j * (L + 0.018), 0.053, 0.18, 0.104)
    }
  }
  // Folded canvas hood behind the two seats.
  for (let i = 0; i < 5; i++)
    moulding(
      k,
      i === 0 ? leather : black,
      0.046,
      (t) => [
        (t * 2 - 1) * 0.741,
        0.876 + 0.021 * Math.sin(i * 0.993),
        0.913 + i * 0.067 - 0.167 * (2 * t - 1) ** 4,
      ],
      32,
    )
  k.ball(chrome, 0, 0.513, -L, 0.927, 0.319, 0.233)
  k.ball(black, 0, 0.51, -L - 0.031, 0.873, 0.267, 0.229)
  panel(chrome, 0, 0.513, -L - 0.146, 0.788, 0.028, 0.019)
  k.disc(ivory, 0, 0.508, -L - 0.155, 0.091)
  k.disc(chrome, 0, 0.663, L + 0.017, 0.056)
  k.plates(0.284, 0.534, -L - 0.044, L + 0.024)
}

function mullet(k) {
  const { L, w, black, ivory, tail, orange, chrome, part, panel, sides, playable, lamps, graphite } = k
  const rows = [
    [-L, 0.863, 0.216, 0.786],
    [-2.471, 0.957, 0.187, 0.828],
    [-1.918, 0.987, 0.182, 0.873, 0.049],
    [-1.492, w, 0.17, 0.889, 0.059],
    [-1.067, 1.009, 0.163, 0.929],
    [-0.527, 0.994, 0.161, 0.937],
    [0.461, 0.981, 0.169, 0.966],
    [1.382, w, 0.169, 0.972],
    [2.371, 1.002, 0.202, 0.962],
    [L, 0.977, 0.22, 0.941],
  ]
  coachPanels(k, rows, true, { front: 0.564, rear: 2.431, floor: 0.702 })
  cabin(k, {
    belt: 0.944,
    base: 0.924,
    start: -1.136,
    front: -0.516,
    rear: 0.244,
    end: 0.392,
    top: 0.773,
    centre: 0.968,
    edge: chrome,
    cap: 0.048,
    thick: 0.019,
    lip: 0.047,
    screen: 0.063,
    curve: 0.032,
    wide: 0.192,
    roof: black,
  })
  // The load bay uses a lower deck with individual ribs and a rolled lip.
  panel(graphite, 0, 0.701, 1.497, 1.197, 0.049, 1.849)
  for (let i = -6; i <= 6; i++) panel(black, 0.091 * i, 0.732, 1.481, 0.034, 0.023, 1.822)
  for (const z of [0.601, 2.394]) panel(graphite, 0, 0.824, z, 1.471, 0.2, 0.041)
  for (const s of sides) {
    panel(graphite, s * 0.663, 0.83, 1.496, 0.16, 0.251, 1.81).rotation.z = -s * 0.495
    moulding(k, chrome, 0.024, (t) => [s * 0.826, 0.971, 0.312 + 2.137 * t])
    for (let j = 0; j < 3; j++) part(chrome, s * 0.837, 0.976, 0.674 + 0.727 * j, 0.12, 0.024, 0.106)
    moulding(k, chrome, 0.013, (t) => flankPoint(k, s, 0.755, -2.446 + 4.929 * t, 0.013), 40)
    surface(k, black, 2, 44, (u, t) => flankPoint(k, s, 0.688 + 0.053 * u, -2.464 + 4.986 * t, 0.012), s < 0)
    for (const z of [-0.847, 0.243])
      moulding(k, black, 0.006, (t) => flankPoint(k, s, 0.266 + t * 0.631, z - 0.061 * t), 11)
    moulding(k, black, 0.007, (t) => flankPoint(k, s, 0.267, -0.844 + 1.086 * t), 8)
    for (const q of [0, 1]) lamps(-1, s * (0.605 + 0.194 * q), 0.627, -L - 0.027, 0.198)
    part(orange, s * 0.73, 0.439, -L - 0.034, 0.254, 0.074, 0.091)
    part(chrome, s * 0.824, 0.679, L + 0.021, 0.224, 0.399, 0.08)
    part(tail, s * 0.824, 0.68, L + 0.057, 0.189, 0.362, 0.062)
    panel(orange, s * 0.824, 0.565, L + 0.087, 0.163, 0.069, 0.03)
    panel(chrome, s * 0.824, 0.72, L + 0.088, 0.191, 0.022, 0.027)
    part(black, s * 0.57, 0.283, L + 0.069, 0.28, 0.059, 0.122)
    exhaust(k, s * 0.617, 0.184, L, 0.104)
    if (playable) moulding(k, chrome, 0.019, (t) => flankPoint(k, s, 0.192, -1.046 + 2.09 * t, 0.022), 18)
  }
  panel(black, 0, 0.622, -L - 0.012, 1.797, 0.246, 0.048)
  grille(k, 0, 0.623, -L - 0.034, 0.973, 0.233, 7, false, chrome)
  panel(chrome, 0, 0.623, -L - 0.074, 0.046, 0.234, 0.026)
  k.bumper(chrome, 0.334, -L - 0.003, 1.933, 0.159)
  k.bumper(chrome, 0.318, L + 0.013, 1.998, 0.183)
  part(black, 0, 0.926, -1.73, 0.512, 0.112, 0.753).rotation.x = -0.063
  panel(chrome, 0, 0.941, -2.108, 0.452, 0.043, 0.019)
  panel(black, 0, 0.942, -2.12, 0.419, 0.032, 0.014)
  part(black, 0, 0.818, L + 0.008, 0.262, 0.081, 0.035)
  part(chrome, 0, 0.838, L + 0.026, 0.219, 0.023, 0.021)
  k.sign('M U L L E T', '#242532', '#f9eace', 0, 0.61, L + 0.024, 0.954, 0.169)
  k.disc(ivory, 0, 0.625, -L - 0.091, 0.059)
  k.plates(0.329, 0.33, -L - 0.107, L + 0.117)
}

function kite(k) {
  const { w, L, c, chrome, graphite, black, light, tail, orange, part, panel, sides, playable } = k
  const rows = [
    [-L, 0.693, 0.184, 0.507, 0.084],
    [-1.995, 0.816, 0.159, 0.536, 0.164],
    [-1.725, 0.89, 0.142, 0.636, 0.18],
    [-1.191, 0.895, 0.139, 0.749, 0.101],
    [-0.831, 0.876, 0.134, 0.803, 0.025],
    [-0.221, 0.837, 0.138, 0.796],
    [0.526, 0.843, 0.139, 0.797, 0.026],
    [1.194, w, 0.143, 0.832, 0.096],
    [1.542, 0.917, 0.146, 0.789, 0.083],
    [1.969, 0.821, 0.193, 0.731, 0.07],
    [L, 0.694, 0.237, 0.674, 0.034],
  ]
  coachPanels(k, rows, false, { front: -0.433, rear: 0.82, floor: 0.296 })
  const shell = cabin(k, {
    belt: 0.817,
    base: 0.789,
    top: 0.632,
    start: -0.867,
    front: -0.307,
    rear: 0.794,
    end: 1.628,
    wide: 0.144,
    thick: 0.028,
    cap: 0.056,
    roof: graphite,
    targa: true,
    doors: 0,
  })
  const [x, y, z] = k.spec.seat
  k.cockpit({ x, y, z, mat: k.leather, dash: 1.373 })
  part(graphite, 0, 0.5, 0.14, 0.183, 0.326, 1.253)
  part(black, 0, 0.819, 1.106, 1.232, 0.118, 0.678)
  part(black, 0, 0.941, 0.753, 1.244, 0.312, 0.095).rotation.x = 0.299
  for (const s of sides) {
    surface(
      k,
      chrome,
      6,
      12,
      (u, t) => {
        const p = shell.flank(s, 0.806 + u * 0.132, t)
        p[0] += s * 0.016
        return p
      },
      s > 0,
    )
    moulding(k, graphite, 0.028, (t) => shell.flank(s, 0.81, t))
    moulding(k, black, 0.037, (t) => flankPoint(k, s, 0.383, -0.716 + 1.425 * t, 0.027), 11)
    moulding(k, c, 0.059, (t) => flankPoint(k, s, 0.239, -0.78 + 1.566 * t, 0.011), 17)
    part(black, s * 0.831, 0.693, 0.529, 0.069, 0.07, 0.194)
    k.ball(c, s * 0.669, 0.631, -1.771, 0.337, 0.347, 0.696)
    k.lamps(-1, s * 0.663, 0.698, -2.014, 0.25, light, black)
    part(orange, s * 0.672, 0.425, -L + 0.012, 0.211, 0.092, 0.071).rotation.y = -s * 0.236
    for (const j of sides) {
      part(black, s * 0.708, 0.338, j * (L - 0.041), 0.236, 0.154, 0.171).rotation.y = s * j * 0.422
      for (let q = 0; q < 4; q++)
        panel(graphite, s * 0.789, 0.321, j * (L - 0.238 + 0.033 * q), 0.148, 0.136, 0.015)
    }
    part(orange, s * 0.699, 0.585, L - 0.006, 0.144, 0.113, 0.077).rotation.y = s * 0.354
    exhaust(k, s * 0.469, 0.202, L - 0.024, 0.122)
    if (playable) {
      for (const z of [-0.649, 0.701])
        moulding(k, black, 0.006, (t) => flankPoint(k, s, 0.264 + 0.479 * t, z + 0.052 * t))
      panel(light, s * 0.429, 0.235, -L, 0.207, 0.084, 0.062)
    }
  }
  surface(k, chrome, 22, 5, (u, t) => shell.topPanel(u, 0.785 + 0.142 * t, 0.031), true)
  // Fixed whale-tail and slotted rear cooling panel.
  part(c, 0, 0.862, 1.769, 1.536, 0.133, 0.47).rotation.x = -0.063
  part(black, 0, 0.935, 1.947, 1.697, 0.112, 0.214)
  vents(k, 0, 0.943, 1.621, 5, 0.05, 1.103)
  part(tail, 0, 0.582, L + 0.02, 1.321, 0.132, 0.078)
  k.sign('K I T E', '#af2231', '#ffede1', 0, 0.582, L + 0.061, 0.506, 0.094)
  for (const j of sides) part(black, 0, 0.357, j * L, 1.476, 0.155, 0.124)
  k.plates(0.328, 0.381, -L - 0.078, L + 0.083)
}
