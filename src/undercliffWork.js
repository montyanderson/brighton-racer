import { coachPanels, grille, exhaust, spoiler } from './coachPanels.js'
import { cabin, trimLine } from './bodywork.js'
import { doors, crease, bonnet, blades } from './undercliffTrim.js'

// Gravel rally car. The front spotlights share their own mounting bar.
function whippet(k) {
  const { c, black, chrome, ivory, gold, orange, L, w, sides, part, panel, tail, plates, playable } = k
  coachPanels(
    k,
    [
      [-L, 0.814, 0.238, 0.656],
      [-1.934, 0.875, 0.219, 0.719, 0.018],
      [-1.614, 0.936, 0.191, 0.817, 0.033],
      [-1.174, w, 0.187, 0.864, 0.049],
      [-0.79, 0.889, 0.176, 0.908, 0.024],
      [-0.204, 0.87, 0.172, 0.928],
      [0.598, 0.864, 0.17, 0.931, 0.027],
      [1.218, w, 0.193, 0.966, 0.024],
      [1.743, 0.931, 0.199, 0.993],
      [L, 0.817, 0.27, 0.971],
    ],
    true,
  )
  cabin(k, {
    belt: 0.932,
    start: -1.036,
    front: -0.527,
    rear: 1.194,
    end: 1.941,
    base: 0.819,
    top: 0.657,
    roof: ivory,
    visor: true,
    centre: 0.532,
    edge: black,
    post: c,
    doors: 0,
  })
  doors(
    k,
    0.899,
    0.237,
    [
      [-0.764, -0.801],
      [0.432, 0.373],
    ],
    ivory,
  )
  bonnet(k, ivory, [0.137, -1.974, 0.196], [0.137, -1.034, 0.196])
  bonnet(k, gold, [0.268, -1.968, 0.048], [0.268, -1.028, 0.048])
  part(black, 0, 1.502, -0.111, 0.438, 0.105, 0.489)
  part(c, 0, 1.563, -0.098, 0.477, 0.05, 0.532).rotation.x = 0.109
  part(black, 0, 0.484, -L, 0.864, 0.331, 0.067)
  part(chrome, 0, 0.49, -L - 0.053, 1.147, 0.062, 0.086)
  blades(k, 0.657, 0.622, -L, 0.327, 0.077, 2)
  k.bumper(black, 0.32, L, 1.695)
  for (const s of sides) {
    part(black, s * 0.887, 0.542, -0.148, 0.062, 0.631, 0.959)
    k.sign('23', '#fffcf4', '#1b1d24', s * 0.921, 0.537, -0.139, 0.717, 0.513, (s * Math.PI) / 2)
    part(gold, s * 0.919, 0.263, -0.129, 0.016, 0.056, 0.926)
    for (const z of [-0.811, 1.673])
      panel(orange, s * 0.796, 0.206, z, 0.251, 0.283, 0.032).rotation.x = 0.231
    for (const x of [0.147, 0.423]) k.lamps(-1, s * x, 0.554, -L - 0.087, 0.262)
    k.lamps(1, 0.634 * s, 0.744, L - 0.012, 0.224)
    k.lamps(1, 0.614 * s, 0.51, L - 0.012, 0.139, orange)
    if (playable)
      for (let i = 0; i < 4; i++) panel(black, s * 0.856, 0.874, -1.489 + 0.112 * i, 0.141, 0.018, 0.06)
  }
  spoiler(k, 1.497, 1.818, 1.729, 0.263, 0.989, black)
  exhaust(k, -0.556, 0.237, L + 0.034, 0.139)
  plates(0.296, 0.569, -L - 0.022, L + 0.021)
}

