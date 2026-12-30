// Four additional original vehicles. Body stations and both wheel centres
// are in metres, shared with the multiplayer collision dimensions.
function limousine(k) {
  const {
    spec,
    c,
    L,
    w,
    sides,
    skin,
    part,
    panel,
    light,
    tail,
    black,
    chrome,
    plates,
    mirrors,
    graphite,
    crown,
    glass,
    sign,
    stick,
    playable,
    cockpit,
    brass,
  } = k
  skin(c, [
    [-L, 0.792, 0.29, 0.901],
    [-3.8, 0.963, 0.241, 0.957, 0.048],
    [-2.926, w, 0.203, 1.004, 0.059],
    [-2.221, 1.008, 0.199, 0.993],
    [1.939, 1.008, 0.199, 0.989],
    [2.75, w, 0.208, 1.023, 0.064],
    [3.776, 1.011, 0.238, 0.939],
    [L, 0.866, 0.254, 0.843],
  ])
  crown(0.979, spec.height, -1.523, 2.316, -2.339, 3.093, 0.981, c, chrome, glass)
  part(chrome, 0, 0.673, -L, 0.843, 0.533, 0.081)
  part(black, 0, 0.668, -L - 0.043, 0.767, 0.493, 0.071)
  for (let j = -7; j <= 7; j++) panel(chrome, j * 0.049, 0.683, -L - 0.086, 0.016, 0.441, 0.019)
  for (const s of sides) {
    part(light, 0.642 * s, 0.731, -L - 0.004, 0.377, 0.189, 0.073).rotation.y = -s * 0.174
    part(black, 0.616 * s, 0.398, -L - 0.007, 0.377, 0.131, 0.057)
    part(tail, 0.812 * s, 0.708, L - 0.009, 0.198, 0.324, 0.06)
    panel(tail, 0.66 * s, 0.819, L - 0.009, 0.479, 0.068, 0.053)
    panel(chrome, 1.008 * s, 0.936, 0.364, 0.05, 0.044, 5.971)
    panel(chrome, 1.004 * s, 0.307, 0.028, 0.051, 0.074, 4.408)
    panel(black, 1.012 * s, 0.393, 0.028, 0.044, 0.03, 4.438)
    for (const z of [-0.856, 0.051, 0.879, 1.681, 2.412]) {
      panel(c, s * 0.84, 1.242, z, 0.167, 0.509, z === 0.051 ? 0.278 : 0.102)
      panel(chrome, 1.001 * s, 0.837, z - 0.153, 0.044, 0.051, 0.242)
      panel(graphite, 1.007 * s, 0.615, z, 0.036, 0.566, 0.014)
    }
    stick(chrome, [s * 0.908, 1.009, -2.156], [s * 0.908, 1.011, 2.739], 0.022)
    sign('REGENT', '#262527', '#c5ac67', s * 1.024, 0.725, 0.051, 0.561, 0.11, (s * Math.PI) / 2)
    if (playable)
      for (let j = 0; j < 3; j++) part(graphite, s * 0.391, 0.757, 0.16 + j * 0.786, 0.719, 0.531, 0.379)
  }
  part(chrome, 0, 0.69, L + 0.01, 1.483, 0.066, 0.055)
  part(chrome, 0, 0.29, L + 0.006, 1.752, 0.101, 0.063)
  part(black, 0, spec.height + 0.004, 0.709, 1.148, 0.023, 1.213)
  stick(brass, [0, 0.928, -3.752], [0, 1.092, -3.752], 0.031)
  plates(0.316, 0.555, -L - 0.064, L + 0.061)
  mirrors(1.031, 1.075, -1.812)
  cockpit({ x: 0.45, y: 0.653, z: -1.283, mat: k.biscuit })
}
function roadster(k) {
  const {
    L,
    c,
    part,
    panel,
    ball,
    skin,
    chrome,
    black,
    brass,
    graphite,
    lamps,
    sides,
    mirrors,
    disc,
    stick,
    cockpit,
    plates,
    glass,
    playable,
  } = k
  // A chopped pre-war cab, exposed block, intake trumpets and separate
  // exhaust pipes. Both axles remain visible from the low side camera.
  skin(c, [
    [-0.72, 0.519, 0.242, 0.834],
    [-0.389, 0.714, 0.214, 0.861],
    [0.446, 0.744, 0.243, 0.879],
    [1.14, 0.71, 0.361, 1.027],
    [1.818, 0.629, 0.41, 0.942],
    [L, 0.544, 0.489, 0.737],
  ])
  skin(
    glass,
    [
      [-0.434, 0.663, 0.817, 0.87],
      [-0.241, 0.643, 0.861, 1.329],
      [0.681, 0.661, 0.86, 1.335],
      [0.823, 0.668, 0.844, 0.871],
    ],
    k.roofProfile,
  )
  part(c, 0, 1.354, 0.198, 1.289, 0.162, 1.141)
  part(chrome, 0, 0.597, -L, 0.859, 0.829, 0.139)
  part(graphite, 0, 0.611, -L - 0.068, 0.794, 0.746, 0.057)
  for (let j = -8; j <= 8; j++) panel(chrome, j * 0.043, 0.599, -L - 0.101, 0.014, 0.701, 0.037)
  part(graphite, 0, 0.466, -1.259, 0.797, 0.392, 1.128)
  part(chrome, 0, 0.874, -1.267, 0.484, 0.361, 0.679)
  part(brass, 0, 1.111, -1.241, 0.589, 0.188, 0.562)
  for (let i = -1; i <= 1; i++) disc(black, i * 0.172, 1.122, -1.525, 0.139)
  for (const s of sides) {
    part(c, s * 0.498, 0.283, -0.837, 0.138, 0.148, 2.229)
    part(chrome, s * 0.329, 0.756, -1.257, 0.26, 0.279, 0.996).rotation.z = -0.628 * s
    for (let i = 0; i < 4; i++) {
      const z = -1.65 + i * 0.212
      stick(chrome, [s * 0.347, 0.761, z], [s * 0.547, 0.67, z + 0.054], 0.053)
      stick(chrome, [s * 0.547, 0.67, z + 0.054], [s * 0.602, 0.395, z + 0.366], 0.052)
      stick(chrome, [s * 0.602, 0.395, z + 0.366], [s * 0.651, 0.327, -0.328], 0.052)
      if (playable) ball(brass, s * 0.411, 0.897, z, 0.071, 0.083, 0.175)
    }
    stick(chrome, [s * 0.658, 0.326, -0.387], [s * 0.831, 0.268, 0.68], 0.094)
    for (const z of [-1.342, 1.342]) stick(black, [0, 0.397, z], [s * 0.85, 0.394, z], 0.086)
    stick(c, [s * 0.601, 0.841, -0.415], [s * 0.556, 1.336, -0.301], 0.078)
    stick(c, [s * 0.631, 0.821, 0.787], [s * 0.511, 1.35, 0.707], 0.116)
    part(chrome, s * 0.705, 0.727, 0.414, 0.04, 0.063, 0.181)
    stick(chrome, [s * 0.513, 0.632, -1.855], [s * 0.672, 0.949, -1.915], 0.044)
    lamps(-1, s * 0.642, 0.961, -1.863, 0.251)
    lamps(1, s * 0.443, 0.717, 1.988, 0.175)
    part(black, s * 0.856, 0.758, 1.378, 0.373, 0.079, 0.682)
  }
  part(c, 0, 0.86, 0.827, 1.25, 0.188, 0.195)
  cockpit({ x: 0.311, y: 0.591, z: 0.415, mat: k.leather })
  plates(0.185, 0.552, -L - 0.102, L)
  mirrors(0.747, 1.004, -0.317, chrome)
}

