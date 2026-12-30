import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { mesh, group } from './art.js'
import { grille } from './coachPanels.js'
import { moulding, surface } from './bodywork.js'

const brushBase = new T.CylinderGeometry(0.227, 0.284, 0.106, 28)
const brushHub = new T.CylinderGeometry(0.207, 0.212, 0.045, 24)
let bundles
function bristles() {
  if (!bundles) {
    const hairs = [[], []]
    for (let i = 0; i < 42; i++) {
      const a = (2 * Math.PI * i) / 42
      const hair = new T.CylinderGeometry(0.015, 0.018, 0.149, 5)
        .rotateZ(0.457)
        .rotateY(-a)
        .translate(0.265 * Math.cos(a), -0.002, 0.265 * Math.sin(a))
      hairs[i % 7 ? 0 : 1].push(hair)
    }
    bundles = hairs.map((g) => mergeGeometries(g))
  }
  return bundles
}
const amber = new T.MeshBasicMaterial({ color: 0xff9b17 })
const fleetGreen = new T.MeshStandardMaterial({ color: 0x009b83, roughness: 0.384 })
function hazard(k, x, y, z, size) {
  const { disc, black } = k
  disc(black, x, y, z, size, 0.068).rotation.x = 0
  disc(amber, x, y + 0.079, z, size * 0.879, 0.136).rotation.x = 0
  disc(black, x, y + 0.152, z, size * 0.784, 0.021).rotation.x = 0
}

