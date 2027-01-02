import { coachPanels, exhaust, grille, paintLine, flankPoint, spoiler } from './coachPanels.js'
import { surface, moulding, cabin, trimLine } from './bodywork.js'
import { crease, bonnet, doors } from './undercliffTrim.js'
import { tourers, touringCab } from './cabriolet.js'
import { linked } from './movingTrim.js'

// Trace each cover on the actual bonnet. Build it in the raised position
// with the lamps facing forward, then roll it back into the sheet metal.
function pods(k, x, z, length, width, size, lid, twin, square) {
  const { black, chrome, graphite, light, c, sides, part, panel, disc, playable } = k
  const rows = k.panels.rows
  const y = paintLine(rows, x, z)[1] + 0.009
  const a = Math.cos(lid),
    b = Math.sin(lid)
  const inner = { y, z, lid, inner: true }
  linked(k, { y, z, lid }, () => {
    for (const s of sides) {
      const shell = (u, t) => {
        const [p, h, l] = paintLine(rows, s * (x + (u - 0.5) * width * (1 - 0.085 * t)), z - length * t)
        return [p, y + (h + 0.011 - y) * a - (l - z) * b, z + (h + 0.011 - y) * b + (l - z) * a]
      }
      surface(k, c, 12, 11, shell, s < 0)
      const base = (u, t) => {
        const p = shell(u, t)
        p[1] -= (size + 0.06) * t + 0.015
        return p
      }
      surface(k, black, 7, 7, base, s > 0)
      for (const edge of [0, 1]) {
        surface(
          k,
          graphite,
          9,
          2,
          (t, r) => {
            const p = shell(edge, t)
            p[1] -= ((size + 0.06) * t + 0.015) * r
            return p
          },
          (edge === 1) === s > 0,
        )
        moulding(k, black, 0.006, (u) => shell(u, edge), 9)
        moulding(k, black, 0.006, (t) => shell(edge, t), 9)
      }
      linked(k, inner, () => {
        const [X, Y, front] = shell(0.5, 1)
        const Z = front + 0.048
        const h = Y - size * 0.5 - 0.032
        part(black, X, h, Z + 0.009, width * 0.915, size + 0.039, 0.037)
        panel(black, X, Y - 0.011, front + 0.023, width * 0.902, 0.014, 0.059)
        for (const j of twin ? [-1, 1] : [0]) {
          const u = X + j * width * 0.213
          if (square) {
            const span = width * (twin ? 0.389 : 0.772)
            part(chrome, u, h, Z - 0.005, span, size + 0.012, 0.021)
            part(light, u, h, Z - 0.015, span - 0.027, size - 0.009, 0.024)
            if (playable)
              for (let i = -2; i <= 2; i++)
                panel(chrome, u + i * span * 0.137, h, Z - 0.029, 0.003, size - 0.007, 0.003)
          } else {
            disc(graphite, u, h, Z - 0.002, size + 0.028, 0.035)
            disc(chrome, u, h, Z - 0.018, size + 0.009, 0.022)
            disc(light, u, h, Z - 0.028, size - 0.008, 0.017)
            if (playable) {
              k.tube(chrome, u, h, Z - 0.036, size * 0.383)
              disc(light, u, h, Z - 0.036, size * 0.587, 0.02)
            }
          }
        }
      })
    }
  })
}
function marker(k, x, y, z, width = 0.267) {
  for (const s of k.sides) {
    k.part(k.black, x * s, y, z, width, 0.087, 0.065)
    k.part(k.orange, (x + width * 0.271) * s, y, z - 0.034, width * 0.349, 0.056, 0.026).userData.indicator =
      { x: x + width * 0.271, y, z: z - 0.052 }
    k.part(k.ivory, (x - width * 0.181) * s, y, z - 0.034, width * 0.497, 0.055, 0.024)
  }
}
// Low belt, smoked sail panels, black glass roof and a louvred engine bay.
function solent(k) {
  const { c, w, L, sides, part, panel, black, graphite, orange, chrome, tail, light, playable } = k
  coachPanels(
    k,
    [
      [-L, 0.821, 0.156, 0.457],
      [-2.063, 0.893, 0.127, 0.509, 0.019],
      [-1.837, 0.924, 0.128, 0.573, 0.019],
      [-1.582, 0.95, 0.138, 0.633, 0.026],
      [-1.267, w, 0.148, 0.703, 0.017],
      [-0.951, 0.894, 0.146, 0.755],
      [-0.394, 0.901, 0.154, 0.758],
      [0.339, 0.927, 0.158, 0.784],
      [0.745, 0.951, 0.163, 0.822],
      [1.29, w, 0.179, 0.879],
      [1.787, 0.948, 0.203, 0.874],
      [2.081, 0.926, 0.281, 0.848],
      [L, 0.863, 0.333, 0.844],
    ],
    true,
  )
  cabin(k, {
    belt: 0.756,
    start: -1.011,
    front: -0.204,
    rear: 0.549,
    end: 1.473,
    base: 0.816,
    top: 0.655,
    roof: graphite,
    post: black,
    centre: 0.624,
    wide: 0.193,
    curve: 0.022,
    screen: 0.074,
    thick: 0.026,
    doors: 0,
    noMirrors: true,
  })
  k.mirrors(0.961, 0.81, -0.598, black)
  pods(k, 0.595, -1.564, 0.391, 0.383, 0.126, 0.596, true, false)
  grille(k, 0, 0.284, -L, 1.472, 0.129, 3, false, graphite)
  marker(k, 0.621, 0.409, -L - 0.01)
  k.plates(0.275, 0.44, -L - 0.056, L + 0.025)
  part(black, 0, 0.149, -L + 0.028, 1.756, 0.071, 0.167)
  part(black, 0, 0.653, L - 0.012, 1.749, 0.235, 0.083)
  part(black, 0, 0.329, L - 0.126, 1.638, 0.143, 0.24)
  part(graphite, 0, 0.418, L - 0.003, 1.741, 0.107, 0.079)
  k.sign('S O L E N T', '#171c20', '#dbdbcf', 0, 0.647, L + 0.033, 0.591, 0.079)
  for (const s of sides) {
    for (let i = 0; i < 3; i++) {
      const x = s * (0.427 + 0.164 * i)
      part([light, tail, orange][i], x, 0.659, L + 0.032, 0.152, 0.148, 0.016)
      if (playable)
        for (let r = -1; r <= 1; r++) panel(graphite, x, 0.659 + 0.04 * r, L + 0.044, 0.152, 0.008, 0.006)
    }
    exhaust(k, 0.678 * s, 0.28, L - 0.005, 0.141)
    const line = (t) => [s * (0.606 + 0.191 * t), 1.171 - 0.292 * t, 0.498 + 1.119 * t]
    surface(
      k,
      c,
      12,
      4,
      (t, r) => {
        const p = line(t)
        p[0] += s * r * (0.037 + 0.093 * Math.sin(Math.PI * t))
        p[1] -= r * (0.028 + 0.291 * Math.sin(t * Math.PI))
        return p
      },
      s < 0,
    )
    moulding(k, c, 0.034, line)
    // Deep side scoops with two raised vanes
    surface(
      k,
      black,
      17,
      6,
      (t, r) => flankPoint(k, s, 0.438 + (0.103 + 0.191 * t) * r, -0.173 + 0.936 * t, 0.012 + 0.038 * t * t),
      s > 0,
    )
    for (let j = 0; j < 3; j++)
      moulding(k, c, 0.018, (t) =>
        flankPoint(k, s, 0.432 + ((0.124 + 0.198 * t) * j) / 2, -0.209 + 0.988 * t, 0.019 + 0.04 * t * t),
      )
    part(black, s * 0.906, 0.209, 0.014, 0.092, 0.097, 1.818)
  }
  for (let i = 0; i < 9; i++)
    panel(black, 0, 1.173 - 0.0313 * i, 0.63 + 0.099 * i, 1.168 + i * 0.035, 0.031, 0.151).rotation.x = 0.099
  bonnet(k, black, [0.322, -1.983, 0.008], [0.422, -1.039, 0.008])
  crease(k, black, [0.411, -2.091], [0.479, 2.091], 0.018)
  doors(
    k,
    0.757,
    0.237,
    [
      [-0.69, -0.743],
      [0.646, 0.561],
    ],
    black,
  )
  part(graphite, 0, 0.709, -1.284, 0.716, 0.048, 0.291).rotation.x = -0.177
  for (let i = 0; i < 6; i++) panel(black, 0, 0.727 + i * 0.009, -1.383 + i * 0.044, 0.708, 0.027, 0.017)
  part(black, 0, 0.875, L - 0.055, 1.833, 0.061, 0.201).rotation.x = -0.188
}