function manta(k) {
  const {
    L,
    c,
    skin,
    part,
    panel,
    stick,
    black,
    chrome,
    glass,
    light,
    tail,
    playable,
    plates,
    sides,
    mirrors,
    graphite,
    cockpit,
  } = k
  skin(c, [
    [-L, 0.869, 0.124, 0.338],
    [-2.11, 0.986, 0.089, 0.419, 0.066],
    [-1.742, 1.034, 0.083, 0.537, 0.152],
    [-1.339, 1.07, 0.107, 0.612, 0.217],
    [-0.807, 0.994, 0.112, 0.678, 0.111],
    [-0.172, 0.961, 0.104, 0.731],
    [0.649, 1.005, 0.077, 0.786, 0.051],
    [1.33, 1.068, 0.106, 0.812, 0.121],
    [2.053, 1.039, 0.168, 0.791],
    [L, 0.936, 0.286, 0.788],
  ])
  skin(
    glass,
    [
      [-1.294, 0.821, 0.57, 0.631],
      [-0.786, 0.804, 0.65, 0.867],
      [-0.202, 0.765, 0.696, 1.095],
      [0.441, 0.759, 0.741, 1.034],
      [1.338, 0.781, 0.769, 0.811],
    ],
    k.roofProfile,
  )
  part(c, 0, 1.104, 0.137, 1.241, 0.076, 0.762)
  part(graphite, 0, 0.133, -L, 1.891, 0.102, 0.164)
  for (const s of sides) {
    const q = s * 0.904
    part(c, s * 0.856, 0.441, 0.106, 0.212, 0.496, 1.509).rotation.y = -0.033 * s
    panel(black, s * 0.941, 0.208, 0.018, 0.15, 0.204, 1.771)
    for (let j = 0; j < 5; j++) {
      panel(c, s * (0.945 + j * 0.009), 0.301 + j * 0.071, 0.341, 0.097, 0.033, 1.19 - j * 0.094)
    }
    part(black, 0.772 * s, 0.467, -1.975, 0.332, 0.098, 0.362).rotation.x = -0.36
    part(light, 0.772 * s, 0.497, -2.089, 0.283, 0.064, 0.147).rotation.x = -0.382
    panel(light, 0.692 * s, 0.255, -L - 0.012, 0.497, 0.054, 0.035)
    stick(c, [0.794 * s, 0.638, -1.177], [0.606 * s, 1.127, -0.212], 0.069)
    stick(black, [0.734 * s, 0.738, 0.497], [0.612 * s, 1.078, 0.472], 0.102)
    stick(c, [0.618 * s, 1.091, 0.381], [q, 0.783, 1.563], 0.115)
    part(black, s * 0.857, 0.877, 1.315, 0.283, 0.142, 0.533)
    part(chrome, s * 0.542, 0.337, L, 0.235, 0.104, 0.102)
    part(tail, 0.682 * s, 0.642, L + 0.047, 0.484, 0.125, 0.041)
    for (let j = 0; j < 3; j++) panel(graphite, s * (0.512 + j * 0.111), 0.662, -1.352, 0.064, 0.046, 0.193)
  }
  panel(black, 0, 0.642, L + 0.023, 1.882, 0.236, 0.029)
  for (let i = 0; i < 7; i++)
    panel(black, 0, 0.922 - i * 0.012, 1.006 + i * 0.144, 1.411, 0.046, 0.113, 0, 0, 0.197)
  if (playable) for (let i = -4; i <= 4; i++) part(black, i * 0.157, 0.202, L - 0.106, 0.029, 0.115, 0.344)
  mirrors(1.017, 0.847, -0.496)
  cockpit({ x: 0.411, y: 0.468, z: 0.101, mat: k.leather })
  plates(0, 0.62, -L - 0.05, L + 0.079)
}
function sakura(k) {
  const {
    w,
    L,
    h,
    c,
    skin,
    part,
    panel,
    stick,
    black,
    chrome,
    light,
    tail,
    plates,
    sides,
    mirrors,
    graphite,
    cockpit,
    crown,
    disc,
    tube,
  } = k
  skin(c, [
    [-L, 0.873, 0.143, 0.643],
    [-2.113, 0.977, 0.112, 0.731, 0.023],
    [-1.426, w, 0.143, 0.816, 0.089],
    [-0.882, 0.945, 0.137, 0.858],
    [-0.031, 0.924, 0.117, 0.899],
    [0.804, 0.978, 0.103, 0.904, 0.056],
    [1.33, w, 0.146, 0.949, 0.078],
    [2.07, 0.99, 0.181, 0.976],
    [L, 0.919, 0.277, 0.878],
  ])
  crown(0.862, h, -0.377, 0.858, -1.134, 1.722, 0.882, c, black, k.glass)
  part(graphite, 0, 0.105, -L, 2.013, 0.066, 0.197)
  part(black, 0, 0.406, -L - 0.003, 0.927, 0.271, 0.066)
  for (let i = -2; i <= 2; i++) panel(chrome, 0, 0.377 + 0.041 * i, -L - 0.044, 0.817, 0.026, 0.016)
  part(graphite, 0, 0.752, L + 0.016, 1.789, 0.217, 0.041)
  for (const s of sides) {
    panel(graphite, s * 0.78, 0.561, -L - 0.004, 0.363, 0.147, 0.057)
    part(light, s * 0.749, 0.574, -L - 0.029, 0.333, 0.098, 0.055).rotation.y = -s * 0.137
    part(black, s * 0.754, 0.337, -L + 0.021, 0.189, 0.22, 0.104)
    part(black, s * 0.728, 1.146, 0.31, 0.115, 0.484, 0.093)
    stick(black, [0.802 * s, 0.878, -0.862], [0.796 * s, 0.881, 1.331], 0.032)
    for (const n of sides) {
      disc(black, s * (0.667 + n * 0.121), 0.747, L + 0.062, 0.199)
      disc(tail, s * (0.667 + n * 0.121), 0.747, L + 0.084, 0.171)
      tube(chrome, s * (0.667 + n * 0.121), 0.747, L + 0.116, 0.089)
    }
    for (let i = 0; i < 4; i++)
      panel(black, s * 0.579, 0.863 - i * 0.019, -1.148 - i * 0.137, 0.329, 0.033, 0.064, 0, -0.043)
    for (const z of [-1.356, 1.356]) part(c, s * 0.943, 0.731, z, 0.181, 0.124, 0.727)
    part(c, s * 0.938, 0.174, 0.009, 0.194, 0.117, 1.947)
    part(chrome, s * 0.938, 0.784, 0.576, 0.047, 0.055, 0.19)
    panel(black, s * 0.566, 1.055, 2.039, 0.064, 0.31, 0.153, 0, 0, 0.267)
    panel(graphite, s * 0.984, 1.203, 2.105, 0.038, 0.167, 0.401)
  }
  part(black, 0, 1.189, 2.098, 1.971, 0.066, 0.309).rotation.x = -0.14
  disc(chrome, 0.673, 0.384, L + 0.041, 0.211, 0.172)
  disc(black, 0.673, 0.384, L + 0.135, 0.176)
  mirrors(0.996, 0.985, -0.747, black)
  cockpit({ x: 0.42, y: 0.593, z: 0.114, mat: graphite })
  plates(0.302, 0.462, -L - 0.07, L + 0.065)
}
export function streetCollection(k) {
  return { regent: limousine, forge: roadster, manta, sakura }[k.type](k)
}
