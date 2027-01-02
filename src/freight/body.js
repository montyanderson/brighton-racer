// Two original yard machines. All fixed metalwork participates in the
// normal paint, damage, reflection and distant-traffic pipelines. The
// hoist is articulated separately in carriage.js.
function controls(k) {
  const { spec, cockpit, black, chrome, graphite, orange, steel, part, ball, stick, panel, playable } = k
  const [x, y, z] = spec.seat
  cockpit({ x, y, z, one: true, mat: graphite, wheelZ: z - 0.449 })
  part(black, x, y - 0.217, z, 0.503, 0.272, 0.48)
  for (const d of [-1, 1]) {
    part(black, x + d * 0.278, y + 0.096, z + 0.078, 0.084, 0.078, 0.359)
    stick(steel, [x + d * 0.27, y - 0.158, z + 0.188], [x + d * 0.27, y + 0.099, z + 0.135], 0.039)
  }
  stick(graphite, [x, y - 0.31, z - 0.587], [x, y + 0.198, z - 0.459], 0.117)
  part(black, x + 0.324, y - 0.022, z - 0.032, 0.122, 0.142, 0.339)
  for (const i of [-1, 0, 1]) {
    stick(
      chrome,
      [x + 0.322, y + 0.016, z - 0.052 + i * 0.084],
      [x + 0.327, y + 0.165, z - 0.077 + i * 0.084],
      0.013,
    )
    ball(i ? black : orange, x + 0.329, y + 0.165, z - 0.077 + i * 0.084, 0.058, 0.079, 0.063)
  }
  if (playable)
    for (const d of [-1, 1]) {
      panel(graphite, x + d * 0.114, y - 0.36, z - 0.53, 0.139, 0.049, 0.116).rotation.x = 0.62
      for (let i = 0; i < 3; i++)
        panel(chrome, x + d * 0.114, y - 0.334 + i * 0.015, z - 0.503 - i * 0.02, 0.122, 0.009, 0.01)
    }
}

