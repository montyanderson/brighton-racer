import { coachPanels, grille, exhaust, vents, flankPoint } from './coachPanels.js'
import { cabin, moulding, surface } from './bodywork.js'
import { doors, crease } from './undercliffTrim.js'

// The Marlin has a flying wedge nose, pop-up headlamps, a black rubber
// waist moulding and a slatted cover over the engine behind the seats.
function marlin(k) {
  const { c, black, chrome, orange, light, tail, part, panel, L, w, plates, sides } = k
  coachPanels(
    k,
    [
      [-L, 0.827, 0.193, 0.417],
      [-2.063, 0.895, 0.165, 0.481, 0.021],
      [-1.728, 0.931, 0.151, 0.591, 0.064],
      [-1.382, w, 0.139, 0.684, 0.115],
      [-1.15, w, 0.131, 0.727, 0.104],
      [-0.91, 0.934, 0.131, 0.789, 0.041],
      [-0.21, 0.905, 0.126, 0.794],
      [0.718, 0.916, 0.133, 0.825, 0.026],
      [1.272, w, 0.145, 0.833, 0.04],
      [1.883, 0.928, 0.21, 0.851, 0.033],
      [L, 0.894, 0.235, 0.869],
    ],
    true,
  )
  cabin(k, {
    belt: 0.791,
    start: -1.046,
    front: -0.179,
    rear: 0.712,
    end: 1.007,
    base: 0.863,
    top: 0.711,
    centre: 0.743,
    thick: 0.024,
    wide: 0.154,
    doors: 0,
    curve: 0.047,
    cap: 0.039,
  })
  doors(
    k,
    0.767,
    0.212,
    [
      [-0.744, -0.732],
      [0.566, 0.433],
    ],
    black,
  )
  crease(k, black, [0.381, -2.131], [0.514, 2.166], 0.019)
  k.bumper(black, 0.347, -L, 1.703, 0.097)
  k.bumper(black, 0.394, L, 1.829, 0.138)
  for (const s of sides) {
    const x = s * 0.592
    part(c, x, 0.588, -1.743, 0.384, 0.236, 0.395).rotation.x = 0.301
    part(black, x, 0.623, -1.955, 0.371, 0.155, 0.049).rotation.x = 0.102
    for (let n = -1; n <= 1; n += 2)
      part(light, x + 0.082 * n, 0.621, -1.982, 0.133, 0.117, 0.018).rotation.x = 0.102
    part(orange, s * 0.661, 0.238, -L, 0.312, 0.074, 0.033)
    part(black, s * 0.541, 0.644, L, 0.619, 0.189, 0.073)
    for (let n = 0; n < 3; n++)
      part(n === 2 ? orange : tail, s * (0.346 + n * 0.193), 0.654, L + 0.039, 0.178, 0.142, 0.019)
    part(black, 0.923 * s, 0.411, 0.583, 0.068, 0.356, 0.214).rotation.x = 0.185
    for (let j = 0; j < 5; j++) panel(c, 0.96 * s, 0.266 + j * 0.07, 0.563 + 0.011 * j, 0.014, 0.021, 0.286)
    part(c, 0.799 * s, 0.927, 1.238, 0.126, 0.183, 1.269).rotation.x = 0.187
    exhaust(k, 0.581 * s, 0.249, L, 0.119)
  }
  for (let j = 0; j < 11; j++)
    part(black, 0, 0.979 - 0.011 * j, 0.975 + 0.094 * j, 1.427, 0.043, 0.112).rotation.x = 0.196
  part(black, 0, 0.222, -L, 1.038, 0.107, 0.043)
  part(chrome, 0, 0.799, L, 0.428, 0.032, 0.024)
  plates(0.322, 0.621, -L - 0.061, L + 0.013)
}

