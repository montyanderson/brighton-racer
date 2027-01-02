import { coachPanels, exhaust, grille, paintLine, flankPoint } from './coachPanels.js'
import { surface, moulding, cabin } from './bodywork.js'
import { crease, bonnet, doors, blades, floor } from './undercliffTrim.js'
import { linked } from './movingTrim.js'

// A telescopic ram on either side carries the hinge pin. At speed the
// cambered lip rises out of the boot. Under brakes it rotates about the pin.
function airfoil(
  k,
  {
    y,
    z,
    span,
    chord,
    travel,
    split = 0,
    sweep = 0.029,
    arch = 0.018,
    paint = k.c,
    tip = 0,
    post = 0.51,
    flap = 0.813,
    rake = 0.106,
    track = false,
  },
) {
  const { sides, black, chrome, graphite, part, panel, playable } = k
  for (const s of sides) {
    const x = s * post
    part(black, x, y - 0.093, z, 0.087, 0.142, 0.105)
    part(graphite, x, y - 0.134, z + 0.025, 0.122, 0.128, 0.189)
  }
  linked(k, { y, z, lift: travel }, () => {
    for (const s of sides) {
      const x = s * post
      const h = travel + 0.076
      part(chrome, x, y - h * 0.5 - 0.003, z, 0.038, h, 0.041)
      part(black, x, y - h * 0.5 - 0.006, z + 0.029, 0.032, h, 0.042)
      part(graphite, x, y - 0.021, z, 0.084, 0.061, 0.083)
    }
  })
  linked(k, { y, z, lift: travel, rake, flap }, () => {
    for (const s of sides) {
      // Match both halves across the centreline, or leave an engine
      // chimney at the centre of a split wing.
      const curve = (u, t, d = 0) => {
        const f = split + (span - split) * u
        const pin = (post - split) / (span - split)
        return [
          s * f,
          y + arch * (u * u - pin * pin) + d + 0.032 * t - 0.019 * Math.sin(Math.PI * t),
          z + sweep * (pin ** 2 - u ** 2) + chord * (t - 0.191) * (1 - 0.157 * u ** 4),
        ]
      }
      surface(k, paint, 21, 7, (u, t) => curve(u, t, 0.018), s > 0)
      surface(k, graphite, 16, 5, (u, t) => curve(u, t, -0.015), s < 0)
      for (const end of [0, 1]) {
        surface(k, black, 21, 2, (u, t) => curve(u, end, t * 0.033 - 0.015), (s === 1) === (end === 0))
        if (end || playable)
          moulding(k, end ? paint : graphite, end ? 0.016 : 0.01, (t) => curve(t, end, 0.018), 18)
        if (end || split)
          surface(k, paint, 8, 2, (t, r) => curve(end, t, r * 0.033 - 0.015), (s === 1) === (end === 1))
      }
      if (tip) {
        const p = curve(1, 0.53)
        part(track ? k.c : graphite, ...p, 0.026, tip, chord * 0.997).rotation.x = -0.122
      }
      if (playable && track) moulding(k, k.ivory, 0.006, (t) => curve(t, 0.792, 0.028), 21)
    }
  })
}
// A shaped intake on each door, set back between a raised lip and the sill.
function intake(k, start, end, height, drop, depth, lower, accent) {
  for (const s of k.sides) {
    function edge(t, u, d = 0) {
      const v = drop * (0.127 + 0.873 * t)
      const z = start + (end - start) * t + u * v * 0.282
      return flankPoint(k, s, height - 0.172 * (1 - t) - u * v, z, 0.011 + depth * (1 - u) * t * t + d)
    }
    surface(k, k.black, 18, 7, edge, s < 0)
    moulding(
      k,
      k.c,
      (t) => 0.009 + 0.018 * t,
      (t) => edge(t, 0, 0.009),
    )
    moulding(k, lower, 0.018, (t) => edge(t, 1, 0.009))
    moulding(k, k.c, 0.023, (u) => edge(1, u, 0.014))
    if (accent) moulding(k, accent, 0.008, (t) => edge(t, 0.775, 0.014))
  }
}
// Lift the lens a few millimetres off the actual wing panel. The LED
// ribbons follow both the droop of the bonnet and the crown of the arch.
function fittedLight(k, s, map) {
  function point(u, t, depth = 0.012) {
    const [x, z] = map(u, t)
    const p = paintLine(k.panels.rows, s * x, z)
    p[1] += depth
    return p
  }
  surface(k, k.black, 14, 18, point, s > 0)
  for (const e of [0, 1]) {
    moulding(k, k.graphite, 0.012, (t) => point(e, t), 13)
    moulding(k, k.graphite, 0.011, (u) => point(u, e), 13)
  }
  return point
}
function morrow(k) {
  const { c, w, L, part, panel, disc, sides, black, light, tail, chrome, graphite, playable } = k
  coachPanels(k, [
    [-L, 0.663, 0.148, 0.378],
    [-2.224, 0.873, 0.101, 0.442, 0.081],
    [-2.024, 0.98, 0.118, 0.512, 0.097],
    [-1.717, 1.017, 0.116, 0.59, 0.148],
    [-1.378, w, 0.119, 0.652, 0.183],
    [-1.05, 0.984, 0.121, 0.763, 0.092],
    [-0.747, 0.948, 0.127, 0.816, 0.029],
    [-0.23, 0.911, 0.101, 0.816],
    [0.33, 0.929, 0.092, 0.827],
    [0.761, 0.98, 0.087, 0.836, 0.051],
    [1.343, w, 0.116, 0.837, 0.121],
    [1.786, 1.013, 0.15, 0.881, 0.049],
    [2.127, 0.958, 0.183, 0.864],
    [L, 0.873, 0.226, 0.8],
  ])
  cabin(k, {
    belt: 0.818,
    start: -1.056,
    front: -0.346,
    rear: 0.497,
    end: 1.533,
    base: 0.839,
    top: 0.657,
    edge: black,
    roof: graphite,
    post: black,
    curve: 0.096,
    centre: 0.579,
    wide: 0.213,
    doors: 0,
  })
  airfoil(k, {
    y: 0.926,
    z: 1.975,
    span: 0.877,
    chord: 0.337,
    travel: 0.179,
    arch: 0.021,
    split: 0.147,
    post: 0.553,
    sweep: 0.057,
    tip: 0.061,
  })
  floor(k, 0.089, 1.897, 1.872, 0.342)
  intake(k, -0.398, 0.719, 0.791, 0.477, 0.056, black, chrome)
  doors(
    k,
    0.789,
    0.224,
    [
      [-0.696, -0.808],
      [0.522, 0.351],
    ],
    graphite,
  )
  bonnet(k, black, [0.242, -2.211, 0.007], [0.619, -0.977, 0.008])
  part(black, 0, 0.274, -L + 0.022, 1.188, 0.231, 0.117)
  k.plates(0.268, 0.43, -L - 0.051, L + 0.019)
  part(black, 0, 0.657, L - 0.012, 1.731, 0.216, 0.09)
  part(graphite, 0, 0.499, L - 0.041, 1.649, 0.223, 0.148)
  k.sign('M O R R O W', '#191f23', '#e2e1dc', 0, 0.659, L + 0.038, 0.478, 0.067)
  for (const s of sides) {
    const led = fittedLight(k, s, (u, t) => [
      0.344 + 0.512 * u + 0.058 * t,
      -2.297 + 0.328 * u * u + (0.067 + 0.176 * Math.sin(u * Math.PI)) * t,
    ])
    for (const v of [0.115, 0.844]) moulding(k, light, 0.012, (t) => led(t, v, 0.025), 22)
    for (let i = 0; i < 3; i++) {
      const u = 0.353 + 0.192 * i
      moulding(k, light, 0.024, (t) => led(u - 0.049 + 0.098 * t, 0.486, 0.033), 7)
    }
    part(black, 0.719 * s, 0.282, -L + 0.073, 0.392, 0.213, 0.151).rotation.y = s * 0.39
    for (let i = 0; i < 4; i++)
      panel(graphite, s * (0.639 + 0.07 * i), 0.29, -L - 0.038 + i * 0.028, 0.027, 0.196, 0.078).rotation.z =
        -0.25 * s
    const side = (t) => [s * (0.576 + 0.235 * Math.sin(2.399 * t)), 1.169 - 0.253 * t, 0.497 + 1.451 * t]
    surface(
      k,
      c,
      19,
      8,
      (t, u) => {
        const p = side(t)
        p[0] += 0.131 * s * u
        p[1] -= u * (0.042 + 0.235 * (1 - t))
        p[2] -= 0.134 * u
        return p
      },
      s < 0,
    )
    moulding(k, c, 0.023, side)
    for (let i = 0; i < 3; i++) {
      const x = s * (0.39 + 0.16 * i)
      disc(tail, x, 0.658, L + 0.041, 0.117, 0.023)
      disc(black, x, 0.658, L + 0.057, 0.073, 0.022)
      if (playable) k.tube(tail, x, 0.658, L + 0.066, 0.054)
    }
    part(tail, 0.598 * s, 0.749, L + 0.036, 0.536, 0.021, 0.017)
    exhaust(k, 0.634 * s, 0.435, L - 0.015, 0.184)
    grille(k, 0.423 * s, 0.434, L, 0.201, 0.117, 4, false, graphite)
    k.part(black, s * 0.907, 0.141, 0.001, 0.156, 0.074, 1.78)
    if (playable)
      for (let i = 0; i < 5; i++) {
        const p = paintLine(k.panels.rows, 0.787 * s, -1.584 + i * 0.069)
        panel(black, ...p, 0.199, 0.028, 0.047).rotation.z = s * 0.229
      }
  }
  for (let i = 0; i < 6; i++)
    part(black, 0, 0.942 - 0.008 * i, 1.456 + 0.097 * i, 1.304, 0.032, 0.122).rotation.x = 0.151
  part(c, 0, 0.407, -L + 0.038, 0.112, 0.043, 0.073)
}

