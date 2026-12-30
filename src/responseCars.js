import * as T from 'three'
import { box, group, canvas, mesh } from './art.js'
import { mobile } from './device.js'

const coating = (color, metalness = 0.1, roughness = 0.44) =>
  new T.MeshStandardMaterial({ color, metalness, roughness })
const lemon = coating(0xdcea34),
  cobalt = coating(0x154bb1, 0.21, 0.263),
  slate = coating(0x244572),
  emerald = coating(0x067d4a),
  reflective = coating(0xedeeea, 0.29, 0.193)
const emitter = new T.MeshBasicMaterial({ color: new T.Color(0.185, 1.31, 4.84) })
const ice = new T.MeshBasicMaterial({ color: new T.Color(0.94, 2.3, 4.06) })
const barZ = { unit: 0.126, response: 0.145, pursuit: 0.087, medic: -1.895 }

// Attach after choosing a body, whether freshly built or from the shared
// traffic mesh cache. A vehicle has its own pair of switchable halves.
export function lightBar(root, spec, type) {
  const ambulance = type === 'medic'
  const y = spec.height + (ambulance ? -0.247 : 0.121),
    z = barZ[type]
  root.flash = [-1, 1].map((s) => {
    const mount = group(root)
    mount.visible = false
    box(mount, emitter, 0.432 * s, y, z, 0.559, 0.098, 0.229)
    if (!mobile)
      for (let i = 0; i < 3; i++) box(mount, ice, s * (0.226 + i * 0.183), y, z, 0.053, 0.049, 0.236)
    if (ambulance) {
      box(mount, emitter, 0.945 * s, 2.637, 3.268, 0.23, 0.14, 0.033)
      box(mount, emitter, 0.876 * s, 2.626, -1.122, 0.279, 0.111, 0.133)
    } else {
      box(
        mount,
        emitter,
        0.398 * s,
        type === 'response' ? 0.731 : 0.565,
        -spec.halfLength - 0.044,
        0.126,
        0.046,
        0.024,
      )
      box(
        mount,
        emitter,
        0.616 * s,
        spec.height - 0.21,
        type === 'pursuit' ? 0.88 : 1.623,
        0.126,
        0.046,
        0.04,
      )
    }
    return mount
  })
}
const strips = new Map()
const film = new T.PlaneGeometry()
const halfFilm = [0, 1].map((i) => {
  const g = film.clone(),
    uv = g.attributes.uv
  for (let j = 0; j < uv.count; j++) uv.setX(j, (i + uv.getX(j)) * 0.5)
  return g
})
function chevrons({ body }, w, y, z, h, doors) {
  // Continuous reflective vinyl, clipped at the bumper and behind the plate.
  const H = Math.round((768 * h) / w)
  if (!strips.has(H)) {
    const map = canvas(768, H, (g, width, height) => {
      g.fillStyle = '#e3ef31'
      g.fillRect(0, 0, width, height)
      g.lineWidth = 47
      g.lineJoin = 'miter'
      g.strokeStyle = '#ef3623'
      for (let j = -448; j < height + 176; j += 128) {
        g.beginPath()
        g.moveTo(-8, j + 349)
        g.lineTo(384, j)
        g.lineTo(776, j + 349)
        g.stroke()
      }
    })
    strips.set(H, new T.MeshStandardMaterial({ map, roughness: 0.28, metalness: 0.08 }))
  }
  if (!doors) mesh(body, film, strips.get(H), 0, y, z, w, h)
  else
    for (let i = 0; i < 2; i++)
      mesh(doors[i], halfFilm[i], strips.get(H), i ? -0.459 : 0.459, y, 0.068, w * 0.5, h)
}
function medical(k) {
  const {
    w,
    L,
    c,
    black,
    glass,
    panel,
    part,
    sign,
    plates,
    mirrors,
    skin,
    sides,
    chrome,
    stick,
    light,
    tail,
    cockpit,
    playable,
    graphite,
  } = k
  skin(c, [
    [-L, 0.886, 0.231, 0.893],
    [-3.094, 0.984, 0.202, 1.073],
    [-2.594, 1.041, 0.187, 1.217],
    [-1.81, 1.057, 0.177, 1.246],
    [-1.11, 1.02, 0.17, 1.247],
  ])
  skin(
    glass,
    [
      [-2.745, 0.96, 1.172, 1.218],
      [-2.248, 0.996, 1.183, 2.195],
      [-2.11, 0.997, 1.184, 2.322],
      [-1.169, 1.02, 1.163, 2.318],
    ],
    k.roofProfile,
  )
  part(c, 0, 2.285, -1.678, 1.876, 0.186, 1.071)
  part(black, 0, 0.36, -3.231, 1.781, 0.243, 0.127)
  part(graphite, 0, 0.754, -3.244, 1.283, 0.412, 0.104)
  for (let j = 0; j < 4; j++) panel(chrome, 0, 0.636 + 0.078 * j, -3.305, 1.138, 0.023, 0.021)
  // Only the driven ambulance has a hollow body. Traffic keeps a
  // single shell and can share baked geometry across the city.
  if (!playable) part(c, 0, 1.513, 1.04, w * 2, 2.679, 4.416)
  else {
    panel(c, 0, 0.335, 1.04, w * 2, 0.319, 4.416)
    panel(c, 0, 2.628, 1.04, w * 2, 0.449, 4.416)
    panel(c, 0, 1.513, -0.943, w * 2, 2.679, 0.446)
    panel(graphite, 0, 0.518, 1.043, 2.172, 0.084, 4.438)
    panel(reflective, 0, 2.43, 1.328, 1.865, 0.092, 3.873)
    panel(chrome, 0, 1.336, -0.613, 1.882, 1.728, 0.241)
    panel(graphite, 0, 1.556, -0.421, 0.954, 0.486, 0.16)
    for (const s of sides) {
      panel(c, (w - 0.101) * s, 1.513, 1.04, 0.202, 2.679, 4.416)
      panel(reflective, 0.801 * s, 1.041, 1.527, 0.281, 1.025, 3.296)
      panel(emerald, 0.761 * s, 1.582, 1.518, 0.37, 0.067, 3.33)
      for (let j = 0; j < 4; j++) panel(slate, 0.661 * s, 1.318, 0.392 + j * 0.741, 0.034, 0.21, 0.523)
    }
    k.root.doors = sides.map((s) => {
      const door = group(k.root, 0.919 * s, 0, 3.238)
      box(door, c, -s * 0.459, 1.454, 0, 0.902, 1.902, 0.113)
      box(door, glass, -s * 0.459, 1.831, 0.066, 0.701, 0.796, 0.049)
      box(door, graphite, -s * 0.459, 1.812, -0.072, 0.682, 0.718, 0.046)
      box(door, chrome, -s * 0.819, 1.336, 0.077, 0.046, 0.261, 0.062)
      box(door, reflective, -s * 0.459, 0.992, -0.064, 0.677, 0.751, 0.047)
      return door
    })
  }
  part(reflective, 0, 2.866, 1.02, w * 2 - 0.14, 0.099, 4.21)
  part(black, 0, 0.215, 3.279, 2.073, 0.163, 0.267)
  part(black, 0, 2.526, -1.173, 1.711, 0.378, 0.174)
  part(slate, 0, 2.616, -1.256, 1.85, 0.162, 0.257)
  part(slate, 0, 2.59, -1.886, 1.466, 0.123, 0.264)
  sign('AMBULANCE', '#21583e', '#f4fcda', 0, 2.431, -1.269, 1.579, 0.171, Math.PI)
  sign('AMBULANCE', '#254f3e', '#f6fbd9', 0, 2.501, 3.269, 1.474, 0.206)
  chevrons(
    k,
    playable ? 1.808 : 2.01,
    playable ? 0.905 : 0.825,
    3.279,
    playable ? 0.776 : 0.854,
    k.root.doors,
  )
  for (const s of sides) {
    const a = (s * Math.PI) / 2
    stick(c, [s * 0.918, 1.151, -2.749], [s * 0.798, 2.295, -2.156], 0.113)
    part(c, s * 0.951, 1.76, -1.253, 0.111, 1.153, 0.157)
    panel(black, s * 0.448, 1.543, -1.056, 0.708, 1.777, 0.123)
    part(light, s * 0.769, 0.838, -3.254, 0.295, 0.189, 0.076)
    part(c, s * 0.963, 1.418, -1.631, 0.144, 0.307, 0.831)
    for (let j = 0; j < 7; j++) {
      for (let n = 0; n < 2; n++)
        panel(
          (j + n) % 2 ? emerald : lemon,
          s * (w + 0.009),
          0.773 + 0.263 * n,
          -0.829 + j * 0.627,
          0.023,
          0.266,
          0.628,
        )
      if (j < 5) panel(emerald, s * (w + 0.012), 2.544, -0.711 + j * 0.796, 0.029, 0.083, 0.424)
    }
    for (let j = 0; j < 3; j++)
      panel(j % 2 ? emerald : lemon, s * 1.064, 0.918, -2.522 + j * 0.46, 0.019, 0.289, 0.454)
    sign('AMBULANCE', '#e4fb68', '#225241', 1.159 * s, 2.174, 1.008, 2.417, 0.292, a)
    sign('EMERGENCY', '#e4fb68', '#135b42', 1.159 * s, 1.889, 1.006, 1.696, 0.194, a)
    for (const [h, d] of [
      [0.41, 0.119],
      [0.126, 0.39],
    ])
      panel(emerald, 1.167 * s, 1.514, -0.554, 0.04, h, d)
    if (!playable) part(glass, s * 0.527, 1.797, 3.266, 0.744, 0.78, 0.06)
    part(tail, s * 0.984, 1.673, 3.278, 0.138, 0.703, 0.081)
    part(slate, s * 0.951, 2.651, 3.255, 0.275, 0.185, 0.045)
    part(chrome, s * 0.828, 0.606, 3.306, 0.041, 0.37, 0.058)
    part(black, s * 1.095, 0.161, -0.234, 0.157, 0.112, 1.528)
  }
  if (!playable) panel(black, 0, 1.488, 3.304, 0.029, 2.297, 0.021)
  if (playable) {
    for (let i = 0; i < 5; i++) part(emerald, 0, 2.959, -0.198 + i * 0.543, 1.096, 0.056, 0.038)
    part(black, 0, 2.957, 0.828, 0.659, 0.063, 0.602)
  }
  mirrors(1.131, 1.632, -2.041, black)
  plates(0.392, 0.397, -3.313, 3.322)
  cockpit({ x: 0.435, y: 0.987, z: -1.387, mat: graphite })
}