// A low battery box, deep horseshoe counterweight and upright twin mast.
function pelican(k) {
  const {
    c,
    w,
    L,
    h,
    sides,
    part,
    stick,
    chrome,
    graphite,
    orange,
    black,
    steel,
    light,
    tail,
    ivory,
    playable,
    ball,
    panel,
    plates,
    sign,
  } = k
  part(black, 0, 0.293, 0.062, 1.037, 0.365, 2.157)
  part(c, 0, 0.537, 0.038, 1.206, 0.193, 1.922)
  part(graphite, 0, 0.616, 0.058, 1.249, 0.082, 1.863)
  part(c, 0, 0.696, 0.369, 1.271, 0.362, 1.279)
  part(c, 0, 0.665, 0.951, 1.242, 0.645, 0.615)
  part(c, 0, 0.683, 1.167, 1.063, 0.536, 0.212)
  part(graphite, 0, 0.948, 0.812, 1.241, 0.157, 0.647)
  part(black, 0, 0.432, -0.178, 1.018, 0.067, 0.832)
  part(black, 0, 0.787, 0.963, 1.252, 0.082, 0.482)
  part(c, 0, 0.753, -0.912, 1.241, 0.245, 0.438)
  for (const d of sides) {
    // Steps, wheel brows and a removable battery tray.
    part(black, d * 0.611, 0.298, 0.064, 0.125, 0.083, 0.786)
    part(c, d * 0.593, 0.349, 0.042, 0.114, 0.048, 0.708)
    for (const z of [-0.773, 0.773]) {
      part(graphite, d * 0.504, 0.633, z, 0.34, 0.092, 0.71)
      part(c, d * 0.493, 0.691, z, 0.342, 0.076, 0.726)
      if (playable && z < 0)
        for (let j = -2; j <= 2; j++) panel(black, d * 0.616, 0.367, j * 0.11, 0.081, 0.015, 0.017)
    }
    part(black, d * 0.637, 0.781, 0.312, 0.019, 0.137, 0.487)
    sign('E25', '#1c2226', '#fff9e4', d * 0.649, 0.779, 0.312, 0.342, 0.112, (d * Math.PI) / 2)
    for (let i = 0; i < 3; i++)
      panel(orange, d * 0.638, 0.739, 0.841 + i * 0.063, 0.017, 0.09, 0.036).rotation.x = -0.36
    // Bolted rear pillars sweep forward into the overhead guard.
    stick(black, [d * 0.521, 0.876, 0.735], [d * 0.488, h - 0.075, 0.596], 0.098)
    stick(c, [d * 0.521, 0.876, 0.738], [d * 0.506, 1.306, 0.683], 0.115)
    part(graphite, d * 0.523, 0.934, 0.725, 0.157, 0.163, 0.163)
    part(black, d * 0.504, 1.003, -0.626, 0.141, 0.349, 0.178)
    stick(black, [d * 0.511, 0.686, -0.657], [d * 0.51, h - 0.043, -0.328], 0.079)
    stick(black, [d * 0.49, h - 0.07, 0.677], [d * 0.51, h - 0.054, -0.53], 0.083)
    stick(chrome, [d * 0.563, 0.99, -0.569], [d * 0.587, 1.518, -0.457], 0.028)
    for (const a of [0, 0.51])
      stick(black, [d * 0.514, 0.993 + a, -0.625 + a * 0.2], [d * 0.587, 0.994 + a, -0.561 + a * 0.2], 0.027)
    // Cab mirrors on short arms, with tinted glass independent of the paint.
    stick(black, [d * 0.522, 1.693, -0.437], [d * 0.637, 1.764, -0.436], 0.027)
    part(black, d * 0.645, 1.771, -0.441, 0.132, 0.162, 0.058)
    panel(k.glass, d * 0.645, 1.771, -0.404, 0.113, 0.135, 0.016)
    part(graphite, d * 0.535, 1.908, -0.438, 0.23, 0.157, 0.178)
    part(light, d * 0.534, 1.902, -0.53, 0.177, 0.105, 0.031).rotation.x = -0.126
    part(graphite, d * 0.466, 1.988, 0.653, 0.21, 0.144, 0.115)
    part(tail, d * 0.465, 1.992, 0.716, 0.158, 0.076, 0.035)
    part(orange, d * 0.488, 1.993, 0.727, 0.035, 0.075, 0.033)
    part(graphite, d * 0.504, 0.777, 1.186, 0.203, 0.122, 0.159)
    part(tail, d * 0.504, 0.778, 1.265, 0.132, 0.069, 0.028)
    if (playable) {
      for (const y of [1.071, 1.154, 1.923])
        ball(chrome, d * 0.551, y, -0.66 + (y - 0.68) * 0.214, 0.022, 0.044, 0.044)
      for (let j = 0; j < 6; j++) panel(black, d * 0.498, 0.283 + j * 0.043, -0.392, 0.237, 0.021, 0.041)
      panel(chrome, d * 0.643, 0.786, 0.589, 0.017, 0.088, 0.044)
    }
  }
  for (let j = -3; j <= 3; j++) part(graphite, j * 0.134, h - 0.079, 0.039, 0.047, 0.062, 1.135)
  for (const z of [-0.484, 0.175, 0.593]) part(black, 0, h - 0.072, z, 1.063, 0.085, 0.067)
  part(c, 0, h - 0.013, 0.397, 1.078, 0.049, 0.473)
  part(black, 0, 1.283, 0.669, 0.989, 0.05, 0.062)
  for (const z of [0.801, 0.891, 1.046, 1.106]) panel(black, 0, 1.027, z, 0.984, 0.039, 0.034)
  part(black, 0, 0.756, L, 0.684, 0.167, 0.038)
  sign('PELICAN', '#191d20', '#fdfaf1', 0, 0.758, L + 0.021, 0.61, 0.124, 0)
  plates(0, 0.523, 0, L - 0.01)
  part(black, 0, 0.285, 1.216, 0.241, 0.175, 0.209)
  stick(chrome, [0, 0.192, 1.29], [0, 0.373, 1.29], 0.053)
  if (playable) for (let i = -4; i <= 4; i++) panel(graphite, i * 0.088, 0.711, -0.812, 0.047, 0.148, 0.215)
  controls(k)
}