// Short twin-cam roadster. Little round pods, canvas hood and a single
// elliptical opening set low in the painted nose.
function fenn(k) {
  const { c, w, L, part, disc, black, orange, chrome, light, tail, sides, graphite, playable } = k
  const d = tourers.fenn
  coachPanels(
    k,
    [
      [-L, 0.625, 0.242, 0.441],
      [-1.857, 0.748, 0.157, 0.533],
      [-1.655, 0.822, 0.128, 0.569, 0.048],
      [-1.397, 0.852, 0.137, 0.609, 0.062],
      [-1.127, w, 0.155, 0.661, 0.042],
      [-0.758, 0.799, 0.158, 0.739],
      [-0.316, 0.796, 0.146, 0.739],
      [0.251, 0.809, 0.149, 0.714],
      [0.717, 0.852, 0.165, 0.751],
      [1.162, w, 0.174, 0.786, 0.031],
      [1.513, 0.843, 0.175, 0.789],
      [1.82, 0.787, 0.206, 0.759],
      [L, 0.678, 0.314, 0.684],
    ],
    false,
    { front: d.start + 0.008, rear: d.end - 0.015, floor: k.spec.seat[1] - 0.197 },
  )
  touringCab(k, k.biscuit, black)
  pods(k, 0.54, -1.331, 0.364, 0.262, 0.157, 0.696, false, false)
  k.mirrors(0.856, 0.779, -0.468)
  k.ball(black, 0, 0.333, -L + 0.004, 0.886, 0.175, 0.081)
  if (playable)
    for (let i = -1; i <= 1; i++)
      k.panel(graphite, 0, 0.331 + 0.041 * i, -L - 0.031, 0.713 - 0.134 * Math.abs(i), 0.008, 0.012)
  marker(k, 0.508, 0.429, -L + 0.018, 0.177)
  part(graphite, 0, 0.169, -L + 0.104, 1.113, 0.046, 0.103)
  for (const s of sides) {
    const x = s * 0.472
    k.ball(black, x, 0.55, L - 0.003, 0.407, 0.174, 0.085)
    disc(chrome, x, 0.55, L + 0.029, 0.151, 0.02)
    disc(tail, x, 0.55, L + 0.041, 0.129, 0.023)
    disc(orange, x + 0.119 * s, 0.55, L + 0.027, 0.072)
    disc(light, x - 0.12 * s, 0.55, L + 0.027, 0.071)
    disc(chrome, x, 0.55, L + 0.057, 0.047, 0.018)
    k.ball(orange, s * 0.787, 0.486, -1.619, 0.118, 0.057, 0.097)
    const arc = (t) => flankPoint(k, s, 0.249 + 0.078 * Math.sin(t * Math.PI), -0.744 + 1.532 * t, 0.012)
    moulding(k, c, 0.019, arc)
    if (playable) {
      for (let i = 0; i < 4; i++) {
        const p = flankPoint(k, s, 0.46, -0.744 + 0.033 * i, 0.012)
        k.panel(graphite, ...p, 0.007, 0.091, 0.018).rotation.x = 0.29
      }
    }
  }
  bonnet(k, graphite, [0.336, -1.804, 0.006], [0.494, -0.646, 0.006])
  doors(k, 0.728, 0.32, [
    [-0.576, -0.619],
    [0.661, 0.539],
  ])
  k.plates(0.251, 0.535, -L - 0.051, L + 0.028)
  exhaust(k, 0.499, 0.262, L - 0.06, 0.124)
  part(black, 0, 0.772, L - 0.151, 0.45, 0.065, 0.104)
  part(tail, 0, 0.774, L - 0.093, 0.412, 0.036, 0.029)
}

