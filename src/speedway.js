import {
  coachPanels,
  flankPoint,
  paintLine,
  grille,
  spoiler,
  exhaust,
  vents,
  sideNumber,
} from './coachPanels.js'
import { cabin, surface, moulding } from './bodywork.js'
const bow = (t) => 4 * t * (1 - t)
function tempest(k) {
  const {
    c,
    h,
    L,
    w,
    black,
    graphite,
    chrome,
    steel,
    ivory,
    light,
    tail,
    blue,
    panel,
    part,
    stick,
    sides,
    spec,
    plates,
    playable,
    sign,
  } = k
  const circuit = k.type === 'tempestgt'
  const accent = circuit ? blue : c
  // A pinched waist between two tall haunches. The nose drops sharply
  // between the front wheel wells to meet the splitter.
  const rows = [
    [-L, 0.761, 0.153, 0.386, 0.047],
    [-L + 0.088, 0.907, 0.119, 0.488, 0.055],
    [-2.103, 1.003, 0.114, 0.593, 0.084],
    [-1.74, w - 0.01, 0.123, 0.683, 0.111],
    [-spec.axle, w, 0.126, 0.754, 0.135],
    [-0.996, w - 0.041, 0.133, 0.812, 0.069],
    [-0.476, w - 0.093, 0.152, 0.847, 0.009],
    [0.315, w - 0.112, 0.144, 0.81, 0.043],
    [0.874, w - 0.05, 0.129, 0.807, 0.116],
    [spec.axle, w, 0.136, 0.829, 0.154],
    [1.891, w - 0.016, 0.167, 0.861, 0.099],
    [L - 0.117, 0.982, 0.194, 0.884, 0.049],
    [L, 0.86, 0.289, 0.851, 0.032],
  ]
  coachPanels(k, rows)
  cabin(k, {
    belt: 0.839,
    start: -1.219,
    front: -0.365,
    rear: 0.502,
    end: 1.553,
    base: 0.835,
    top: 0.656,
    roof: circuit ? c : black,
    post: black,
    wide: 0.17,
    lip: 0.104,
    curve: 0.069,
    cap: 0.041,
    visor: circuit,
    centre: 0.772,
    thick: 0.024,
  })
  part(black, 0, 0.129, -L + 0.086, 1.975, 0.064, 0.396)
  part(black, 0, 0.254, -L - 0.012, 1.089, 0.199, 0.104)
  grille(k, 0, 0.257, -L - 0.073, 0.711, 0.131, 4, false, graphite)
  part(graphite, 0, 0.446, L - 0.139, 1.733, 0.386, 0.287)
  part(black, 0, 0.688, L + 0.012, 1.684, 0.202, 0.081)
  part(black, 0, 0.297, L - 0.114, 1.846, 0.151, 0.526)
  for (let j = -4; j <= 4; j++)
    panel(black, j * 0.19, 0.232, L - 0.102, 0.026, 0.187, 0.479).rotation.x = -0.209
  for (const s of sides) {
    const air = (u, t) => [
      s * (0.573 + 0.371 * u + 0.014 * t - 0.021 * t * u),
      0.163 + 0.271 * t + 0.047 * u * t,
      -L - 0.064 + 0.115 * u ** 3 - 0.011 * t,
    ]
    surface(k, black, 16, 3, air, s > 0)
    moulding(k, c, 0.033, (t) => air(1, t), 5)
    moulding(k, c, 0.031, (u) => air(u, 1))
    moulding(k, black, 0.022, (u) => air(u, 0))
    for (let j = 0; j < 3; j++)
      moulding(
        k,
        steel,
        0.011,
        (u) => {
          const p = air(0.054 + 0.909 * u, 0.217 + 0.251 * j)
          p[2] -= 0.009
          return p
        },
        11,
      )
    stick(c, [s * 0.519, 0.158, -L - 0.074], [s * 0.654, 0.471, -L - 0.028], 0.075)
    // Lamp blades wrap over the nose into small raised fairings.
    const eye = (u, t) => [
      s * (0.538 + 0.402 * u),
      0.495 + 0.094 * u + 0.074 * t,
      -L - 0.027 + 0.236 * u * u + 0.146 * t,
    ]
    surface(k, black, 14, 4, eye, s > 0)
    for (const v of [0.272, 0.716])
      moulding(
        k,
        light,
        0.012,
        (u) => {
          const p = eye(u, v)
          p[2] -= 0.017
          return p
        },
        11,
      )
    moulding(
      k,
      circuit ? blue : c,
      0.019,
      (u) => [s * (0.36 + 0.174 * u * u), 0.509 + u * 0.311, -2.27 + 0.962 * u],
      10,
    )
    part(black, s * 0.702, 0.732, L + 0.001, 0.542, 0.132, 0.101).rotation.y = s * 0.131
    const sweep = (u) => [
      s * (0.251 + u * 0.668),
      0.754 + 0.045 * Math.sin(u * 3.2),
      L + 0.058 - 0.106 * u ** 3,
    ]
    moulding(k, tail, 0.024, sweep, 21)
    for (let i = 0; i < 4; i++) {
      const x = 0.692 + i * 0.064
      panel(tail, s * x, 0.703, L + 0.072 - 0.178 * (x - 0.642), 0.028, 0.081, 0.014).rotation.z = -s * 0.516
    }
    exhaust(k, s * 0.558, 0.487, L + 0.052, 0.18)
    part(black, s * 0.955, 0.161, 0, 0.177, 0.097, 2.061)
    panel(accent, s * 1.038, 0.145, 0, 0.033, 0.046, 2.042)
    // A deep triangular intake carved between the sill and rear shoulder.
    const vent = (u, t) => [
      s * (1.002 + 0.039 * u + 0.012 * t),
      0.231 + 0.511 * t - 0.019 * u + 0.078 * u * t,
      0.203 + 0.599 * u - 0.312 * t + 0.262 * u * t,
    ]
    surface(k, black, 12, 5, vent, s > 0)
    moulding(k, accent, 0.036, (t) => vent(0.962, t), 10)
    moulding(k, c, 0.031, (t) => vent(t, 0.99), 12)
    for (let j = 0; j < 3; j++) {
      const t = 0.473 + j * 0.13
      moulding(
        k,
        graphite,
        0.014,
        (u) => {
          const p = vent(t, u * 0.89)
          p[0] += 0.017 * s
          return p
        },
        5,
      )
    }
    moulding(
      k,
      c,
      0.053,
      (t) => [
        s * (0.615 + 0.219 * t),
        h - 0.048 - 0.211 * t + 0.024 * Math.sin(t * Math.PI),
        0.403 + 1.328 * t,
      ],
      18,
    )
    if (circuit) {
      sideNumber(k, s, '76', 0.547, -0.561, 0.427, '#faf4e2', '#142739')
      part(blue, s * 0.862, 0.147, -L + 0.086, 0.382, 0.052, 0.42)
      part(blue, s * 1.025, 0.361, -2.019, 0.045, 0.042, 0.377).rotation.x = 0.317
      panel(black, s * 1.018, 0.325, 1.968, 0.223, 0.468, 0.031).rotation.y = s * 0.095
    } else if (playable) {
      moulding(
        k,
        black,
        0.007,
        (u) => [s * (0.973 + 0.037 * (1 - u)), 0.247 + 0.542 * u, -0.922 + 0.144 * u],
        11,
      )
    }
  }
  vents(k, 0, 0.887, 1.407, 7, 0.084, 1.049, 0.081)
  if (circuit) {
    spoiler(k, 1.294, 2.16, 2.151, 0.378, 0.88)
    sign('TEMPEST', '#102035', '#e7f0fd', 0, 1.321, 2.373, 1.276, 0.085)
    const stripe = (x, m, width) => {
      surface(k, m, 3, 27, (u, v) => paintLine(rows, x + (u - 0.5) * width, -L + 0.152 + 1.218 * v), true)
    }
    stripe(0.031, blue, 0.409)
    stripe(-0.241, ivory, 0.046)
    stripe(0.292, ivory, 0.046)
  } else {
    part(c, 0, 0.902, L - 0.069, 1.96, 0.051, 0.171)
    plates(0.32, 0.482, -L - 0.097, L + 0.093)
  }
  if (playable)
    for (let j = -3; j <= 3; j++)
      panel(j % 2 ? chrome : steel, j * 0.033, 0.83, L + 0.019, 0.018, 0.042, 0.021)
}
export function speedway(k) {
  if (k.type === 'tempest' || k.type === 'tempestgt') tempest(k)
  else if (k.type === 'pulse') pulse(k)
  else if (k.type === 'riviera') riviera(k)
  else if (k.type === 'suzume') suzume(k)
  else if (k.type === 'cinder') cinder(k)
  else if (k.type === 'forest') forest(k)
  else if (k.type === 'albion') albion(k)
}

