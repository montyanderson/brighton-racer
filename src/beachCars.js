// The seafront fleet. The fluorescent buggy and the expedition truck use
// the same deep-tread tyres, but have very different clearance and suspension.
export function beachCars(k) {
  const {
    type,
    skin,
    part,
    panel,
    disc,
    tube,
    ball,
    mirrors,
    stick,
    bumper,
    lamps,
    plates,
    cockpit,
    sign,
    sides,
    playable,
    c,
    black,
    chrome,
    steel,
    graphite,
    leather,
    biscuit,
    orange,
    ivory,
    coral,
    aqua,
    blue,
    gold,
    light,
    tail,
    tint,
    glass,
  } = k
  if (type === 'buggy') {
    skin(c, [
      [-1.755, 0.501, 0.505, 0.683],
      [-1.44, 0.594, 0.424, 0.789],
      [-0.761, 0.745, 0.363, 0.879],
      [-0.474, 0.78, 0.31, 0.773],
      [0.068, 0.79, 0.327, 0.69],
      [0.548, 0.779, 0.338, 0.743],
      [1.111, 0.724, 0.332, 0.901],
      [1.692, 0.693, 0.496, 0.86],
    ])
    part(black, 0, 0.682, 0.129, 1.369, 0.095, 1.014)
    cockpit({ x: 0.362, y: 0.709, z: 0.174, mat: graphite })
    part(tint, 0, 1.109, -0.536, 1.383, 0.609, 0.039).rotation.x = 0.255
    for (const s of sides) {
      stick(black, [s * 0.718, 0.756, -0.659], [s * 0.695, 1.426, -0.454], 0.07)
      stick(black, [s * 0.695, 1.426, -0.454], [s * 0.674, 1.492, 0.574], 0.069)
      stick(black, [s * 0.674, 1.492, 0.574], [s * 0.715, 0.602, 0.552], 0.083)
      stick(black, [s * 0.674, 1.492, 0.574], [s * 0.693, 0.823, 1.536], 0.071)
      stick(black, [s * 0.701, 1.42, 0.601], [-s * 0.701, 0.823, 0.601], 0.049)
      stick(chrome, [s * 0.88, 0.392, -0.837], [s * 0.889, 0.392, 0.765], 0.075)
      for (const z of [-1.173, 1.173]) {
        stick(steel, [s * 0.42, 0.458, z - 0.221], [s * 0.879, 0.395, z], 0.063)
        stick(steel, [s * 0.42, 0.445, z + 0.221], [s * 0.879, 0.395, z], 0.062)
        const f = skin(c, [
          [z - 0.514, 0.158, 0.681, 0.745],
          [z - 0.371, 0.183, 0.862, 0.929],
          [z - 0.129, 0.191, 0.923, 0.979],
          [z + 0.325, 0.179, 0.892, 0.928],
          [z + 0.501, 0.162, 0.715, 0.751],
        ])
        f.position.x = s * 0.83
      }
      lamps(-1, s * 0.533, 0.814, -1.552, 0.274)
      lamps(1, s * 0.507, 0.675, 1.688, 0.184)
      for (const a of [0.198, 0.428]) lamps(-1, s * a, 1.541, -0.454, 0.17, light, graphite)
      disc(black, s * 0.37, 0.447, 1.737, 0.127, 0.201)
      tube(chrome, s * 0.37, 0.447, 1.841, 0.057)
      stick(chrome, [s * 0.688, 0.613, -1.621], [s * 0.498, 0.443, -1.816], 0.084)
      stick(chrome, [s * 0.606, 0.706, 1.677], [s * 0.557, 0.511, 1.812], 0.069)
    }
    for (const [y, z] of [
      [1.425, -0.454],
      [1.492, 0.574],
    ])
      stick(black, [-0.716, y, z], [0.716, y, z], 0.074)
    stick(chrome, [-0.535, 0.443, -1.816], [0.535, 0.443, -1.816], 0.09)
    stick(chrome, [-0.588, 0.511, 1.812], [0.588, 0.511, 1.812], 0.075)
    part(black, 0, 0.759, 1.688, 0.676, 0.224, 0.044)
    for (let j = -2; j <= 2; j++) panel(steel, 0, 0.759 + j * 0.041, 1.719, 0.666, 0.011, 0.032)
    mirrors(0.825, 0.973, -0.514, chrome)
    plates(0.466, 0.532, -1.865, 1.86)
    return
  }
  if (type === 'rover') {
    part(black, 0, 0.478, 0.044, 1.419, 0.297, 3.758)
    part(c, 0, 0.845, -0.057, 1.931, 0.718, 3.961)
    part(c, 0, 1.159, -1.432, 1.792, 0.16, 1.219)
    part(graphite, 0, 1.529, 0.543, 1.745, 0.68, 2.859)
    part(glass, 0, 1.559, -0.864, 1.653, 0.64, 0.076).rotation.x = 0.067
    part(ivory, 0, 1.897, 0.545, 1.886, 0.148, 2.885)
    for (const s of sides) {
      part(c, s * 0.871, 1.527, -0.836, 0.103, 0.696, 0.119).rotation.x = 0.067
      for (const z of [-0.353, 0.593, 1.527]) {
        part(glass, s * 0.876, 1.55, z, 0.041, 0.572, 0.835)
        part(c, s * 0.9, 1.532, z - 0.445, 0.073, 0.652, 0.068)
        if (z < 1.4) {
          panel(black, s * 0.972, 0.862, z + 0.45, 0.016, 0.643, 0.018)
          part(black, s * 0.984, 1.075, z + 0.293, 0.048, 0.054, 0.173)
          for (const y of [0.663, 1.056]) part(steel, s * 0.968, y, z - 0.467, 0.044, 0.067, 0.112)
        }
      }
      part(c, s * 0.897, 1.532, 1.934, 0.1, 0.704, 0.11)
      part(black, s * 0.976, 0.505, 0, 0.152, 0.092, 1.584)
      for (const z of [-1.215, 1.215]) part(graphite, s * 0.938, 0.854, z, 0.174, 0.144, 0.927)
      part(black, s * 0.75, 0.917, -2.051, 0.366, 0.457, 0.078)
      lamps(-1, s * 0.74, 0.963, -2.101, 0.285)
      disc(orange, s * 0.76, 0.773, -2.097, 0.122)
      part(black, s * 0.75, 0.855, 1.949, 0.309, 0.537, 0.078)
      for (const [y, m] of [
        [0.697, tail],
        [0.864, ivory],
        [1.031, orange],
      ])
        lamps(1, s * 0.754, y, 1.996, 0.142, m, black)
      part(glass, s * 0.418, 1.535, 1.973, 0.693, 0.501, 0.042)
      part(black, s * 0.809, 2.068, 0.547, 0.047, 0.048, 2.721)
      for (const z of [-0.716, 0.22, 1.112, 1.819]) part(black, s * 0.809, 2.008, z, 0.043, 0.131, 0.047)
    }
    // Full-sized rear spare in a concentric pressed steel cover and a snorkel.
    disc(black, 0, 1.213, 2.079, 0.811, 0.293)
    disc(graphite, 0, 1.213, 2.22, 0.679, 0.059)
    disc(c, 0, 1.213, 2.253, 0.516, 0.047)
    disc(black, 0, 1.213, 2.298, 0.142, 0.071)
    tube(steel, 0, 1.213, 2.287, 0.232)
    for (let j = 0; j < 6; j++)
      disc(
        steel,
        0.129 * Math.sin((j * Math.PI) / 3),
        1.213 + 0.129 * Math.cos((j * Math.PI) / 3),
        2.287,
        0.041,
      )
    stick(black, [-0.875, 1.133, -1.006], [-0.888, 1.989, -0.924], 0.103)
    part(graphite, -0.888, 2.016, -0.978, 0.148, 0.127, 0.22)
    for (let j = -4; j <= 4; j++) part(black, 0, 1.991, 0.541 + j * 0.303, 1.671, 0.037, 0.055)
    part(biscuit, -0.383, 2.088, 1.191, 0.606, 0.17, 0.851)
    for (const z of [0.934, 1.413]) part(leather, -0.383, 2.096, z, 0.62, 0.18, 0.054)
    part(black, 0, 0.912, -2.051, 1.121, 0.53, 0.105)
    for (let j = -3; j <= 3; j++) panel(steel, 0, 0.902 + j * 0.058, -2.111, 1.061, 0.021, 0.021)
    bumper(graphite, 0.589, -2.103, 1.989, 0.176)
    bumper(graphite, 0.569, 2.014, 1.989, 0.175)
    mirrors(0.994, 1.355, -0.678, black)
    plates(0.58, 0.569, -2.2, 2.107)
    return
  }
  if (type === 'bubble') {
    skin(c, [
      [-1.371, 0.419, 0.247, 0.576],
      [-1.315, 0.675, 0.196, 0.711],
      [-0.991, 0.786, 0.152, 0.85],
      [-0.543, 0.8, 0.112, 0.856],
      [0.739, 0.796, 0.112, 0.917],
      [1.148, 0.755, 0.166, 0.942],
      [1.339, 0.582, 0.213, 0.833],
    ])
    k.crown(0.816, 1.554, -0.399, 0.701, -1.045, 1.303, 0.779, ivory, black)
    part(graphite, 0, 0.555, -1.354, 1.217, 0.329, 0.091)
    part(black, 0, 0.786, 1.326, 1.159, 0.21, 0.093)
    part(tail, 0, 0.802, 1.379, 0.738, 0.033, 0.023)
    for (const s of sides) {
      lamps(-1, s * 0.421, 0.559, -1.406, 0.249, light, ivory)
      lamps(1, s * 0.446, 0.789, 1.377, 0.159, tail, chrome)
      part(black, s * 0.752, 0.42, 0, 0.092, 0.227, 1.187)
      part(black, s * 0.771, 1.041, 0.278, 0.041, 0.523, 0.103).rotation.z = 0.186 * s
      part(ivory, s * 0.788, 0.732, 0.165, 0.065, 0.094, 0.165)
      part(chrome, s * 0.819, 0.732, 0.165, 0.012, 0.038, 0.127)
      part(light, s * 0.526, 0.631, 1.296, 0.121, 0.052, 0.069)
    }
    bumper(black, 0.246, -1.355, 1.163)
    bumper(black, 0.297, 1.336, 1.208)
    mirrors(0.817, 1.015, -0.539, ivory)
    plates(0.323, 0.539, -1.391, 1.357)
    return
  }
  // Both vans have a slab-sided lower tub. The upper half, doors, roof and
  // cab are constructed separately to give each its own profile and glass.
  const ice = type === 'gelato'
  const width = ice ? 0.99 : 0.918
  const nose = ice ? -2.277 : -2.119
  const rear = ice ? 2.293 : 2.099
  const belt = ice ? 1.218 : 1.098
  const roof = ice ? 2.359 : 1.911
  const mid = (nose + rear) / 2
  const span = rear - nose
  part(c, 0, (belt + 0.232) * 0.5, mid, width * 2, belt - 0.232, span)
  part(ivory, 0, roof - 0.007, mid, width * 2 + 0.025, 0.153, span + 0.015)
  part(ivory, 0, belt + 0.006, mid, width * 2 + 0.022, 0.11, span + 0.011)
  const screen = ice ? 1.645 : 1.484
  part(glass, 0, screen, nose + 0.112, width * 1.861, ice ? 0.753 : 0.751, 0.078).rotation.x = 0.167
  part(ivory, 0, roof - 0.108, nose + 0.136, width * 1.923, 0.138, 0.237)
  for (const s of sides) {
    part(ivory, s * (width - 0.087), screen, nose + 0.094, 0.092, 0.896, 0.129).rotation.x = 0.162
    part(glass, s * (width - 0.04), screen, nose + 0.671, 0.056, 0.724, 1.101)
    part(ivory, s * (width - 0.047), screen, nose + 1.233, 0.091, 0.795, 0.092)
    part(black, s * width, 0.758, nose + 1.213, 0.015, belt - 0.281, 0.017)
    part(chrome, s * (width + 0.007), belt - 0.147, nose + 0.991, 0.044, 0.051, 0.192)
    part(ivory, s * (width - 0.054), roof - 0.148, mid, 0.117, 0.188, span - 0.069)
    lamps(-1, s * width * 0.705, 0.775, nose - 0.029, 0.236)
    lamps(1, s * width * 0.802, 0.757, rear + 0.009, 0.144)
    lamps(1, s * width * 0.802, 0.912, rear + 0.009, 0.119, orange)
    disc(orange, s * width * 0.727, 0.993, nose - 0.034, 0.083)
    part(chrome, s * width, 0.324, mid, 0.054, 0.049, span - 0.098)
  }
  bumper(ice ? black : ivory, 0.394, nose - 0.044, width * 1.976)
  bumper(ice ? black : ivory, 0.385, rear + 0.031, width * 1.976)
  mirrors(width + 0.065, screen - 0.142, nose + 0.233, chrome)
  plates(0.404, 0.604, nose - 0.111, rear + 0.051)
  if (!ice) {
    // Split windscreen and V-shaped nose pressing.
    part(ivory, 0, screen, nose + 0.067, 0.064, 0.771, 0.085).rotation.x = 0.167
    for (const s of sides) {
      stick(ivory, [0, 0.637, nose - 0.024], [s * 0.837, 1.098, nose - 0.024], 0.082)
      for (let j = 0; j < 3; j++) {
        part(glass, s * 0.877, 1.497, -0.388 + j * 0.919, 0.087, 0.626, 0.856)
        part(ivory, s * 0.891, 1.504, -0.824 + j * 0.919, 0.061, 0.774, 0.069)
        part(chrome, s * 0.926, 1.131, -0.328 + j * 0.919, 0.018, 0.024, 0.894)
      }
      part(ivory, s * 0.826, 1.522, 1.948, 0.184, 0.731, 0.293)
      for (let j = 0; j < 6; j++) panel(graphite, s * 0.927, 1.019 - j * 0.038, 1.713, 0.016, 0.018, 0.393)
      part(black, s * 0.717, 1.996, 0.053, 0.072, 0.053, 2.334)
      part(black, s * 0.737, 1.991, -0.657, 0.066, 0.129, 0.065)
      part(black, s * 0.737, 1.991, 0.81, 0.066, 0.129, 0.065)
      panel(chrome, s * 0.338, 1.305, nose - 0.017, 0.48, 0.023, 0.024).rotation.z = 0.223 * s
    }
    part(ivory, 0, 1.52, 2.035, 1.791, 0.796, 0.133)
    part(glass, 0, 1.521, 2.104, 1.466, 0.566, 0.039)
    disc(chrome, 0, 0.881, nose - 0.059, 0.251)
    disc(c, 0, 0.881, nose - 0.081, 0.192)
    tube(ivory, 0, 0.881, nose - 0.104, 0.067)
    for (const z of [-0.658, 0.81]) {
      part(black, 0, 2.018, z, 1.574, 0.038, 0.067)
      part(leather, -0.156, 2.082, z, 0.764, 0.085, 0.054)
    }
    // Laminated surfboard with rocker, two rails, stringer and fin.
    const board = skin(gold, [
      [-1.846, 0.03, 2.161, 2.199],
      [-1.316, 0.316, 2.088, 2.139],
      [-0.375, 0.396, 2.039, 2.114],
      [0.86, 0.348, 2.035, 2.102],
      [1.437, 0.204, 2.071, 2.114],
    ])
    board.position.x = -0.151
    panel(coral, -0.151, 2.117, 0.254, 0.061, 0.014, 2.367)
    panel(coral, -0.151, 2.219, 1.22, 0.044, 0.234, 0.18).rotation.x = -0.5
    for (const z of [-0.658, 0.81]) part(leather, -0.156, 2.095, z, 0.772, 0.071, 0.052)
    return
  }
  // Service side facing the kerb. A real opening, counter, stainless tubs,
  // printed menu, candy striped valance and a hand-turned roof cone.
  part(ivory, 0, 1.753, rear - 0.141, 1.98, 1.126, 0.293)
  part(ivory, 0.931, 1.744, 0.598, 0.087, 1.076, 3.177)
  part(ivory, -0.917, 1.727, 1.674, 0.134, 1.06, 1.044)
  part(ivory, -0.917, 1.727, -0.904, 0.134, 1.06, 0.249)
  part(ivory, 0, 1.716, -0.952, 1.806, 1.036, 0.07)
  part(glass, 0.971, 1.715, 0.044, 0.057, 0.817, 1.937)
  part(graphite, -0.221, 1.239, 0.18, 1.514, 0.091, 1.977)
  part(steel, -0.406, 1.321, 0.213, 1.318, 0.079, 2.01)
  part(aqua, -0.923, 1.272, 0.193, 0.349, 0.087, 2.062)
  part(glass, -0.926, 1.712, 0.931, 0.056, 0.869, 0.389)
  part(tint, -0.926, 1.796, 0.414, 0.051, 0.724, 0.639)
  for (let j = 0; j < 4; j++) {
    const z = -0.602 + j * 0.393
    part(steel, -0.517, 1.403, z, 0.483, 0.146, 0.351)
    part([coral, ivory, biscuit, aqua][j], -0.517, 1.468, z, 0.45, 0.045, 0.317)
    if (playable) for (const x of [-0.628, -0.431]) ball(ivory, x, 1.491, z, 0.152, 0.037, 0.201)
  }
  for (let j = 0; j < 17; j++) {
    const m = j % 2 ? ivory : coral
    part(m, -1.028, 2.132, -0.807 + j * 0.126, 0.342, 0.049, 0.125).rotation.z = 0.159
    part(m, -1.192, 2.075, -0.807 + j * 0.126, 0.027, 0.105, 0.125)
  }
  sign('GELATO', '#fdf6e6', '#bd273d', -1.004, 1.988, 1.709, 0.843, 0.201, -Math.PI * 0.5)
  for (const [i, text] of ['VANILLA', 'CHOCOLATE', 'PISTACHIO', 'STRAWBERRY'].entries())
    sign(
      text,
      i % 2 ? '#f5bdbe' : '#c3e5d4',
      '#2a4144',
      -1.004,
      1.792 - i * 0.136,
      1.69,
      0.801,
      0.123,
      -Math.PI * 0.5,
    )
  for (const s of sides) {
    sign(
      'ICE CREAM',
      '#fef2da',
      '#ce3446',
      0,
      2.183,
      s > 0 ? rear + 0.018 : nose - 0.025,
      1.71,
      0.296,
      s > 0 ? 0 : Math.PI,
    )
    for (const z of [-0.918, 0.862]) part(gold, s * 0.895, 2.449, z, 0.131, 0.089, 0.331)
  }
  part(chrome, 0, 0.771, nose - 0.037, 0.889, 0.388, 0.066)
  part(black, 0, 0.771, nose - 0.075, 0.83, 0.347, 0.025)
  for (let j = -3; j <= 3; j++) panel(steel, 0, 0.772 + j * 0.044, nose - 0.095, 0.814, 0.014, 0.024)
  part(glass, 0, 1.621, rear + 0.009, 1.543, 0.578, 0.052)
  sign('MIND THAT CHILD', '#d53641', '#fffbef', 0, 1.039, rear + 0.042, 1.276, 0.226)
  part(coral, 0, 2.427, 0, 0.566, 0.096, 0.566)
  for (let j = 0; j < 8; j++)
    ball(biscuit, 0, 2.456 + j * 0.049, 0, 0.144 + j * 0.067, 0.118, 0.144 + j * 0.067)
  for (let j = 0; j < 5; j++)
    ball(
      j === 3 ? coral : ivory,
      Math.sin(j * 1.97) * 0.041,
      2.874 + j * 0.09,
      0.002,
      0.683 - j * 0.117,
      0.207,
      0.683 - j * 0.117,
    )
  ball(coral, 0.047, 3.33, 0, 0.115, 0.117, 0.121)
}