// A long V12 nose, low glasshouse and tailgate instead of a boot.
function sable(k) {
  const { L, w, black, graphite, c, chrome, sides, part, panel, tail, orange, light, playable } = k
  coachPanels(
    k,
    [
      [-L, 0.79, 0.236, 0.605],
      [-2.324, 0.889, 0.154, 0.669],
      [-2.093, 0.941, 0.129, 0.717, 0.007],
      [-1.871, 0.967, 0.133, 0.761, 0.014],
      [-1.411, w, 0.136, 0.8, 0.011],
      [-0.863, 0.945, 0.143, 0.823],
      [-0.533, 0.931, 0.147, 0.849],
      [0.218, 0.954, 0.147, 0.851],
      [0.931, 0.977, 0.15, 0.862],
      [1.429, w, 0.162, 0.902],
      [1.908, 0.962, 0.144, 0.903],
      [2.295, 0.931, 0.2, 0.867],
      [L, 0.867, 0.259, 0.826],
    ],
    true,
  )
  const cab = cabin(k, {
    belt: 0.856,
    start: -0.538,
    front: 0.19,
    rear: 1.719,
    end: 2.177,
    base: 0.886,
    top: 0.767,
    edge: chrome,
    thick: 0.022,
    curve: 0.026,
    centre: 0.557,
    wide: 0.083,
    doors: 0,
  })
  pods(k, 0.613, -1.809, 0.431, 0.372, 0.113, 0.489, true, true)
  for (const s of sides) {
    for (let j = 0; j < 2; j++) {
      exhaust(k, s * (0.626 + 0.13 * j), 0.21, L - 0.046, 0.106)
      grille(k, (0.307 + j * 0.286) * s, 0.373, -L - 0.011, 0.261, 0.113, 5)
    }
    part(black, 0.558 * s, 0.646, L - 0.006, 0.537, 0.189, 0.059)
    for (let j = 0; j < 5; j++) {
      const x = s * (0.354 + j * 0.104)
      part(j === 0 ? light : j === 4 ? orange : tail, x, 0.644, L + 0.029, 0.089, 0.127, 0.023)
      if (playable) panel(chrome, x, 0.632, L + 0.046, 0.093, 0.008, 0.012)
    }
    if (playable) {
      moulding(k, chrome, 0.014, (t) => cab.flank(s, t, 0.035))
      moulding(k, graphite, 0.019, (t) => cab.flank(s, 0.769, t))
      for (let j = 0; j < 5; j++) {
        const p = flankPoint(k, s, 0.651, -0.935 + 0.048 * j, 0.013)
        panel(black, ...p, 0.026, 0.179, 0.021).rotation.x = 0.375
      }
    }
    // The centre ridge tapers out near the leading edge.
    const shoulder = (t) => paintLine(k.panels.rows, s * (0.164 + 0.168 * t), -2.279 + t * 1.804)
    moulding(k, c, (t) => 0.034 * Math.sin(Math.PI * t) + 0.003, shoulder)
    for (let j = 0; j < 8; j++) {
      const z = -1.25 - 0.047 * j
      const p = paintLine(k.panels.rows, 0.472 * s, z)
      panel(graphite, ...p, 0.198, 0.018, 0.025).rotation.x = -0.113
    }
  }
  marker(k, 0.599, 0.551, -L)
  grille(k, 0, 0.537, -L - 0.016, 0.716, 0.173, 20, true, chrome)
  part(chrome, 0, 0.438, -L - 0.007, 1.738, 0.036, 0.097)
  part(chrome, 0, 0.431, L + 0.011, 1.755, 0.04, 0.087)
  k.plates(0.299, 0.626, -L - 0.057, L + 0.043)
  crease(k, chrome, [0.432, -2.348], [0.431, 2.342], 0.017)
  crease(k, black, [0.387, -2.297], [0.391, 2.336], 0.027)
  doors(k, 0.859, 0.258, [
    [-0.448, -0.546],
    [0.921, 0.776],
  ])
  bonnet(k, graphite, [0.416, -2.351, 0.007], [0.737, -0.489, 0.007])
  k.sign('S A B L E', '#3a1824', '#f1e3c5', 0, 0.785, L + 0.004, 0.482, 0.048)
  const a = cab.strip(1, 0.346, 0.097),
    b = cab.strip(1, 0.689, 0.35)
  a[2] += 0.038
  b[2] += 0.033
  k.stick(black, a, b, 0.022)
  k.stick(black, b, [b[0] + 0.149, b[1] + 0.031, b[2] - 0.016], 0.019)
}

