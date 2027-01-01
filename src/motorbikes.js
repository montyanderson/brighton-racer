import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { box, group, mesh, orb, pole, tau, v } from './art.js'

// One immutable set of spoked wheels per design. The brake calliper never
// rotates with the rim. Both faces are visible from the side of the bike.
const tyre = new T.TorusGeometry(0.763, 0.237, 12, 52).rotateY(Math.PI / 2)
const hoop = new T.TorusGeometry(1, 0.048, 6, 38).rotateY(Math.PI / 2)
const lip = new T.RingGeometry(0.77, 1, 44).rotateY(Math.PI / 2)
const disc = new T.CylinderGeometry(0.5, 0.5, 1, 38).rotateZ(Math.PI / 2)
const wheelData = new Map()
const visor = new T.MeshStandardMaterial({ color: 0x233c46, metalness: 0.53, roughness: 0.11 })
visor.userData.coat = 'glass'
const brake = new T.MeshStandardMaterial({ color: 0xf83916, metalness: 0.27, roughness: 0.39 })

function rollingKit(o, front) {
  const { spec, rimChrome, chrome, rubber, black, ivory, graphite, gold } = o
  const { bike, radius: r } = spec
  const cross = bike === 'cross',
    mod = bike === 'step',
    rr = bike === 'race'
  const width = front ? (cross ? 0.094 : 0.116) : rr ? 0.203 : mod ? 0.126 : 0.149
  const key = spec.slot * 2 + Number(front)
  if (wheelData.has(key)) return wheelData.get(key)
  const rim = new T.Group()
  mesh(rim, tyre, rubber, 0, 0, 0, width / 0.474, r, r)
  mesh(rim, disc, graphite, 0, 0, 0, width * 0.85, r * 0.38, r * 0.38)
  for (const s of [-1, 1]) {
    mesh(rim, hoop, rimChrome, s * width * 0.278, 0, 0, r * 0.59, r * 0.63, r * 0.63)
    mesh(rim, hoop, rr ? gold : chrome, s * width * 0.378, 0, 0, r * 0.25, r * 0.652, r * 0.652)
    if (mod || bike === 'cruise') {
      const d = mesh(rim, lip, ivory, s * width * 0.487, 0, 0, 1, r * 0.851, r * 0.851)
      if (s < 0) d.rotation.y = Math.PI
    }
    const x = s * width * 0.43
    mesh(rim, disc, chrome, x, 0, 0, 0.008, r * (front ? 1.012 : 0.823), r * (front ? 1.012 : 0.823))
    mesh(rim, disc, graphite, x + s * 0.006, 0, 0, 0.006, r * 0.569, r * 0.569)
    for (let j = 0; j < 12; j++) {
      const a = (j * tau) / 12
      mesh(
        rim,
        disc,
        black,
        x + s * 0.005,
        Math.cos(a) * r * (front ? 0.42 : 0.35),
        Math.sin(a) * r * (front ? 0.42 : 0.35),
        0.006,
        0.024,
        0.024,
      )
    }
  }
  const n = mod ? 6 : rr ? 9 : 28
  for (let j = 0; j < n; j++) {
    const a = (j * tau) / n
    box(
      rim,
      rimChrome,
      0,
      Math.cos(a) * r * 0.378,
      Math.sin(a) * r * 0.378,
      n > 10 ? 0.009 : width * 0.49,
      r * 0.538,
      n > 10 ? 0.009 : 0.039,
    ).rotation.x = a + (rr ? 0.258 : mod ? 0 : (j % 2 ? 1 : -1) * 0.225)
  }
  if (cross)
    for (let j = 0; j < 42; j++) {
      const a = (j * tau) / 42
      box(
        rim,
        rubber,
        0,
        Math.cos(a) * (r - 0.007),
        Math.sin(a) * (r - 0.007),
        width * 0.876,
        0.025,
        0.022,
      ).rotation.set(a, 0, (j % 2 ? 1 : -1) * 0.138, 'XYZ')
    }
  const sets = new Map()
  for (const m of rim.children) {
    m.updateMatrix()
    const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
    geo.applyMatrix4(m.matrix)
    geo.deleteAttribute('uv')
    if (!sets.has(m.material)) sets.set(m.material, [])
    sets.get(m.material).push(geo)
  }
  const result = Array.from(sets, ([mat, p]) => [mat, mergeGeometries(p)])
  wheelData.set(key, result)
  return result
}