// Long-wheelbase battery coupe. A black canopy pinches into a central
// spine, with a pair of rising flaps either side of the rear glass.
function ray(k) {
  const { c, black, w, L, graphite, light, tail, sides, part, panel, chrome, aqua, playable } = k
  coachPanels(k, [
    [-L, 0.631, 0.215, 0.482],
    [-2.202, 0.811, 0.159, 0.517, 0.029],
    [-2.033, 0.939, 0.145, 0.606, 0.051],
    [-1.789, 1.017, 0.116, 0.679, 0.095],
    [-1.429, w, 0.115, 0.724, 0.137],
    [-1.162, 1.006, 0.111, 0.777, 0.089],
    [-0.765, 0.984, 0.099, 0.827, 0.034],
    [-0.121, 0.956, 0.087, 0.824, 0.015],
    [0.637, 0.988, 0.094, 0.867, 0.029],
    [1.069, 1.031, 0.119, 0.887, 0.052],
    [1.439, w, 0.135, 0.891, 0.072],
    [1.748, 1.02, 0.179, 0.917, 0.029],
    [2.056, 0.945, 0.274, 0.883],
    [L, 0.766, 0.411, 0.782],
  ])
  const cab = cabin(k, {
    belt: 0.834,
    start: -1.319,
    front: -0.491,
    rear: 0.472,
    end: 1.652,
    base: 0.869,
    top: 0.669,
    edge: black,
    roof: graphite,
    post: black,
    curve: 0.14,
    screen: 0.221,
    thick: 0.021,
    wide: 0.133,
    doors: 0,
    noMirrors: true,
  })
  floor(k, 0.117, 1.777, 1.689, 0.459)
  doors(
    k,
    0.848,
    0.264,
    [
      [-0.869, -0.829],
      [0.701, 0.556],
    ],
    c,
  )
  crease(k, c, [0.314, -0.783], [0.472, 0.777], 0.028)
  airfoil(k, {
    y: 0.961,
    z: 1.789,
    span: 0.853,
    chord: 0.351,
    travel: 0.144,
    split: 0.206,
    post: 0.492,
    arch: -0.008,
    sweep: 0.121,
    flap: 0.754,
  })
  part(black, 0, 0.279, L - 0.256, 1.403, 0.243, 0.352)
  part(black, 0, 0.633, L - 0.043, 1.549, 0.232, 0.163)
  part(graphite, 0, 0.431, L - 0.142, 1.426, 0.184, 0.285)
  k.plates(0.294, 0.485, -L - 0.041, L + 0.027)
  part(black, 0, 0.313, -L + 0.029, 1.106, 0.181, 0.12)
  for (const s of sides) {
    const lamp = (t) => [s * (0.022 + 0.874 * t), 0.51 + 0.162 * t ** 2, -2.269 + 0.339 * t ** 3.5]
    moulding(k, black, 0.059, lamp, 24)
    for (const d of [-1, 1])
      moulding(
        k,
        light,
        0.011,
        (t) => {
          const p = lamp(t)
          p[1] += d * 0.026
          p[2] -= 0.052
          return p
        },
        24,
      )
    // Inboard air curtains continue from the light ribbon to the floor.
    const arc = (t) => [
      s * (0.631 + 0.178 * t + 0.07 * Math.sin(Math.PI * t)),
      0.189 + 0.324 * t,
      -2.197 + 0.118 * t,
    ]
    moulding(k, black, 0.112, arc)
    moulding(k, c, 0.028, (t) => {
      const p = arc(t)
      p[0] += 0.089 * s
      p[2] -= 0.065
      return p
    })
    for (let i = 0; i < 4; i++) {
      const p = arc(0.141 + 0.196 * i)
      panel(aqua, p[0], p[1], p[2] - 0.114, 0.121 - 0.016 * i, 0.012, 0.011).rotation.y = s * 0.273
    }
    part(light, s * 0.731, 0.611, -2.135, 0.227, 0.042, 0.068).rotation.y = 0.565 * s
    const glassSide = (t) => cab.flank(s, t, 1)
    moulding(k, c, 0.041, glassSide, 23)
    const sill = (t) => flankPoint(k, s, 0.231 + 0.059 * t * t, -0.869 + t * 1.729, 0.017 + 0.053 * t)
    moulding(k, black, 0.084, sill, 22)
    moulding(k, aqua, 0.009, (t) => {
      const p = sill(t)
      p[0] += 0.081 * s
      p[1] += 0.017
      return p
    })
    const arcBack = (t) => [s * (0.023 + 0.813 * t), 0.659 + 0.087 * t ** 5, L + 0.046 - 0.079 * t ** 7]
    moulding(k, tail, 0.019, arcBack, 23)
    for (let i = 0; i < 11; i++) {
      const p = arcBack(0.347 + i * 0.054)
      part(tail, p[0], p[1] - 0.05, p[2], 0.027, 0.041, 0.018).rotation.z = s * -0.43
    }
    const camera = [s * 1.037, 0.957, -0.747]
    k.stick(black, [s * 0.829, 0.929, -0.688], camera, 0.031)
    k.ball(graphite, ...camera, 0.112, 0.058, 0.166)
    k.disc(chrome, s * 0.982, 0.951, -0.667, 0.04)
    if (playable) {
      const u = flankPoint(k, s, 0.638, 0.844, 0.011)
      k.disc(graphite, ...u, 0.119, 0.017).rotation.z = -Math.PI * 0.5
      k.disc(c, u[0] + s * 0.009, u[1], u[2], 0.101, 0.016).rotation.z = -Math.PI * 0.5
    }
    const ridge = (t) => [s * (0.121 - 0.073 * t), 1.259 - 0.339 * t ** 1.1, 0.414 + 1.619 * t]
    surface(
      k,
      c,
      21,
      9,
      (t, u) => {
        const p = ridge(t)
        p[0] *= u * 1.31
        p[1] += 0.071 * (1 - u * u) * Math.sin(t * Math.PI)
        return p
      },
      s < 0,
    )
    moulding(k, c, 0.021, ridge)
    // A recessed outlet in each front wing, edged by a narrow raised rib.
    for (const offset of [0, 0.018]) {
      const curve = (t) => {
        const p = paintLine(
          k.panels.rows,
          s * (0.621 + 0.162 * Math.sin(Math.PI * t) + offset),
          -1.972 + 0.89 * t,
        )
        p[1] += 0.017
        return p
      }
      moulding(
        k,
        offset ? c : black,
        (t) => (offset ? 0.022 : 0.065) * (0.219 + 0.781 * Math.sin(t * Math.PI)),
        curve,
      )
    }
  }
  k.sign('0 9', '#141918', '#c6f7f2', 0, 0.747, L + 0.05, 0.158, 0.055)
}

