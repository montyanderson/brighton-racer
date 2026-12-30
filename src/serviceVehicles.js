import { coachPanels, grille } from './coachPanels.js'
// Coach and utility bodies. The middle aisle and the gap in the top deck
// of the sightseeing bus line up with its rear staircase.
// Arms run in front of the glazing, batched with the black trim.
function wipers({ stick, black, sides }, base, z, width, rise) {
  for (const s of sides) {
    const x = s * width
    stick(black, [x + 0.142, base, z], [x - 0.191, base + 0.116, z + rise], 0.029)
    stick(black, [x - 0.401, base + 0.093, z + rise], [x + 0.286, base + 0.171, z + rise], 0.035)
  }
}
export function serviceVehicles(k) {
  const {
    type,
    part,
    panel,
    stick,
    tube,
    sign,
    lamps,
    plates,
    mirrors,
    chrome,
    glass,
    black,
    light,
    tail,
    graphite,
    ivory,
    aqua,
    blue,
    orange,
    coral,
    steel,
    leather,
    gold,
    c,
    playable,
    sides,
  } = k
  if (type === 'tender') {
    // Short crew cab, aluminium shutters, hose lockers and telescoping ladder.
    coachPanels(
      k,
      [
        [-3.453, 1.087, 0.321, 1.255],
        [-3.302, 1.156, 0.313, 1.342],
        [-2.033, 1.159, 0.354, 1.339],
        [-0.732, 1.142, 0.361, 1.337],
        [-0.581, 1.11, 0.361, 1.294],
        [2.893, 1.144, 0.381, 1.274],
        [3.451, 1.095, 0.366, 1.253],
      ],
      true,
    )
    part(c, 0, 1.433, -2.051, 2.242, 2.088, 2.662)
    part(c, 0, 2.429, -2.06, 2.257, 0.249, 2.648)
    part(glass, 0, 1.775, -3.333, 2.103, 0.963, 0.143).rotation.x = 0.066
    part(black, 0, 0.418, -3.414, 2.337, 0.177, 0.153)
    grille(k, 0, 0.887, -3.474, 1.339, 0.417, 6, false, steel)
    wipers(k, 1.328, -3.461, 0.464, 0.009)
    panel(graphite, 0, 1.774, -3.435, 0.046, 0.943, 0.035)
    part(black, 0, 0.395, 3.478, 2.239, 0.122, 0.125)
    part(steel, 0, 2.539, -2.893, 1.92, 0.104, 0.294)
    part(black, 0, 2.611, -2.89, 1.86, 0.094, 0.231)
    part(c, 0, 1.873, 1.389, 2.297, 1.361, 4.086)
    part(steel, 0, 2.591, 1.361, 2.313, 0.084, 4.176)
    sign('FIRE & RESCUE', '#a91c1a', '#fff9d1', 0, 2.397, -3.403, 1.696, 0.159, Math.PI)
    sign('EAST SUSSEX', '#b11e19', '#ffe245', 0, 1.188, -3.468, 1.136, 0.144, Math.PI)
    for (const s of sides) {
      part(blue, 0.71 * s, 2.727, -2.896, 0.44, 0.157, 0.212)
      part(blue, 0.92 * s, 2.693, 3.105, 0.211, 0.158, 0.186)
      part(black, 0.902 * s, 0.834, -3.451, 0.368, 0.46, 0.06)
      for (const z of [-3.096, -1.881]) stick(chrome, [s * 1.179, 1.061, z], [s * 1.179, 1.576, z], 0.036)
      for (const y of [0.46, 0.717]) panel(steel, s * 1.124, y, -1.17, 0.173, 0.045, 0.568)
      part(orange, 0.914 * s, 1.004, -3.461, 0.32, 0.082, 0.044)
      part(light, 0.914 * s, 0.844, -3.46, 0.29, 0.161, 0.033)
      part(blue, 0.927 * s, 0.674, -3.467, 0.302, 0.089, 0.037)
      panel(gold, 0.771 * s, 0.528, -3.482, 0.714, 0.074, 0.031)
      for (const z of [-2.664, -1.448]) {
        part(glass, s * 1.119, 1.777, z, 0.069, 0.876, 1.091)
        panel(graphite, s * 1.149, 1.228, z + 0.213, 0.037, 0.058, 0.239)
        panel(graphite, s * 1.156, 1.696, z + 0.593, 0.028, 1.395, 0.028)
      }
      for (let j = 0; j < 3; j++) {
        const z = -0.023 + 1.36 * j
        part(black, s * 1.145, 1.861, z, 0.046, 1.187, 1.281)
        panel(steel, s * 1.173, 1.863, z, 0.044, 1.127, 1.214)
        for (let i = 0; i < (playable ? 12 : 6); i++)
          panel(chrome, s * 1.196, 1.382 + i * (playable ? 0.09 : 0.178), z, 0.011, 0.014, 1.205)
        panel(black, s * 1.197, 1.44, z, 0.047, 0.084, 0.284)
      }
      for (let j = 0; j < 20; j++) {
        const z = -3.187 + 0.335 * j
        panel(j % 2 ? gold : c, s * 1.162, 1.105, z, 0.027, 0.218, 0.337)
      }
      panel(ivory, s * 1.161, 0.904, -0.312, 0.023, 0.056, 2.996)
      for (let j = 0; j < 3; j++)
        stick(
          j === 1 ? black : chrome,
          [s * 0.428, 2.686 + j * 0.106, -3.011],
          [s * 0.428, 2.686 + j * 0.106, 3.222],
          0.094,
        )
      panel(c, s * 0.977, 1.594, 3.43, 0.297, 1.728, 0.064)
      part(graphite, s * 0.986, 0.772, 3.516, 0.278, 0.518, 0.054)
      for (let j = 0; j < 4; j++)
        part([tail, light, orange, tail][j], s * 0.986, 0.601 + j * 0.114, 3.548, 0.242, 0.091, 0.037)
      stick(chrome, [s * 1.031, 1.195, 3.536], [s * 1.031, 2.297, 3.536], 0.038)
      for (const y of [1.195, 2.297]) panel(steel, s * 1.031, y, 3.494, 0.056, 0.073, 0.094)
      for (let j = 0; j < 9; j++)
        panel(j % 2 ? gold : c, s * 0.556, 0.579 + 0.211 * j, 3.484, 1.13, 0.173, 0.028).rotation.z =
          s * 0.312
    }
    for (let j = 0; j < 21; j++)
      stick(chrome, [-0.418, 2.884, -2.984 + 0.301 * j], [0.418, 2.884, -2.984 + 0.301 * j], 0.049)
    sign('KEEP CLEAR', '#aa161a', '#fffbe8', 0, 2.404, 3.461, 1.534, 0.194)
    plates(0.401, 0.396, -3.509, 3.549)
    mirrors(1.288, 1.866, -3.197, black)
    return
  }
  if (type === 'float') {
    coachPanels(
      k,
      [
        [-1.945, 0.694, 0.203, 0.844],
        [-1.782, 0.863, 0.192, 0.903],
        [-1.204, 0.869, 0.209, 0.837],
        [-0.51, 0.867, 0.211, 0.826],
        [1.805, 0.867, 0.214, 0.838],
        [1.94, 0.832, 0.264, 0.819],
      ],
      true,
    )
    part(c, 0, 1.294, -0.666, 1.57, 1.459, 0.096)
    part(glass, 0, 1.418, -1.841, 1.518, 1.012, 0.054).rotation.x = 0.079
    part(c, 0, 1.979, -0.01, 1.743, 0.132, 3.893)
    part(c, 0, 1.772, 0.629, 1.676, 0.351, 2.541)
    part(blue, 0, 0.737, -1.957, 1.46, 0.15, 0.054)
    sign('FRESH MILK', '#0b5183', '#fffaf3', 0, 0.739, -1.993, 0.889, 0.117, Math.PI)
    part(black, 0, 0.272, -1.954, 1.584, 0.101, 0.044)
    wipers(k, 0.986, -1.926, 0.321, 0.021)
    part(graphite, 0, 0.248, 1.913, 1.605, 0.114, 0.146)
    for (const x of [-0.391, 0.391]) {
      part(black, x, 1.169, -0.804, 0.442, 0.584, 0.199).rotation.x = 0.164
      part(leather, x, 0.882, -1.033, 0.503, 0.171, 0.402)
    }
    tube(black, 0.401, 1.212, -1.541, 0.152).rotation.x = -0.631
    stick(steel, [0.401, 1.167, -1.571], [0.402, 0.783, -1.651], 0.042)
    for (const s of sides) {
      stick(c, [s * 0.776, 0.777, -1.913], [s * 0.776, 1.953, -1.768], 0.064)
      panel(blue, s * 0.827, 0.912, -1.565, 0.059, 0.083, 0.562)
      panel(graphite, s * 0.868, 0.448, -0.948, 0.026, 0.744, 0.027)
      panel(steel, s * 0.849, 0.243, -0.813, 0.181, 0.087, 0.344)
      stick(steel, [s * 0.784, 1.029, -0.783], [s * 0.785, 1.604, -0.783], 0.042)
      part(glass, s * 0.768, 1.439, -1.583, 0.064, 0.915, 0.497)
      for (const z of [-0.626, 0.633, 1.872]) part(c, s * 0.784, 1.356, z, 0.092, 1.115, 0.091)
      for (let j = 0; j < 3; j++) panel(steel, s * 0.441, 0.872 + 0.335 * j, 0.601, 0.825, 0.024, 2.516)
      for (let i = 0; i < 6; i++)
        for (let r = 0; r < 2; r++) {
          const z = -0.379 + 0.395 * i,
            y = 0.955 + r * 0.335
          const tone = (i + r) % 3 ? blue : aqua
          part(tone, s * 0.596, y, z, 0.476, 0.131, 0.362)
          panel(black, s * 0.836, y + 0.013, z, 0.012, 0.043, 0.136)
          for (let n = -1; n < 2; n++) {
            if (!playable && n === 0) continue
            const u = z + n * 0.102
            part(ivory, s * 0.782, y + 0.127, u, 0.087, 0.136, 0.091)
            part(ivory, s * 0.782, y + 0.201, u, 0.058, 0.092, 0.061)
            panel(r ? coral : gold, s * 0.782, y + 0.246, u, 0.069, 0.023, 0.072)
          }
        }
      sign(
        'B R I G H T O N    D A I R Y',
        '#ffedc9',
        '#164979',
        s * 0.85,
        1.762,
        0.63,
        2.32,
        0.223,
        (s * Math.PI) / 2,
      )
      lamps(-1, 0.578 * s, 0.536, -1.941, 0.183)
      lamps(1, 0.688 * s, 0.556, 1.931, 0.118)
    }
    part(blue, 0, 1.431, 1.866, 1.532, 0.953, 0.074)
    sign('MILK', '#145b91', '#fffdf5', 0, 1.48, 1.911, 1.009, 0.312)
    plates(0.405, 0.588, -1.978, 1.95)
    mirrors(0.901, 1.313, -1.656, black)
    return
  }
  if (type === 'minibus') {
    coachPanels(
      k,
      [
        [-2.832, 0.847, 0.278, 0.966],
        [-2.609, 1.042, 0.235, 1.069],
        [-1.664, 1.056, 0.219, 1.293],
        [-1.097, 1.064, 0.221, 1.299],
        [1.7, 1.066, 0.241, 1.32],
        [2.831, 0.979, 0.234, 1.3],
      ],
      true,
    )
    part(c, 0, 1.757, 0.624, 2.012, 1.299, 4.353)
    part(glass, 0, 1.654, -1.594, 1.899, 0.889, 0.159).rotation.x = 0.343
    part(c, 0, 2.284, 0.672, 2.025, 0.284, 4.34)
    part(graphite, 0, 0.33, -2.747, 1.877, 0.217, 0.222)
    part(black, 0, 0.37, 2.787, 2.16, 0.173, 0.196)
    wipers(k, 1.294, -1.835, 0.414, 0.046)
    panel(graphite, 0, 1.369, 2.861, 0.026, 1.796, 0.034)
    part(tail, 0, 2.236, 2.862, 0.434, 0.059, 0.051)
    part(black, 0.159, 1.068, 2.865, 0.23, 0.071, 0.049)
    panel(ivory, 0, 1.102, 2.839, 1.781, 0.176, 0.029)
    for (const z of [-0.741, 1.04, 2.353]) part(steel, 0, 2.527, z, 1.878, 0.076, 0.081)
    grille(k, 0, 0.757, -2.823, 1.167, 0.418, 6)
    for (const s of sides) {
      part(black, 0.76 * s, 0.818, -2.789, 0.413, 0.236, 0.144).rotation.y = -s * 0.351
      part(light, 0.758 * s, 0.832, -2.848, 0.384, 0.171, 0.114).rotation.y = -s * 0.351
      part(steel, 0.842 * s, 2.599, 0.806, 0.054, 0.04, 3.288)
      for (const z of [-0.741, 1.04, 2.353]) panel(black, s * 0.842, 2.498, z, 0.113, 0.189, 0.113)
      panel(black, s * 1.066, 0.913, -0.539, 0.029, 0.736, 0.031)
      panel(steel, s * 1.076, 0.447, -0.151, 0.044, 0.064, 1.947)
      part(orange, 0.939 * s, 0.73, -2.686, 0.076, 0.148, 0.118)
      stick(c, [s * 0.981, 1.152, -1.85], [s * 0.946, 2.167, -1.493], 0.094)
      part(glass, s * 1.011, 1.695, 0.599, 0.065, 0.906, 4.235)
      for (let i = 0; i < 5; i++) panel(black, s * 1.046, 1.684, -1.405 + i * 0.991, 0.056, 0.921, 0.061)
      panel(ivory, s * 1.057, 1.109, 0.351, 0.051, 0.218, 4.711)
      sign('GREENWAY', '#18788a', '#fdf1d2', s * 1.071, 0.698, -0.057, 1.431, 0.338, (s * Math.PI) / 2)
      part(black, s * 1.087, 0.964, -0.666, 0.065, 0.077, 0.182)
      part(tail, 0.946 * s, 1.049, 2.832, 0.133, 0.825, 0.073)
      part(light, 0.946 * s, 0.877, 2.879, 0.107, 0.091, 0.037)
      part(glass, 0.449 * s, 1.616, 2.824, 0.793, 0.852, 0.051)
    }
    part(black, 0, 2.246, -1.561, 1.458, 0.203, 0.108)
    sign('BRIGHTON', '#11232d', '#ffdf82', 0, 2.246, -1.623, 1.312, 0.162, Math.PI)
    plates(0.479, 0.731, -2.853, 2.86)
    mirrors(1.126, 1.556, -1.298, black)
    return
  }
  openDeck(k)
}

