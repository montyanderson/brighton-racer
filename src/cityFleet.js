import * as T from 'three'
import { coachPanels, flankPoint, paintLine, grille, exhaust } from './coachPanels.js'
import { cabin, moulding, surface } from './bodywork.js'

const turquoise = new T.MeshStandardMaterial({ color: 0x019b94, roughness: 0.24, metalness: 0.26 })
const mix = (a, b, t) => a + (b - a) * t

// Follow each door cut from the window down to the sill, including the
// return over the rear wheel. Handles have their own recessed cups.
function shuts(k, s, posts, top, bottom = 0.264, trim = k.chrome) {
  const { playable, part, black } = k
  if (!playable) return
  const point = (y, z) => flankPoint(k, s, y, z, 0.008)
  for (let i = 0; i < posts.length; i++) {
    const v = posts[i],
      last = i === posts.length - 1
    const z = v + (last ? -0.329 : 0.087)
    moulding(
      k,
      black,
      0.005,
      (t) => point(mix(bottom, top, t), mix(z, v, t) + 0.026 * Math.sin(Math.PI * t)),
      17,
    )
    if (i > 0) {
      const pos = point(top - 0.131, v - 0.173)
      part(black, ...pos, 0.04, 0.053, 0.211)
      part(trim, pos[0] + s * 0.024, pos[1] + 0.009, pos[2], 0.039, 0.043, 0.174)
    }
  }
  moulding(k, black, 0.006, (t) => point(bottom, mix(posts[0] + 0.086, posts.at(-1) - 0.33, t)), 20)
}

function swift(k) {
  const { L, w, c, light, black, tail, chrome, graphite, sides, part, panel } = k
  const rows = [
    [-L, 0.694, 0.246, 0.671],
    [-1.747, 0.83, 0.176, 0.739],
    [-1.45, w, 0.152, 0.837, 0.049],
    [-1.107, 0.87, 0.148, 0.915],
    [-0.703, 0.842, 0.145, 0.953],
    [0.247, 0.83, 0.143, 0.961],
    [0.796, 0.857, 0.154, 1.017],
    [1.322, w, 0.156, 1.032],
    [1.663, 0.846, 0.194, 1.035],
    [L, 0.719, 0.238, 0.961],
  ]
  coachPanels(k, rows)
  const roof = cabin(k, {
    belt: 0.967,
    start: -1.163,
    front: -0.436,
    rear: 1.177,
    end: 1.706,
    top: 0.661,
    base: 0.775,
    roof: graphite,
    edge: black,
    curve: 0.083,
    cap: 0.059,
    wide: 0.163,
    post: graphite,
    centre: 0.482,
    thick: 0.042,
    doors: 0,
  })
  part(black, 0, 0.632, -L - 0.022, 1.369, 0.179, 0.059)
  for (const s of sides) {
    shuts(k, s, [-0.798, 0.262, 1.321], 0.932, 0.267)
    k.lamps(-1, s * 0.503, 0.632, -L - 0.056, 0.249, light, graphite)
    k.tube(light, s * 0.503, 0.632, -L - 0.124, 0.102)
    panel(k.orange, s * 0.684, 0.646, -L - 0.034, 0.046, 0.082, 0.036)
    part(black, s * 0.576, 0.348, -L + 0.011, 0.123, 0.159, 0.09).rotation.y = -s * 0.228
    part(chrome, s * 0.576, 0.352, -L - 0.039, 0.046, 0.108, 0.033)
    part(tail, s * 0.519, 0.834, L + 0.021, 0.357, 0.155, 0.059)
    panel(light, s * 0.585, 0.824, L + 0.053, 0.153, 0.026, 0.026)
    moulding(k, chrome, 0.018, (t) => flankPoint(k, s, 0.857 + 0.119 * t, -1.209 + 2.883 * t, 0.019), 37)
    moulding(k, graphite, 0.049, (t) => flankPoint(k, s, 0.172, -0.889 + 1.778 * t, 0.021), 12)
    moulding(k, c, 0.023, (t) => roof.flank(s, 0.776 + 0.192 * t, t))
    part(tail, s * 0.625, 0.438, L - 0.019, 0.104, 0.055, 0.093)
  }
  k.disc(chrome, 0, 0.635, -L - 0.083, 0.107)
  k.disc(k.aqua, 0, 0.635, -L - 0.096, 0.076)
  part(black, 0, 0.841, L, 0.89, 0.117, 0.049)
  k.sign('S W I F T', '#20202b', '#e9ecf6', 0, 0.841, L + 0.031, 0.459, 0.103)
  grille(k, 0, 0.318, -L - 0.034, 0.841, 0.129, 4)
  part(black, 0, 0.327, L - 0.036, 1.432, 0.209, 0.159)
  part(graphite, 0, 1.503, 1.226, 1.387, 0.066, 0.258)
  part(tail, 0, 1.509, 1.357, 0.641, 0.032, 0.019)
  k.plates(0.468, 0.586, -L - 0.021, L + 0.031)
}