function wheels(o) {
  const { spec, body, root, playable, black, rubber, chrome, rimChrome } = o
  const { radius: r, axle: l } = spec
  for (const s of [-1, 1]) {
    if (playable) {
      const hub = group(root, 0, r, s * l),
        rim = group(hub)
      for (const [mat, geo] of rollingKit(o, s < 0)) mesh(rim, geo, mat, 0, 0, 0)
      box(hub, brake, 0.069, 0.024, 0.087, 0.05, 0.102, 0.057)
      mesh(hub, disc, black, 0, 0, 0, 0.237, 0.061, 0.061)
      o.wheels.push({ hub, rim })
    } else {
      mesh(body, tyre, rubber, 0, r, s * l, 0.281, r, r)
      mesh(body, disc, black, 0, r, s * l, 0.063, 1.31 * r, 1.31 * r)
      mesh(body, disc, rimChrome, 0, r, s * l, 0.086, 0.89 * r, 0.89 * r)
      mesh(body, disc, chrome, 0, r, s * l, 0.2, 0.23 * r, 0.23 * r)
    }
  }
}

// Tyre hugger, saddle, a curved exhaust assembled from tapered sections,
// swing arms and steering head are common. Everything above the frame is
// laid out to suit a particular rider posture and wheelbase.
export function motorbike(o) {
  const {
    spec,
    body,
    c,
    black,
    chrome,
    light,
    tail,
    rubber,
    ivory,
    graphite,
    leather,
    orange,
    gold,
    steel,
    glass,
    panel,
    ball,
    part,
    sign,
    stick,
    skin,
    sides,
    disc: lens,
  } = o
  const {
    bike,
    axle: l,
    radius: r,
    seat: [, y, z],
  } = spec
  const mod = bike === 'step',
    rr = bike === 'race',
    cruise = bike === 'cruise',
    cross = bike === 'cross'
  const {
    grips: [bar, h, b],
  } = spec
  wheels(o)
  const pipe = (m, p, d) => {
    for (let i = 1; i < p.length; i++) stick(m, p[i - 1], p[i], d)
  }
  const lamp = (x, y, z, d, colour = light) => {
    lens(chrome, x, y, z, d, 0.062)
    lens(colour, x, y, z - 0.033, d * 0.85, 0.023)
  }
  function fender(m, front, yaw, span, w) {
    const x = front ? -l : l
    for (let i = 0; i < 13; i++) {
      const a = yaw + span * (i / 12 - 0.5)
      panel(
        m,
        0,
        r + (r + 0.04) * Math.cos(a),
        x + (r + 0.04) * Math.sin(a),
        w,
        0.035,
        ((r + 0.06) * span) / 11.6,
      ).rotation.x = a
    }
  }
  if (!cross) fender(c, true, rr ? -0.24 : 0, rr ? 1.61 : 2.38, mod ? 0.158 : 0.174)
  if (!rr && !cross) fender(c, false, 0.47, 2.46, mod ? 0.22 : 0.206)
  const rake = cruise ? 0.342 : 0.193
  for (const s of sides) {
    const q = s * (mod ? 0.082 : 0.097)
    stick(chrome, [q, r - 0.029, -l], [q, h - 0.052, -l + rake], 0.054)
    stick(
      rr || cross ? gold : graphite,
      [q, r + 0.209, -l + rake * 0.34],
      [q, h - 0.085, -l + rake * 0.946],
      0.07,
    )
    pipe(
      chrome,
      [
        [0, h - 0.129, -l + rake],
        [s * bar * 0.55, h - 0.031, b - 0.054],
        [s * bar, h, b],
      ],
      0.033,
    )
    const end = s * bar
    stick(rubber, [end - s * 0.072, h, b - 0.021], [end + s * 0.073, h, b + 0.022], 0.044)
    stick(chrome, [end - s * 0.059, h + 0.017, b - 0.021], [end + s * 0.083, h + 0.01, b - 0.057], 0.011)
    if (!cross) {
      stick(chrome, [end - s * 0.077, h + 0.02, b], [end + s * 0.014, h + 0.169, b - 0.042], 0.014)
      ball(
        mod || cruise ? chrome : c,
        end + s * 0.023,
        h + 0.168,
        b - 0.04,
        0.139,
        mod ? 0.129 : 0.089,
        0.065,
      )
      ball(glass, end + s * 0.023, h + 0.168, b - 0.017, 0.127, mod ? 0.115 : 0.077, 0.024)
    }
    if (!mod) {
      stick(graphite, [0.084 * s, r + 0.009, 0.049], [0.096 * s, r, l], 0.072)
      stick(chrome, [0.093 * s, r, l - 0.105], [0.103 * s, y - 0.063, z + 0.061], 0.035)
      for (let j = 0; j < 11; j++) {
        const t = j / 10
        panel(
          rr ? gold : steel,
          0.097 * s,
          r + 0.045 + t * (y - r - 0.129),
          l - 0.129 - t * (l - z - 0.191),
          0.066,
          0.017,
          0.066,
        ).rotation.x = 0.51
      }
      pipe(
        c,
        [
          [s * 0.129, y - 0.096, 0.006],
          [s * 0.128, r - 0.129, -0.113],
          [s * 0.094, r + 0.073, -0.342],
          [s * 0.09, h - 0.21, -l + rake],
        ],
        0.046,
      )
      const peg = rr ? 0.248 : cross ? 0.052 : -0.209
      stick(chrome, [s * 0.093, r - 0.032, peg], [s * 0.313, r - 0.032, peg], 0.042)
    }
  }
  // Housing, face and needle of the instruments, visible over the bars.
  for (const s of mod ? [0] : sides) {
    const x = s * 0.054
    part(black, x, h + 0.024, b - 0.119, 0.112, 0.115, 0.071).rotation.x = -0.684
    lens(mod ? ivory : glass, x, h + 0.041, b - 0.094, 0.094, 0.008).rotation.x = -0.684
    part(mod ? tail : light, x, h + 0.05, b - 0.074, 0.056, 0.007, 0.007).rotation.z = 0.41
  }
  if (mod) {
    // Pressed step-through shield, fluted running board, spare wheel cowls
    // and a chrome luggage rack with twin rails.
    part(c, 0, 0.337, 0, 0.432, 0.085, 0.721)
    for (let i = -3; i <= 3; i++) panel(chrome, i * 0.056, 0.381, -0.087, 0.016, 0.009, 0.431)
    skin(c, [
      [-0.523, 0.144, 0.682, 0.938],
      [-0.468, 0.268, 0.409, 0.973],
      [-0.408, 0.277, 0.34, 0.951],
      [-0.315, 0.228, 0.301, 0.482],
      [-0.281, 0.136, 0.304, 0.379],
    ])
    for (const s of sides) {
      pipe(
        chrome,
        [
          [s * 0.21, 0.361, -0.292],
          [s * 0.269, 0.57, -0.41],
          [s * 0.254, 0.95, -0.433],
          [0, 0.951, -0.473],
        ],
        0.021,
      )
      ball(orange, s * 0.223, 0.78, -0.469, 0.044, 0.123, 0.057)
    }
    part(c, 0, 0.906, -0.471, 0.146, 0.441, 0.117).rotation.x = 0.13
    part(c, 0, h, -0.439, 0.443, 0.166, 0.157)
    lamp(0, h, -0.529, 0.182)
    for (const s of sides)
      for (let i = 0; i < 2; i++) {
        const a = s * (0.127 + i * 0.113)
        stick(chrome, [s * 0.111, 0.894, -0.5], [a, 0.92 - i * 0.051, -0.592], 0.018)
        lamp(a, 0.92 - i * 0.051, -0.591, 0.091, i ? gold : light)
      }
    skin(c, [
      [-0.064, 0.126, 0.336, 0.396],
      [0.122, 0.209, 0.253, 0.706],
      [0.331, 0.241, 0.229, 0.725],
      [0.599, 0.196, 0.276, 0.693],
      [0.869, 0.102, 0.317, 0.581],
    ])
    for (const s of sides) {
      ball(c, s * 0.163, 0.484, 0.477, 0.265, 0.396, 0.722)
      part(ivory, s * 0.289, 0.475, 0.445, 0.011, 0.055, 0.294)
      for (let j = 0; j < 4; j++)
        part(chrome, s * 0.292, 0.493, 0.417 + j * 0.032, 0.027, 0.068, 0.012).rotation.x = -0.46
      stick(chrome, [0.129 * s, 0.659, 0.458], [0.129 * s, 0.732, 0.843], 0.024)
    }
    part(ivory, 0, 0.699, 0.324, 0.362, 0.045, 0.667)
    part(leather, 0, 0.746, 0.324, 0.363, 0.109, 0.666)
    part(black, 0, 0.752, 0.337, 0.366, 0.105, 0.041)
    for (let j = 0; j < 4; j++)
      stick(
        chrome,
        [-0.129, 0.708 + j * 0.01, 0.694 + j * 0.05],
        [0.129, 0.708 + j * 0.01, 0.694 + j * 0.05],
        0.022,
      )
    part(tail, 0, 0.569, 0.847, 0.139, 0.089, 0.054)
    stick(chrome, [0.202, 0.241, 0.31], [0.183, 0.263, 0.839], 0.081)
  } else if (rr) {
    skin(c, [
      [-0.916, 0.092, 0.788, 0.855],
      [-0.798, 0.227, 0.719, 0.96],
      [-0.555, 0.248, 0.521, 1.018],
      [-0.418, 0.237, 0.173, 1.011],
      [-0.152, 0.222, 0.149, 1.012],
      [0.071, 0.132, 0.157, 0.786],
      [0.282, 0.118, 0.199, 0.743],
      [0.408, 0.096, 0.255, 0.667],
    ])
    skin(visor, [
      [-0.877, 0.094, 0.86, 0.889],
      [-0.693, 0.168, 0.933, 1.041],
      [-0.527, 0.158, 1, 1.164],
      [-0.473, 0.123, 1.045, 1.181],
    ])
    skin(black, [
      [-0.072, 0.159, 0.673, 0.812],
      [0.165, 0.171, 0.721, 0.829],
      [0.448, 0.142, 0.849, 0.959],
      [0.806, 0.055, 0.926, 0.96],
    ])
    for (const s of sides) {
      part(light, s * 0.128, 0.853, -0.863, 0.139, 0.04, 0.087).rotation.z = s * 0.22
      part(black, s * 0.204, 0.476, -0.264, 0.077, 0.209, 0.269).rotation.x = -0.41
      part(ivory, s * 0.232, 0.621, -0.181, 0.039, 0.072, 0.637).rotation.x = -0.574
      part(c, s * 0.093, 0.863, 0.542, 0.107, 0.091, 0.609).rotation.x = -0.312
      part(tail, s * 0.075, 0.931, 0.824, 0.122, 0.038, 0.048)
      pipe(
        chrome,
        [
          [s * 0.12, 0.211, 0.018],
          [s * 0.174, 0.206, 0.179],
          [s * 0.194, 0.395, 0.618],
        ],
        0.068,
      )
      stick(graphite, [s * 0.193, 0.353, 0.534], [s * 0.208, 0.493, 0.807], 0.097)
    }
  } else if (cruise) {
    // Low saddle, teardrop tank, visible V-twin, twin slash-cut pipes.
    skin(c, [
      [-0.526, 0.111, 0.717, 0.853],
      [-0.398, 0.201, 0.674, 0.944],
      [-0.211, 0.224, 0.626, 0.919],
      [0.009, 0.143, 0.59, 0.749],
      [0.076, 0.104, 0.594, 0.679],
    ])
    for (const s of sides) {
      ball(ivory, s * 0.201, 0.795, -0.231, 0.034, 0.104, 0.319)
      ball(chrome, s * 0.218, 0.791, -0.226, 0.022, 0.041, 0.111)
    }
    ball(chrome, 0, 0.917, -0.217, 0.093, 0.021, 0.093)
    for (const s of sides) {
      mesh(body, disc, chrome, s * 0.164, 0.354, -0.015, 0.118, 0.266, 0.266)
      for (let j = 0; j < 8; j++) {
        const k = j / 8
        part(
          j % 2 ? chrome : black,
          0,
          0.436 + 0.189 * k,
          -0.069 + s * (0.09 + 0.083 * k),
          0.326,
          0.026,
          0.171,
        ).rotation.x = s * 0.422
      }
      pipe(
        chrome,
        [
          [s * 0.107, 0.545, -0.254],
          [s * 0.205, 0.435, -0.259],
          [s * 0.214, 0.204, -0.184],
          [s * 0.21, 0.249, 0.419],
          [s * 0.189, 0.321, 0.979],
        ],
        0.075,
      )
      stick(chrome, [s * 0.21, 0.222, 0.314], [s * 0.21, 0.291, 1.044], 0.079)
      lens(black, s * 0.209, 0.292, 1.077, 0.059)
      lamp(s * 0.137, 0.865, -0.716, 0.099)
      part(leather, s * 0.216, 0.627, 0.694, 0.196, 0.314, 0.508)
      part(graphite, s * 0.216, 0.744, 0.704, 0.209, 0.102, 0.528)
      for (const k of sides) part(chrome, s * 0.312, 0.659, 0.693 + k * 0.123, 0.015, 0.111, 0.02)
    }
    part(leather, 0, 0.65, 0.197, 0.363, 0.128, 0.426)
    part(leather, 0, 0.731, 0.492, 0.318, 0.14, 0.327).rotation.x = -0.244
    lamp(0, 0.944, -0.704, 0.207)
    part(tail, 0, 0.605, 1.003, 0.167, 0.071, 0.055)
  } else {
    // Long travel forks, high mudguards, hand guards and number boards.
    skin(c, [
      [-0.481, 0.046, 0.722, 0.869],
      [-0.421, 0.156, 0.67, 0.926],
      [-0.347, 0.211, 0.666, 0.946],
      [-0.189, 0.174, 0.566, 0.91],
      [0.123, 0.136, 0.674, 0.87],
      [0.273, 0.076, 0.76, 0.831],
    ])
    for (const s of sides) {
      part(ivory, 0.186 * s, 0.773, -0.268, 0.043, 0.071, 0.348).rotation.x = -0.591
      part(graphite, 0.182 * s, 0.717, -0.243, 0.037, 0.047, 0.286).rotation.x = -0.591
      for (let j = 0; j < 4; j++)
        part(black, s * 0.189, 0.689 + j * 0.039, -0.286, 0.04, 0.022, 0.093).rotation.x = 0.186
    }
    skin(black, [
      [-0.356, 0.074, 0.872, 0.971],
      [-0.212, 0.128, 0.839, 0.944],
      [0.087, 0.151, 0.812, 0.923],
      [0.43, 0.127, 0.863, 0.966],
      [0.636, 0.089, 0.906, 0.989],
    ])
    for (let j = 0; j < 5; j++) part(graphite, 0, 0.925 + j * 0.012, 0.178 + j * 0.083, 0.203, 0.019, 0.024)
    part(c, 0, 0.926, -0.817, 0.229, 0.061, 0.632).rotation.x = 0.189
    part(c, 0, 0.929, 0.638, 0.235, 0.078, 0.69).rotation.x = -0.181
    part(ivory, 0, 1.058, -0.682, 0.286, 0.318, 0.07).rotation.x = 0.223
    sign('45', '#fff3db', '#211c15', 0, 1.058, -0.731, 0.233, 0.156, Math.PI)
    part(light, 0, 1.186, -0.707, 0.211, 0.033, 0.027)
    part(tail, 0, 0.938, 0.952, 0.129, 0.045, 0.064)
    part(graphite, 0, 0.495, -0.061, 0.304, 0.284, 0.317)
    for (const s of sides) {
      part(c, s * bar, h, b - 0.079, 0.197, 0.088, 0.063)
      part(ivory, s * 0.133, 0.796, 0.419, 0.052, 0.211, 0.479).rotation.x = -0.238
      mesh(body, disc, chrome, s * 0.158, 0.401, -0.024, 0.081, 0.222, 0.221)
      for (let j = 0; j < 6; j++) panel(steel, 0, 0.533 + j * 0.021, -0.127, 0.289, 0.011, 0.252)
    }
    stick(steel, [0.151, 0.698, 0.176], [0.15, 0.796, 0.819], 0.102)
    lens(black, 0.15, 0.796, 0.883, 0.074)
  }
  const back = mod ? 0.897 : rr ? 0.902 : cruise ? 1.127 : 0.993
  const rear = mod ? 0.438 : rr ? 0.755 : cruise ? 0.455 : 0.858
  stick(black, [0, rear + 0.075, back - 0.078], [0, rear, back], 0.047)
  part(black, 0, rear, back, 0.238, 0.115, 0.019)
  sign(spec.plate, '#fab923', '#201717', 0, rear, back + 0.012, 0.217, 0.103)
  for (const s of sides) ball(orange, s * 0.139, rear + 0.038, back, 0.051, 0.044, 0.063)
}

