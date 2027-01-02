import { coachPanels, grille, exhaust } from './coachPanels.js'
import { cabin, moulding, surface } from './bodywork.js'
import { doors, crease, bonnet, blades, floor } from './undercliffTrim.js'

function martlet(k) {
  const { c, black, chrome, graphite, tail, part, panel, L, w, plates, sides } = k
  coachPanels(
    k,
    [
      [-L, 0.781, 0.231, 0.638],
      [-1.924, 0.884, 0.179, 0.747, 0.028],
      [-1.641, 0.896, 0.156, 0.794, 0.079],
      [-1.25, w, 0.146, 0.852, 0.045],
      [-0.761, 0.884, 0.145, 0.893, 0.02],
      [0.211, 0.875, 0.144, 0.908],
      [0.832, 0.89, 0.143, 0.918, 0.026],
      [1.266, w, 0.155, 0.913, 0.041],
      [1.937, 0.889, 0.179, 0.94],
      [L, 0.831, 0.233, 0.946],
    ],
    true,
  )
  cabin(k, {
    belt: 0.918,
    start: -1.016,
    front: -0.41,
    rear: 1.214,
    end: 1.926,
    base: 0.809,
    top: 0.696,
    centre: 0.554,
    wide: 0.104,
    thick: 0.032,
    edge: black,
    post: black,
    roof: black,
    doors: 0,
  })
  doors(
    k,
    0.861,
    0.274,
    [
      [-0.731, -0.81],
      [0.569, 0.49],
    ],
    c,
  )
  crease(k, graphite, [0.313, -0.811], [0.319, 0.816], 0.023)
  floor(k, 0.148, 1.633, 1.493)
  part(black, 0, 0.341, -L, 0.931, 0.31, 0.058)
  grille(k, 0, 0.326, -L - 0.024, 0.873, 0.231, 5)
  blades(k, 0.59, 0.606, -L + 0.008, 0.422, 0.157, 3)
  part(black, 0, 0.834, L, 0.906, 0.053, 0.056)
  part(tail, 0, 0.843, L + 0.031, 0.928, 0.021, 0.021)
  part(black, 0, 1.423, 1.334, 1.451, 0.071, 0.321).rotation.x = -0.074
  part(tail, 0, 1.423, 1.494, 0.514, 0.029, 0.024)
  k.sign('RS', '#150d22', '#f3454c', 0.389, 0.786, L + 0.034, 0.108, 0.054)
  for (const s of sides) {
    part(black, 0.66 * s, 0.34, -L, 0.321, 0.254, 0.061).rotation.z = s * 0.199
    for (let j = -1; j <= 1; j++)
      panel(graphite, s * (0.66 + 0.064 * j), 0.344, -L - 0.038, 0.027, 0.187, 0.021).rotation.z = s * 0.199
    part(black, s * 0.603, 0.81, L, 0.411, 0.183, 0.064)
    for (let j = 0; j < 3; j++)
      part(tail, s * (0.497 + 0.103 * j), 0.804, L + 0.039, 0.069, 0.129 - 0.012 * j, 0.019).rotation.z =
        -0.231 * s
    exhaust(k, 0.524 * s, 0.272, L + 0.031, 0.123)
    exhaust(k, 0.676 * s, 0.272, L + 0.031, 0.123)
  }
  plates(0.45, 0.565, -L - 0.071, L + 0.021)
}