// Long-wheelbase EV. A shallow frameless canopy, unbroken matrix
// running lamps and a closed front taper distinguish it from the V12.
function pulse(k) {
  const { w, L, c, black, light, tail, playable, sides, part, plates, graphite, chrome, panel, aqua } = k
  const rows = [
    [-L, 0.762, 0.222, 0.53, 0.018],
    [-2.435, 0.891, 0.166, 0.62, 0.041],
    [-2.183, 1.004, 0.149, 0.727, 0.037],
    [-1.863, 1.033, 0.156, 0.78, 0.065],
    [-1.486, w, 0.157, 0.839, 0.068],
    [-1.14, 1.012, 0.156, 0.901, 0.023],
    [-0.367, 0.993, 0.159, 0.947, 0.018],
    [0.521, 0.997, 0.154, 0.946, 0.021],
    [1.279, 1.032, 0.161, 0.947, 0.066],
    [1.711, w, 0.164, 0.957, 0.074],
    [2.249, 0.974, 0.173, 0.904, 0.041],
    [2.404, 0.921, 0.246, 0.896, 0.013],
    [L, 0.813, 0.329, 0.819, 0.021],
  ]
  coachPanels(k, rows)
  const roof = cabin(k, {
    belt: 0.948,
    start: -1.29,
    front: -0.286,
    rear: 0.627,
    end: 1.891,
    base: 0.919,
    top: 0.763,
    centre: 0.493,
    doors: 2,
    roof: black,
    post: black,
    lip: 0.093,
    curve: 0.063,
    wide: 0.135,
  })
  for (const s of sides) {
    moulding(
      k,
      c,
      0.035,
      (t) => {
        const p = roof.flank(s, t, 1)
        p[0] += s * 0.021
        return p
      },
      19,
    )
    moulding(k, chrome, 0.009, (t) => roof.flank(s, t, 0), 20)
    // The lower black air blade tapers into the rear door.
    surface(
      k,
      black,
      13,
      3,
      (u, t) => [
        s * (0.986 + 0.031 * t - 0.019 * bow(u)),
        0.172 + 0.073 * t + 0.135 * t * u ** 3,
        -1.02 + 2.061 * u,
      ],
      s > 0,
    )
    moulding(k, aqua, 0.011, (u) => [s * 1.008, 0.182 + 0.128 * u ** 3, -1.041 + 2.084 * u], 15)
    if (playable)
      for (const z of [-0.87, 0.301, 0.951])
        moulding(
          k,
          black,
          0.0067,
          (t) => [
            s * (1.001 - 0.061 * (t - 0.44) ** 2 + 0.018 * Math.abs(z)),
            0.28 + t * 0.569,
            z + 0.083 * bow(t),
          ],
          9,
        )
    const air = (u, t) => [
      s * (0.692 + 0.219 * u + 0.028 * t),
      0.251 + 0.284 * t,
      -L - 0.016 + 0.094 * u ** 3 - 0.021 * t,
    ]
    surface(k, black, 9, 4, air, s > 0)
    moulding(k, light, 0.014, (t) => air(0.938, t), 7)
    moulding(
      k,
      graphite,
      0.037,
      (t) => [s * (0.833 + 0.119 * t), 0.681 + 0.103 * t, L - 0.071 - 0.163 * t],
      8,
    )
    panel(tail, s * 0.808, 0.364, L - 0.067, 0.159, 0.026, 0.044).rotation.y = 0.846 * s
    for (let j = 0; j < 4; j++)
      panel(black, s * (0.542 + 0.077 * j), 0.261, L - 0.117, 0.018, 0.106, 0.239).rotation.x = 0.17
  }
  const lamps = (s, t) => {
    const u = t * 2 - 1,
      x = Math.abs(u)
    return [
      u * 0.938,
      s < 0 ? 0.543 + 0.063 * x ** 2 + 0.022 * x ** 5 : 0.743 + 0.061 * x ** 3,
      s * (L + 0.039 - 0.143 * x ** 9),
    ]
  }
  for (const s of sides) {
    const path = (u) => lamps(s, u)
    moulding(k, black, s < 0 ? 0.049 : 0.083, path, 48)
    for (const lane of s < 0 ? [0] : [-0.026, 0.026]) {
      moulding(
        k,
        s < 0 ? light : tail,
        0.014,
        (u) => {
          const p = path(u)
          p[1] += lane
          p[2] += s * (s < 0 ? 0.051 : 0.079)
          return p
        },
        48,
      )
    }
    if (playable)
      for (const side of sides)
        for (let i = 0; i < 11; i++) {
          const [x, y, z] = path(0.5 + side * (0.293 + i * 0.018))
          panel(s < 0 ? light : tail, x, y, z + s * (s < 0 ? 0.056 : 0.083), 0.017, 0.068, 0.022).rotation.z =
            -side * 0.516
        }
  }
  part(black, 0, 0.231, -L - 0.013, 1.35, 0.124, 0.047)
  part(black, 0, 0.303, L - 0.002, 1.622, 0.141, 0.07)
  part(c, 0, 0.906, L - 0.092, 1.758, 0.053, 0.187)
  k.sign('P  U  L  S  E', '#1a2430', '#f2f1e5', 0, 0.611, L + 0.027, 0.407, 0.063)
  plates(0.347, 0.468)
}

