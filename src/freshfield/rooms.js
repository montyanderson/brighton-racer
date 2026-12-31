import { lantern } from '../illumination.js'
import { mobile } from '../device.js'
import { bay, exit } from './plan.js'

const green = 0x418735,
  mint = 0x779e30,
  steel = 0x526168
// The two vehicular bays share a turnaround. The side room doors are
// closed, but you can walk right around the central stack of storage units.
function units(f, u, v, count, a, start = 0) {
  const { b, sign, line, panel, art } = f.rotate(u, v, a)
  const length = count * 3
  panel(art.metal, length / 2, 0.172, 0, length, 4.19, length / 3.6, 0.578)
  line(0, 0, length, 0, 4.39)
  b(steel, length / 2, 0.323, 0.069, length, 0.283, 0.146)
  b(0xcacbbf, length / 2, 3.064, 0.036, length, 0.14, 0.156)
  for (let i = 0; i < count; i++) {
    const x = 3 * i + 1.47
    const wide = (i + start) % 3 === 1
    const w = wide ? 2.38 : 1.68
    b(0x394246, x, 1.55, 0.052, w + 0.136, 2.738, 0.149)
    b(wide ? green : mint, x, 1.547, 0.152, w, 2.671, 0.115)
    b(0xbcc5c2, x, 2.925, 0.161, w + 0.163, 0.124, 0.298)
    for (const d of [-1, 1]) b(0x919998, x + d * (w * 0.5 + 0.025), 1.55, 0.209, 0.087, 2.705, 0.104)
    if (!mobile && wide)
      for (let j = 0; j < 15; j++) b(0x366934, x, 0.432 + j * 0.157, 0.221, w, 0.022, 0.028)
    const h = x + w * 0.5 - 0.27
    b(0x344243, h, 1.333, 0.226, 0.25, 0.132, 0.066)
    b(0xc0c1b2, h + 0.095, 1.316, 0.274, 0.044, 0.129, 0.044)
    if (i % 2 === 1) sign('unit' + (start + (i >> 1)), x, 2.381, 0.249, 0.356, 0.176)
    else b(0x276352, x - 0.034, 1.539, 0.219, 0.042, 2.652, 0.039)
  }
  // End cap on the return flanks.
  for (const x of [0, length]) {
    b(steel, x, 2.183, 0.062, 0.147, 4.02, 0.162)
    b(0xe9aa29, x, 0.61, 0.178, 0.192, 0.861, 0.188)
    for (const y of [0.472, 0.817]) b(0x22292a, x, y, 0.182, 0.203, 0.111, 0.212)
  }
}

function cart({ b, solid, rod }, u, v) {
  const ochre = 0xfcb724
  b(ochre, u, 0.362, v, 0.769, 0.088, 1.49)
  b(steel, u, 0.413, v, 0.718, 0.03, 1.428)
  for (const d of [-1, 1]) {
    for (const s of [-1, 1])
      rod(0x323739, u + d * 0.281, 0.258, v + s * 0.568, 0.155, 0.093, 0.155, Math.PI * 0.5)
    rod(ochre, u + d * 0.295, 0.838, v + 0.69, 0.049, 0.987, 0.049)
  }
  b(ochre, u, 1.316, v + 0.69, 0.621, 0.057, 0.051)
  b(0xb68244, u, 0.683, v - 0.235, 0.643, 0.502, 0.73)
  b(0xe0b785, u, 0.86, v - 0.225, 0.103, 0.18, 0.735)
  solid(u, v, 0.764, 1.49, 1.106)
}

function goodsLift({ b, sign, solid, panel, art }) {
  const u = bay,
    v = -39.49,
    emerald = 0x08725b
  b(0x374648, u, 1.87, v, 4.27, 3.46, 0.17)
  b(0x237260, u, 1.892, v + 0.116, 4.166, 3.136, 0.136)
  for (const x of [-2.01, 0, 2.01]) {
    b(emerald, u + x, 1.958, v + 0.233, 0.12, 3.51, 0.138)
    b(emerald, u + x, 3.582, v + 0.25, 0.281, 0.224, 0.21)
  }
  panel(art.metal, u, 0.214, v + 0.272, 3.903, 1.24, 1.89, 0.335)
  for (let j = -15; j <= 15; j++) b(0x094e3a, u + j * 0.126, 2.266, v + 0.238, 0.027, 1.782, 0.067)
  for (const y of [1.518, 2.347, 3.127]) b(0x034b3d, u, y, v + 0.29, 4.128, 0.066, 0.05)
  b(emerald, u, 0.219, v + 1.398, 3.996, 0.053, 2.251)
  for (const x of [-1.964, 1.964]) {
    b(emerald, u + x, 1.155, v + 1.421, 0.086, 0.078, 2.31)
    b(emerald, u + x, 0.655, v + 2.519, 0.083, 1.077, 0.083)
    b(emerald, u + x, 0.754, v + 1.421, 0.065, 0.042, 2.31)
    solid(u + x, v + 1.466, 0.11, 2.31, 1.124)
  }
  b(0x343b38, u, 3.463, v + 0.315, 3.291, 0.539, 0.079)
  sign('lift', u, 3.227, v + 0.365, 3.21, 0.481)
}