// The operator sits to the left of the boom with the engine offset to
// starboard. Four exposed driveshafts, treaded tyres and wide mudguards.
function longshore(k) {
  const {
    c,
    spec,
    h,
    w,
    L,
    part,
    panel,
    stick,
    sides,
    black,
    graphite,
    chrome,
    steel,
    tint,
    ball,
    playable,
    light,
    tail,
    plates,
    orange,
    sign,
  } = k
  const x = spec.seat[0]
  part(black, 0, 0.606, 0, 1.14, 0.609, 3.611)
  part(c, 0, 0.869, 0.15, 1.394, 0.548, 3.341)
  part(c, 0, 0.824, 1.647, 1.864, 0.584, 0.6)
  part(black, 0, 0.595, 1.844, 1.759, 0.185, 0.187)
  part(graphite, 0, 1.079, 1.603, 1.602, 0.206, 0.559)
  for (const z of [-spec.axle, spec.axle]) {
    stick(graphite, [-0.86, 0.498, z], [0.86, 0.498, z], 0.219)
    ball(black, 0, 0.493, z, 0.579, 0.58, 0.542)
    for (const d of sides) {
      const a = d * 0.814
      part(graphite, a, 1.034, z, 0.437, 0.086, 0.897)
      for (const s of sides) part(black, a, 0.885, z + 0.444 * s, 0.453, 0.08, 0.382).rotation.x = s * 0.79
      for (const y of [0.525, 0.831])
        stick(steel, [d * 0.451, y, z - 0.181], [d * 0.789, y + 0.148, z - 0.065], 0.059)
      if (playable)
        for (let i = 0; i < 3; i++) panel(black, d * (0.711 + 0.092 * i), 1.083, z, 0.024, 0.02, 0.785)
    }
  }
  // Recessed grille, asymmetric diesel cowl and clear rear service panel.
  part(c, 0.746, 1.119, 0.149, 0.496, 0.837, 1.557)
  part(c, 0.78, 1.287, 1.052, 0.403, 0.408, 1.437)
  part(black, 0.997, 1.133, 0.051, 0.021, 0.482, 0.861)
  for (let i = -4; i <= 4; i++)
    panel(graphite, 1.016, 1.131 + i * 0.047, 0.054, 0.036, 0.027, 0.792).rotation.z = -0.32
  part(graphite, 0.727, 1.136, 1.802, 0.399, 0.584, 0.199)
  for (const d of sides) {
    part(graphite, 0.724 * d, 0.93, 1.939, 0.362, 0.179, 0.072)
    part(tail, 0.678 * d, 0.927, 1.982, 0.192, 0.113, 0.026)
    part(orange, 0.828 * d, 0.928, 1.982, 0.088, 0.112, 0.026)
    part(black, 0.634 * d, 0.655, -1.763, 0.413, 0.287, 0.309)
    part(light, 0.625 * d, 0.683, -1.929, 0.271, 0.137, 0.056)
    part(orange, 0.799 * d, 0.684, -1.917, 0.077, 0.106, 0.053)
    stick(black, [d * 0.595, 0.547, -1.876], [d * 0.496, 0.202, -1.943], 0.148)
    part(graphite, d * 0.5, 0.169, -1.924, 0.349, 0.077, 0.21)
  }
  part(black, 0, 1.053, L - 0.027, 0.889, 0.229, 0.084)
  sign('LONGSHORE', '#171d20', '#e8ecd9', 0, 1.058, L + 0.021, 0.804, 0.145, 0)
  plates(0, 0.803)
  sign('T40', '#efebe1', '#171b20', 1.002, 1.196, 0.696, 0.335, 0.176, Math.PI / 2)
  stick(black, [0.823, 1.461, 0.794], [0.823, 2.161, 0.794], 0.075)
  stick(chrome, [0.823, 2.161, 0.794], [0.834, 2.246, 0.89], 0.074)
  for (let i = 0; i < 7; i++)
    stick(graphite, [0.823, 1.588 + i * 0.062, 0.794], [0.823, 1.63 + i * 0.062, 0.794], 0.113)
  // Safety cell and sliding side door.
  part(c, x, 1.036, 0.098, 0.995, 0.457, 1.476)
  part(black, x, 1.163, 0.083, 1.013, 0.121, 1.487)
  for (const s of sides) {
    const a = x + s * 0.478
    stick(graphite, [a, 1.175, -0.59], [a, h - 0.068, -0.376], 0.091)
    stick(graphite, [a, 1.152, 0.749], [a, h - 0.067, 0.704], 0.093)
    part(black, a, 1.476, 0.06, 0.057, 0.067, 1.278)
    part(black, a, 1.898, 0.438, 0.057, 1.064, 0.047)
    panel(tint, a, 1.891, 0.599, 0.018, 0.941, 0.261)
    part(black, a, 2.264, 0.077, 0.07, 0.063, 1.172)
    for (const z of [-0.589, 0.646]) {
      part(black, a, 2.371, z, 0.199, 0.154, 0.189)
      part(z < 0 ? light : tail, a, 2.37, z + Math.sign(z) * 0.101, 0.156, 0.103, 0.022)
    }
  }
  for (let i = -3; i <= 3; i++) part(graphite, x + i * 0.143, h - 0.121, 0.08, 0.051, 0.077, 1.197)
  part(c, x, h - 0.047, 0.173, 1.11, 0.097, 1.213)
  panel(tint, x, 1.814, 0.735, 0.896, 1.091, 0.025)
  for (const i of [-1, 0, 1]) part(black, x + i * 0.28, 1.887, 0.764, 0.029, 0.916, 0.033)
  part(black, -0.936, 1.403, 0.258, 0.047, 0.046, 0.29)
  for (const i of [-1, 1]) stick(chrome, [-0.881, 0.566, 0.397 * i], [-0.947, 1.014, 0.396 * i], 0.047)
  for (const y of [0.479, 0.737]) {
    part(black, -0.882, y, 0, 0.272, 0.079, 0.789)
    if (playable)
      for (let j = -5; j <= 5; j++) panel(steel, -0.966, y + 0.044, j * 0.061, 0.126, 0.014, 0.034)
  }
  stick(graphite, [-0.871, 1.62, -0.592], [-1.039, 1.958, -0.627], 0.034)
  part(graphite, -1.031, 1.995, -0.644, 0.143, 0.323, 0.082)
  part(k.glass, -1.032, 1.991, -0.597, 0.121, 0.281, 0.018)
  controls(k)
}

export function buildLoader(k) {
  if (k.spec.boom) longshore(k)
  else pelican(k)
}