// Single-seat, long-tail track car. The glass bubble and snorkel sit
// between open side channels leading past the engine to high exhausts.
function krait(k) {
  const { L, w, c, black, graphite, chrome, sides, part, panel, light, tail, playable } = k
  coachPanels(k, [
    [-L, 0.389, 0.094, 0.279],
    [-2.324, 0.876, 0.079, 0.351, 0.069],
    [-2.143, 0.972, 0.072, 0.379, 0.181],
    [-1.854, 1.024, 0.074, 0.427, 0.318],
    [-1.448, w, 0.079, 0.541, 0.369],
    [-1.134, 0.986, 0.083, 0.629, 0.178],
    [-0.83, 0.926, 0.095, 0.693, 0.073],
    [-0.239, 0.897, 0.087, 0.683, 0.058],
    [0.417, 0.909, 0.083, 0.701, 0.039],
    [0.936, 1.002, 0.093, 0.69, 0.112],
    [1.418, w, 0.102, 0.717, 0.176],
    [1.856, 1.016, 0.123, 0.784, 0.057],
    [2.226, 0.93, 0.216, 0.796],
    [L, 0.789, 0.294, 0.766],
  ])
  cabin(k, {
    belt: 0.686,
    start: -1.356,
    front: -0.491,
    rear: 0.269,
    end: 1.678,
    base: 0.642,
    top: 0.371,
    curve: 0.122,
    wide: 0.117,
    screen: 0.324,
    thick: 0.027,
    cap: 0.076,
    post: black,
    roof: black,
    doors: 0,
    noMirrors: true,
  })
  floor(k, 0.079, 1.985, 1.948, 0.63, 0.834)
  airfoil(k, {
    y: 1.023,
    z: 2.056,
    span: 1.016,
    chord: 0.414,
    travel: 0.214,
    sweep: 0.046,
    arch: 0.026,
    paint: graphite,
    tip: 0.168,
    track: true,
    flap: 0.921,
  })
  intake(k, -0.611, 0.596, 0.731, 0.543, 0.047, black, k.ivory)
  part(black, 0, 0.226, -L + 0.105, 1.427, 0.198, 0.181)
  part(black, 0, 0.127, L - 0.291, 1.545, 0.194, 0.49)
  part(black, 0, 0.509, L - 0.036, 1.583, 0.469, 0.122)
  part(c, 0, 0.728, L - 0.017, 1.277, 0.058, 0.083)
  part(c, 0, 0.412, L - 0.031, 1.214, 0.042, 0.103)
  k.plates(0.22, 0.534, -L - 0.021, L + 0.033)
  k.sign('K R A I T', '#191f23', '#ffc189', 0, 0.655, L + 0.029, 0.379, 0.059)
  for (const s of sides) {
    const lens = fittedLight(k, s, (u, t) => [
      0.47 + 0.262 * t + (0.361 - 0.196 * t) * u,
      -2.253 + 0.602 * t + 0.153 * u,
    ])
    for (let j = 0; j < 5; j++)
      moulding(k, light, 0.016, (u) => lens(0.114 + 0.772 * u, 0.094 + 0.177 * j, 0.029), 12)
    moulding(k, light, 0.01, (t) => lens(0.93, t, 0.026))
    for (const t of [0.121, 0.198]) {
      part(black, 0.881 * s, t, -L + 0.148, 0.364, 0.043, 0.341).rotation.set(-0.177, 0.231 * s, 0.066 * s)
    }
    part(c, s * 0.945, 0.182, -2.088, 0.042, 0.174, 0.429).rotation.x = 0.337
    part(black, s * 0.91, 0.143, -2.187, 0.096, 0.11, 0.391)
    const sill = (t) => [
      s * (0.932 - 0.163 * Math.sin(Math.PI * t)),
      0.154 + 0.491 * t * t,
      -0.894 + 1.746 * t,
    ]
    moulding(k, c, 0.042, sill)
    // Mirror bridge and camera
    const p = [s * 0.99, 0.898, -0.876]
    k.stick(black, [s * 0.724, 0.723, -0.976], p, 0.038)
    part(c, ...p, 0.174, 0.079, 0.195)
    k.disc(chrome, p[0], p[1], p[2] + 0.09, 0.07)
    part(c, s * 0.521, 0.86, 1.994, 0.138, 0.177, 0.466).rotation.x = -0.272
    exhaust(k, s * 0.439, 0.562, L - 0.014, 0.191)
    const rail = (t) => [s * (0.191 + 0.713 * t), 0.79 - 0.059 * t, L - 0.196 * t ** 3]
    moulding(k, black, 0.072, rail)
    moulding(
      k,
      tail,
      0.022,
      (t) => {
        const v = rail(t)
        v[2] += 0.065
        return v
      },
      24,
    )
    part(tail, s * 0.744, 0.522, L - 0.036, 0.046, 0.221, 0.074).rotation.z = -0.169 * s
    for (let j = 0; j < 5; j++) {
      panel(graphite, s * (0.077 + 0.165 * j), 0.264, L - 0.172, 0.028, 0.247, 0.623).rotation.x = -0.229
    }
    const spine = (t) => [s * (0.228 + 0.736 * t - 0.169 * t * t), 1.073 - 0.209 * t, 0.314 + 1.292 * t]
    moulding(k, c, (t) => 0.037 + 0.039 * t, spine, 23)
    surface(
      k,
      graphite,
      19,
      3,
      (t, u) => {
        const p = spine(t)
        p[1] -= 0.221 * u
        p[0] += s * 0.068 * u
        return p
      },
      s > 0,
    )
    if (playable)
      for (let i = 0; i < 6; i++) {
        const [x, y, z] = paintLine(k.panels.rows, s * 0.841, -1.596 + i * 0.069)
        panel(black, x, y + 0.007, z, 0.196, 0.031, 0.034).rotation.z = 0.461 * s
      }
  }
  part(black, 0, 1.114, 0.383, 0.343, 0.127, 0.474)
  part(c, 0, 1.159, 0.364, 0.384, 0.056, 0.513)
  part(graphite, 0, 0.999, 1.062, 0.142, 0.194, 1.121).rotation.x = 0.16
  for (let i = 0; i < 10; i++)
    panel(black, 0, 0.997 - 0.018 * i, 0.811 + i * 0.107, 0.704 + i * 0.051, 0.036, 0.147).rotation.x = -0.041
  bonnet(k, graphite, [0.145, -2.424, 0.084], [0.331, -1.291, 0.17])
  bonnet(k, k.ivory, [0.224, -2.388, 0.024], [0.441, -1.238, 0.029])
}