// Expedition truck with an over-cab roof tent, tie-downs, steps,
// a full-size spare tyre and an access ladder on the rear door.
function shepherd(k) {
  const {
    c,
    black,
    graphite,
    biscuit,
    chrome,
    steel,
    ivory,
    orange,
    L,
    w,
    sides,
    part,
    panel,
    disc,
    plates,
    playable,
  } = k
  coachPanels(
    k,
    [
      [-L, 0.903, 0.323, 1.142],
      [-2.301, 0.978, 0.321, 1.23],
      [-2.013, w, 0.311, 1.253],
      [-1.412, w, 0.295, 1.251],
      [-0.855, 0.997, 0.286, 1.246],
      [0.301, 0.993, 0.282, 1.247],
      [1.432, w, 0.316, 1.248],
      [2.246, w, 0.313, 1.247],
      [L, 0.967, 0.327, 1.232],
    ],
    true,
  )
  cabin(
    { ...k, h: 2.004 },
    {
      belt: 1.246,
      start: -0.927,
      front: -0.703,
      rear: 2.157,
      end: 2.334,
      base: 0.935,
      top: 0.841,
      roof: ivory,
      post: black,
      centre: 0.38,
      wide: 0.112,
      curve: 0.032,
      screen: 0.06,
      thick: 0.044,
      lip: 0.038,
      edge: c,
      doors: 0,
      rack: false,
    },
  )
  doors(
    k,
    1.2,
    0.413,
    [
      [-0.798, -0.898],
      [0.323, 0.351],
      [1.29, 0.951],
    ],
    black,
  )
  crease(k, black, [0.63, -0.908], [0.638, 0.899], 0.043)
  part(black, 0, 2.071, 0.569, 1.737, 0.104, 2.853)
  part(biscuit, 0, 2.202, 0.164, 1.619, 0.221, 1.811)
  part(ivory, 0, 2.317, 0.164, 1.636, 0.051, 1.826)
  for (let j = 0; j < 9; j++) panel(steel, 0, 2.152, 1.181 + 0.093 * j, 1.731, 0.044, 0.041)
  for (const s of sides) {
    for (const z of [-0.621, 1.722]) part(black, s * 0.619, 1.986, z, 0.148, 0.157, 0.231)
    part(black, s * 0.493, 2.336, 0.164, 0.053, 0.043, 1.837)
    part(black, s * 0.493, 2.213, -0.749, 0.053, 0.221, 0.031)
    part(black, s * 0.881, 2.157, 0.579, 0.029, 0.161, 2.797)
    k.stick(black, [s * 0.941, 1.247, 1.217], [s * 0.851, 1.959, 1.217], 0.07)
    part(steel, s * 0.974, 0.286, 0, 0.208, 0.12, 1.911)
    part(black, s * 0.723, 0.897, -L, 0.403, 0.54, 0.053)
    k.lamps(-1, 0.726 * s, 0.969, -L - 0.037, 0.318)
    k.lamps(-1, 0.816 * s, 0.711, -L - 0.034, 0.111, orange)
    for (let j = 0; j < 3; j++) k.lamps(1, 0.874 * s, 0.692 + j * 0.177, L, 0.135, j === 2 ? orange : k.tail)
    if (playable)
      for (let i = 0; i < 7; i++) panel(black, 1.01 * s, 1.071, -1.49 + 0.059 * i, 0.02, 0.139, 0.014)
  }
  grille(k, 0, 0.876, -L, 1.019, 0.449, 8, false, graphite)
  k.bumper(black, 0.473, -L, 2, 0.168)
  k.bumper(black, 0.486, L, 2, 0.189)
  disc(black, -0.271, 1.259, L + 0.107, 0.854, 0.258)
  disc(steel, -0.271, 1.259, L + 0.245, 0.519, 0.036)
  disc(black, -0.271, 1.259, L + 0.266, 0.407, 0.038)
  disc(chrome, -0.271, 1.259, L + 0.295, 0.165, 0.036)
  if (playable)
    for (let j = 0; j < 28; j++) {
      const a = (j * Math.PI) / 14
      panel(
        black,
        -0.271 + 0.424 * Math.cos(a),
        1.259 + 0.424 * Math.sin(a),
        L + 0.118,
        0.036,
        0.081,
        0.231,
      ).rotation.z = a
    }
  for (const x of [0.359, 0.735]) k.stick(black, [x, 0.633, L + 0.082], [x, 2.046, L + 0.082], 0.047)
  for (const x of [0.359, 0.735])
    for (const y of [0.717, 1.978]) part(black, x, y, L - 0.079, 0.058, 0.053, 0.343)
  for (let i = 0; i < 6; i++) part(steel, 0.547, 0.699 + 0.249 * i, L + 0.082, 0.366, 0.05, 0.067)
  plates(0.467, 0.474, -L - 0.104, L + 0.113)
}