// Local hackney carriage livery. Keep both panels independent from the
// body colour so the turquoise survives the traffic and garage palettes.
function rank(k) {
  const { L, w, black, chrome, light, tail, orange, part, panel, sides, sign } = k
  const rows = [
    [-L, 0.648, 0.216, 0.705],
    [-2.266, 0.827, 0.18, 0.763, 0.022],
    [-1.935, 0.904, 0.169, 0.823, 0.063],
    [-1.462, w, 0.166, 0.921, 0.017],
    [-1.192, 0.905, 0.154, 0.972],
    [-0.322, 0.892, 0.158, 0.978],
    [0.736, 0.899, 0.159, 1.002],
    [1.401, w, 0.163, 1.018],
    [1.961, 0.889, 0.174, 1.041],
    [2.268, 0.826, 0.22, 1.041],
    [L, 0.756, 0.26, 1.034],
  ]
  coachPanels(k, rows, true)
  const windows = cabin(k, {
    belt: 0.994,
    base: 0.833,
    start: -1.334,
    front: -0.492,
    rear: 1.507,
    end: 2.27,
    top: 0.686,
    edge: chrome,
    centre: 0.435,
    wide: 0.146,
    thick: 0.041,
    doors: 0,
  })
  surface(
    k,
    turquoise,
    20,
    29,
    (u, t) => {
      const p = paintLine(rows, (2 * u - 1) * (0.596 + 0.072 * t), -L + 1.069 * t)
      p[1] += 0.004
      return p
    },
    true,
  )
  part(turquoise, 0, 0.794, L, 0.991, 0.495, 0.037)
  panel(turquoise, 0, 0.672, -L, 0.946, 0.13, 0.041)
  panel(chrome, 0, 0.842, L + 0.038, 0.921, 0.05, 0.031)
  k.disc(chrome, 0, 0.931, L + 0.036, 0.104)
  k.disc(black, 0, 0.93, L + 0.052, 0.066)
  grille(k, 0, 0.423, -L - 0.033, 1.224, 0.337, 8, false, black)
  moulding(k, chrome, 0.019, (t) => [(2 * t - 1) * 0.638, 0.626 + 0.053 * (2 * t - 1) ** 2, -L - 0.046])
  k.disc(chrome, 0, 0.635, -L - 0.069, 0.134)
  k.disc(turquoise, 0, 0.638, -L - 0.088, 0.094)
  for (const s of sides) {
    moulding(k, black, 0.026, (t) => windows.flank(s, 0.746 + 0.074 * t, t))
    shuts(k, s, [-0.915, 0.231, 1.409], 0.979, 0.291)
    moulding(k, black, 0.017, (t) => flankPoint(k, s, 0.228, -0.991 + 1.98 * t, 0.026), 11)
    moulding(k, chrome, 0.015, (t) => flankPoint(k, s, 0.775 + 0.148 * t, -1.857 + 4.023 * t, 0.012), 45)
    const led = (u, t) => [
      s * (0.428 + 0.391 * u),
      0.59 + 0.113 * u + 0.123 * t,
      -L - 0.043 + 0.157 * u ** 3 + 0.014 * t,
    ]
    surface(k, black, 14, 4, led, s > 0)
    for (const r of [0.106, 0.856]) moulding(k, light, 0.013, (u) => led(u, r), 15)
    for (const u of [0.352, 0.533])
      k.lamps(-1, s * (0.428 + 0.392 * u), 0.653 + 0.113 * u, -L - 0.017 + 0.154 * u ** 3, 0.076, light)
    part(orange, s * 0.758, 0.674, -L + 0.001, 0.05, 0.039, 0.074)
    part(black, s * 0.729, 0.399, -L + 0.061, 0.112, 0.23, 0.137).rotation.z = s * 0.288
    part(tail, s * 0.603, 0.871, L + 0.016, 0.411, 0.116, 0.063).rotation.y = s * 0.052
    part(tail, s * 0.734, 0.814, L - 0.011, 0.124, 0.225, 0.063).rotation.y = s * 0.141
    panel(light, s * 0.578, 0.886, L + 0.044, 0.207, 0.034, 0.025)
    part(tail, s * 0.678, 0.395, L - 0.014, 0.211, 0.042, 0.083)
    part(turquoise, s * 0.901, 0.641, -0.333, 0.028, 0.207, 0.56)
    sign('HACKNEY', '#008c85', '#ffffff', s * 0.923, 0.659, -0.333, 0.519, 0.131, (s * Math.PI) / 2)
  }
  part(black, 0, 0.334, L - 0.047, 1.55, 0.134, 0.17)
  part(tail, 0, 1.566, 1.636, 0.438, 0.041, 0.063)
  part(black, 0, 1.581, 1.514, 1.357, 0.06, 0.248)
  part(black, 0, 1.634, 0.153, 0.811, 0.052, 0.325)
  part(k.ivory, 0, 1.716, 0.153, 0.76, 0.154, 0.267)
  for (const s of sides)
    sign(
      s < 0 ? 'TAXI' : 'BRIGHTON',
      s < 0 ? '#ffde67' : '#f9f6e9',
      '#132332',
      0,
      1.718,
      0.153 + s * 0.136,
      0.631,
      0.137,
      s < 0 ? Math.PI : 0,
    )
  k.plates(0.449, 0.719, -L - 0.092, L + 0.044)
}

