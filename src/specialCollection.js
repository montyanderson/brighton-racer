import { coachPanels, grille, exhaust, sideNumber } from './coachPanels.js'
import { serviceVehicles } from './serviceVehicles.js'

function damper(k, s, z, arc, x, y, base) {
  const { stick, part, black, chrome, orange, steel, playable } = k
  for (const d of [-1, 1]) {
    stick(black, [0.36 * s, y - 0.137, z + d * arc], [x * s, base, z], 0.064)
    stick(steel, [0.383 * s, y + 0.062, z + d * arc], [x * s, base + 0.071, z], 0.053)
  }
  const u = x - 0.25
  stick(chrome, [s * u, y + 0.096, z], [s * (x - 0.145), base + 0.043, z], 0.062)
  if (playable) {
    for (let i = 0; i < 9; i++) {
      const t = i / 9
      part(orange, s * (u + 0.094 * t), (1 - t) * (y + 0.117) + t * (base + 0.057), z, 0.143, 0.029, 0.143)
    }
  }
}
export function specialCollection(k) {
  const {
    type,
    part,
    panel,
    ball,
    plates,
    sign,
    skin,
    disc,
    lamps,
    tube,
    bumper,
    mirrors,
    crown,
    stick,
    cockpit,
    sides,
    playable,
    c,
    black,
    chrome,
    graphite,
    glass,
    ivory,
    coral,
    gold,
    orange,
    leather,
    light,
    tail,
    steel,
  } = k
  if (type === 'windsor') {
    coachPanels(
      k,
      [
        [-2.329, 0.898, 0.291, 0.982],
        [-2.18, 0.99, 0.267, 1.021],
        [-1.37, 0.997, 0.27, 1.121],
        [-0.816, 0.973, 0.301, 1.131],
        [0.695, 0.974, 0.268, 1.103],
        [1.355, 0.987, 0.257, 1.114],
        [2.329, 0.952, 0.291, 1.099],
      ],
      true,
    )
    crown(1.071, 1.876, -0.367, 2.145, -0.95, 2.281, 0.947, ivory, black)
    bumper(graphite, 0.454, -2.315, 2.081)
    bumper(graphite, 0.421, 2.322, 2.013)
    grille(k, 0, 0.799, -2.363, 1.108, 0.362, 7, false, graphite)
    part(black, 0, 1.041, -2.241, 1.428, 0.051, 0.189)
    sign('W I N D S O R', '#1e2c29', '#efeee1', 0, 1.044, -2.341, 1.241, 0.096, Math.PI)
    part(black, 0, 1.809, 2.212, 1.764, 0.093, 0.277)
    part(graphite, 0, 0.618, 2.327, 0.88, 0.216, 0.024)
    for (const s of sides) {
      part(black, s * 0.769, 0.791, -2.328, 0.377, 0.359, 0.092)
      lamps(-1, s * 0.737, 0.792, -2.378, 0.248)
      part(orange, s * 0.916, 0.79, -2.38, 0.094, 0.26, 0.047)
      part(black, s * 0.982, 0.425, 0, 0.143, 0.19, 1.857)
      part(leather, s * 0.978, 0.919, 0, 0.041, 0.146, 4.461)
      for (const y of [0.844, 0.994]) panel(chrome, s * 1.003, y, 0, 0.021, 0.031, 4.468)
      for (const z of [0.211, 1.061]) {
        panel(black, s * 0.929, 1.434, z, 0.098, 0.739, 0.086).rotation.z = s * 0.173
        part(chrome, s * 1.006, 1.012, z - 0.131, 0.026, 0.039, 0.164)
        panel(graphite, s * 0.989, 0.748, z, 0.054, 0.614, 0.022)
      }
      for (const z of [0.076, 1.819]) part(black, s * 0.718, 1.974, z, 0.09, 0.226, 0.096)
      part(black, s * 0.718, 2.052, 0.956, 0.062, 0.049, 2.079)
      part(tail, s * 0.773, 0.847, 2.312, 0.197, 0.405, 0.051)
      part(orange, s * 0.773, 0.931, 2.341, 0.201, 0.122, 0.042)
    }
    for (const z of [0.071, 1.797]) panel(steel, 0, 2.027, z, 1.581, 0.06, 0.083)
    plates(0.447, 0.612, -2.392, 2.374)
    mirrors(1.032, 1.199, -0.576, black)
    return
  }
  if (type === 'badger') {
    coachPanels(
      k,
      [
        [-2.366, 0.741, 0.448, 0.747],
        [-2.146, 1.033, 0.361, 0.951, 0.089],
        [-1.523, 1.121, 0.347, 1.025, 0.204],
        [-0.737, 1.048, 0.316, 1.109],
        [0.613, 1.012, 0.321, 1.034],
        [1.541, 1.119, 0.376, 1.115, 0.117],
        [2.184, 1.044, 0.506, 1.16],
        [2.366, 0.821, 0.583, 1.147],
      ],
      true,
    )
    crown(1.069, 1.888, -0.414, 0.406, -1.021, 0.949, 0.956, black, c)
    part(c, 0, 1.471, 1.267, 1.66, 0.117, 2.116).rotation.x = 0.358
    grille(k, 0, 0.687, -2.34, 1.037, 0.213, 3, false, steel)
    part(steel, 0, 0.381, -2.071, 1.373, 0.099, 0.724).rotation.x = 0.401
    part(graphite, 0, 0.558, -2.338, 1.729, 0.144, 0.132)
    part(black, 0, 1.97, -0.283, 1.454, 0.172, 0.167)
    for (let i = -5; i <= 5; i++) part(light, i * 0.117, 1.975, -0.379, 0.091, 0.076, 0.04)
    for (let j = 0; j < 5; j++)
      panel(black, 0, 1.656 - 0.067 * j, 0.962 + 0.185 * j, 1.318, 0.056, 0.112).rotation.x = 0.374
    for (const s of sides) {
      part(black, s * 0.723, 0.894, -2.204, 0.434, 0.181, 0.099).rotation.x = -0.361
      part(light, s * 0.699, 0.888, -2.271, 0.317, 0.086, 0.044)
      part(black, s * 0.984, 0.432, 0, 0.174, 0.163, 2.154)
      stick(orange, [s * 1.012, 0.46, -0.611], [s * 1.073, 0.982, 0.734], 0.093)
      stick(black, [s * 0.711, 1.839, 0.338], [s * 1.027, 0.994, 1.954], 0.104)
      for (let j = 0; j < 3; j++) panel(graphite, s * 0.996, 1.049, -1.386 + j * 0.113, 0.115, 0.084, 0.041)
      sideNumber(k, s, '92', 0.817, 0.05, 0.618)
      part(black, s * 0.994, 0.817, 0.05, 0.26, 0.443, 0.707)
      for (const z of [-1.54, 1.54]) part(coral, s * 0.973, 0.295, z + 0.514, 0.297, 0.429, 0.021)
      disc(black, s * 0.391, 1.041, 2.334, 0.742, 0.18)
      disc(graphite, s * 0.391, 1.041, 2.438, 0.491, 0.039)
      tube(chrome, s * 0.391, 1.041, 2.467, 0.231)
      disc(gold, s * 0.391, 1.041, 2.485, 0.092)
      lamps(1, s * 0.89, 0.953, 2.279, 0.178, tail, black)
      exhaust(k, s * 0.656, 0.582, 2.174, 0.172)
    }
    plates(0, 0.618, -2.402, 2.405)
    mirrors(1.071, 1.288, -0.623, black)
    return
  }
  if (type === 'breaker') {
    // Truck body clear of the four long-travel axle ends. The axles, springs,
    // links and driveshaft are visible through the wheel wells.
    skin(c, [
      [-2.608, 0.891, 1.326, 1.783],
      [-2.39, 1.026, 1.269, 1.941],
      [-1.338, 1.027, 1.29, 2.014],
      [-0.802, 0.991, 1.239, 2.042],
      [0.54, 1.018, 1.242, 2.002],
      [1.73, 0.992, 1.27, 2.067],
      [2.626, 0.939, 1.334, 2.101],
    ])
    crown(1.991, 2.832, -0.494, 0.552, -1.019, 0.719, 0.962, graphite, black)
    part(black, 0, 1.033, 0, 0.808, 0.606, 1.306)
    part(graphite, 0, 2.055, 1.632, 1.681, 0.083, 1.679)
    grille(k, 0, 1.61, -2.619, 1.353, 0.424, 5)
    bumper(black, 1.288, -2.56, 2.023)
    bumper(black, 1.308, 2.552, 1.994)
    part(black, 0, 2.819, -0.167, 1.379, 0.162, 0.236)
    for (let i = -4; i <= 4; i++) lamps(-1, 0.148 * i, 2.825, -0.299, 0.14, light, black)
    for (const z of [-1.59, 1.59]) {
      ball(steel, 0, 0.737, z, 0.496, 0.485, 0.542)
      stick(graphite, [-1.159, 0.749, z], [1.159, 0.749, z], 0.218)
      stick(steel, [0, 1.015, 0], [0, 0.737, z], 0.17)
      for (const s of sides) damper(k, s, z, 0.673, 1.027, 1.413, 0.754)
    }
    for (const s of sides) {
      stick(black, [s * 0.687, 1.181, 2.289], [s * 0.687, 1.181, -2.272], 0.186)
      part(black, s * 0.852, 1.627, -2.582, 0.251, 0.321, 0.117)
      for (const t of [-0.069, 0.069]) part(light, s * 0.847, 1.638 + t, -2.653, 0.219, 0.108, 0.032)
      stick(black, [s * 0.768, 2.012, 1.574], [s * 0.753, 2.802, 0.582], 0.127)
      stick(chrome, [s * 0.956, 1.352, 0.876], [s * 0.939, 2.623, 0.813], 0.147)
      disc(black, s * 0.938, 2.592, 0.812, 0.127)
      part(tail, s * 0.784, 1.766, 2.633, 0.235, 0.467, 0.075)
      part(graphite, s * 1.028, 1.645, -0.015, 0.053, 0.472, 1.501)
      sign('BREAKER', '#19202a', '#cff246', s * 1.06, 1.629, -0.018, 1.396, 0.347, (s * Math.PI) / 2)
    }
    sign('B R E A K E R', '#202731', '#edfae4', 0, 1.842, 2.639, 1.199, 0.24)
    plates(0, 1.504, -2.683, 2.63)
    mirrors(1.104, 2.211, -0.653)
    return
  }
  if (type === 'rocket') {
    part(black, 0, 0.158, 0.013, 1.034, 0.109, 1.611)
    part(c, 0, 0.246, -0.952, 1.403, 0.268, 0.193)
    part(c, 0, 0.246, 0.932, 1.384, 0.225, 0.224)
    part(black, 0, 0.144, -0.961, 1.441, 0.106, 0.186)
    panel(tail, 0, 0.324, 1.042, 0.449, 0.057, 0.048)
    cockpit({ x: 0, y: 0.253, z: 0.166, one: true, wheelZ: -0.268, mat: black })
    part(c, 0, 0.312, -0.559, 0.552, 0.138, 0.664).rotation.x = 0.287
    part(glass, 0, 0.433, -0.34, 0.433, 0.044, 0.23).rotation.x = -0.396
    for (const s of sides) {
      part(c, s * 0.528, 0.229, 0, 0.322, 0.222, 0.826)
      panel(gold, s * 0.69, 0.238, 0, 0.032, 0.091, 0.779)
      stick(steel, [s * 0.312, 0.209, -0.004], [s * 0.633, 0.156, -0.628], 0.043)
      stick(black, [s * 0.337, 0.194, 0.148], [s * 0.617, 0.151, 0.715], 0.043)
      part(steel, s * 0.322, 0.337, 0.636, 0.25, 0.239, 0.358)
      for (let j = 0; j < 4; j++) panel(black, s * 0.32, 0.437 + j * 0.029, 0.632, 0.241, 0.012, 0.24)
      part(light, s * 0.487, 0.295, -1.054, 0.19, 0.043, 0.019)
    }
    part(orange, 0, 0.379, 0.633, 0.369, 0.233, 0.207)
    plates(0, 0.195, -1.088, 1.067)
    return
  }
  if (type === 'shingle') {
    part(graphite, 0, 0.403, 0, 0.567, 0.54, 1.54)
    part(c, 0, 0.737, -0.479, 0.688, 0.287, 0.707)
    part(black, 0, 0.711, 0.348, 0.449, 0.145, 0.803)
    part(c, 0, 0.635, 0.744, 1.192, 0.142, 0.61)
    part(c, 0, 0.655, -0.711, 1.211, 0.156, 0.563)
    part(black, 0, 0.56, -0.993, 0.811, 0.235, 0.123)
    part(tail, 0, 0.674, 1.058, 0.368, 0.072, 0.043)
    part(steel, 0, 0.605, 0.147, 0.424, 0.234, 0.364)
    stick(black, [0, 0.767, -0.402], [0, 1.054, -0.293], 0.082)
    part(glass, 0, 1.022, -0.325, 0.222, 0.083, 0.183)
    for (const s of sides) {
      stick(black, [0, 1.023, -0.312], [s * 0.406, 1.104, -0.251], 0.039)
      stick(graphite, [s * 0.289, 1.077, -0.29], [s * 0.457, 1.111, -0.216], 0.066)
      lamps(-1, s * 0.247, 0.645, -1.059, 0.156)
      part(black, s * 0.411, 0.308, 0, 0.319, 0.067, 0.713)
      part(orange, s * 0.443, 0.747, -0.918, 0.125, 0.077, 0.053)
      for (const z of [-0.684, 0.684]) damper(k, s, z, 0.297, 0.489, 0.591, 0.284)
      stick(black, [s * 0.515, 0.783, 0.55], [s * 0.515, 0.783, 0.983], 0.056)
      exhaust(k, s * 0.331, 0.541, 1.003, 0.156)
    }
    for (let i = 0; i < 5; i++)
      stick(black, [-0.53, 0.781, 0.537 + i * 0.119], [0.53, 0.781, 0.537 + i * 0.119], 0.041)
    if (!playable) {
      part(black, 0, 0.996, 0.112, 0.434, 0.541, 0.259)
      ball(black, 0, 1.403, 0.036, 0.303, 0.328, 0.318)
      for (const s of sides) {
        stick(black, [s * 0.186, 1.184, 0.103], [s * 0.382, 1.092, -0.246], 0.103)
        stick(black, [s * 0.196, 0.869, 0.119], [s * 0.292, 0.632, -0.254], 0.144)
        stick(black, [s * 0.292, 0.636, -0.254], [s * 0.333, 0.326, -0.04], 0.141)
      }
    }
    plates(0, 0.498, -1.13, 1.039)
    return
  }
  serviceVehicles(k)
}