export function blueFleet(k) {
  const {
    spec,
    type,
    L,
    w,
    c,
    black,
    graphite,
    chrome,
    glass,
    light,
    tail,
    playable,
    skin,
    part,
    panel,
    sign,
    plates,
    mirrors,
    stick,
    disc,
    sides,
    crown,
    cockpit,
  } = k
  if (type === 'medic') return medical(k)
  const suv = type === 'response',
    gt = type === 'pursuit',
    belt = suv ? 1.176 : gt ? 0.873 : 0.967,
    h = spec.height
  const bar = barZ[type],
    nose = suv ? 0.278 : gt ? 0.109 : 0.172
  skin(c, [
    [-L, w * 0.81, nose + 0.047, belt * (suv ? 0.852 : 0.743)],
    [-L + 0.116, w * 0.936, nose, belt * 0.872],
    [-L + 0.396, w * 0.983, nose + 0.015, belt * 0.923, 0.068],
    [-spec.axle, w, nose, belt * 0.98, 0.079],
    [-0.855, w - 0.017, nose, belt + 0.036],
    [0, w - 0.023, nose, belt],
    [spec.axle, w, nose, belt + 0.013, 0.061],
    [L - 0.231, w * 0.961, nose + 0.029, belt + 0.064],
    [L, w * 0.861, nose + 0.126, belt + 0.012],
  ])
  const roofBack = gt ? 0.608 : suv ? 1.994 : 1.631
  crown(
    belt - 0.036,
    h,
    -0.591,
    roofBack,
    -1.336,
    gt ? 1.684 : suv ? 2.493 : 2.274,
    w * 0.956,
    c,
    black,
    glass,
  )
  if (!gt) part(c, 0, h - 0.057, roofBack + 0.084, w * 1.638, 0.089, 0.316)
  part(black, 0, nose + 0.123, -L - 0.013, 1.47, 0.189, 0.087)
  part(black, 0, belt * 0.674, -L - 0.041, gt ? 0.912 : 1.152, gt ? 0.232 : suv ? 0.461 : 0.32, 0.039)
  if (suv) {
    for (let j = -4; j <= 4; j++) part(chrome, j * 0.116, 0.79, -L - 0.061, 0.039, 0.383, 0.034)
    part(graphite, 0, 0.347, -L - 0.055, 1.989, 0.187, 0.156)
    part(graphite, 0, 0.351, L + 0.083, 1.978, 0.187, 0.164)
    part(graphite, 0, 1.506, L - 0.228, 0.098, 0.21, 0.159)
    for (const s of sides) {
      part(black, s * 1.052, 0.279, 0.044, 0.118, 0.122, 2.305)
      part(c, s * 0.939, 1.391, 2.233, 0.143, 0.62, 0.331).rotation.x = -0.523
      part(black, s * 0.811, 1.754, 2.34, 0.218, 0.069, 0.252)
    }
  }
  part(chrome, 0, belt * 0.696, -L - 0.069, 0.926, 0.037, 0.026)
  part(black, 0, nose + 0.116, L, 1.741, 0.214, 0.11)
  if (gt) part(black, 0, belt + 0.191, 2.163, 1.884, 0.069, 0.283)
  else part(graphite, 0, belt + 0.047, 2.298, 1.829, 0.032, 0.21)
  for (const s of sides) {
    const side = (s * Math.PI) / 2
    // Door relief, separate handles, wraparound lamps and sill trim.
    part(black, s * w * 0.942, nose + 0.046, 0, 0.096, 0.129, 2.628)
    panel(black, s * (w - 0.028), belt * 0.583, 0.058, 0.057, belt * 0.741, 0.024)
    panel(black, s * (w * 0.804), belt + (h - belt) * 0.434, 0.11, 0.161, h - belt, 0.116)
    if (!gt) panel(c, s * w * 0.794, belt + (h - belt) * 0.401, 1.184, 0.086, h - belt, 0.143)
    for (const z of [-0.013, 1.01]) part(chrome, s * (w - 0.012), belt - 0.083, z, 0.054, 0.054, 0.171)
    const lamp = part(
      light,
      s * 0.705,
      belt * 0.727,
      -L - 0.017,
      suv ? 0.413 : 0.456,
      suv ? 0.148 : 0.092,
      0.112,
    )
    lamp.rotation.y = -s * 0.27
    panel(light, s * 0.838, belt * 0.659, -L + 0.048, 0.049, 0.103, 0.064)
    part(tail, s * 0.688, belt * 0.867, L - 0.031, 0.393, 0.097, 0.12).rotation.y = s * 0.201
    if (!gt) {
      const z = suv ? 2.374 : 2.089
      part(black, s * 0.804, belt + 0.179, z, 0.16, 0.507, 0.154).rotation.x = suv ? -0.531 : -0.833
      part(tail, s * 0.809, belt + 0.183, z + 0.069, 0.112, 0.447, 0.107).rotation.x = suv ? -0.531 : -0.833
      panel(black, s * 0.848, 1.03, 1.321, 0.126, 0.108, 0.464)
    }
    disc(chrome, s * 0.671, nose + 0.17, L + 0.089, 0.121)
    if (gt) part(black, s * 0.51, belt + 0.098, 2.129, 0.049, 0.159, 0.11)
    if (suv || type === 'unit') panel(black, s * 0.666, h + 0.024, 0.559, 0.091, 0.079, 2.147)
    for (let j = 0; j < 6; j++) {
      const z = (j - 2.5) * 0.523
      if (j === 0 || j === 5) {
        panel(cobalt, s * (w + 0.015), belt - 0.165, z, 0.03, 0.143, 0.498)
        continue
      }
      const high = belt - 0.24
      for (let r = 0; r < 2; r++)
        panel((r + j) % 2 ? cobalt : lemon, s * (w - 0.006), high - 0.222 * r, z, 0.041, 0.223, 0.524)
    }
    sign('POLICE', '#eef6ff', '#114587', s * (w + 0.024), belt - 0.299, -0.446, 0.871, 0.225, side)
    for (let j = 0; j < 6; j++)
      panel(j % 2 ? cobalt : lemon, s * (w - 0.036), belt + 0.064, 1.627 - j * 0.526, 0.047, 0.047, 0.323)
    if (playable) {
      stick(black, [0.369 * s, belt + 0.083, -1.264], [-0.287 * s, belt + 0.1, -1.247], 0.016)
      part(cobalt, s * 0.178, belt + 0.093, 1.016, 0.177, 0.051, 0.116)
      part(black, s * 0.399, h + 0.044, bar, 0.064, 0.081, 0.219)
    }
  }
  part(graphite, 0, h + 0.099, bar, 1.473, 0.093, 0.274)
  part(slate, 0, h + 0.112, bar, 1.451, 0.081, 0.228)
  for (const s of sides) part(reflective, 0.169 * s, h + 0.116, bar, 0.079, 0.083, 0.241)
  const badge = sign('POLICE', '#eff6ff', '#123b90', 0, belt * 0.994, -1.76, 0.931, 0.263, Math.PI)
  badge.rotation.set(-Math.PI / 2 - 0.117, 0, Math.PI)
  chevrons(k, 1.607, nose + 0.267, L + 0.056, 0.287)
  sign('POLICE', '#eef2fc', '#143d88', 0, belt - 0.037, L + 0.044, 0.874, 0.194)
  if (!gt) {
    const antennaZ = h > 1.7 ? 1.3 : 1.42
    stick(black, [0, h, antennaZ], [0, h + 0.276, antennaZ + 0.116], 0.019)
  }
  plates(nose + 0.183, nose + 0.282, -L - 0.076, L + 0.081)
  mirrors(w + 0.018, belt + 0.151, -0.907, black)
  cockpit({ x: spec.seat[0], y: spec.seat[1], z: spec.seat[2], mat: graphite })
  if (playable) {
    part(black, 0, belt + 0.067, -0.496, 0.254, 0.185, 0.093)
    panel(cobalt, 0, belt + 0.068, -0.446, 0.218, 0.137, 0.029)
  }
}