function dixon(k) {
  const { c, black, chrome, leather, biscuit, orange, L, w, sides, part, ball, playable } = k
  coachPanels(
    k,
    [
      [-L, 0.611, 0.293, 0.51],
      [-2.01, 0.719, 0.223, 0.617, 0.027],
      [-1.808, 0.837, 0.179, 0.674, 0.046],
      [-1.279, w, 0.157, 0.741, 0.068],
      [-0.81, 0.845, 0.152, 0.777, 0.036],
      [-0.339, 0.814, 0.146, 0.788],
      [0.419, 0.819, 0.152, 0.764, 0.018],
      [0.941, 0.868, 0.16, 0.755, 0.062],
      [1.317, w, 0.166, 0.754, 0.086],
      [1.749, 0.856, 0.2, 0.746, 0.053],
      [2.018, 0.79, 0.271, 0.689],
      [L, 0.711, 0.316, 0.635],
    ],
    false,
    { front: -0.224, rear: 0.686, floor: 0.368 },
  )
  cabin(k, {
    belt: 0.783,
    start: -0.49,
    front: -0.185,
    rear: 0.616,
    end: 0.825,
    base: 0.778,
    top: 0.703,
    screen: 0.156,
    thick: 0.016,
    cap: 0.015,
    post: chrome,
    edge: chrome,
    open: true,
    doors: 0,
    noMirrors: true,
  })
  k.cockpit({ x: 0.348, y: 0.49, z: 0.346, mat: leather, dash: 1.32, wheelZ: -0.082 })
  part(leather, 0, 0.814, 0.767, 1.381, 0.111, 0.308)
  for (let j = 0; j < 3; j++) part(black, 0, 0.828 + j * 0.026, 0.662 + j * 0.063, 1.292, 0.038, 0.079)
  doors(k, 0.736, 0.218, [
    [-0.338, -0.293],
    [0.766, 0.673],
  ])
  crease(k, chrome, [0.245, -0.742], [0.245, 0.757], 0.014)
  for (const s of sides) {
    ball(c, s * 0.644, 0.562, -1.802, 0.392, 0.411, 0.547)
    k.lamps(-1, s * 0.641, 0.582, -2.035, 0.263)
    k.lamps(-1, s * 0.527, 0.343, -2.008, 0.105, orange)
    k.lamps(1, s * 0.597, 0.532, L - 0.003, 0.149)
    k.lamps(1, s * 0.597, 0.384, L - 0.006, 0.104, orange)
    k.stick(chrome, [s * 0.737, 0.758, -0.207], [s * 0.888, 0.882, -0.211], 0.024)
    k.disc(chrome, s * 0.88, 0.903, -0.213, 0.147, 0.057)
    k.disc(black, s * 0.88, 0.903, -0.181, 0.124, 0.019)
    for (const z of [-2.069, 2.041]) part(chrome, s * 0.483, 0.28, z, 0.544, 0.071, 0.109)
    exhaust(k, 0.592 * s, 0.199, L - 0.161, 0.096)
    if (playable) {
      vents(k, 0.295 * s, 0.774, -0.959, 7, 0.044, 0.2, 0.053)
      part(chrome, s * 0.824, 0.506, -0.511, 0.034, 0.131, 0.227)
      for (let n = -1; n <= 1; n++) k.panel(black, s * 0.843, 0.506 + n * 0.036, -0.511, 0.015, 0.017, 0.211)
      for (let n = 0; n <= 5; n++)
        k.panel(biscuit, s * (0.244 + n * 0.041), 0.765, 0.422, 0.017, 0.055, 0.045)
    }
  }
  // A rolled chrome lip around the oval intake.
  ball(black, 0, 0.407, -L, 0.937, 0.26, 0.134)
  moulding(
    k,
    chrome,
    0.017,
    (t) => [0.469 * Math.cos(2 * Math.PI * t), 0.407 + 0.134 * Math.sin(2 * Math.PI * t), -L - 0.041],
    45,
  )
  for (let j = -5; j <= 5; j++)
    k.panel(chrome, 0.07 * j, 0.407, -L - 0.071, 0.01, 0.241 * Math.sqrt(1 - (j / 6) ** 2), 0.012)
  k.plates(0, 0.443)
}

