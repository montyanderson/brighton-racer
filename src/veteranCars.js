import * as T from 'three'
import { group, mesh, pole } from './art.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { moulding, surface } from './bodywork.js'
import { grille } from './coachPanels.js'

// The tyre, felloe, spokes and hub rotate as one around the kingpin.
// Keep a separate stationary pair of axles below the leaf springs.
const wheelShapes = new Map()
function makeWheel(early, low) {
  const key = Number(early) + 2 * Number(low)
  if (wheelShapes.has(key)) return wheelShapes.get(key)
  const spokeCount = early ? 12 : low ? 16 : 38
  const rim = early ? 0.343 : 0.363
  const r = early ? 0.401 : 0.451
  const segments = low ? 24 : 48
  function torus(radius, section) {
    return new T.TorusGeometry(radius, section, low ? 6 : 10, segments).rotateY(Math.PI * 0.5)
  }
  const tyre = torus((rim + r) / 2, (r - rim) / 2)
  tyre.scale(1.58, 1, 1)
  const pieces = []
  for (let i = 0; i < spokeCount; i++) {
    const a = (2 * Math.PI * i) / spokeCount
    const geo = early ? new T.BoxGeometry(0.031, rim, 0.021) : new T.CylinderGeometry(0.0045, 0.0034, rim, 5)
    if (!early) geo.rotateX(i % 2 ? 0.144 : -0.144).rotateZ(i % 2 ? 0.117 : -0.117)
    geo.translate(0, rim * 0.5, 0).rotateX(a)
    pieces.push(geo)
  }
  const spokes = mergeGeometries(pieces)
  const parts = { tyre, spokes, ring: torus(rim, 0.023), lip: torus(rim - 0.015, 0.012) }
  wheelShapes.set(key, parts)
  return parts
}
function veteranWheel(k, early, s, x, y, z, moving = true) {
  const { body, root, playable, rubber, chrome, brass, black, rimChrome } = k
  let node = body
  if (playable && moving) {
    const hub = group(root, x, y, z),
      rim = group(hub)
    k.wheels.push({ hub, rim, sidewall: early ? 0.079 : 0.133 })
    node = rim
    x = y = z = 0
  }
  const { tyre, spokes, ring, lip } = makeWheel(early, !playable)
  const spare = !moving
  const put = (material, g, d = 0) => {
    const o = mesh(node, g, material, x + (spare ? 0 : d), y, z + (spare ? d : 0))
    if (spare) o.rotation.y = Math.PI / 2
    return o
  }
  put(rubber, tyre)
  put(early ? k.leather : rimChrome, spokes)
  put(early ? brass : rimChrome, ring)
  put(early ? rimChrome : chrome, lip, 0.016 * s)
  const hub = (m, r, w, d) => {
    mesh(node, pole, m, x + (spare ? 0 : d * s), y, z + (spare ? d : 0), r, w, r).rotation[
      spare ? 'x' : 'z'
    ] = Math.PI / 2
  }
  hub(black, 0.142, 0.139, 0)
  hub(early ? brass : chrome, 0.105, 0.053, 0.074)
  hub(early ? black : brass, 0.072, 0.035, 0.109)
}
function gear(k, early) {
  const {
    spec: { axle, radius, track },
    sides,
    black,
    brass,
    panel,
    stick,
    steel,
  } = k
  const material = early ? brass : steel
  for (const s of sides) {
    for (const t of sides) {
      const z = t * axle,
        x = s * track
      veteranWheel(k, early, s, x, radius, z)
      for (let i = 0; i < 3; i++) {
        const length = 0.459 - 0.067 * i
        moulding(
          k,
          i === 0 ? material : black,
          0.018,
          (u) => [s * 0.448, radius + 0.024 * i + 0.136 * (u * 2 - 1) ** 2, z + (u * 2 - 1) * length],
          10,
        )
      }
      stick(black, [s * 0.429, radius, z], [s * 0.469, radius + 0.196, z - t * 0.386], 0.045)
    }
    panel(black, s * 0.43, radius + 0.121, 0, 0.09, 0.141, axle * 2 + 0.953)
    stick(steel, [-track, radius, s * axle], [track, radius, s * axle], 0.073)
  }
}
function guard(k, x, z, radius, m, width, start = -0.18, end = 3.32) {
  const rail = (u, offset) => {
    const a = start + u * (end - start)
    return [x + offset, radius + Math.sin(a) * (radius + 0.079), z + (radius + 0.079) * Math.cos(a)]
  }
  surface(k, m, 34, 4, (u, t) => rail(u, (t - 0.5) * width), true)
  surface(k, m, 34, 4, (u, t) => rail(u, (t - 0.5) * width))
  for (const sign of [-1, 1]) moulding(k, m, 0.021, (u) => rail(u, sign * width * 0.497), 36)
}
function carriage(k) {
  const {
    c,
    L,
    black,
    glass,
    brass,
    leather,
    biscuit,
    ivory,
    tail,
    light,
    tint,
    panel,
    part,
    disc,
    ball,
    sides,
    stick,
    playable,
    sign,
  } = k
  gear(k, true)
  part(black, 0, 0.583, -0.044, 1.138, 0.085, 3.42)
  part(c, 0, 0.834, -1.169, 0.819, 0.496, 0.944)
  part(c, 0, 1.079, -1.169, 0.822, 0.149, 0.956)
  part(brass, 0, 0.903, -1.656, 0.777, 0.552, 0.09)
  grille(k, 0, 0.903, -1.723, 0.651, 0.417, 17, true, brass)
  ball(brass, 0, 1.217, -1.591, 0.082, 0.127, 0.091)
  part(leather, 0, 0.978, -0.559, 1.151, 0.817, 0.137)
  panel(brass, 0, 1.383, -0.562, 1.193, 0.057, 0.155)
  // Cut-down wind deflector, folding brackets and an upright dashboard.
  panel(tint, 0, 1.594, -0.54, 1.14, 0.411, 0.013).rotation.x = 0.096
  panel(brass, 0, 1.805, -0.52, 1.237, 0.024, 0.035)
  for (const s of sides) {
    part(brass, s * 0.581, 1.59, -0.534, 0.031, 0.481, 0.031).rotation.x = 0.096
    part(brass, s * 0.591, 1.309, -0.559, 0.034, 0.457, 0.039)
    for (let j = 0; j < 8; j++)
      panel(black, s * 0.411, 0.899, -0.899 - 0.074 * j, 0.015, 0.228, 0.028).rotation.x = -0.217
    // The mudguards are connected to two narrow wooden running boards.
    guard(k, s * 0.748, 1.135, 0.401, black, 0.218, -0.018, 3.41)
    guard(k, s * 0.748, -1.135, 0.401, black, 0.218, -0.258, 3.113)
    for (let j = 0; j < 4; j++)
      panel(j % 2 ? biscuit : leather, s * (0.634 + j * 0.072), 0.275, 0.013, 0.069, 0.038, 1.48)
    panel(brass, 0.886 * s, 0.272, 0, 0.024, 0.051, 1.403)
    for (const z of [-0.472, 0.439]) {
      stick(black, [s * 0.479, 0.658, z], [s * 0.821, 0.27, z], 0.037)
      panel(black, 0.627 * s, 0.25, z, 0.429, 0.043, 0.062)
    }
    stick(brass, [s * 0.336, 0.691, -1.411], [s * 0.608, 0.952, -1.51], 0.035)
    k.lamps(-1, s * 0.567, 0.967, -1.558, 0.249, light, brass)
    disc(brass, s * 0.567, 0.967, -1.478, 0.222, 0.189)
    part(brass, s * 0.567, 1.104, -1.472, 0.064, 0.075, 0.075)
    disc(brass, s * 0.669, 1.322, -0.659, 0.137, 0.143)
    part(ivory, s * 0.669, 1.428, -0.667, 0.121, 0.155, 0.123)
    part(brass, s * 0.669, 1.522, -0.667, 0.165, 0.058, 0.165)
    ball(black, s * 0.669, 1.568, -0.667, 0.048, 0.065, 0.066)
    for (const z of [-0.193, 0.846]) {
      part(c, 0.573 * s, 0.884, z, 0.083, 0.585, 0.716)
      panel(brass, 0.622 * s, 1.061, z, 0.017, 0.023, 0.716)
      panel(brass, 0.622 * s, 0.73, z, 0.017, 0.023, 0.716)
      panel(brass, 0.622 * s, 0.906, z - 0.307, 0.017, 0.359, 0.024)
      panel(brass, 0.622 * s, 0.906, z + 0.307, 0.017, 0.359, 0.024)
      part(leather, s * 0.558, 1.222, z + 0.148, 0.113, 0.173, 0.697)
    }
    part(c, 0.567 * s, 0.849, 0.402, 0.122, 0.473, 0.558)
    for (let i = 0; i < 4; i++) {
      stick(brass, [s * 0.576, 1.211, 0.938], [s * 0.603, 1.517 + i * 0.043, 1.409 + 0.031 * i], 0.025)
    }
    k.lamps(1, s * 0.446, 0.793, 1.462, 0.119, tail, brass)
  }
  for (let j = 0; j < 2; j++) {
    const z = j ? 0.906 : -0.057,
      y = j ? 1.169 : 1.046
    part(c, 0, (0.608 + y) / 2, z, 1.116, y - 0.608, 0.837)
    part(leather, 0, y, z, 1.105, 0.118, 0.547)
    part(leather, 0, y + 0.173, z + 0.249, 1.167, 0.569, 0.137).rotation.x = 0.079
    if (playable)
      for (let i = -5; i <= 5; i++) {
        part(leather, i * 0.098, y + 0.213, z + 0.166, 0.094, 0.386, 0.041).rotation.x = 0.079
        for (let a = 0; a < 3; a++) disc(black, i * 0.098, y + 0.111 + a * 0.107, z + 0.151, 0.023, 0.03)
      }
  }
  for (let i = 0; i < 4; i++) part(black, 0, 1.517 + i * 0.045, 1.398 + 0.031 * i, 1.232, 0.067, 0.163)
  part(leather, 0, 1.007, 1.482, 1.032, 0.343, 0.391)
  for (const s of sides) panel(brass, s * 0.36, 1.009, 1.489, 0.041, 0.353, 0.39)
  stick(black, [0.309, 0.738, -0.628], [0.309, 1.472, -0.359], 0.052)
  k.tube(leather, 0.309, 1.476, -0.367, 0.188).rotation.x = -1.137
  for (const s of sides) stick(brass, [0.309, 1.476, -0.367], [0.309 + s * 0.181, 1.476, -0.367], 0.014)
  stick(brass, [0.309, 1.412, -0.217], [0.309, 1.551, -0.537], 0.012)
  disc(glass, 0, 1.253, -0.478, 0.121, 0.038)
  for (const s of sides)
    sign('C  103', '#16181b', '#faf5e3', 0, 0.528, s * 1.787, 0.497, 0.158, s === 1 ? 0 : Math.PI)
  veteranWheel(k, true, 1, 0, 1.209, L - 0.119, false)
}
export function veteran(k) {
  if (k.type === 'cavalier') carriage(k)
  else if (k.type === 'brook') brook(k)
  else if (k.type === 'anvil') anvil(k)
}