function brunswick(k) {
  const { w, L, light, black, tail, chrome, graphite, part, panel, sides } = k
  const rows = [
    [-L, 0.768, 0.148, 0.711],
    [-2.431, 0.91, 0.127, 0.786, 0.023],
    [-2.129, 0.995, 0.127, 0.847, 0.078],
    [-1.534, w, 0.114, 0.915, 0.037],
    [-1.123, 0.988, 0.114, 0.942],
    [-0.473, 0.958, 0.118, 0.948],
    [0.639, 0.955, 0.118, 0.974],
    [1.535, w, 0.124, 0.982, 0.046],
    [1.991, 0.996, 0.147, 0.971, 0.046],
    [2.406, 0.941, 0.167, 0.989],
    [L, 0.859, 0.184, 0.976],
  ]
  coachPanels(k, rows, true)
  const roof = cabin(k, {
    belt: 0.963,
    base: 0.883,
    start: -1.337,
    front: -0.482,
    rear: 1.853,
    end: 2.429,
    top: 0.732,
    centre: 0.408,
    edge: chrome,
    rack: true,
    wide: 0.099,
    thick: 0.037,
    doors: 0,
  })
  part(black, 0, 0.447, -L - 0.052, 1.021, 0.506, 0.1)
  grille(k, 0, 0.454, -L - 0.104, 0.969, 0.459, 19, true, graphite)
  panel(chrome, 0, 0.735, -L - 0.042, 1.008, 0.032, 0.048)
  part(graphite, 0, 0.172, -L + 0.073, 1.917, 0.088, 0.326)
  for (const s of sides) {
    shuts(k, s, [-0.944, 0.221, 1.471], 0.948, 0.211)
    moulding(k, black, 0.033, (t) => roof.flank(s, 0.788, t))
    moulding(k, black, 0.057, (t) => flankPoint(k, s, 0.155, -1.024 + 2.044 * t, 0.031))
    moulding(k, chrome, 0.009, (t) => flankPoint(k, s, 0.842 + 0.033 * t, -2.161 + 4.403 * t, 0.013), 48)
    part(black, s * 0.716, 0.37, -L - 0.012, 0.341, 0.261, 0.109).rotation.y = -s * 0.249
    for (let i = 0; i < 3; i++)
      panel(graphite, s * 0.713, 0.301 + i * 0.077, -L - 0.064, 0.324, 0.019, 0.052).rotation.y = -s * 0.249
    const beam = (u, t) => [
      s * (0.444 + 0.437 * u),
      0.541 + 0.106 * u + 0.146 * t,
      -L - 0.073 + 0.146 * u ** 4 + 0.012 * t,
    ]
    surface(k, black, 17, 5, beam, s > 0)
    for (let j = 0; j < 5; j++) {
      const p = beam(0.179 + 0.129 * j, 0.5)
      panel(light, p[0], p[1], p[2] - 0.018, 0.037, 0.074, 0.051).rotation.z = s * 0.273
    }
    moulding(k, light, 0.017, (t) => beam(t, 0.936))
    moulding(k, tail, 0.041, (t) => [s * (0.053 + 0.854 * t), 0.822 + 0.039 * t, L + 0.034 - 0.054 * t ** 5])
    for (let j = 0; j < 5; j++)
      panel(tail, s * (0.467 + 0.068 * j), 0.789, L + 0.026, 0.032, 0.095, 0.041).rotation.z = s * 0.606
    part(black, s * 0.733, 0.317, L - 0.051, 0.393, 0.14, 0.138)
    for (const j of [-0.078, 0.078]) exhaust(k, s * (0.719 + j), 0.245, L - 0.012, 0.126)
  }
  part(black, 0, 0.209, L - 0.051, 1.77, 0.171, 0.181)
  part(graphite, 0, 1.491, 1.871, 1.509, 0.08, 0.324).rotation.x = -0.107
  part(tail, 0, 1.484, 2.038, 0.641, 0.025, 0.027)
  part(k.coral, 0.243, 0.571, -L - 0.153, 0.158, 0.061, 0.027)
  k.sign('RS', '#b82d38', '#ffffff', 0.243, 0.572, -L - 0.174, 0.114, 0.054, Math.PI)
  k.plates(0.405, 0.567, -L - 0.163, L + 0.021)
}