function riviera(k) {
  const {
    L,
    w,
    c,
    black,
    graphite,
    light,
    tail,
    chrome,
    sides,
    plates,
    leather,
    biscuit,
    panel,
    part,
    playable,
  } = k
  const rows = [
    [-L, 0.714, 0.17, 0.447, 0.081],
    [-L + 0.067, 0.842, 0.147, 0.524, 0.092],
    [-2.058, 0.935, 0.139, 0.627, 0.092],
    [-1.663, 0.989, 0.131, 0.724, 0.104],
    [-1.348, w, 0.136, 0.776, 0.098],
    [-0.946, 0.938, 0.144, 0.821, 0.056],
    [-0.587, 0.924, 0.145, 0.796, 0.031],
    [0.132, 0.924, 0.14, 0.743, 0.071],
    [0.748, 0.945, 0.149, 0.81, 0.048],
    [1.348, w, 0.157, 0.785, 0.137],
    [1.821, 0.957, 0.187, 0.817, 0.108],
    [2.207, 0.884, 0.193, 0.815, 0.061],
    [L, 0.774, 0.269, 0.794, 0.056],
  ]
  // A lowered floor between the seats, raised scuttle and head fairings
  // leave room for the animated driver and a padded centre console.
  coachPanels(k, rows, false, { front: -0.534, rear: 0.623, floor: 0.371 })
  cabin(k, {
    belt: 0.833,
    start: -1.107,
    front: -0.338,
    base: 0.876,
    top: 0.719,
    roof: c,
    post: chrome,
    curve: 0.069,
    lip: 0.087,
    rear: 0.403,
    end: 0.713,
    open: true,
    doors: 0,
  })
  // Trim over the painted inner tub. The seat backs sit proud of the deck.
  part(black, 0, 0.413, 0.045, 1.349, 0.106, 1.16)
  part(leather, 0, 0.855, -0.579, 1.565, 0.109, 0.266)
  part(graphite, 0, 0.892, -0.547, 1.436, 0.067, 0.214)
  part(leather, 0, 0.598, 0.094, 0.207, 0.267, 1.034)
  panel(chrome, 0, 0.733, -0.05, 0.134, 0.023, 0.255)
  k.ball(black, 0, 0.771, -0.085, 0.061, 0.127, 0.095)
  for (const s of sides) {
    const x = s * 0.395
    part(biscuit, x, 0.541, 0.183, 0.514, 0.143, 0.468)
    part(biscuit, x, 0.762, 0.39, 0.499, 0.616, 0.131).rotation.x = 0.119
    part(leather, s * 0.692, 0.637, 0.054, 0.104, 0.419, 1.102)
    part(biscuit, x, 0.863, 0.392, 0.487, 0.314, 0.153).rotation.x = 0.119
    part(leather, x, 0.947, 0.548, 0.479, 0.333, 0.148)
    part(biscuit, x, 1.074, 0.454, 0.312, 0.223, 0.115)
    const hoop = (u) => [
      s * (0.402 + 0.211 * Math.cos(u * Math.PI)),
      0.928 + 0.397 * Math.sin(Math.PI * u),
      0.596,
    ]
    moulding(k, chrome, 0.032, hoop, 19)
    if (playable)
      for (let j = -3; j <= 3; j++)
        part(leather, x + j * 0.054, 0.834, 0.302, 0.015, 0.296, 0.019).rotation.x = 0.124
    part(leather, s * 0.771, 0.852, 0.088, 0.103, 0.109, 1.284)
    panel(chrome, s * 0.813, 0.88, 0.177, 0.046, 0.025, 1.103)
    surface(
      k,
      c,
      18,
      22,
      (u, t) => [
        s * 0.417 + 0.286 * (u * 2 - 1) * Math.sqrt(1 - t * 0.881),
        0.843 + 0.219 * bow(u) * (1 - t) ** 1.47,
        0.632 + t * 0.931,
      ],
      true,
    )
    moulding(k, black, 0.024, (u) => [s * 0.416 + 0.294 * (2 * u - 1), 0.846 + 0.212 * bow(u), 0.628], 12)
    for (const z of [0, 0.081]) {
      part(black, s * 0.945, 0.281 + z, 0.489, 0.043, 0.041, 0.65).rotation.x = -0.104
    }
    const eye = (u, t) => [
      s * (0.486 + 0.384 * u + 0.039 * t),
      0.532 + 0.086 * u + 0.124 * t,
      -L - 0.025 + 0.173 * u ** 3 + 0.186 * t,
    ]
    surface(k, black, 14, 5, eye, s > 0)
    for (const q of [0.281, 0.71])
      moulding(
        k,
        light,
        0.021,
        (u) => {
          const p = eye(u, q)
          p[2] -= 0.016
          return p
        },
        12,
      )
    moulding(k, chrome, 0.015, (u) => paintLine(rows, s * (0.381 + 0.215 * u), -2.107 + 0.935 * u))
    moulding(
      k,
      black,
      0.038,
      (u) => [s * (0.544 + 0.306 * u), 0.312 + 0.047 * u, -L - 0.043 + 0.079 * u * u],
      10,
    )
    for (let j = 0; j < 2; j++) k.lamps(1, s * (0.532 + 0.219 * j), 0.654, L - 0.03, 0.206, tail, black)
    exhaust(k, s * 0.709, 0.284, L - 0.028, 0.14)
    panel(chrome, s * 0.912, 0.705, 0.286, 0.023, 0.034, 0.178)
  }
  k.tube(black, 0.403, 0.871, -0.229, 0.158).rotation.x = -0.611
  k.disc(black, 0.403, 0.867, -0.225, 0.079, 0.062)
  part(black, 0, 0.177, -L + 0.119, 1.772, 0.078, 0.321)
  grille(k, 0, 0.346, -L - 0.021, 0.92, 0.243, 6, false, chrome)
  part(graphite, 0, 0.334, L - 0.027, 1.529, 0.173, 0.106)
  for (let j = -4; j <= 4; j++)
    panel(black, j * 0.124, 0.264, L - 0.058, 0.021, 0.113, 0.231).rotation.x = -0.37
  vents(k, 0, 0.853, 1.591, 6, 0.067, 1.041, 0.037)
  plates(0.323, 0.482, -L - 0.09, L + 0.048)
}