function crane(k) {
  const { c, black, glass, chrome, tail, part, panel, graphite, L, w, plates, sides } = k
  coachPanels(k, [
    [-L, 0.852, 0.189, 0.683],
    [-2.313, 0.929, 0.167, 0.744, 0.025],
    [-2.011, 0.979, 0.147, 0.778, 0.066],
    [-1.428, w, 0.131, 0.858, 0.076],
    [-1.053, 0.969, 0.129, 0.887, 0.058],
    [-0.396, 0.957, 0.119, 0.913, 0.014],
    [0.583, 0.953, 0.127, 0.924, 0.013],
    [1.431, w, 0.129, 0.945, 0.042],
    [2.244, 0.959, 0.176, 0.957, 0.019],
    [L, 0.877, 0.243, 0.929],
  ])
  const roof = cabin(k, {
    belt: 0.926,
    start: -1.038,
    front: -0.309,
    rear: 1.511,
    end: 2.339,
    base: 0.87,
    top: 0.709,
    centre: 0.458,
    wide: 0.179,
    thick: 0.029,
    edge: chrome,
    post: graphite,
    rack: true,
    doors: 0,
  })
  surface(k, glass, 18, 19, (u, t) => roof.topPanel(0.122 + 0.756 * u, 0.063 + 0.673 * t, 0.009), true)
  doors(
    k,
    0.894,
    0.234,
    [
      [-0.794, -0.956],
      [0.586, 0.511],
    ],
    chrome,
  )
  crease(k, chrome, [0.791, -0.947], [0.803, 0.943], 0.008)
  bonnet(k, chrome, [0.393, -2.353, 0.012], [0.536, -1.148, 0.019])
  floor(k, 0.151, 1.79, 1.767)
  grille(k, 0, 0.543, -L, 0.981, 0.309, 17, true, chrome)
  blades(k, 0.694, 0.638, -L, 0.386, 0.168, 2)
  blades(k, 0.552, 0.784, L, 0.618, 0.047, 5)
  part(chrome, 0, 0.787, L + 0.034, 0.502, 0.035, 0.026)
  part(black, 0, 1.364, 1.641, 1.51, 0.057, 0.296).rotation.x = 0.11
  part(tail, 0, 1.355, 1.785, 0.531, 0.017, 0.02)
  panel(black, 0, 0.966, 2.321, 0.731, 0.019, 0.027).rotation.z = 0.086
  for (const s of sides) {
    part(black, 0.693 * s, 0.352, -L, 0.356, 0.253, 0.073)
    for (let j = -1; j < 2; j++)
      panel(graphite, 0.693 * s, 0.343 + 0.059 * j, -L - 0.041, 0.306, 0.018, 0.031)
    part(black, 0.687 * s, 0.31, L, 0.344, 0.173, 0.078)
    part(chrome, 0.687 * s, 0.302, L + 0.043, 0.261, 0.089, 0.027)
    part(black, 0.687 * s, 0.306, L + 0.064, 0.222, 0.068, 0.018)
    part(tail, 0.757 * s, 0.463, L + 0.004, 0.195, 0.023, 0.042)
  }
  plates(0.294, 0.547, -L - 0.049, L + 0.018)
}

// Low coupe with an inset quad exhaust, a boot lip and twin air scoops.
function hound(k) {
  const { c, black, glass, chrome, tail, graphite, L, w, sides, part, panel, plates, light } = k
  coachPanels(
    k,
    [
      [-L, 0.887, 0.222, 0.729],
      [-2.164, 0.951, 0.157, 0.803],
      [-1.881, 0.981, 0.147, 0.832, 0.042],
      [-1.341, w, 0.151, 0.856, 0.067],
      [-0.716, 0.958, 0.152, 0.921, 0.033],
      [0.481, 0.942, 0.162, 0.939, 0.046],
      [1.313, w, 0.178, 0.957, 0.081],
      [1.799, 0.978, 0.208, 0.974, 0.029],
      [2.151, 0.961, 0.243, 0.968],
      [L, 0.947, 0.279, 0.944],
    ],
    true,
  )
  cabin(k, {
    belt: 0.943,
    start: -1.067,
    front: -0.376,
    rear: 0.586,
    end: 1.707,
    base: 0.862,
    top: 0.699,
    centre: 0.588,
    wide: 0.217,
    thick: 0.026,
    post: black,
    roof: c,
    doors: 0,
  })
  doors(
    k,
    0.885,
    0.259,
    [
      [-0.765, -0.855],
      [0.663, 0.592],
    ],
    black,
  )
  crease(k, graphite, [0.233, -0.888], [0.241, 0.877], 0.029)
  floor(k, 0.164, 1.898, 1.758, 0.321)
  part(black, 0, 0.606, -L, 1.753, 0.223, 0.066)
  part(k.playable ? k.grille : graphite, 0, 0.607, -L - 0.029, 0.726, 0.204, 0.028)
  grille(k, 0, 0.351, -L, 1.21, 0.177, 3)
  part(black, 0, 0.746, L, 1.818, 0.295, 0.068)
  part(black, 0, 1.004, 2.133, 1.883, 0.077, 0.191).rotation.x = -0.095
  for (const s of sides) {
    part(black, s * 0.261, 0.871, -1.626, 0.382, 0.14, 0.449).rotation.x = -0.079
    part(c, s * 0.26, 0.947, -1.635, 0.388, 0.068, 0.473).rotation.x = 0.104
    for (let j = 0; j < 3; j++) {
      const x = s * (0.394 + 0.178 * j)
      part(tail, x, 0.756, L + 0.036, 0.106, 0.184, 0.029).rotation.z = -0.207 * s
      panel(light, x, 0.671, L + 0.051, 0.082, 0.017, 0.016)
    }
    for (let j = 0; j < 2; j++) {
      const x = s * (0.515 + 0.213 * j)
      k.lamps(-1, x, 0.599, -L - 0.035, 0.186, light, graphite)
      exhaust(k, x, 0.351, L + 0.038, 0.144)
    }
    part(black, s * 0.759, 0.397, -L, 0.23, 0.143, 0.052)
    part(light, s * 0.761, 0.402, -L - 0.029, 0.175, 0.036, 0.016)
  }
  k.sign('450', '#101118', '#e2e6eb', 0, 0.736, L + 0.038, 0.251, 0.081)
  plates(0.342, 0.518, -L - 0.043, L + 0.017)
}