// Long four-door fastback with a flush full-width lip and fluted grille.
function caldera(k) {
  const { w, L, black, c, part, panel, graphite, chrome, tail, light, sides, playable } = k
  coachPanels(k, [
    [-L, 0.799, 0.188, 0.638],
    [-2.435, 0.898, 0.139, 0.719, 0.021],
    [-2.188, 0.951, 0.119, 0.758, 0.042],
    [-1.881, 0.979, 0.131, 0.813, 0.058],
    [-1.552, w, 0.136, 0.869, 0.021],
    [-1.119, 0.956, 0.135, 0.911],
    [-0.715, 0.945, 0.124, 0.926],
    [0.076, 0.928, 0.116, 0.917],
    [0.753, 0.942, 0.115, 0.934],
    [1.254, 0.979, 0.119, 0.952],
    [1.571, w, 0.124, 0.987],
    [1.964, 0.981, 0.141, 1.012],
    [2.333, 0.949, 0.196, 0.976],
    [L, 0.832, 0.252, 0.911],
  ])
  const cab = cabin(k, {
    belt: 0.93,
    start: -1.079,
    front: -0.34,
    rear: 0.865,
    end: 2.083,
    base: 0.866,
    top: 0.721,
    post: graphite,
    roof: c,
    screen: 0.132,
    centre: 0.457,
    thick: 0.024,
    wide: 0.087,
    curve: 0.072,
    doors: 0,
  })
  airfoil(k, {
    y: 1.009,
    z: 2.252,
    span: 0.848,
    chord: 0.309,
    travel: 0.091,
    arch: -0.007,
    sweep: 0.038,
    rake: 0.061,
    flap: 0.692,
  })
  doors(
    k,
    0.913,
    0.251,
    [
      [-0.936, -0.982],
      [0.278, 0.141],
      [1.319, 1.037],
    ],
    chrome,
  )
  crease(k, c, [0.739, -2.208], [0.835, 2.409], 0.011)
  crease(k, chrome, [0.23, -1.043], [0.247, 1.047], 0.014)
  grille(k, 0, 0.484, -L - 0.004, 0.904, 0.351, 19, true, chrome)
  part(chrome, 0, 0.673, -L - 0.021, 0.942, 0.033, 0.06)
  part(black, 0, 0.211, -L + 0.019, 1.724, 0.077, 0.089)
  part(black, 0, 0.359, L - 0.024, 1.684, 0.239, 0.113)
  part(graphite, 0, 0.732, L - 0.029, 1.65, 0.173, 0.082)
  for (const s of sides) {
    const wrap = (t) => [s * (0.454 + 0.398 * t), 0.655 + 0.102 * t, -2.567 + 0.22 * t * t]
    moulding(k, black, 0.077, wrap, 21)
    for (let i = 0; i < 4; i++) {
      const p = wrap(0.129 + 0.223 * i)
      part(light, p[0], p[1], p[2] - 0.073, 0.069, 0.067, 0.029).rotation.y = 0.549 * s
    }
    for (const d of [-1, 1])
      moulding(k, light, 0.012, (t) => {
        const p = wrap(t)
        p[1] += d * 0.05
        p[2] -= 0.061
        return p
      })
    moulding(k, chrome, 0.012, (t) => cab.flank(s, t, 0), 28)
    moulding(k, graphite, 0.021, (t) => cab.flank(s, 0.759, t))
    grille(k, s * 0.652, 0.387, -L + 0.014, 0.318, 0.22, 4)
    part(black, s * 0.838, 0.407, -L + 0.114, 0.067, 0.277, 0.121).rotation.y = 0.389 * s
    for (let i = 0; i < 2; i++) exhaust(k, s * (0.575 + 0.127 * i), 0.29, L + 0.004, 0.115)
    part(tail, 0.12 * s, 0.768, L + 0.033, 0.244, 0.019, 0.017)
    if (playable) {
      for (let i = 0; i < 3; i++) {
        const p = flankPoint(k, s, 0.634 - i * 0.046, -0.944, 0.012)
        part(chrome, ...p, 0.019, 0.023, 0.116)
      }
      part(graphite, s * 0.936, 0.169, 0.013, 0.093, 0.099, 2.127)
      k.sign('8', '#181e23', '#c0cad6', s * 0.948, 0.546, -0.936, 0.054, 0.047, Math.PI * 0.5 * s)
    }
  }
  bonnet(k, c, [0.363, -2.396, 0.031], [0.57, -0.937, 0.037], 0.002)
  bonnet(k, black, [0.437, -2.513, 0.007], [0.761, -0.932, 0.008])
  blades(k, 0.538, 0.756, L + 0.02, 0.574, 0.043, 6)
  k.plates(0.378, 0.555, -L - 0.057, L + 0.013)
  k.sign('C A L D E R A', '#18212a', '#dce8f4', 0, 0.681, L + 0.026, 0.36, 0.05)
}
const designs = { morrow, ray, krait, caldera }
export function wingCars(k) {
  designs[k.type](k)
}