// Two-tone pillarless hardtop with swept side spears and raised fins.
function ambassador(k) {
  const { c, black, chrome, ivory, light, part, panel, L, w, sides, tail } = k
  coachPanels(k, [
    [-L, 0.947, 0.245, 0.763],
    [-2.572, 1.015, 0.182, 0.862, 0.032],
    [-2.238, w, 0.171, 0.917, 0.032],
    [-1.597, w, 0.162, 0.962, 0.039],
    [-1.13, 0.989, 0.156, 0.988, 0.013],
    [0.289, 0.981, 0.151, 0.971],
    [1.307, 1.016, 0.158, 0.941, 0.02],
    [1.853, w, 0.178, 0.912, 0.026],
    [2.493, 1.016, 0.211, 0.881, 0.041],
    [L, 0.939, 0.249, 0.839],
  ])
  cabin(k, {
    belt: 0.962,
    start: -1.22,
    front: -0.639,
    rear: 0.885,
    end: 1.677,
    base: 0.901,
    top: 0.769,
    post: chrome,
    roof: ivory,
    edge: chrome,
    centre: 0.179,
    pillar: chrome,
    thick: 0.018,
    wide: 0.129,
    curve: 0.124,
    lip: 0.149,
    screen: 0.238,
    doors: 0,
  })
  doors(k, 0.961, 0.278, [
    [-0.989, -0.939],
    [0.588, 0.539],
  ])
  for (const s of sides) {
    const spear = (u, t) => {
      const z = -1 + 3.64 * t
      return flankPoint(
        k,
        s,
        0.769 + 0.043 * t - 0.068 * Math.sin(t * Math.PI) + u * (0.021 + 0.154 * t),
        z,
        0.013,
      )
    }
    surface(k, ivory, 5, 36, spear, s < 0)
    for (const u of [0, 1]) moulding(k, chrome, 0.011, (t) => spear(u, t), 39)
    const edge = (u, t) => {
      const z = 1.31 + t * 1.342
      return [
        s * (0.867 + 0.104 * u + 0.027 * Math.sin(Math.PI * t)),
        0.877 + 0.297 * t ** 1.5 - 0.038 * u,
        z,
      ]
    }
    k.skin(
      c,
      [
        [1.311, 0.076, 0.837, 0.936],
        [1.899, 0.11, 0.792, 0.998],
        [2.517, 0.114, 0.661, 1.118],
        [2.698, 0.092, 0.536, 1.184],
      ],
      k.roofProfile,
    ).position.x = 0.893 * s
    moulding(k, chrome, 0.022, (t) => edge(0.39, t))
    for (let j = 0; j < 2; j++) {
      k.lamps(-1, s * (0.577 + 0.258 * j), 0.704, -L, 0.246, light)
      k.lamps(1, 0.879 * s, 0.765 + 0.214 * j, L, 0.196, tail)
    }
    part(chrome, 0.637 * s, 0.383, -L - 0.042, 0.141, 0.383, 0.143)
    part(chrome, 0.65 * s, 0.367, L + 0.013, 0.16, 0.258, 0.203)
    exhaust(k, s * 0.647, 0.231, L, 0.123)
    part(chrome, 0.943 * s, 0.226, 0, 0.061, 0.051, 2.259)
    part(chrome, 0.941 * s, 0.364, -0.886, 0.043, 0.238, 0.027).rotation.x = 0.428
  }
  grille(k, 0, 0.616, -L, 0.984, 0.359, 11, true, chrome)
  k.bumper(chrome, 0.381, -L, 1.991, 0.193)
  k.bumper(chrome, 0.348, L, 2.063, 0.174)
  part(chrome, 0, 0.728, L + 0.021, 1.516, 0.034, 0.034)
  k.ball(k.gold, 0, 0.739, L + 0.047, 0.182, 0.078, 0.039)
  k.plates(0.339, 0.523, -L - 0.133, L + 0.033)
}

// Lift the wing's underside around the wheel, including the inboard edge.
// At full lock the tread remains visible through both openings.
function wing(k, side, x, rows) {
  const shell = k.skin(k.c, rows)
  shell.position.x = side * x
  const g = shell.geometry,
    p = g.attributes.position
  const { axle, radius } = k.spec
  for (let i = 0; i < p.count; i++) {
    const d = Math.abs(p.getZ(i)) - axle
    const cut = (1.101 * radius) ** 2 - d * d
    if (cut > 0) p.setY(i, Math.max(p.getY(i), radius + Math.sqrt(cut)))
  }
  g.computeVertexNormals()
}

