import { bronze, cream, bath, buff, dusk, joint, tau } from './mason.js'
import { entry, main, arrival, porchColumns, sides, circle, bays, southGate, towers, wings } from './plan.js'
import { leafColumn, windowBay, spire, cornice, minaret } from './stone.js'
import { bulb } from './roofs.js'

function driveCanopy(m) {
  const [x, z] = arrival
  for (const [a, b] of porchColumns[1]) leafColumn(m, a, b, -0.041, 5.139, 0.271, false)
  m.face(x, z).block(cream, 0, 4.931, 0, 9.042, 0.606, 8.231)
  // Recessed, stepped ceiling above the carriage drive
  m.turn(x, z, 24, [
    [0.01, 4.996],
    [0.989, 4.928, joint],
    [1.273, 4.916, cream],
    [1.414, 4.837, buff],
    [1.504, 4.924, cream],
    [2.239, 4.912, buff],
    [2.31, 4.797, dusk],
    [2.674, 4.908, cream],
    [2.961, 4.914, buff],
  ])
  for (let i = 0; i < 4; i++) {
    const a = (tau * i) / 4
    const f = m.face(x, z, a)
    const width = i % 2 === 0 ? 9.213 : 8.363,
      v = i % 2 === 0 ? 4.16 : 4.556
    f.block(buff, 0, 5.012, v, width, 0.178, 0.272, true)
    f.block(cream, 0, 5.215, v, width, 0.317, 0.4, true)
    f.trim('lotus', 0, 4.718, v + 0.136, width, 0.45)
    for (let j = -3; j <= 3; j++) {
      const [u, b] = circle(x, z, 3.909, a),
        r = j * 0.982
      const X = u + Math.cos(a) * r,
        Z = b - Math.sin(a) * r
      if (Math.abs(j) < 3) {
        m.turn(
          X,
          Z,
          6,
          [
            [0.23, 5.496],
            [0.22, 5.79, dusk],
            [0.312, 5.97, buff],
            [0.263, 6.129, cream],
            [0.081, 6.23, buff],
            [0, 6.437, bronze],
          ],
          0,
          true,
        )
      }
    }
  }
  for (const i of sides)
    for (const j of sides) {
      const X = x + i * 3.757,
        Z = z + j * 3.32
      minaret(m, X, Z, 5.019, 8.957, 0.693)
      if (!m.compact)
        for (const [a, b] of [
          [-0.96 * i, 0],
          [0, -0.962 * j],
        ])
          spire(m, X + a, Z + b, 5.379, 0.581)
    }
  bulb(m, x, z, 5.372, 3.326, 3.827, 20, 'entrance')
  const path = entry.slice().reverse()
  m.chain(path, (f, w, i) => {
    f.panel(bath, 0, -0.28, 0, w, 4.731, [0.763, 0.694, 0.57, 0.648])
    windowBay(m, f, 0, 0.17, 0.049, i === 2 ? 1.843 : 1.337, 3.628, i === 2 ? 'entrance' : 'blind', 0.359)
    cornice(f, w + 0.09, 4.36, 0)
  })
  m.face(x, -18.811).block(dusk, 0, 4.143, 0, 6.881, 0.223, 5.693)
}
function apartment(m, x) {
  for (const [j, w] of [
    [1, 7.943],
    [-1, 7.943],
    [2, 7.312],
  ]) {
    const a = (j * tau) / 4
    const high = x < 0 ? -21.878 : x > 30 ? -22.906 : -21.51
    const side = x < 0 ? (j > 0 ? -22.216 : -34.48) : x > 30 ? x + j * 4.5 : j > 0 ? 17.444 : 10.743
    const g = j === 2 ? m.face(x, high - 0.031, a) : m.face(side, -17.982, a)
    g.panel(bath, 0, -0.412, 0, w, 9.84, [0.609, 0.619, 0.968, 1])
    g.block(buff, 0, 4.443, 0.026, w + 0.121, 0.177, 0.368, true)
    windowBay(m, g, 0, 0.486, 0.092, 1.538, 3.579)
    windowBay(m, g, 0, 5.151, 0.073, 1.737, 2.811, 'sash', 0.345)
    for (const s of sides) {
      windowBay(m, g, s * w * 0.303, 0.561, 0.086, 1.039, 3.204)
      windowBay(m, g, s * w * 0.303, 5.19, 0.08, 1.014, 2.493, 'sash', 0.193)
    }
    g.trim('lead', 0, 8.513, 0.041, 5.418, 0.796, 0.261)
    cornice(g, w + 0.027, 9.41, 0.129)
  }
  for (const i of sides) {
    const key = x < 0 ? -21.887 : x > 30 ? -22.939 : -21.601
    const x0 = x + 3.41 * i
    leafColumn(m, x0, key, -0.25, 4.661, 0.146, false)
    leafColumn(m, x0, key, 4.474, 4.656, 0.141, false)
  }
  for (const i of sides)
    minaret(m, x + i * 2.749, x < 0 ? -20.99 : x > 30 ? -22.13 : -20.88, 8.771, 14.551, 0.642)
}
function gallery(m) {
  const f = m.face(28.96, -18.22, Math.PI)
  for (let i = -3; i <= 3; i++) {
    windowBay(m, f, i * 3.365, 0.486, 0.058, 1.612, 3.48, 'blind', 0.451)
    windowBay(m, f, i * 3.365, 5.149, 0.058, 1.377, 2.761, 'sash', 0.214)
    f.trim('balustrade', 3.365 * i, 4.463, 2.541, 3.375, 0.76)
    f.trim('lead', 3.365 * i, 8.31, 0.031, 3.364, 0.616, 0.162)
  }
  f.block(buff, 0, 4.091, 1.468, 24.39, 0.39, 3.19)
  f.block(cream, 0, 5.173, 2.552, 24.19, 0.121, 0.289)
  cornice(f, 24.38, 9.233, 0)
  for (const [x, z] of bays(28.96, -20.74, 23.57, 7)) leafColumn(m, x, z, 0.038, 4.33, 0.197, false)
  for (const x of towers) apartment(m, x)
  const north = m.face(47.203, -6.12, Math.PI * 0.5)
  for (let j = -2; j <= 2; j++) {
    windowBay(m, north, j * 3.01, 0.419, 0.02, 1.498, 3.592, 'blind', 0.363)
    windowBay(m, north, j * 3.01, 5.213, 0.02, 1.249, 2.868, 'sash', 0.209)
    north.trim('balustrade', j * 3.01, 4.68, 3.217, 3.013, 0.767)
  }
  cornice(north, 15.57, 9.284, 0.006)
  for (let j = -2.5; j < 3; j++) leafColumn(m, 50.394, -6.12 - j * 3.01, -0.08, 4.52, 0.197, false)
  north.block(cream, 0, 4.117, 1.691, 15.64, 0.54, 3.644)
  north.block(buff, 0, 5.364, 3.24, 15.621, 0.147, 0.287)
  const facade = m.face(49.01, 2.75, Math.PI * 0.5)
  const facade2 = m.face(48.455, 7.67, Math.PI * 0.5)
  const back = m.face(43.64, 9.111)
  for (let i = -1; i <= 1; i++) {
    windowBay(m, facade, i * 2.13, 0.429, 0.019, 1.101, 3.486)
    windowBay(m, facade, i * 2.13, 5.149, 0.017, 1.196, 2.727, 'sash')
  }
  windowBay(m, facade2, 0, 0.476, 0.046, 1.372, 3.685)
  cornice(facade, 7.21, 9.166, 0)
  cornice(facade2, 2.971, 6.976, 0)
  for (let i = -1; i <= 1; i++) {
    windowBay(m, back, i * 2.4, 0.481, 0.041, 1.263, 3.591)
    windowBay(m, back, i * 2.4, 4.746, 0.035, 1.133, 1.607, 'sash')
  }
  cornice(back, 9.609, 6.937, 0.096)
  cornice(m.face(44.705, 6.347), 8.61, 9.173, 0.04)
  bulb(m, 44.704, 2.741, 9.13, 3.249, 4.771, 16)
}
function westFront(m) {
  const f = m.face(main, -15.073, Math.PI)
  f.trim('lead', 0, 10.389, 0.039, 8.949, 0.974, 0.321)
  cornice(f, 11.06, 11.802, 0.061)
  for (let i = -2; i <= 2; i++) {
    windowBay(m, f, i * 2.027, 5.6, 0.053, 1.569, 3.636, 'saloon', 0.418)
    f.trim('balustrade', i * 2.027, 5.421, 0.362, 2.021, 0.732)
  }
  for (const i of sides) {
    minaret(m, main + i * 5.02, -14.781, 10.849, 16.511, 0.676)
    const u = main + i * 11.049,
      g = m.face(u, -13.514, Math.PI)
    for (let j = -2; j <= 2; j++) {
      windowBay(m, g, j * 2.079, 0.445, 0.042, 1.316, 3.431)
      windowBay(m, g, j * 2.079, 5.026, -1.569, 1.163, 2.422, 'sash', 0.243)
      g.trim('balustrade', j * 2.079, 4.291, 0.042, 2.098, 0.641)
    }
    for (let j = -2.5; j <= 2.5; j++) leafColumn(m, u + j * 2.079, -13.594, 0.069, 4.18, 0.108, false)
    cornice(g, 11.169, 4.26, 0.061)
    cornice(g, 11.169, 8.414, -1.548)
    m.face(u, -8.04).block(cream, 0, 8.339, 0, 3.73, 2.732, 0.89)
    m.face(u, -8.04).block(dusk, 0, 10.687, 0, 4.051, 0.204, 1.051)
    for (let j = -2; j <= 2; j++)
      m.turn(u + j * 0.673, -8.04, 6, [
        [0.212, 10.712],
        [0.212, 11.47, joint],
        [0.264, 11.516, bath],
        [0.223, 11.629, dusk],
        [0, 11.661, bronze],
      ])
  }
}
function kitchen(m) {
  const f = m.face(-52.083, 10.044)
  f.block(bath, 0, -0.453, 0, 4.265, 5.79, 0.081)
  cornice(f, 4.348, 5.294, 0.032, true)
  windowBay(m, f, 0, 0.143, 0.066, 1.859, 4.519, 'entrance', 0.161)
  for (const s of sides) leafColumn(m, -52.081 + s * 1.715, 10.232, -0.288, 5.477, 0.209)
  const g = m.face(-54.241, 2.54, -Math.PI / 2)
  for (let i = -3; i <= 3; i++) {
    const u = i * 2.106
    windowBay(m, g, u, 0.32, 0.014, 1.119, 3.276, i === 2 ? 'entrance' : 'blind')
    g.block(cream, u - 0.938, -0.234, 0.061, 0.217, 5.28, 0.341)
  }
  cornice(g, 15.011, 5.196, 0.02, true)
  const back = m.face(-28.35, -21.851, Math.PI)
  for (const s of sides) {
    const u = s * 4.871
    windowBay(m, back, u, 0.498, 0.069, 1.174, 3.255, 'sash')
    windowBay(m, back, u, 4.953, 0.069, 1.15, 2.422, 'sash')
  }
  for (const i of sides) {
    const f = m.face(i === -1 ? -22.214 : 10.741, -12.371, i === -1 ? Math.PI * 0.5 : -Math.PI * 0.5)
    windowBay(m, f, 0, 0.476, 0.044, 1.018, 2.796, 'sash')
    windowBay(m, f, 0, 4.912, 0.044, 1.024, 1.907, 'sash')
  }
}
function indiaGate(m) {
  const [x, z] = southGate
  for (const i of sides) {
    const f = m.face(x, z, (Math.PI * i) / 2)
    if (i === 1)
      for (const s of sides) {
        f.block(bath, 2.332 * s, -0.741, 0, 1.011, 9.893, 5.59)
        f.block(dusk, 2.321 * s, -0.144, 0, 1.154, 0.697, 5.792)
        f.block(cream, 2.321 * s, 0.491, 0, 1.183, 0.214, 5.869)
      }
    for (const s of sides) f.trim('square', s * 2.34, 0.911, 2.81, 0.719, 2.183, 0.123)
    // Cusped arch cut all the way through the gate. A stepped surround
    // follows it on both elevations and continues down to the plinth.
    const profile = (t, k, d) => {
      const phase = 1.533 * t
      const scallop = 0.117 * Math.abs(Math.sin(5 * t * Math.PI))
      return f.at(
        Math.sign(t) * (1.826 + k + scallop) * Math.abs(Math.sin(phase)),
        3.864 + (2.529 + k) * (1 - Math.abs(t)) ** 1.105 + scallop * 0.72,
        d,
      )
    }
    const n = m.compact ? 10 : 25
    for (let j = -n; j < n; j++) {
      const a = j / n,
        b = (j + 1) / n
      const l = profile(a, 0, 2.783),
        r = profile(b, 0, 2.783)
      m.surface([l, r, [r[0], 7.611, r[2]], [l[0], 7.611, l[2]]], bath, 0.131, [0.68, 0.729, 0.98, 0.972])
      m.surface([l, profile(a, 0, 0), profile(b, 0, 0), r], buff, 0.08)
      for (const [k, d, ink] of [
        [0, 2.796, dusk],
        [0.093, 2.855, cream],
        [0.192, 2.862, buff],
      ]) {
        m.surface(
          [profile(a, k, d), profile(b, k, d), profile(b, k + 0.097, d), profile(a, k + 0.097, d)],
          ink,
          0.21,
        )
      }
    }
    for (const s of sides) {
      f.block(cream, s * 1.981, 0.34, 2.815, 0.234, 3.621, 0.152)
      f.block(cream, s * 1.982, 3.561, 2.842, 0.339, 0.184, 0.243)
      f.trim('square', s * 1.982, 1.21, 2.899, 0.229, 2.182, 0.22)
    }
    f.trim('carved', 0, 6.537, 2.813, 0.742, 0.692, 0.112)
    cornice(f, 5.791, 7.827, 2.793)
  }
  for (const i of sides) {
    const f = m.face(x, z, i > 0 ? 0 : Math.PI)
    f.block(buff, 0, 1.224, 2.821, 4.317, 5.62, 0.056, true)
    f.trim('gate', 0, 6.671, 2.864, 3.763, 0.803, 0.083)
    for (const side of sides) {
      f.block(cream, side * 1.65, 0.02, 2.865, 0.293, 7.274, 0.248, true)
      f.trim('square', side * 1.54, 4.861, 3.007, 0.372, 1.717)
    }
    f.trim('lace', 0, 2.619, 2.908, 2.991, 3.16, 0.198)
    f.trim('carved', 0, 5.701, 2.932, 0.563, 0.586)
    f.block(dusk, 0, 0.012, 2.9, 5.58, 0.526, 0.247, true)
    f.block(cream, 0, 0.496, 2.963, 5.58, 0.164, 0.237, true)
    cornice(f, 5.55, 7.816, 2.848)
    for (const s of sides) {
      const u = x + s * 2.431,
        v = z + i * 2.713
      leafColumn(m, u, v, -0.139, 7.84, 0.272, false)
    }
    {
      const door = m.face(x, z + i * 1.798, 0)
      door.block(0x373f3d, 0, 0.119, 0, 2.479, 0.061, 0.035)
      for (const p of [-1, 1]) {
        door.block(0x384040, p * 1.294, -0.174, 0, 0.07, 3.11, 0.071)
        door.block(0x434336, 0, 1.142 * p + 0.963, 0, 2.596, 0.064, 0.047)
      }
      if (!m.compact)
        for (let j = 0; j < 15; j++) {
          const t = (j - 7) * 0.163
          door.block(0x383b37, t, -0.044, 0, 0.026, 2.384 + 0.163 * Math.abs(t), 0.025)
        }
    }
  }
  m.face(x, z).block(buff, 0, 7.519, 0, 5.641, 1.272, 5.643)
  for (let i = 0; i < 4; i++) {
    const f = m.face(x, z, (tau * i) / 4)
    f.block(cream, 0, 8.446, 2.798, 5.808, 0.29, 0.217)
    f.trim('finials', 0, 8.736, 2.699, 5.651, 0.488)
    for (const s of sides) f.trim('gate', s * 1.221, 7.863, 2.826, 2.441, 0.558)
  }
  for (const [a, b] of porchColumns[0]) {
    leafColumn(m, a, b, -0.127, 8.49, 0.419, false)
    minaret(m, a, b, 7.28, 11.748, 0.748)
  }
  bulb(m, x, z, 8.749, 2.247, 2.37, 18, 'gate')
}
export function court(m) {
  for (const w of wings) m.shell(w)
  gallery(m)
  westFront(m)
  kitchen(m)
  driveCanopy(m)
  indiaGate(m)
}