export function cityFleet(k) {
  if (k.type === 'swift') swift(k)
  else if (k.type === 'rank') rank(k)
  else if (k.type === 'brunswick') brunswick(k)
  else if (k.type === 'roam') roam(k)
  else if (k.type === 'ridge') ridge(k)
  else if (k.type === 'spice' || k.type === 'parcel') van(k, k.type === 'spice')
}

// Full-size boot-mounted spare. Omit the moulded tread blocks on traffic.
function spare(k, x, y, z, r, cover = k.black) {
  const { playable, disc, black, chrome, panel } = k
  disc(black, x, y, z, r * 1.89, 0.196)
  disc(cover, x, y, z + 0.081, r * 1.751, 0.089)
  disc(black, x, y, z + 0.116, r * 1.34, 0.054)
  disc(chrome, x, y, z + 0.147, r * 0.322, 0.05)
  for (let i = 0; i < 5; i++) {
    const a = (2 * Math.PI * i) / 5
    panel(
      cover,
      x + r * 0.307 * Math.sin(a),
      y + r * 0.307 * Math.cos(a),
      z + 0.151,
      0.079,
      r * 0.621,
      0.017,
    ).rotation.z = -a
  }
  if (playable)
    for (let i = 0; i < 37; i++) {
      const a = (2 * Math.PI * i) / 37
      panel(
        black,
        x + r * 0.937 * Math.sin(a),
        y + r * 0.937 * Math.cos(a),
        z,
        0.047,
        0.038,
        0.204,
      ).rotation.z = -a
    }
}

function roam(k) {
  const { L, w, c, chrome, tail, orange, graphite, black, part, panel, lamps, sides, playable } = k
  const rows = [
    [-L, 0.824, 0.348, 0.978],
    [-1.819, 0.897, 0.336, 1.141],
    [-1.327, w, 0.312, 1.218],
    [-0.683, 0.918, 0.309, 1.239],
    [0.624, 0.921, 0.304, 1.24],
    [1.226, w, 0.336, 1.24],
    [1.652, 0.89, 0.369, 1.231],
    [1.711, 0.847, 0.428, 1.217],
  ]
  // Keep the rear-mounted spare inside the overall collision envelope.
  coachPanels(k, rows, true)
  const roof = cabin(k, {
    belt: 1.239,
    start: -0.699,
    front: -0.411,
    rear: 1.536,
    end: 1.713,
    top: 0.739,
    base: 0.823,
    centre: 0.559,
    thick: 0.037,
    wide: 0.139,
    screen: 0.069,
    lip: 0.043,
    curve: 0.029,
    cap: 0.086,
    post: c,
    roof: graphite,
    doors: 0,
    rack: true,
  })
  for (const s of sides) {
    shuts(k, s, [-0.558, 0.627], 1.214, 0.46, black)
    moulding(k, graphite, 0.018, (u) => roof.flank(s, u, 0.071))
    panel(black, s * 0.947, 0.632, -0.51, 0.057, 0.065, 0.15)
    panel(black, s * 0.947, 1.038, -0.51, 0.057, 0.065, 0.15)
    part(black, s * 0.912, 0.348, 0, 0.117, 0.136, 1.553)
    panel(chrome, s * 0.981, 0.371, 0, 0.019, 0.038, 1.33)
    moulding(k, graphite, 0.035, (t) => roof.topPanel(0.5 + 0.5 * s, t))
    for (const axle of [-1.163, 1.163]) {
      moulding(
        k,
        graphite,
        0.073,
        (t) => [s * (w - 0.023), 0.38 + 0.506 * Math.sin(Math.PI * t), axle + 0.528 * Math.cos(Math.PI * t)],
        26,
      )
    }
    part(black, s * 0.677, 0.873, -L + 0.027, 0.395, 0.363, 0.158)
    lamps(-1, s * 0.609, 0.893, -L - 0.083, 0.264, k.light, chrome)
    lamps(-1, s * 0.802, 1.003, -L - 0.064, 0.087, orange, black)
    part(black, s * 0.769, 0.786, 1.702, 0.228, 0.587, 0.131)
    for (let j = 0; j < 3; j++)
      lamps(1, s * 0.765, 0.607 + j * 0.181, 1.787, 0.147, [k.light, tail, orange][j])
    part(graphite, s * 0.774, 0.435, 1.659, 0.34, 0.216, 0.351)
    part(black, s * 0.763, 0.464, -L, 0.36, 0.232, 0.2)
    part(c, s * 0.43, 1.227, -1.334, 0.103, 0.042, 0.939).rotation.x = -0.083
    if (playable) {
      for (let j = 0; j < 5; j++) panel(black, s * 0.932, 1.019, -0.94 + j * 0.061, 0.031, 0.143, 0.027)
    }
  }
  grille(k, 0, 0.866, -L - 0.039, 0.94, 0.372, 7, true, graphite)
  k.bumper(graphite, 0.517, -L, 1.789, 0.217)
  k.bumper(black, 0.44, 1.734, 1.791, 0.257)
  part(black, 0.46, 0.895, 1.727, 0.194, 0.047, 0.055)
  spare(k, -0.142, 1.008, 1.841, 0.433, graphite)
  k.plates(0.517, 0.473, -L - 0.128, 1.881)
}