function brush(k, s) {
  const { black, steel, gold, stick, root, body, playable } = k
  const x = s * 0.607,
    z = -1.679
  stick(black, [x, 0.24, z], [s * 0.361, 0.316, z + 0.32], 0.071)
  stick(steel, [x, 0.249, z], [s * 0.521, 0.412, z + 0.328], 0.035)
  stick(steel, [x, 0.1, z], [x, 0.283, z], 0.095)
  if (playable) {
    const b = group(root, x, 0.084, z)
    mesh(b, brushBase, black, 0, 0, 0)
    mesh(b, brushHub, gold, 0, 0.079, 0)
    const [dark, pale] = bristles()
    mesh(b, dark, black, 0, 0, 0)
    mesh(b, pale, steel, 0, 0, 0)
    root.brushes ??= []
    root.brushes.push(b)
  } else {
    mesh(body, brushBase, black, x, 0.084, z)
    mesh(body, brushHub, gold, x, 0.163, z)
  }
}
function broom(k) {
  const {
    L,
    c,
    glass,
    chrome,
    steel,
    tail,
    black,
    graphite,
    ivory,
    orange,
    part,
    panel,
    lamps,
    sides,
    stick,
    sign,
    playable,
  } = k
  part(black, 0, 0.404, 0.07, 1.093, 0.497, 3.371)
  part(c, 0, 0.541, -0.942, 1.079, 0.517, 1.434)
  part(c, 0, 0.752, -0.983, 1.449, 0.192, 1.344)
  part(black, 0, 0.725, -1.571, 1.531, 0.119, 0.193)
  part(black, 0, 0.86, -0.949, 1.387, 0.089, 1.322)
  const window = (u, t) => {
    const a = 2 * u - 1
    return [
      0.695 * a * (1 - 0.068 * t),
      0.846 + 1.103 * t,
      -1.661 + 0.111 * a * a + 0.124 * t - 0.089 * t * (1 - t),
    ]
  }
  surface(k, glass, 20, 11, window, true)
  for (const r of [0, 1]) moulding(k, black, 0.035, (u) => window(u, r))
  part(graphite, 0, 1.991, -0.91, 1.546, 0.149, 1.376)
  part(c, 0, 2.023, -0.898, 1.526, 0.116, 1.339)
  part(ivory, 0, 1.346, 0.774, 1.428, 1.227, 1.963)
  part(c, 0, 0.893, 0.805, 1.496, 0.364, 2.017)
  part(c, 0, 0.529, 0.051, 1.451, 0.572, 0.773)
  part(black, 0, 0.632, 1.58, 1.335, 0.433, 0.502)
  part(graphite, 0, 1.281, 1.736, 1.446, 1.201, 0.198)
  part(ivory, 0, 1.342, 1.826, 1.318, 1.057, 0.084)
  part(c, 0, 1.732, 1.87, 1.373, 0.157, 0.099)
  grille(k, 0, 1.36, L - 0.026, 1.033, 0.44, 10)
  part(graphite, 0, 0.729, -1.593, 0.588, 0.188, 0.16)
  grille(k, 0, 0.433, -1.657, 0.574, 0.211, 7, true, graphite)
  part(black, 0, 0.227, -1.493, 0.81, 0.137, 0.437)
  k.plates(0.727, 0.816, -1.682, L + 0.024)
  hazard(k, 0, 1.983, 0.961, 0.193)
  sign('CLEAN AIR', '#142d32', '#faffd9', 0, 1.03, 1.888, 0.863, 0.197)
  for (const s of sides) {
    brush(k, s)
    for (const z of [-1.017, 1.017]) {
      moulding(
        k,
        black,
        0.06,
        (t) => [s * 0.752, 0.323 + 0.361 * Math.sin(Math.PI * t), z + 0.391 * Math.cos(Math.PI * t)],
        23,
      )
    }
    const side = (u, t) => {
      const p = window(s < 0 ? 0 : 1, t)
      return [p[0] + s * 0.026 * u, p[1] - 0.007 * u * (1 - t), p[2] * (1 - u) - 0.313 * u]
    }
    surface(k, glass, 9, 9, side, s > 0)
    for (const u of [0, 0.739, 1]) moulding(k, black, u === 0.739 ? 0.017 : 0.039, (t) => side(u, t), 10)
    moulding(k, c, 0.037, (u) => side(u, 0), 12)
    part(black, s * 0.752, 0.944, -0.524, 0.052, 0.179, 0.056)
    stick(black, [s * 0.611, 1.791, -1.346], [s * 0.804, 1.748, -1.499], 0.034)
    part(black, s * 0.807, 1.656, -1.491, 0.14, 0.232, 0.113)
    part(chrome, s * 0.807, 1.654, -1.424, 0.131, 0.204, 0.021)
    part(graphite, s * 0.72, 1.349, 0.741, 0.034, 0.508, 1.278)
    sign('CITY SWEEP', '#26363f', '#ffe4a5', s * 0.74, 1.356, 0.751, 1.228, 0.253, (s * Math.PI) / 2)
    for (const z of [-0.153, 1.689]) {
      part(k.steel, s * 0.716, 1.441, z, 0.059, 0.959, 0.067)
    }
    lamps(-1, s * 0.536, 0.751, -1.652, 0.163, k.light, graphite)
    part(black, s * 0.58, 0.681, L - 0.121, 0.198, 0.424, 0.216)
    lamps(1, s * 0.574, 0.779, L - 0.019, 0.167, tail)
    lamps(1, s * 0.574, 0.562, L - 0.077, 0.143, orange)
    if (playable) {
      stick(steel, window(s < 0 ? 0.113 : 0.569, 0.071), window(s < 0 ? 0.346 : 0.801, 0.447), 0.017)
      stick(steel, window(s < 0 ? 0.141 : 0.598, 0.331), window(s < 0 ? 0.371 : 0.828, 0.486), 0.016)
      for (let j = 0; j < 6; j++) panel(black, s * 0.739, 0.581, j * 0.049 - 0.134, 0.023, 0.239, 0.022)
    }
  }
}