// A tall saloon with a separate bonnet and curved running boards.
function wellington(k) {
  const { c, black, chrome, brass, orange, L, sides, part, panel, playable } = k
  coachPanels(k, [
    [-L, 0.382, 0.302, 0.984],
    [-2.43, 0.486, 0.219, 1.082],
    [-2.147, 0.621, 0.221, 1.132],
    [-1.639, 0.679, 0.211, 1.154],
    [-0.872, 0.823, 0.197, 1.159],
    [-0.512, 0.844, 0.192, 1.123],
    [0.876, 0.847, 0.187, 1.097],
    [1.587, 0.873, 0.204, 1.069],
    [2.009, 0.816, 0.274, 1.056],
    [L, 0.615, 0.399, 0.793],
  ])
  cabin(k, {
    belt: 1.128,
    start: -0.854,
    front: -0.582,
    rear: 1.423,
    end: 1.913,
    base: 0.807,
    top: 0.726,
    centre: 0.44,
    edge: chrome,
    post: c,
    thick: 0.043,
    wide: 0.196,
    curve: 0.123,
    doors: 0,
  })
  doors(k, 1.052, 0.318, [
    [-0.619, -0.672],
    [0.315, 0.294],
    [1.238, 1.06],
  ])
  crease(k, chrome, [1.015, -2.47], [1.011, 1.972], 0.015)
  part(chrome, 0, 1.151, -1.689, 0.02, 0.022, 1.467).rotation.x = -0.046
  for (const s of sides) {
    // The outboard wings are separate from the tall bonnet.
    wing(k, s, 0.731, [
      [-2.48, 0.121, 0.375, 0.657],
      [-2.32, 0.209, 0.296, 0.822],
      [-1.95, 0.239, 0.307, 0.936],
      [-1.631, 0.241, 0.341, 0.963],
      [-1.356, 0.22, 0.34, 0.893],
      [-1.057, 0.2, 0.276, 0.623],
      [-0.798, 0.133, 0.221, 0.274],
    ])
    wing(k, s, 0.763, [
      [0.867, 0.136, 0.227, 0.276],
      [1.205, 0.188, 0.31, 0.786],
      [1.671, 0.195, 0.323, 0.959],
      [2.065, 0.188, 0.291, 0.89],
      [2.359, 0.134, 0.317, 0.668],
    ])
    part(black, s * 0.891, 0.231, 0, 0.304, 0.128, 1.979)
    for (let j = 0; j < 3; j++) panel(chrome, s * (0.917 + 0.051 * j), 0.299, 0, 0.014, 0.013, 1.814)
    k.ball(chrome, 0.619 * s, 0.839, -2.278, 0.312, 0.319, 0.399)
    k.lamps(-1, s * 0.619, 0.839, -2.433, 0.302)
    k.lamps(-1, s * 0.823, 0.644, -2.419, 0.118, orange)
    k.lamps(1, 0.501 * s, 0.583, L, 0.154)
    part(chrome, s * 0.686, 0.466, -L, 0.124, 0.286, 0.181)
    part(chrome, s * 0.614, 0.441, L, 0.139, 0.286, 0.191)
    if (playable)
      for (let i = 0; i < 8; i++) {
        const p = flankPoint(k, s, 0.934, -1.572 + 0.061 * i)
        panel(black, ...p, 0.018, 0.167, 0.02).rotation.x = 0.232
      }
  }
  const guard = part(chrome, 0, 0.724, -L, 0.772, 0.827, 0.149)
  guard.rotation.x = 0.041
  grille(k, 0, 0.738, -L - 0.077, 0.68, 0.727, 21, true, chrome)
  k.bumper(chrome, 0.339, -L - 0.039, 1.922, 0.139)
  k.bumper(chrome, 0.384, L, 1.866, 0.16)
  k.ball(brass, 0, 1.19, -2.492, 0.084, 0.131, 0.141)
  k.plates(0.375, 0.549, -L - 0.123, L + 0.071)
}
export function undercliffClassics(k) {
  if (k.type === 'marlin') marlin(k)
  else if (k.type === 'dixon') dixon(k)
  else if (k.type === 'ambassador') ambassador(k)
  else wellington(k)
}