function giro(k) {
  const { c, black, graphite, ivory, glass, tail, light, L, w, sides, part, panel, plates } = k
  coachPanels(k, [
    [-L, 0.579, 0.241, 0.643],
    [-1.529, 0.696, 0.194, 0.729, 0.016],
    [-1.367, 0.786, 0.166, 0.813, 0.037],
    [-1.028, w, 0.164, 0.887, 0.049],
    [-0.73, 0.776, 0.154, 0.94, 0.031],
    [0.173, 0.757, 0.157, 0.924, 0.007],
    [1.012, w, 0.157, 0.911, 0.041],
    [1.411, 0.769, 0.187, 0.924, 0.023],
    [L, 0.66, 0.228, 0.881],
  ])
  const roof = cabin(k, {
    belt: 0.924,
    start: -1.176,
    front: -0.617,
    rear: 0.814,
    end: 1.536,
    base: 0.723,
    top: 0.579,
    roof: ivory,
    edge: graphite,
    post: black,
    curve: 0.105,
    cap: 0.079,
    lip: 0.132,
    centre: 0.62,
    wide: 0.235,
    thick: 0.03,
    doors: 0,
    noMirrors: true,
  })
  doors(
    k,
    0.863,
    0.267,
    [
      [-0.687, -0.591],
      [0.448, 0.504],
    ],
    ivory,
  )
  k.mirrors(0.846, 1.023, -0.729, ivory)
  for (const s of sides) {
    const x = s * 0.464
    k.lamps(-1, x, 0.669, -L + 0.021, 0.264, light, black)
    k.tube(ivory, x, 0.666, -L - 0.048, 0.132)
    k.lamps(1, x, 0.703, L - 0.014, 0.222, tail, black)
    k.tube(tail, x, 0.704, L + 0.044, 0.116)
    for (let j = -1; j <= 1; j++)
      panel(graphite, 0.467 * s, 0.314 + j * 0.043, -L - 0.012, 0.151, 0.014, 0.037)
    part(black, s * 0.754, 0.258, 0, 0.084, 0.1, 1.254)
    // Narrow rear-quarter side glass framed by the two-tone C-pillar.
    moulding(k, ivory, 0.041, (t) => roof.flank(s, 0.805 + 0.122 * t, t))
    part(black, 0.479 * s, 0.337, L - 0.03, 0.172, 0.052, 0.101)
  }
  part(black, 0, 0.679, -L, 0.758, 0.07, 0.055)
  part(light, 0, 0.68, -L - 0.026, 0.763, 0.021, 0.021)
  part(ivory, 0, 0.257, -L + 0.021, 0.598, 0.046, 0.094)
  part(black, 0, 0.247, L - 0.043, 1.164, 0.089, 0.173)
  part(black, 0, 1.538, 0.988, 1.109, 0.061, 0.181)
  part(tail, 0, 1.534, 1.074, 0.373, 0.021, 0.013)
  plates(0.401, 0.469)
}
export function undercliffStreet(k) {
  if (k.type === 'martlet') martlet(k)
  else if (k.type === 'crane') crane(k)
  else if (k.type === 'hound') hound(k)
  else giro(k)
}