function hopper(k) {
  const {
    L,
    c,
    light,
    chrome,
    black,
    glass,
    orange,
    tail,
    graphite,
    steel,
    panel,
    part,
    sign,
    stick,
    sides,
    playable,
  } = k
  // Low-entry electric refuse chassis, split battery racks and twin rear axles.
  part(black, 0, 0.643, -0.013, 1.653, 0.611, 6.971)
  part(c, 0, 1.209, -2.773, 2.328, 0.375, 2.452)
  part(c, 0, 0.826, -3.479, 2.298, 0.773, 1.061)
  part(c, 0, 0.627, -3.896, 2.36, 0.399, 0.379)
  part(black, 0, 1.721, -2.751, 2.02, 0.699, 1.881)
  const screen = (u, t) => {
    const a = 2 * u - 1
    return [
      a * (1.089 - 0.062 * t),
      1.418 + t * 1.439 - 0.021 * (1 - t) * (1 - a * a),
      -L + 0.153 * a * a + 0.174 * t - 0.311 * t * (1 - t),
    ]
  }
  surface(k, glass, 20, 12, screen, true)
  moulding(k, black, 0.055, (t) => screen(t, 0), 21)
  moulding(k, c, 0.073, (t) => screen(t, 1), 21)
  part(c, 0, 2.91, -2.72, 2.278, 0.209, 2.194)
  part(c, 0, 2.221, -1.701, 2.285, 1.421, 0.355)
  grille(k, 0, 1.019, -L - 0.013, 1.227, 0.427, 7, false, graphite)
  k.disc(chrome, 0, 1.049, -L - 0.079, 0.26)
  k.disc(fleetGreen, 0, 1.049, -L - 0.108, 0.188)
  panel(black, 0, 0.742, -L - 0.056, 1.251, 0.053, 0.078)
  // Swept compactor shoulder and tall loading mouth.
  const profile = [
    [0, 1],
    [0.74, 1],
    [0.892, 0.997],
    [0.971, 0.98],
    [0.993, 0.938],
    [1, 0.773],
    [1, 0.136],
    [0.963, 0.029],
    [0.79, 0],
    [0, 0],
  ]
  k.skin(
    c,
    [
      [-1.378, 1.017, 1.138, 3.196],
      [-1.282, 1.153, 1.088, 3.369],
      [-0.856, 1.18, 1.118, 3.401],
      [1.611, 1.179, 1.14, 3.403],
      [2.312, 1.184, 1.123, 3.383],
      [2.676, 1.165, 1.179, 3.329],
      [3.167, 1.098, 1.236, 3.018],
      [3.586, 1.004, 1.27, 2.61],
      [3.779, 0.969, 1.301, 2.263],
    ],
    profile,
  )
  part(orange, 0, 1.557, 3.744, 2.072, 1.553, 0.269)
  part(black, 0, 1.602, 3.912, 1.728, 1.086, 0.13)
  for (let j = 0; j < 9; j++) panel(graphite, 0, 1.219 + 0.093 * j, 3.979, 1.606, 0.04, 0.041)
  part(steel, 0, 0.773, 3.779, 2.084, 0.226, 0.341)
  part(graphite, 0, 0.497, 3.774, 1.977, 0.159, 0.189)
  part(black, 0, 0.596, 2.812, 2.167, 0.679, 0.101)
  for (const s of sides) {
    const side = (u, t) => {
      const p = screen(s < 0 ? 0 : 1, t)
      return [p[0] + s * 0.088 * u, p[1] - 0.013 * u, p[2] * (1 - u) - 1.83 * u]
    }
    surface(k, glass, 12, 8, side, s > 0)
    for (const u of [0, 0.627, 1]) moulding(k, black, 0.05, (t) => side(u, t), 12)
    moulding(k, black, 0.036, (t) => side(t, 0), 14)
    moulding(k, c, 0.063, (t) => side(t, 1), 15)
    hazard(k, s * 0.646, 3.021, -3.356, 0.244)
    part(c, s * 1.082, 0.919, -3.175, 0.214, 0.631, 1.29)
    part(black, s * 1.186, 0.992, -2.698, 0.026, 0.728, 0.022)
    part(glass, s * 1.18, 1.183, -3.251, 0.057, 0.311, 0.713)
    part(black, s * 1.179, 1.237, -2.627, 0.084, 0.204, 0.059)
    part(orange, s * 0.911, 1.219, -L + 0.008, 0.344, 0.139, 0.107)
    part(black, s * 0.947, 0.623, -L - 0.061, 0.327, 0.176, 0.079)
    part(light, s * 0.949, 0.626, -L - 0.096, 0.27, 0.117, 0.06)
    stick(black, [s * 1.064, 2.629, -3.606], [s * 1.362, 2.581, -3.687], 0.066)
    stick(black, [s * 1.369, 2.585, -3.683], [s * 1.379, 1.759, -3.823], 0.041)
    part(black, s * 1.387, 2.109, -3.769, 0.213, 0.536, 0.18)
    part(chrome, s * 1.387, 2.115, -3.676, 0.191, 0.509, 0.021)
    moulding(
      k,
      black,
      0.079,
      (t) => [s * 1.149, 0.441 + 0.681 * Math.sin(Math.PI * t), -1.962 + 0.679 * Math.cos(Math.PI * t)],
      23,
    )
    part(graphite, s * 0.973, 0.709, -0.638, 0.362, 0.703, 1.342)
    for (let j = 0; j < 4; j++) panel(steel, s * 1.17, 0.476 + 0.139 * j, -0.632, 0.067, 0.079, 1.371)
    part(black, s * 1.064, 1.092, 1.47, 0.258, 0.083, 2.405)
    panel(orange, s * 1.178, 1.26, 0.463, 0.043, 0.068, 3.449)
    part(fleetGreen, s * 1.18, 2.317, 0.32, 0.05, 1.285, 2.952)
    sign('CLEAN AIR', '#009b83', '#ffffeb', s * 1.209, 2.527, 0.32, 2.76, 0.574, (s * Math.PI) / 2)
    sign('ALL ELECTRIC', '#009b83', '#fff6b7', s * 1.209, 1.988, 0.32, 2.604, 0.292, (s * Math.PI) / 2)
    for (const x of [-1.266, 2.004]) part(c, s * 1.17, 2.183, x, 0.092, 1.806, 0.134)
    stick(c, [s * 1.173, 2.987, 2.183], [s * 1.127, 1.486, 3.281], 0.206)
    stick(steel, [s * 1.18, 2.343, 2.716], [s * 1.127, 1.258, 3.271], 0.083)
    part(orange, s * 0.986, 1.55, 3.858, 0.211, 1.637, 0.178)
    part(graphite, s * 0.974, 2.101, 3.978, 0.202, 0.388, 0.103)
    k.lamps(1, s * 0.975, 2.146, 4.017, 0.137, tail)
    k.lamps(1, s * 0.975, 1.983, 4.017, 0.107, amber)
    part(orange, s * 0.631, 1.277, L - 0.017, 0.143, 1.12, 0.118)
    part(black, s * 0.631, 0.747, L, 0.471, 0.18, 0.18)
    for (let j = 0; j < 5; j++)
      panel(k.gold, s * (0.189 + j * 0.142), 2.3, 3.891, 0.071, 0.218, 0.032).rotation.z = s * 0.731
    if (playable) {
      stick(k.steel, screen(s < 0 ? 0.176 : 0.62, 0.047), screen(s < 0 ? 0.389 : 0.842, 0.194), 0.029)
      stick(k.steel, screen(s < 0 ? 0.099 : 0.53, 0.203), screen(s < 0 ? 0.442 : 0.907, 0.191), 0.032)
      for (let j = 0; j < 3; j++) panel(chrome, s * 1.127, 0.473 + j * 0.158, -3.129, 0.19, 0.041, 0.655)
    }
  }
  k.plates(0.587, 0.558, -L - 0.088, L - 0.015)
}

export function civicFleet(k) {
  if (k.type === 'hopper') hopper(k)
  else broom(k)
}