function suzume(k) {
  const { w, L, c, sides, tail, light, black, graphite, chrome, part, panel, plates, playable } = k
  const rows = [
    [-L, 0.764, 0.147, 0.592, 0.001],
    [-2.143, 0.876, 0.136, 0.633, 0.021],
    [-1.994, 0.912, 0.136, 0.676, 0.024],
    [-1.538, 0.957, 0.143, 0.744, 0.093],
    [-1.293, w, 0.151, 0.793, 0.075],
    [-0.969, 0.923, 0.159, 0.843, 0.043],
    [-0.498, 0.907, 0.149, 0.878, 0.013],
    [0.516, 0.916, 0.143, 0.901, 0.013],
    [1.06, 0.953, 0.139, 0.912, 0.026],
    [1.312, w, 0.156, 0.917, 0.041],
    [1.927, 0.919, 0.173, 0.926, 0.006],
    [2.167, 0.847, 0.222, 0.881, 0.018],
    [L, 0.751, 0.266, 0.878, 0.013],
  ]
  coachPanels(k, rows, true)
  cabin(k, {
    belt: 0.891,
    start: -0.981,
    front: -0.253,
    rear: 0.574,
    end: 1.631,
    top: 0.665,
    base: 0.851,
    lip: 0.063,
    curve: 0.066,
    thick: 0.026,
    wide: 0.228,
    centre: 0.612,
  })
  part(black, 0, 0.169, -L + 0.024, 1.807, 0.056, 0.235)
  grille(k, 0, 0.321, -L - 0.026, 0.922, 0.251, 8, false, graphite)
  part(black, 0, 0.541, -L - 0.019, 0.428, 0.107, 0.035)
  k.sign('Z R', '#07111a', '#c9d3e3', 0, 0.544, -L - 0.042, 0.159, 0.065, Math.PI)
  part(black, 0, 0.679, L + 0.008, 1.654, 0.233, 0.083)
  part(black, 0, 0.26, L - 0.087, 1.629, 0.129, 0.272)
  for (const s of sides) {
    const glass = (u, t) => [
      s * (0.26 + 0.567 * u),
      0.461 + 0.061 * u + 0.132 * t,
      -L - 0.035 + 0.059 * u ** 4 + 0.021 * t,
    ]
    surface(k, black, 12, 4, glass, s > 0)
    for (const t of [0.147, 0.774])
      moulding(
        k,
        light,
        0.014,
        (u) => {
          const p = glass(u, t)
          p[2] -= 0.013
          return p
        },
        9,
      )
    for (let i = 0; i < 3; i++) {
      k.disc(chrome, s * (0.623 - 0.125 * i), 0.553, -L - 0.053, 0.097, 0.032)
      k.disc(light, s * (0.623 - 0.125 * i), 0.553, -L - 0.073, 0.063, 0.016)
    }
    part(black, s * 0.679, 0.303, -L - 0.016, 0.278, 0.168, 0.079)
    part(graphite, s * 0.899, 0.164, 0.002, 0.161, 0.116, 1.927)
    part(c, s * 0.966, 0.219, 0.004, 0.066, 0.093, 1.811)
    moulding(k, black, 0.013, (t) => [s * (0.914 - 0.036 * t * t), 0.286 + 0.476 * t, -0.795 + 0.128 * t], 8)
    moulding(k, black, 0.03, (t) => [s * (0.932 + 0.006 * t), 0.441 + 0.039 * t, -0.891 + 0.293 * t], 6)
    for (let i = 0; i < 2; i++) {
      k.lamps(1, s * (0.485 + 0.219 * i), 0.692, L + 0.042, 0.188, tail, black)
      k.disc(black, s * (0.485 + 0.219 * i), 0.692, L + 0.104, 0.082)
    }
    panel(tail, 0.678 * s, 0.413, L + 0.006, 0.232, 0.047, 0.033)
    exhaust(k, s * 0.624, 0.255, L + 0.051, 0.171)
    if (playable) {
      moulding(k, c, 0.029, (u) => paintLine(rows, s * (0.296 + 0.204 * u), -1.993 + 0.946 * u), 15)
      for (let j = 0; j < 5; j++) {
        const p = paintLine(rows, s * 0.546, -1.476 + j * 0.067)
        panel(black, ...p, 0.204, 0.013, 0.037).rotation.x = -0.088
      }
    }
  }
  spoiler(k, 1.096, 2.029, 1.933, 0.255, 0.854, c)
  plates(0.282, 0.498, -L - 0.103, L + 0.044)
}