export function warehouseFloor(f) {
  const {
    b,
    sign,
    line,
    art,
    solid,
    p,
    plan,
    context: { surf, level },
  } = f
  const end = -39.92
  // A continuous concrete floor connects both shutters.
  surf.flat(art.floor, [p(-1, 0), p(26, 0), p(26, -39.93), p(-1, -39.93)], 0.195, 1, [], false, (x, z) => {
    const [u, v] = plan.local(x, z)
    return [(u + 1) / 27, 1 + v / 40]
  })
  b(0x808689, 12.5, 4.425, -19.97, 27.19, 0.257, 40)
  for (let i = 0; i < 10; i++) {
    const v = -1.922 - 3.94 * i
    b(steel, 12.5, 4.135, v, 27.127, 0.287, 0.17)
    b(0x637178, 12.5, 3.985, v, 27.11, 0.055, 0.31)
    b(0x8e8f87, 12.5, 0.202, v, 27.06, 0.009, 0.02)
    for (const u of [bay, exit, ...(i > 1 ? [12.5] : [])]) {
      if (i % 2 === 0) lantern(...p(u, v), level + 0.19, 3.67, 1)
      b(0x62615d, u, 3.906, v, 0.26, 0.099, 2.33)
      b(art.light, u, 3.841, v, 0.182, 0.054, 2.288)
    }
  }
  for (const [u, v, count, angle, i] of [
    [-1, 0, 13, -Math.PI * 0.5, 0],
    [26, -39, 13, Math.PI * 0.5, 6],
    [7.5, -24.2, 8, Math.PI * 0.5, 12],
    [17.55, 0, 8, -Math.PI * 0.5, 16],
    [17, -24.35, 3, Math.PI, 20],
    [-1, end, 6, 0, 21],
  ])
    units(f, u, v, count, angle, i)
  for (const u of [-1, 26]) {
    b(steel, u, 2.142, -39.511, 0.264, 4.03, 1.012)
    line(u, -39, u, end, 4.31)
  }
  for (const u of [7.5, 17.55]) {
    b(0xadbac0, u, 2.18, -7.09, 0.19, 4.18, 14.17)
    b(0xbbc4c3, u, 2.214, -19.091, 0.18, 4.194, 10.227)
  }
  // Close the end of the stack. The lift faces the incoming bay.
  b(0x8b9492, 12.53, 2.186, -24.187, 10.238, 4.083, 0.183)
  line(7.5, -24.18, 17.55, -24.18, 4.182)
  b(0xb3b7b7, 12.534, 2.168, -7.16, 10.123, 4.07, 0.127)
  b(0xb3b7b7, 21.5, 2.19, end, 9.09, 4.164, 0.144)
  line(17, end, 26, end, 4.18)
  goodsLift(f)
  cart(f, 25.063, -9.175)
  cart(f, 6.756, -18.524)
  // Wash-resistant lane edges, the overhead directional signs and
  // runway of overhead lights read from the car as well as on foot.
  for (const u of [bay, exit]) {
    for (const d of [-1, 1]) b(0xc49023, u + 2.584 * d, 0.211, -12.214, 0.077, 0.014, 24.219)
  }
  for (const u of [1.31, 7.119, 17.91, 25.37]) {
    b(steel, u, 4.032, -19.9, 0.1, 0.126, 39.8)
    b(0xaa371e, u, 3.903, -19.9, 0.073, 0.085, 39.8)
  }
  for (const [u, v, theta, id] of [
    [bay, -24.416, 0, 'exit'],
    [exit, end + 0.38, 0, 'level'],
    [0.1, -32.1, -Math.PI * 0.5, 'exit'],
    [exit, -10.12, Math.PI, 'right'],
    [exit, -0.308, Math.PI, 'right'],
  ]) {
    const g = f.rotate(u, v, theta)
    g.b(0x313937, 0, 3.32, 0, 4.18, 0.857, 0.108)
    for (const d of [-1, 1]) g.b(steel, d * 1.728, 3.917, 0, 0.047, 0.419, 0.055)
    g.sign(id, 0, 2.944, 0.077, 4.064, 0.757)
  }
  // Spare stock kept clear of the driving line.
  for (let i = 0; i < 3; i++) {
    const u = 25.16 - i * 0.627
    b(0x99754c, u, 0.31, end + 1.39, 0.612, 0.22, 1.49)
    for (let j = 0; j <= i; j++) b(0xcf9b5f, u, 0.78 + 0.729 * j, end + 1.39, 0.598, 0.721, 1.31)
    sign('cartons', u, 0.692, end + 2.057, 0.529, 0.144)
  }
  solid(24.53, end + 1.39, 1.853, 1.48, 2.538)
}