function lookout(k) {
  const { black, c, tail, orange, ivory, tint, graphite, sides, L, w, part, panel, plates, sign } = k
  coachPanels(
    k,
    [
      [-L, 0.631, 0.411, 0.689],
      [-1.451, 0.761, 0.307, 0.819, 0.053],
      [-1.216, 0.848, 0.258, 0.941],
      [-1.021, w, 0.252, 1.009],
      [-0.64, 0.769, 0.246, 1.027],
      [-0.448, 0.707, 0.234, 0.638],
      [0.331, 0.72, 0.238, 0.589],
      [0.638, 0.761, 0.254, 0.921],
      [0.983, w, 0.326, 0.985],
      [1.434, 0.847, 0.411, 0.986],
      [L, 0.812, 0.483, 0.927],
    ],
    true,
    { front: -0.424, rear: 0.551, floor: 0.542 },
  )
  k.cockpit({ x: 0.356, y: 0.779, z: 0.177, mat: graphite, dash: 1.253, wheelZ: -0.314 })
  for (const s of sides) {
    const x = 0.703 * s
    trimLine(
      k,
      black,
      [
        [x, 0.761, -0.643],
        [x, 1.819, -0.273],
        [x, 1.821, 0.578],
        [x, 0.913, 0.628],
      ],
      0.092,
    )
    trimLine(
      k,
      black,
      [
        [x, 0.909, 1.321],
        [x, 1.819, 0.579],
      ],
      0.067,
    )
    trimLine(
      k,
      graphite,
      [
        [x, 0.95, -0.591],
        [x, 0.724, -0.311],
        [x, 0.721, 0.314],
        [x, 0.903, 0.638],
      ],
      0.06,
    )
    part(orange, x, 0.714, 0.031, 0.057, 0.317, 0.837)
    sign('BEACH SAFETY', '#e74625', '#fff5d9', s * 0.739, 0.73, 0.03, 0.774, 0.162, (s * Math.PI) / 2)
    panel(black, s * 0.743, 0.294, 0, 0.216, 0.062, 1.168)
    k.lamps(-1, 0.477 * s, 0.648, -L, 0.187)
    part(tail, 0.603 * s, 0.831, L, 0.231, 0.099, 0.067)
    part(black, s * 0.739, 1.133, 1.165, 0.094, 0.309, 0.898)
    // Twin foam paddle boards with bright rails and centre fins.
    k.skin(s < 0 ? ivory : orange, [
      [-1.303, 0.047, 1.972, 1.999],
      [-1.058, 0.199, 1.918, 1.989],
      [-0.377, 0.256, 1.914, 1.982],
      [0.844, 0.24, 1.914, 1.978],
      [1.361, 0.167, 1.929, 1.983],
    ]).position.x = 0.327 * s
    panel(black, 0.328 * s, 2.007, 1.085, 0.021, 0.102, 0.158)
  }
  for (const z of [-0.256, 0.587]) part(black, 0, 1.904, z, 1.638, 0.069, 0.061)
  part(c, 0, 1.851, 0.12, 1.609, 0.055, 1.297)
  part(tint, 0, 1.395, -0.432, 1.355, 0.839, 0.027).rotation.x = 0.359
  part(black, 0, 1.067, L, 0.794, 0.132, 0.05)
  part(orange, 0, 1.108, L, 0.399, 0.087, 0.059)
  part(black, 0, 0.49, -L, 1.42, 0.108, 0.143)
  grille(k, 0, 0.646, -L, 0.594, 0.194, 4)
  plates(0, 0.683)
}