function brook(k) {
  const {
    c,
    black,
    leather,
    chrome,
    steel,
    brass,
    biscuit,
    light,
    tail,
    tint,
    panel,
    part,
    disc,
    ball,
    skin,
    sides,
    stick,
    playable,
    sign,
  } = k
  gear(k, false)
  skin(c, [
    [-1.981, 0.318, 0.54, 1.208],
    [-1.843, 0.385, 0.457, 1.239],
    [-1.613, 0.421, 0.435, 1.243],
    [-0.467, 0.497, 0.449, 1.276],
    [-0.079, 0.596, 0.393, 1.293],
    [0.254, 0.629, 0.381, 1.095],
    [0.823, 0.607, 0.391, 0.917],
    [1.394, 0.584, 0.468, 0.989],
    [1.897, 0.432, 0.513, 0.842],
    [2.131, 0.215, 0.599, 0.724],
  ])
  // Ribbed brightwork and a stone guard on the upright radiator.
  part(chrome, 0, 0.857, -1.986, 0.747, 0.824, 0.123)
  grille(k, 0, 0.858, -2.062, 0.659, 0.731, 19, true, steel)
  if (playable) for (let j = -10; j < 11; j++) panel(steel, 0, 0.863 + j * 0.031, -2.101, 0.646, 0.008, 0.011)
  ball(brass, 0, 1.302, -1.971, 0.109, 0.083, 0.136)
  disc(brass, 0, 1.114, -2.098, 0.088, 0.027)
  part(steel, 0, 0.531, -2.131, 0.441, 0.207, 0.311)
  for (let j = -4; j <= 4; j++) panel(black, j * 0.044, 0.522, -2.301, 0.019, 0.149, 0.019)
  k.cockpit({ x: 0.291, y: 1.048, z: 0.557, wheelZ: 0.212, mat: leather, dash: 1.093 })
  part(biscuit, 0, 1.231, 0.072, 1.14, 0.131, 0.173)
  for (const s of sides) {
    for (const z of [-1.591, 1.591]) {
      guard(k, s * 0.82, z, 0.451, c, 0.257, 0.086, 3.084)
      for (const t of sides) stick(steel, [s * 0.497, 0.61, z], [s * 0.831, 0.921, z + 0.281 * t], 0.022)
    }
    part(c, s * 0.711, 0.359, 0, 0.397, 0.074, 2.246)
    for (let j = 0; j < 4; j++) panel(black, s * (0.571 + j * 0.091), 0.398, 0, 0.026, 0.018, 2.132)
    part(c, s * 0.547, 0.83, 0.547, 0.122, 0.598, 0.923).rotation.x = 0.053
    moulding(k, leather, 0.041, (t) => [s * 0.578, 1.116 + 0.151 * (t - 0.421) ** 2, 0.167 + t * 0.919], 13)
    for (let j = 0; j < 19; j++)
      panel(black, s * (0.429 + j * 0.0042), 1.049, -1.448 + 0.058 * j, 0.033, 0.229, 0.026)
    for (const z of [-1.545, -0.312]) part(leather, s * 0.456, 0.821, z, 0.051, 0.617, 0.043)
    stick(chrome, [s * 0.289, 0.64, -1.913], [s * 0.572, 1.061, -1.791], 0.054)
    ball(chrome, s * 0.573, 1.038, -1.713, 0.285, 0.288, 0.303)
    k.lamps(-1, s * 0.573, 1.038, -1.837, 0.307, light, chrome)
    k.lamps(1, s * 0.499, 0.668, 1.984, 0.099, tail, brass)
    panel(biscuit, s * 0.624, 0.926, 0.536, 0.039, 0.341, 0.416)
    sign('4', '#fff3d2', '#15251f', s * 0.645, 0.926, 0.536, 0.394, 0.331, (s * Math.PI) / 2)
    stick(chrome, [s * 0.221, 1.263, -0.088], [s * 0.411, 1.459, 0.052], 0.022)
    panel(tint, s * 0.279, 1.394, 0.022, 0.479, 0.193, 0.024).rotation.x = 0.256
    panel(chrome, s * 0.279, 1.488, 0.046, 0.487, 0.024, 0.024)
  }
  veteranWheel(k, false, 1, 0, 0.947, 2.161, false)
  part(leather, 0, 0.906, 2.254, 0.079, 0.901, 0.029)
  const pipe = (a, b) => stick(chrome, a, b, 0.074)
  for (let j = 0; j < 4; j++) {
    const z = -1.188 + 0.152 * j
    pipe([0.415, 0.899, z], [0.567, 0.681, z + 0.256])
    pipe([0.567, 0.681, z + 0.256], [0.635, 0.461, z + 0.403])
  }
  pipe([0.635, 0.461, -0.787], [0.638, 0.467, 1.497])
  pipe([0.638, 0.467, 1.497], [0.633, 0.533, 1.874])
  disc(black, 0.633, 0.533, 1.876, 0.066, 0.019)
  sign('BR 29', '#0e2423', '#f4eedb', 0, 0.278, -2.081, 0.579, 0.151, Math.PI)
  sign('BR 29', '#0e2423', '#f4eedb', 0, 0.481, 2.272, 0.577, 0.15)
}