function openDeck(k) {
  const {
    part,
    panel,
    stick,
    sign,
    bumper,
    lamps,
    plates,
    mirrors,
    sides,
    playable,
    blue,
    ivory,
    steel,
    graphite,
    c,
    black,
    glass,
    tint,
    chrome,
    light,
    orange,
    tail,
    gold,
    aqua,
  } = k
  coachPanels(
    k,
    [
      [-4.658, 1.076, 0.273, 1.259],
      [-4.474, 1.225, 0.222, 1.308],
      [-2.59, 1.223, 0.19, 1.295],
      [0.37, 1.22, 0.181, 1.287],
      [2.561, 1.228, 0.228, 1.313],
      [4.431, 1.21, 0.237, 1.329],
      [4.659, 1.104, 0.284, 1.34],
    ],
    true,
  )
  part(c, 0, 1.862, 0.015, 2.382, 1.172, 9.198)
  part(black, 0, 1.791, -4.577, 2.297, 1.307, 0.115)
  part(glass, 0, 1.712, -4.64, 2.211, 1.003, 0.037)
  wipers(k, 1.29, -4.681, 0.504, 0.001)
  sign('CSS   PALACE PIER', '#142d32', '#ffd253', 0, 2.308, -4.647, 1.953, 0.22, Math.PI)
  part(graphite, 0, 2.545, -0.923, 2.3, 0.111, 7.129)
  part(graphite, 0.663, 2.546, 3.638, 1.017, 0.11, 1.734)
  part(graphite, -0.469, 2.546, 4.172, 1.243, 0.11, 0.637)
  for (let i = 0; i < 12; i++) {
    const y = 2.483 - i * 0.138,
      z = 3.856 - i * 0.122
    panel(black, -0.444, y, z, 1.067, 0.14, 0.131)
    panel(gold, -0.444, y + 0.076, z - 0.06, 1.071, 0.022, 0.029)
  }
  part(c, 0, 2.842, 4.484, 2.383, 0.744, 0.242)
  part(c, 0, 2.673, -4.509, 2.318, 0.448, 0.222)
  part(tint, 0, 3.288, -4.508, 2.164, 0.855, 0.064).rotation.x = 0.131
  stick(chrome, [-1.143, 3.743, -4.427], [1.143, 3.743, -4.427], 0.068)
  stick(chrome, [-1.179, 3.409, 4.446], [1.179, 3.409, 4.446], 0.067)
  part(glass, 0, 1.827, 4.588, 2.137, 0.892, 0.061)
  part(black, 0, 2.147, 4.637, 0.619, 0.251, 0.058)
  sign('CSS', '#1b2229', '#fff69e', 0, 2.151, 4.672, 0.492, 0.201)
  sign('BRIGHTON   /   OPEN TOP', '#e94429', '#ffefb7', 0, 2.846, 4.631, 2.041, 0.255)
  bumper(black, 0.398, -4.643, 2.318)
  bumper(black, 0.401, 4.663, 2.247)
  for (const s of sides) {
    part(glass, s * 1.188, 1.826, 0.01, 0.059, 1.029, 8.793)
    part(c, s * 1.151, 2.849, 0.061, 0.153, 0.728, 9.145)
    part(ivory, s * 1.211, 2.384, 0.026, 0.064, 0.177, 9.012)
    part(blue, s * 1.211, 2.517, 0.026, 0.044, 0.097, 9.031)
    panel(blue, s * 1.229, 1.188, 0.083, 0.03, 0.086, 8.827)
    panel(ivory, s * 1.229, 1.256, 0.083, 0.029, 0.043, 8.827)
    for (let i = 0; i < 7; i++) panel(graphite, s * 1.221, 0.612 + i * 0.056, 3.988, 0.028, 0.024, 0.753)
    for (let i = 0; i < 5; i++) panel(steel, s * 1.231, 0.688, -1.843 + 0.895 * i, 0.017, 0.824, 0.018)
    for (const z of [-3.341, -1.681, 1.548, 3.429]) part(orange, s * 1.229, 0.436, z, 0.027, 0.074, 0.171)
    stick(chrome, [s * 1.168, 3.403, -4.369], [s * 1.168, 3.403, 4.441], 0.065)
    stick(chrome, [s * 1.142, 3.747, -4.422], [s * 1.131, 3.402, -2.95], 0.064)
    for (let i = 0; i < 9; i++) {
      const z = -4.384 + 1.095 * i
      part(graphite, s * 1.223, 1.828, z, 0.04, 1.078, 0.057)
      part(chrome, s * 1.171, 3.264, z, 0.063, 0.312, 0.062)
    }
    sign(
      'BRIGHTON    &    HOVE   •   SIGHTSEEING',
      '#e94429',
      '#fff5bd',
      s * 1.233,
      2.86,
      -0.034,
      6.663,
      0.448,
      (s * Math.PI) / 2,
    )
    part(black, s * 0.923, 0.816, -4.627, 0.357, 0.267, 0.159)
    lamps(-1, s * 0.857, 0.824, -4.717, 0.177, light, graphite)
    lamps(-1, s * 1.011, 0.824, -4.709, 0.114, orange, graphite)
    part(black, s * 0.993, 0.912, 4.642, 0.169, 0.602, 0.032)
    for (let i = 0; i < 4; i++)
      lamps(1, s * 0.991, 0.688 + 0.152 * i, 4.661, 0.126, [tail, light, orange, tail][i], black)
    for (let i = 0; i < (s < 0 ? 8 : 10); i++) {
      const z = -3.619 + i * 0.793
      const x = 0.686 * s
      part(blue, x, 2.913, z, 0.842, 0.128, 0.407)
      part(blue, x, 3.118, z + 0.251, 0.841, 0.495, 0.111).rotation.x = 0.092
      panel(aqua, x, 3.332, z + 0.298, 0.841, 0.078, 0.116)
      panel(steel, x, 2.753, z, 0.099, 0.362, 0.113)
      if ((s < 0 ? [1, 3, 6] : [0, 2, 5, 8]).includes(i)) deckGuest(k, s, i, x, z)
      if (playable) {
        part(black, x, 3.137, z + 0.302, 0.026, 0.464, 0.029).rotation.x = 0.092
        stick(gold, [x * 0.443, 2.928, z + 0.251], [x * 0.443, 3.373, z + 0.251], 0.039)
        for (const side of sides) part(ivory, x + side * 0.193, 3.278, z + 0.309, 0.18, 0.058, 0.037)
      }
    }
  }
  for (const z of [-4.227, -3.637]) {
    part(black, -1.218, 1.321, z, 0.087, 1.936, 0.558)
    part(glass, -1.272, 1.362, z, 0.04, 1.636, 0.409)
    panel(gold, -1.294, 1.045, z, 0.02, 0.088, 0.441)
  }
  for (let i = 0; i < 6; i++) panel(black, 0, 0.806 + i * 0.059, 4.671, 1.442, 0.021, 0.019)
  part(blue, 0, 0.753, -4.667, 1.256, 0.246, 0.037)
  sign('SEAFRONT', '#27538d', '#fff6e7', 0, 0.756, -4.696, 1.016, 0.179, Math.PI)
  mirrors(1.337, 2.119, -4.305, black)
  plates(0.413, 0.601, -4.732, 4.709)
}