function ridge(k) {
  const { L, w, chrome, black, light, orange, tail, graphite, part, panel, sides, playable } = k
  const rows = [
    [-L, 0.927, 0.371, 1.129],
    [-2.631, 1.019, 0.293, 1.198],
    [-2.341, 1.073, 0.291, 1.221, 0.074],
    [-1.718, w, 0.289, 1.233, 0.054],
    [-1.263, 1.064, 0.284, 1.259],
    [-0.18, 1.041, 0.286, 1.244],
    [0.968, 1.041, 0.288, 1.268],
    [1.714, w, 0.288, 1.268],
    [2.531, 1.066, 0.343, 1.277],
    [L, 1.016, 0.369, 1.246],
  ]
  coachPanels(k, rows, true, { front: 1.149, rear: 2.651, floor: 0.869 })
  cabin(k, {
    belt: 1.261,
    start: -1.329,
    front: -0.739,
    rear: 0.897,
    end: 1.101,
    top: 0.823,
    base: 0.961,
    centre: 0.552,
    thick: 0.047,
    wide: 0.129,
    curve: 0.054,
    screen: 0.092,
    doors: 0,
  })
  panel(black, 0, 0.86, 1.893, 1.313, 0.086, 1.463)
  for (let j = -7; j <= 7; j++) panel(graphite, j * 0.081, 0.913, 1.913, 0.038, 0.029, 1.424)
  for (const z of [1.182, 2.613]) panel(black, 0, 1.049, z, 1.664, 0.363, 0.058)
  for (const s of sides) {
    shuts(k, s, [-1.009, 0.031, 1.019], 1.22, 0.368, black)
    part(black, s * 1.034, 0.293, -0.026, 0.194, 0.109, 2.407)
    panel(k.steel, s * 1.118, 0.331, -0.071, 0.047, 0.04, 2.092)
    panel(black, s * 0.771, 1.064, 1.899, 0.214, 0.403, 1.51).rotation.z = -s * 0.317
    part(black, s * 0.923, 1.264, 1.923, 0.209, 0.062, 1.591)
    for (const j of [-1.66, 1.66]) {
      const brow = (t) => [s * 1.072, 0.42 + 0.586 * Math.sin(Math.PI * t), j + 0.581 * Math.cos(Math.PI * t)]
      moulding(k, graphite, 0.066, brow, 28)
      if (playable)
        for (let v = 1; v < 8; v++) {
          const [, y, z] = brow(v / 8)
          k.ball(k.steel, s * 1.134, y, z, 0.023, 0.032, 0.032)
        }
    }
    part(black, s * 0.782, 0.864, -L - 0.018, 0.384, 0.441, 0.092)
    for (const j of [-1, 1]) part(light, s * 0.81, 0.858 + j * 0.167, -L - 0.074, 0.318, 0.056, 0.045)
    part(light, s * 0.952, 0.849, -L - 0.063, 0.052, 0.329, 0.044)
    part(orange, s * 0.679, 0.866, -L - 0.063, 0.128, 0.061, 0.042)
    k.lamps(-1, s * 0.851, 0.844, -L - 0.064, 0.144, light, chrome)
    part(black, s * 0.787, 0.435, -L - 0.041, 0.386, 0.139, 0.214)
    part(light, s * 0.789, 0.455, -L - 0.151, 0.212, 0.061, 0.026)
    part(tail, s * 0.899, 0.936, L, 0.209, 0.576, 0.138)
    panel(orange, s * 0.899, 0.865, L + 0.071, 0.166, 0.071, 0.019)
    panel(light, s * 0.899, 0.766, L + 0.069, 0.166, 0.079, 0.021)
    part(black, s * 0.819, 0.518, L + 0.038, 0.413, 0.149, 0.16)
    exhaust(k, s * 0.89, 0.336, L, 0.119)
    for (let j = 0; j < 4; j++)
      panel(black, s * 0.411, 1.266, -1.871 + j * 0.067, 0.245, 0.034, 0.047).rotation.x = 0.132
  }
  grille(k, 0, 0.841, -L - 0.053, 1.224, 0.583, 5, false, graphite)
  k.sign('R I D G E', '#24282b', '#bbbbbc', 0, 0.846, -L - 0.102, 0.953, 0.185, Math.PI)
  part(graphite, 0, 0.388, -L - 0.007, 1.998, 0.221, 0.183)
  part(graphite, 0, 0.491, L + 0.012, 2.071, 0.19, 0.178)
  part(black, 0, 1.186, L, 0.29, 0.085, 0.068)
  part(black, 0, 0.834, L, 0.199, 0.093, 0.04)
  k.sign('V8', '#19191f', '#e5e1df', 0, 0.842, L + 0.022, 0.168, 0.094)
  part(k.c, 0, 1.254, -1.978, 0.612, 0.099, 0.912).rotation.x = -0.035
  part(black, 0, 1.267, -2.408, 0.531, 0.064, 0.127)
  k.plates(0.406, 0.465, -L - 0.121, L + 0.13)
}