// A short wheelbase gravel special. Spot bank ahead of the box arches,
// high hatch spoiler, diagonal flashes and mud flaps behind each wheel.
function lark(k) {
  const { c, L, w, sides, part, panel, disc, black, chrome, blue, coral, tail, light, orange, playable } = k
  coachPanels(
    k,
    [
      [-L, 0.763, 0.259, 0.632],
      [-1.849, 0.847, 0.182, 0.701],
      [-1.615, 0.903, 0.155, 0.755],
      [-1.213, w, 0.154, 0.803],
      [-0.893, 0.853, 0.151, 0.849],
      [-0.378, 0.835, 0.149, 0.866],
      [0.455, 0.869, 0.161, 0.876],
      [0.857, 0.907, 0.166, 0.932],
      [1.233, w, 0.187, 0.946],
      [1.789, 0.884, 0.207, 0.912],
      [L, 0.817, 0.269, 0.847],
    ],
    true,
  )
  cabin(k, {
    belt: 0.869,
    start: -0.824,
    front: -0.301,
    rear: 1.199,
    end: 1.787,
    base: 0.788,
    top: 0.709,
    curve: 0.029,
    post: black,
    screen: 0.058,
    centre: 0.545,
    wide: 0.16,
    thick: 0.029,
    visor: true,
    doors: 0,
  })
  pods(k, 0.552, -1.335, 0.396, 0.367, 0.129, 0.615, true, true)
  grille(k, 0, 0.44, -L - 0.008, 1.522, 0.219, 6)
  marker(k, 0.626, 0.592, -L - 0.013)
  part(black, 0, 0.262, -L, 1.65, 0.091, 0.163)
  part(black, 0, 0.639, L, 1.691, 0.236, 0.072)
  part(black, 0, 0.398, L, 1.732, 0.131, 0.078)
  k.plates(0.25, 0.615, -L - 0.096, L + 0.05)
  for (const s of sides) {
    for (let j = 0; j < 2; j++) {
      const x = (0.133 + 0.264 * j) * s
      disc(black, x, 0.558, -L - 0.019, 0.25, 0.154)
      disc(chrome, x, 0.558, -L - 0.101, 0.222, 0.029)
      disc(light, x, 0.558, -L - 0.118, 0.196, 0.022)
      k.tube(black, x, 0.558, -L - 0.131, 0.096)
      if (playable)
        for (let i = -2; i <= 2; i++) panel(chrome, x + 0.03 * i, 0.558, -L - 0.131, 0.003, 0.152, 0.004)
    }
    for (const z of [-1, 1]) {
      panel(coral, s * 0.779, 0.216, z * k.spec.axle + 0.391, 0.272, 0.31, 0.036).rotation.x = -0.137
      if (playable) panel(black, s * 0.781, 0.298, z * k.spec.axle + 0.391, 0.287, 0.043, 0.062)
    }
    part(tail, s * 0.553, 0.649, L + 0.047, 0.287, 0.14, 0.022)
    part(orange, s * 0.751, 0.649, L + 0.048, 0.094, 0.144, 0.029)
    part(light, s * 0.559, 0.627, L + 0.064, 0.128, 0.042, 0.018)
    surface(
      k,
      blue,
      24,
      3,
      (u, v) => flankPoint(k, s, 0.289 + 0.193 * v + 0.009 * u, -0.781 + 1.564 * u, 0.009),
      s > 0,
    )
    for (let j = 0; j < 3; j++)
      surface(
        k,
        [blue, coral, blue][j],
        4,
        20,
        (u, v) => flankPoint(k, s, 0.313 + 0.489 * v, 0.001 + (0.153 * u + 0.183 * j) + 0.349 * v, 0.016),
        s < 0,
      )
    if (playable) {
      const [x, y, z] = flankPoint(k, s, 0.601, -0.251, 0.029)
      k.sign('34', '#f5f3e8', '#111c23', x, y, z, 0.327, 0.264, (s * Math.PI) / 2)
    }
    for (let i = 0; i < 4; i++) {
      const [x, y, z] = paintLine(k.panels.rows, 0.383 * s, -1.215 + i * 0.053)
      panel(black, x, y + 0.006, z, 0.291, 0.031, 0.028).rotation.x = -0.126
    }
  }
  part(black, 0, 1.436, 0.059, 0.357, 0.077, 0.392)
  part(c, 0, 1.471, 0.058, 0.408, 0.037, 0.404)
  part(c, 0, 1.435, 0.265, 0.407, 0.077, 0.051)
  doors(
    k,
    0.868,
    0.229,
    [
      [-0.639, -0.728],
      [0.626, 0.61],
    ],
    black,
  )
  spoiler(k, 1.41, 1.603, 1.588, 0.272, 1.112, c)
  exhaust(k, -0.561, 0.237, L - 0.023, 0.164)
  bonnet(k, blue, [0.124, -1.903, 0.151], [0.172, -0.819, 0.195])
  bonnet(k, coral, [0.026, -1.903, 0.041], [0.026, -0.819, 0.041])
  k.sign('C L U B   4', '#243441', '#e1ecf4', 0, 0.799, L + 0.004, 0.431, 0.064)
}
export function popupCars(k) {
  ;({ solent, fenn, sable, lark })[k.type](k)
}