// Mid-engined hot hatch. Deep box flares, a short wheelbase and sill
// ducts ahead of the driven axle give it a square rear stance.
function cinder(k) {
  const { w, L, c, black, blue, aqua, light, tail, sides, part, panel, sign, plates, graphite } = k
  const rows = [
    [-L, 0.723, 0.179, 0.669],
    [-1.769, 0.823, 0.144, 0.769],
    [-1.571, 0.914, 0.134, 0.776],
    [-1.224, w, 0.121, 0.835],
    [-0.918, 0.921, 0.131, 0.918],
    [-0.511, 0.821, 0.136, 0.935],
    [0.222, 0.823, 0.136, 0.947],
    [0.616, 0.913, 0.148, 0.951],
    [1.18, w, 0.127, 0.986],
    [1.627, 0.916, 0.152, 0.954],
    [L, 0.868, 0.193, 0.938],
  ]
  coachPanels(k, rows, true)
  cabin(k, {
    belt: 0.94,
    start: -0.836,
    front: -0.322,
    rear: 1.138,
    end: 1.624,
    base: 0.793,
    top: 0.673,
    centre: 0.631,
    post: graphite,
    thick: 0.031,
    wide: 0.148,
  })
  part(black, 0, 0.324, -L - 0.006, 1.657, 0.133, 0.11)
  part(black, 0, 0.357, L - 0.013, 1.741, 0.153, 0.104)
  part(black, 0, 0.616, -L - 0.006, 1.482, 0.191, 0.055)
  grille(k, 0, 0.614, -L - 0.043, 0.684, 0.168, 5, false, graphite)
  part(black, 0, 0.697, L + 0.002, 1.636, 0.272, 0.043)
  part(c, 0, 1.382, 1.243, 1.454, 0.074, 0.342).rotation.x = -0.131
  part(black, 0, 1.353, 1.394, 1.407, 0.043, 0.115)
  sign('C I N D E R', '#15151a', '#f6ead7', 0, 0.732, L + 0.032, 0.657, 0.09)
  sign('TURBO', '#1b2026', '#ace4dc', 0, 0.603, L + 0.035, 0.396, 0.11)
  for (const s of sides) {
    part(light, s * 0.535, 0.609, -L - 0.042, 0.336, 0.164, 0.029)
    panel(k.orange, s * 0.736, 0.595, -L - 0.035, 0.063, 0.136, 0.033)
    part(black, s * 0.569, 0.222, -L - 0.034, 0.25, 0.085, 0.022)
    panel(k.ivory, s * 0.569, 0.23, -L - 0.053, 0.192, 0.061, 0.021)
    for (let i = 0; i < 3; i++)
      panel(i === 2 ? k.orange : tail, 0.691 * s, 0.602 + i * 0.084, L + 0.041, 0.237, 0.072, 0.049)
    panel(black, 0.814 * s, 0.752, -0.217, 0.032, 0.028, 1.034)
    panel(aqua, 0.839 * s, 0.49, -0.182, 0.053, 0.041, 1.186)
    part(c, 0.895 * s, 0.195, -0.026, 0.169, 0.131, 1.685)
    panel(aqua, 0.987 * s, 0.187, -0.021, 0.019, 0.057, 1.726)
    part(black, 0.914 * s, 0.582, 0.55, 0.088, 0.606, 0.374).rotation.x = -0.145
    for (let j = 0; j < 6; j++) panel(graphite, 0.964 * s, 0.316 + j * 0.087, 0.55, 0.041, 0.038, 0.339)
    part(blue, 0.957 * s, 0.92, 1.174, 0.079, 0.104, 0.85)
    panel(black, 0.959 * s, 0.838, 1.182, 0.054, 0.076, 0.792)
    for (let i = 0; i < 8; i++) panel(black, 0.989 * s, 0.948, 0.863 + i * 0.091, 0.031, 0.051, 0.028)
    part(black, 0.811 * s, 0.603, 1.747, 0.105, 0.518, 0.079)
    for (const z of [-1.209, 1.199]) panel(black, 0.829 * s, 0.141, z + 0.407, 0.218, 0.162, 0.044)
    if (s < 0) exhaust(k, s * 0.659, 0.218, L, 0.159)
    sign('TURBO', '#163d71', '#7bebe6', s * 0.853, 0.404, -0.251, 0.631, 0.114, (s * Math.PI) / 2)
  }
  vents(k, 0, 0.867, -1.066, 3, 0.069, 0.59, 0.19)
  plates(0.401, 0.478, -L - 0.062, L + 0.054)
}