function deckGuest(k, side, i, seat, z) {
  const {
    part,
    stick,
    ball,
    sides,
    playable,
    black,
    biscuit,
    leather,
    ivory,
    aqua,
    coral,
    gold,
    brass,
    graphite,
    steel,
  } = k
  const j = i + (side < 0 ? 1 : 0)
  const coat = [aqua, gold, ivory, graphite, coral, leather][j % 6]
  const hair = [black, leather, brass, steel][i % 4]
  const skin = i === 2 || i === 6 ? leather : biscuit
  const x = seat + side * (j % 2 ? 0.17 : -0.138)
  const y = 3.579 - (j % 3) * 0.027
  part(coat, x, y - 0.364, z, 0.356, 0.514, 0.238).rotation.x = 0.076
  ball(skin, x, y, z - 0.02, 0.213, 0.272, 0.222)
  ball(hair, x, y + 0.082, z + 0.003, 0.228, 0.163, 0.231)
  if (j % 3 === 0) part(hair, x, y - 0.03, z + 0.066, 0.212, 0.271, 0.081)
  if (!playable) return
  stick(skin, [x, y - 0.178, z], [x, y - 0.094, z], 0.111)
  for (const s of sides) {
    stick(black, [x + s * 0.087, 3.015, z], [x + s * 0.087, 3.034, z - 0.298], 0.139)
    stick(black, [x + s * 0.087, 3.022, z - 0.298], [x + s * 0.087, 2.683, z - 0.36], 0.129)
    part(ivory, x + s * 0.09, 2.653, z - 0.393, 0.132, 0.099, 0.214)
    stick(coat, [x + s * 0.166, y - 0.199, z], [x + s * 0.181, 3.194, z - 0.069], 0.112)
    stick(skin, [x + s * 0.181, 3.194, z - 0.069], [x + s * 0.124, 3.105, z - 0.283], 0.078)
    ball(skin, x + s * 0.102, y - 0.028, z, 0.054, 0.084, 0.058)
  }
  if (i % 3 === 2) {
    part(graphite, x, y + 0.01, z - 0.105, 0.219, 0.063, 0.032)
    for (const s of sides) part(black, x + s * 0.109, y + 0.014, z - 0.034, 0.019, 0.022, 0.148)
  }
}