// One opaque draw for a traffic rider. Kept separate from the pooled bike so
// an unoccupied machine never has the previous rider sitting on it.
const riders = new WeakMap(),
  riderData = new Map()
export const riderGear = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.56 })
function riderGeometry(spec) {
  const {
    bike,
    seat: [, y, z],
    grips: [x, h, b],
  } = spec
  const tucked = bike === 'race',
    mod = bike === 'step'
  const g = new T.Group()
  const leather = 0x242536,
    helmet = mod ? 0xe6e4cf : bike === 'cross' ? 0xff6f28 : 0x242232
  const stance = tucked ? 0.284 : mod ? 0.073 : 0.114
  const shoulder = [0, y + (tucked ? 0.362 : 0.481), z - stance]
  const line = (a, b, d, c) => {
    const from = v(...a),
      to = v(...b),
      p = from.clone().lerp(to, 0.5)
    const bone = mesh(g, pole, c, p.x, p.y, p.z, d, from.distanceTo(to), d)
    bone.quaternion.setFromUnitVectors(v(0, 1, 0), to.sub(from).normalize())
  }
  const [, top, front] = shoulder
  mesh(g, orb, leather, 0, (top + y) / 2, z - stance * 0.5, 0.432, 0.643, 0.32).rotation.x = tucked
    ? -0.644
    : -0.161
  mesh(g, orb, helmet, 0, top + 0.184, front - 0.051, 0.294, 0.309, 0.319)
  mesh(g, orb, 0x465c6c, 0, top + 0.19, front - 0.145, 0.271, 0.131, 0.176)
  for (const s of [-1, 1]) {
    const a = [s * 0.169, top - 0.008, front]
    const elbow = [s * 0.265, top - 0.215, front - 0.089]
    const knee = [s * 0.229, y - 0.161, z - 0.293]
    const shoe = [
      s * 0.205,
      mod ? 0.431 : spec.radius + 0.039,
      tucked ? 0.198 : mod ? -0.101 : bike === 'cross' ? 0.059 : -0.181,
    ]
    line(a, elbow, 0.124, leather)
    line(elbow, [s * x, h, b], 0.106, leather)
    line([s * 0.087, y + 0.084, z], knee, 0.164, leather)
    line(knee, shoe, 0.142, 0x303844)
    mesh(g, orb, 0x1b1919, shoe[0], shoe[1], shoe[2] - 0.039, 0.133, 0.103, 0.234)
  }
  return mergeGeometries(
    g.children.map((m) => {
      m.updateMatrix()
      const part = m.geometry.toNonIndexed().applyMatrix4(m.matrix)
      part.deleteAttribute('uv')
      const n = part.attributes.position.count
      const cols = new Float32Array(3 * n)
      for (let i = 0; i < n; i++) m.material.color.toArray(cols, i * 3)
      part.setAttribute('color', new T.BufferAttribute(cols, 3))
      return part
    }),
  )
}
export function showRider(root, occupied) {
  const spec = root.userData.spec
  let rider = riders.get(root)
  if (!rider && occupied && spec?.bike) {
    if (!riderData.has(spec)) riderData.set(spec, riderGeometry(spec))
    rider = mesh(root, riderData.get(spec), riderGear, 0, 0, 0)
    rider.userData.rider = true
    riders.set(root, rider)
  }
  if (rider) rider.visible = !!occupied
}