function forest(k) {
  const { c, w, L, sides, blue, orange, chrome, tail, light, black, sign, part, panel, plates } = k
  const rows = [
    [-L, 0.771, 0.232, 0.72],
    [-1.928, 0.928, 0.199, 0.807],
    [-1.642, 0.958, 0.183, 0.829],
    [-1.244, w, 0.164, 0.874],
    [-0.787, 0.917, 0.172, 0.888],
    [-0.178, 0.897, 0.173, 0.901],
    [0.386, 0.908, 0.152, 0.922],
    [1.041, 0.96, 0.171, 0.956],
    [1.428, w, 0.15, 0.975],
    [1.874, 0.964, 0.187, 0.931],
    [L, 0.843, 0.218, 0.914],
  ]
  coachPanels(k, rows, true)
  cabin(k, {
    belt: 0.911,
    start: -0.882,
    front: -0.264,
    rear: 0.882,
    end: 1.916,
    base: 0.848,
    top: 0.718,
    wide: 0.106,
    thick: 0.044,
    centre: 0.562,
    visor: true,
  })
  part(blue, 0, 0.363, -L - 0.005, 1.835, 0.178, 0.122)
  part(blue, 0, 0.343, L, 1.837, 0.187, 0.112)
  part(black, 0, 0.598, -L - 0.024, 1.567, 0.253, 0.056)
  part(black, 0, 0.617, L, 1.67, 0.302, 0.055)
  part(c, 0, 1.447, 0.16, 0.482, 0.108, 0.489).rotation.x = 0.154
  panel(black, 0, 1.475, -0.084, 0.412, 0.061, 0.018)
  for (const s of sides) {
    part(blue, s * 0.935, 0.224, 0, 0.136, 0.128, 1.824)
    panel(black, s * 0.929, 0.606, 0, 0.013, 0.021, 1.666)
    for (const z of [-0.839, 1.842]) {
      part(orange, s * 0.823, 0.187, z, 0.319, 0.249, 0.037)
    }
    for (const sign of [-1, 1]) {
      const x = 0.647 * s + 0.106 * sign
      part(light, x, 0.611, -L - 0.071, 0.18, 0.145, 0.039)
      part(tail, x, 0.599, L + 0.048, 0.186, 0.189, 0.043)
    }
    const band = (t, x) =>
      flankPoint(k, s, 0.332 + 0.055 * t + 0.419 * ease(t) + 0.071 * x, 0.244 + 1.606 * t - 0.145 * x, 0.013)
    const ease = (t) => t * t * (3 - 2 * t)
    for (const [i, m] of [blue, c, orange].entries()) surface(k, m, 18, 2, (u, t) => band(u, i + t), s > 0)
    for (let i = 0; i < 2; i++) {
      const x = s * (0.389 - 0.249 * i),
        y = 0.571 + i * 0.052,
        z = -L - 0.181
      k.lamps(-1, x, y, z, 0.263, light, black)
      k.disc(black, x, y, z + 0.072, 0.268, 0.142)
      k.stick(chrome, [x, 0.453, z], [x, 0.379, z + 0.129], 0.032)
    }
    moulding(k, orange, 0.061, (u) => paintLine(rows, s * (0.354 + 0.096 * u), -1.982 + 1.119 * u), 15)
    sideNumber(k, s, '12', 0.632, -0.275, 0.598)
    exhaust(k, s * 0.577, 0.211, L - 0.008, 0.121)
  }
  for (let j = -5; j <= 5; j++) panel(black, j * 0.081, 1.167, 1.462, 0.039, 0.043, 0.8).rotation.x = 0.467
  spoiler(k, 1.372, 1.828, 1.968, 0.419, 0.956, blue)
  sign('F O R E S T', '#122235', '#f68335', 0, 1.411, 2.056, 1.36, 0.105)
  plates(0, 0.632, undefined, L + 0.048)
}