function anvil(k) {
  const {
    c,
    L,
    chrome,
    brass,
    black,
    graphite,
    light,
    tail,
    orange,
    part,
    ball,
    disc,
    stick,
    sides,
    panel,
    tint,
    plates,
  } = k
  // Chopped open body with exposed engine and twin banks of side pipes.
  part(graphite, 0, 0.391, 0, 1.019, 0.197, 3.927)
  part(c, 0, 0.584, 0.946, 1.336, 0.406, 2.12)
  k.skin(c, [
    [0.773, 0.507, 0.487, 0.911],
    [1.125, 0.649, 0.446, 0.992],
    [1.793, 0.656, 0.441, 1.089],
    [2.059, 0.581, 0.491, 0.881],
  ])
  part(black, 0, 0.796, 0.686, 1.159, 0.177, 1.645)
  part(c, 0, 0.971, 1.411, 1.248, 0.346, 0.941)
  part(c, 0, 0.829, 0.067, 1.348, 0.558, 0.291)
  k.cockpit({ x: 0.265, y: 0.791, z: 0.608, mat: k.leather, wheelZ: 0.191, dash: 1.17 })
  panel(tint, 0, 1.25, 0.087, 1.164, 0.354, 0.021).rotation.x = 0.331
  for (const y of [-1, 1]) panel(chrome, 0, 1.241 + 0.171 * y, 0.087 + 0.056 * y, 1.161, 0.029, 0.022)
  part(chrome, 0, 0.789, -1.833, 0.638, 0.839, 0.132)
  grille(k, 0, 0.793, -1.897, 0.535, 0.746, 15, true, chrome)
  part(orange, 0, 0.686, -0.924, 0.584, 0.437, 1.068)
  part(chrome, 0, 0.991, -0.924, 0.402, 0.297, 0.719)
  part(black, 0, 1.159, -0.894, 0.356, 0.104, 0.572)
  part(chrome, 0, 1.27, -0.908, 0.463, 0.193, 0.71)
  for (const s of sides) {
    disc(black, s * 0.104, 1.273, -1.262, 0.181, 0.031)
    disc(orange, s * 0.104, 1.273, -1.281, 0.142, 0.031)
    panel(black, s * 0.104, 1.273, -1.299, 0.146, 0.021, 0.016)
    stick(graphite, [s * 0.357, 0.451, -1.352], [s * 0.873, 0.397, -1.421], 0.071)
    stick(chrome, [s * 0.329, 0.619, -1.546], [s * 0.581, 0.771, -1.674], 0.037)
    ball(chrome, s * 0.584, 0.811, -1.638, 0.212, 0.206, 0.214)
    k.lamps(-1, s * 0.584, 0.811, -1.729, 0.211, light, chrome)
    part(chrome, s * 0.247, 0.965, -0.942, 0.224, 0.178, 1.013).rotation.z = -s * 0.621
    for (let j = 0; j < 4; j++) {
      const z = -1.308 + 0.231 * j
      const tube = (p, q) => stick(chrome, p, q, 0.079)
      tube([0.321 * s, 0.866, z], [0.548 * s, 0.691, z + 0.117])
      tube([0.548 * s, 0.691, z + 0.117], [0.697 * s, 0.364, z + 0.474])
      tube([0.697 * s, 0.364, z + 0.474], [0.783 * s, 0.414, z + 0.621])
      disc(black, 0.783 * s, 0.414, z + 0.653, 0.057)
      panel(black, s * 0.327, 0.984, z + 0.047, 0.019, 0.049, 0.171)
    }
    part(c, s * 0.62, 0.901, 0.557, 0.104, 0.391, 0.812)
    moulding(k, chrome, 0.019, (t) => [s * 0.676, 1.016 + 0.077 * t, 0.032 + 1.066 * t])
    moulding(k, black, 0.007, (t) => [s * 0.674, 0.521 + t * 0.547, 0.916 + 0.05 * t], 6)
    moulding(k, chrome, 0.012, (t) => [s * 0.674, 0.502, -0.037 + t * 0.956], 6)
    part(c, s * 0.626, 0.762, 1.426, 0.09, 0.634, 0.989)
    part(chrome, s * 0.576, 1.243, 0.091, 0.028, 0.422, 0.032).rotation.x = 0.331
    part(brass, s * 0.682, 1.017, 0.821, 0.032, 0.032, 0.149)
    k.lamps(1, s * 0.456, 0.781, L - 0.104, 0.111, tail, chrome)
    for (const t of sides) {
      stick(k.steel, [s * 0.739, 0.407, 1.451], [s * 0.426, 0.536, 1.362 + 0.204 * t], 0.047)
    }
  }
  k.sign('33', '#932418', '#f6ca64', 0, 1.038, 1.997, 0.319, 0.126)
  plates(0, 0.612, undefined, L - 0.046)
}