function pantech(k) {
  const {
    c,
    black,
    chrome,
    ivory,
    steel,
    blue,
    gold,
    graphite,
    sides,
    part,
    panel,
    sign,
    L,
    w,
    plates,
    playable,
  } = k
  // The cargo box sits on a pair of painted rails, leaving the rear
  // suspension, fuel tanks and axle visible below the shutters.
  coachPanels(
    k,
    [
      [-L, 1.101, 0.354, 1.367],
      [-3.666, 1.174, 0.316, 1.524],
      [-3.265, 1.202, 0.311, 1.562],
      [-2.171, 1.204, 0.348, 1.565],
      [-1.858, 1.183, 0.391, 1.538],
      [-1.783, 1.108, 0.531, 1.362],
    ],
    true,
  )
  cabin(
    { ...k, h: 2.766 },
    {
      belt: 1.544,
      start: -3.691,
      front: -3.418,
      rear: -1.976,
      end: -1.861,
      base: 1.148,
      top: 1.08,
      curve: 0.049,
      lip: 0.05,
      centre: 0.83,
      wide: 0.169,
      edge: black,
      screen: 0.086,
      doors: 0,
      noMirrors: true,
    },
  )
  part(c, 0, 2.831, -2.354, 2.115, 0.362, 1.153).rotation.x = -0.233
  part(ivory, 0, 2.052, 1.03, 2.382, 2.138, 5.404)
  part(graphite, 0, 0.843, 1.031, 2.421, 0.168, 5.409)
  part(steel, 0, 0.613, 2.091, 1.943, 0.304, 0.307)
  for (const s of sides) {
    const x = s * 1.204
    part(black, 0.64 * s, 0.654, 0.835, 0.232, 0.249, 5.691)
    part(steel, s * 0.952, 0.583, -0.769, 0.37, 0.513, 1.589)
    for (const z of [-1.289, -0.241]) panel(black, s * 1.143, 0.599, z, 0.028, 0.486, 0.114)
    panel(blue, x, 1.231, 1.037, 0.028, 0.432, 5.329)
    panel(gold, x, 1.531, 1.037, 0.026, 0.078, 5.294)
    sign('WEST PIER', '#195a85', '#f9f6e4', s * 1.212, 2.389, 1.022, 3.606, 0.798, (s * Math.PI) / 2)
    sign('R E M O V A L S', '#f5f1e3', '#184268', s * 1.211, 1.814, 1.031, 2.656, 0.295, (s * Math.PI) / 2)
    part(black, x, 1.312, -2.22, 0.044, 0.058, 0.224)
    part(black, x, 1.391, -3.08, 0.037, 0.038, 0.694)
    part(black, x, 0.47, -3.139, 0.139, 0.094, 0.726)
    for (const y of [1.951, 2.405]) k.stick(black, [x * 0.92, y, -3.381], [x * 1.13, y, -3.431], 0.064)
    part(black, x * 1.143, 2.156, -3.465, 0.229, 0.614, 0.148)
    part(chrome, x * 1.143, 2.162, -3.386, 0.18, 0.53, 0.028)
    for (const z of [-1.666, 3.705]) panel(steel, x, 2.052, z, 0.051, 2.138, 0.063)
    panel(steel, x, 3.111, 1.024, 0.059, 0.061, 5.343)
    part(steel, 0.575 * s, 2.06, L - 0.038, 1.117, 1.978, 0.036)
    part(black, 0.584 * s, 0.663, L - 0.136, 0.598, 0.217, 0.211)
    part(black, 0.68 * s, 0.552, L - 0.084, 0.064, 0.33, 0.137)
    for (let j = 0; j < 3; j++)
      part(j === 2 ? k.orange : k.tail, s * (0.391 + 0.189 * j), 0.654, L - 0.021, 0.163, 0.107, 0.033)
    for (let j = 0; j < 3; j++) part(chrome, s * 1.068, 1.396 + j * 0.657, L, 0.174, 0.11, 0.069)
    part(chrome, s * 0.163, 2.039, L + 0.021, 0.061, 1.846, 0.071)
    if (playable) for (let j = 0; j < 12; j++) panel(blue, x, 1.44, -1.407 + j * 0.427, 0.033, 0.019, 0.092)
  }
  grille(k, 0, 1.107, -L, 1.869, 0.537, 7)
  blades(k, 0.848, 0.63, -L, 0.416, 0.014, 3)
  k.bumper(graphite, 0.407, -L, 2.396, 0.19)
  k.bumper(steel, 0.387, L, 2.243, 0.136)
  plates(0.424, 0.66, -L - 0.109, L - 0.031)
}

export function undercliffWork(k) {
  if (k.type === 'whippet') whippet(k)
  else if (k.type === 'shepherd') shepherd(k)
  else if (k.type === 'lookout') lookout(k)
  else pantech(k)
}