function albion(k) {
  const { c, w, L, light, tail, black, ivory, chrome, graphite, part, panel, plates, sides, sign } = k
  const rows = [
    [-L, 0.853, 0.111, 0.806, 0.015],
    [-2.261, 0.941, 0.102, 0.853, 0.021],
    [-1.699, 0.967, 0.099, 0.896, 0.023],
    [-1.421, w, 0.102, 0.922, 0.022],
    [-0.765, 0.921, 0.103, 0.939, 0.015],
    [0.556, 0.936, 0.105, 0.971, 0.016],
    [1.124, 0.974, 0.101, 0.984, 0.012],
    [1.468, w, 0.109, 0.999, 0.016],
    [2.236, 0.919, 0.117, 0.993, 0.017],
    [L, 0.861, 0.152, 0.949, 0.012],
  ]
  coachPanels(k, rows, true)
  cabin(k, {
    belt: 0.958,
    start: -1.058,
    front: -0.369,
    rear: 0.749,
    end: 1.66,
    base: 0.875,
    top: 0.737,
    centre: 0.531,
    doors: 2,
    edge: graphite,
    post: c,
    thick: 0.024,
    visor: true,
  })
  part(black, 0, 0.119, -L + 0.113, 2.002, 0.064, 0.424)
  part(black, 0, 0.657, -L - 0.028, 1.731, 0.181, 0.056)
  grille(k, 0, 0.279, -L - 0.036, 1.028, 0.218, 5, false, chrome)
  grille(k, 0, 0.672, -L - 0.047, 0.699, 0.129, 7, true, graphite)
  part(black, 0, 0.756, L, 1.783, 0.232, 0.061)
  part(black, 0, 0.199, L - 0.071, 1.913, 0.176, 0.243)
  part(ivory, 0, 0.493, L + 0.009, 1.666, 0.123, 0.042)
  for (const s of sides) {
    for (let i = 0; i < 2; i++) k.lamps(-1, s * (0.499 + 0.228 * i), 0.675, -L - 0.038, 0.179, light, chrome)
    part(tail, s * 0.631, 0.752, L + 0.023, 0.442, 0.159, 0.064)
    panel(ivory, s * 0.717, 0.738, L + 0.066, 0.249, 0.024, 0.024)
    part(black, s * 0.741, 0.317, -L - 0.013, 0.198, 0.162, 0.083)
    const z = 0.026
    part(black, s * 0.925, 0.187, z, 0.131, 0.136, 2.133)
    panel(ivory, s * 0.994, 0.205, z, 0.019, 0.067, 2.083)
    // Pale rising side graphics, race number and body-colour mirror caps.
    for (const [offset, thickness, ink] of [
      [0, 0.166, ivory],
      [-0.102, 0.061, black],
    ]) {
      surface(
        k,
        ink,
        92,
        5,
        (u, t) =>
          flankPoint(
            k,
            s,
            0.312 + 0.281 * u + 0.257 * u ** 3 + t * thickness + offset,
            -2.131 + 4.147 * u,
            0.012,
          ),
        s > 0,
      )
    }
    sideNumber(k, s, '80', 0.656, -0.427, 0.649)
    sign('ALBION', '#14233a', '#fffdea', s * 0.961, 0.463, 0.413, 0.811, 0.201, (s * Math.PI) / 2)
    part(black, s * 0.97, 0.328, -1.971, 0.081, 0.066, 0.345).rotation.x = 0.153
    for (let j = 0; j < 2; j++) exhaust(k, s * (0.589 + j * 0.126), 0.237, L + 0.051, 0.109)
    k.tube(black, s * 0.762, 0.851, -L - 0.051, 0.034)
    for (const [x, m] of [
      [0.384, ivory],
      [0.468, black],
    ]) {
      surface(
        k,
        m,
        3,
        22,
        (u, t) => paintLine(rows, s * (x + u * (m === black ? 0.026 : 0.084)), -L + 0.03 + t * 1.298),
        s > 0,
      )
    }
  }
  vents(k, 0, 0.898, -1.659, 4, 0.082, 0.612, 0.072)
  spoiler(k, 1.313, 2.229, 1.896, 0.328, 0.923, black)
  sign('B R I G H T O N', '#122651', '#ffffff', 0, 1.348, 2.411, 1.436, 0.096)
  sign('T C  8 0', '#1d2d41', '#f4fdff', 0, 0.612, -L - 0.088, 0.326, 0.059, Math.PI)
  plates(0, 0.759, undefined, L + 0.068)
}