function van(k, food) {
  const {
    L,
    w,
    h,
    c,
    black,
    tail,
    chrome,
    light,
    orange,
    graphite,
    glass,
    ivory,
    gold,
    part,
    panel,
    sides,
    sign,
    stick,
    skin,
    playable,
  } = k
  const deck = food ? 1.141 : 1.171
  const front = food ? -1.909 : -1.777
  const cap = food ? -1.411 : -0.981
  const frame = food ? ivory : c
  const body = food ? w - 0.053 : w - 0.024
  const upright = food ? -0.419 : -0.221
  const roof = food ? h - 0.196 : h - 0.094
  const rows = food
    ? [
        [-L, 0.741, 0.287, 0.987],
        [-2.373, 0.909, 0.207, 1.06],
        [-1.899, 0.964, 0.204, deck],
        [-1.172, w, 0.174, deck],
        [-0.241, 0.97, 0.172, deck],
        [1.451, w, 0.176, deck],
        [2.311, 0.949, 0.206, deck],
        [L, 0.844, 0.237, deck],
      ]
    : [
        [-L, 0.763, 0.226, 0.863],
        [-2.472, 0.941, 0.189, 1.018],
        [-2.13, 0.99, 0.186, 1.098],
        [-1.623, w, 0.156, deck],
        [-0.389, w - 0.017, 0.161, deck],
        [1.591, w, 0.167, deck],
        [2.453, 1.009, 0.185, deck],
        [L, 0.904, 0.228, deck],
      ]
  coachPanels(k, rows, true)
  const screen = (u, t) => {
    const v = 2 * u - 1
    return [
      v * mix(body * 0.959, body * 0.858, t),
      mix(deck - 0.014, roof - 0.096, t) + 0.039 * t * (1 - v * v),
      mix(front + 0.157 * v * v, cap + 0.066 * v * v, t) - 0.126 * t * (1 - t),
    ]
  }
  surface(k, glass, 26, 11, screen, true)
  moulding(k, black, 0.027, (u) => screen(u, 0), 17)
  moulding(k, frame, 0.058, (u) => screen(u, 1), 17)
  const roofEdge = roof - 0.106
  const outline = [
    [0, 1],
    [0.764, 1],
    [0.918, 0.982],
    [0.977, 0.936],
    [0.994, 0.786],
    [1, 0.304],
    [1, 0],
    [0, 0],
  ]
  skin(
    frame,
    [
      [upright - 0.103, body - 0.017, deck - 0.044, roof - 0.018],
      [upright + 0.072, body, deck - 0.046, roof],
      [0.092, body, deck - 0.047, roof],
      [L - 0.228, body, deck - 0.043, roof],
      [L - 0.071, body - 0.019, deck - 0.042, roof - 0.016],
      [L - 0.017, body - 0.077, deck - 0.083, roof - 0.063],
    ],
    outline,
  )
  skin(frame, [
    [cap - 0.056, body * 0.816, roofEdge, roof - 0.036],
    [cap + 0.133, body * 0.936, roofEdge - 0.048, roof],
    [upright, body * 0.934, roofEdge - 0.039, roof + 0.004],
    [0.099, body * 0.918, roofEdge, roof - 0.042],
  ])
  for (const s of sides) {
    const side = (u, t) => {
      const p = screen(s < 0 ? 0 : 1, t)
      return [
        mix(p[0], s * body * (1 - 0.063 * t), u) + s * 0.019 * u * (1 - u),
        p[1],
        mix(p[2], upright, t * 0.026 + u * (1 - t * 0.026)),
      ]
    }
    surface(k, glass, 16, 9, side, s > 0)
    moulding(k, frame, 0.047, (t) => side(0, t), 12)
    moulding(k, frame, 0.064, (t) => side(1, t), 9)
    moulding(k, black, 0.019, (u) => side(u, 0), 13)
    moulding(k, frame, 0.061, (u) => side(u, 1), 11)
    moulding(k, black, 0.018, (t) => side(0.244 - 0.151 * t, t), 11)
    stick(black, screen(s < 0 ? 0.036 : 0.514, 0.044), screen(s < 0 ? 0.428 : 0.908, 0.117), 0.019)
    if (playable) {
      moulding(
        k,
        black,
        0.006,
        (t) => flankPoint(k, s, 0.287 + t * (deck - 0.302), upright - 0.057, 0.016),
        14,
      )
      moulding(k, black, 0.006, (t) => flankPoint(k, s, 0.279, mix(upright - 0.044, front + 0.299, t), 0.009))
      moulding(k, black, 0.006, (t) => flankPoint(k, s, 0.512 + 0.556 * t, front + 0.316 - 0.074 * t, 0.011))
    }
    part(black, s * w, deck - 0.177, upright - 0.196, 0.079, 0.069, 0.237)
    part(c, s * 0.885, 0.841, L - 0.067, 0.184, 0.571, 0.167)
    part(black, s * 0.916, 0.846, L + 0.019, 0.156, 0.548, 0.074)
    part(tail, s * 0.916, 0.846, L + 0.052, 0.12, 0.491, 0.049)
    panel(orange, s * 0.916, 0.831, L + 0.077, 0.111, 0.09, 0.026)
    panel(light, s * 0.916, 0.694, L + 0.077, 0.111, 0.079, 0.025)
    for (const y of [0.683, 1.862]) panel(graphite, s * 0.788, y, L + 0.033, 0.136, 0.076, 0.041)
    panel(black, s * 0.788, 1.159, L + 0.023, 0.013, 1.383, 0.013)
    if (food) {
      k.lamps(-1, s * 0.681, 0.796, -L + 0.007, 0.266, light, ivory)
      k.lamps(-1, s * 0.7, 0.569, -L + 0.005, 0.104, orange)
      moulding(k, ivory, 0.029, (t) => flankPoint(k, s, 1.071, -2.31 + 4.621 * t, 0.013), 27)
      part(black, s * 0.381, 1.57, L - 0.018, 0.671, 0.56, 0.099)
      part(glass, s * 0.381, 1.57, L + 0.023, 0.627, 0.517, 0.063)
      part(k.leather, s * (body + 0.011), 1.536, 0.942, 0.051, 0.691, 2.286)
      if (s < 0) {
        part(glass, s * (body + 0.042), 1.531, 0.942, 0.03, 0.618, 2.178)
        for (let i = -1; i <= 1; i++)
          panel(k.leather, s * (body + 0.086), 1.521, 0.943 + i * 0.566, 0.046, 0.641, 0.035)
        for (let i = -6; i <= 6; i++) {
          const z = 0.94 + i * 0.183
          panel(i % 2 ? orange : ivory, s * (body + 0.102), 1.868, z, 0.139, 0.154, 0.181).rotation.z = 0.266
        }
        part(chrome, s * (body + 0.071), 1.176, 0.942, 0.205, 0.068, 2.373)
      } else {
        part(black, s * (body + 0.046), 1.541, 0.942, 0.05, 0.603, 2.186)
        sign('SPICE TRAIL', '#24232b', '#ffd682', body + 0.077, 1.599, 0.944, 1.95, 0.347, Math.PI * 0.5)
        sign('CURRY  +  CHAAT', '#24232b', '#fffbeb', body + 0.077, 1.343, 0.944, 1.47, 0.131, Math.PI * 0.5)
      }
      if (s < 0)
        sign(
          'SPICE TRAIL',
          '#422724',
          '#fff4db',
          s * (w + 0.01),
          0.924,
          0.681,
          1.998,
          0.245,
          s * Math.PI * 0.5,
        )
    } else {
      part(black, s * 0.713, 0.754, -L + 0.029, 0.351, 0.217, 0.168).rotation.y = -s * 0.246
      part(light, s * 0.713, 0.767, -L - 0.051, 0.311, 0.169, 0.082).rotation.y = -s * 0.242
      panel(orange, s * 0.617, 0.718, -L - 0.116, 0.076, 0.059, 0.051)
      part(black, s * 0.756, 0.421, -L, 0.316, 0.183, 0.164)
      part(black, s * (w - 0.012), 0.464, -0.061, 0.069, 0.199, 2.497)
      panel(black, s * (w - 0.008), 1.03, 1.612, 0.063, 0.072, 1.574)
      part(black, s * w, 0.94, upright + 0.119, 0.049, 0.149, 0.059)
      part(c, s * body, 1.636, 1.002, 0.074, 0.944, 2.217)
      panel(black, s * (body + 0.012), 1.587, 2.146, 0.016, 0.833, 0.018)
      panel(gold, s * (body + 0.03), 1.253, 1.007, 0.027, 0.116, 2.023)
      sign('PARCEL', '#b82439', '#fff7e9', s * (body + 0.041), 1.806, 1.005, 1.896, 0.427, s * Math.PI * 0.5)
      sign(
        'E X P R E S S',
        '#b82439',
        '#ffde89',
        s * (body + 0.041),
        1.482,
        1.01,
        1.321,
        0.183,
        s * Math.PI * 0.5,
      )
      panel(gold, s * 0.389, 1.329, L + 0.031, 0.743, 0.097, 0.032)
      sign(s < 0 ? 'PAR' : 'CEL', '#b82439', '#fff7e9', s * 0.377, 1.631, L + 0.05, 0.712, 0.32)
    }
  }
  k.mirrors(body + 0.216, deck + 0.152, front + 0.543, black)
  part(frame, 0, 1.526, L - 0.052, 1.571, food ? 0.762 : 1.311, 0.157)
  panel(graphite, 0, 1.191, L + 0.036, 0.018, food ? 1.453 : 1.956, 0.011)
  part(black, 0.133, 1.022, L + 0.036, 0.184, 0.082, 0.079)
  part(tail, 0, roof - 0.11, L - 0.012, 0.557, 0.052, 0.129)
  part(black, 0, 0.346, L - 0.008, 1.872, 0.216, 0.233)
  if (food) {
    part(ivory, 0, 0.368, -L - 0.004, 1.867, 0.159, 0.199)
    grille(k, 0, 0.725, -L - 0.021, 0.909, 0.344, 8, false, ivory)
    part(ivory, 0, h - 0.162, 0.613, 1.102, 0.177, 1.262)
    for (let j = -4; j <= 4; j++) panel(chrome, 0.103 * j, h - 0.066, 0.696, 0.059, 0.043, 0.731)
    k.bumper(chrome, 0.287, L, 1.819, 0.247)
    sign('SPICE TRAIL', '#24232b', '#ffdc73', 0, 0.876, L + 0.048, 1.181, 0.22)
    k.disc(chrome, 0, 0.94, -L - 0.039, 0.14)
    k.disc(orange, 0, 0.94, -L - 0.061, 0.094)
    k.plates(0.365, 0.539, -L - 0.118, L + 0.048)
  } else {
    part(graphite, 0, 0.368, -L - 0.035, 1.889, 0.256, 0.191)
    grille(k, 0, 0.702, -L - 0.025, 0.994, 0.409, 8)
    grille(k, 0, 0.379, -L - 0.126, 1.074, 0.151, 4)
    k.disc(chrome, 0, 0.753, -L - 0.062, 0.196)
    k.disc(black, 0, 0.753, -L - 0.083, 0.154)
    k.plates(0.552, 0.544, -L - 0.094, L + 0.057)
  }
}
