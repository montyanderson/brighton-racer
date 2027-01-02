import * as T from 'three'
import { pole, orb, blob } from '../art.js'
import { mobile, safe } from '../device.js'
import { wizard } from './plan.js'
import { slab, night, steel, chrome, enamel, gold, marine, tyre, lime } from './kit.js'

const fogBlue = 0xb0cada,
  umber = 0x69372e,
  navy = 0x14396c,
  wet = 0x3b5160
const curtain = [0xf5ca43, 0xdab335, 0xe9bb34, 0xeec23e]
const drain = 0x171c24
const rooflight = new T.MeshBasicMaterial({ color: new T.Color(0.923, 0.951, 1.02) })

function lane({ b, decal, site, rod, sign, light }, x, num) {
  const { depth, pitch, slope, stop, clearance: H } = site
  const t = -Math.atan(slope)
  const width = pitch - 0.022
  const floor = (m, u, v, w, d, y = 0.161, height = 0.008) =>
    b(m, x + u, y + slope * v, v, w, height, d, 0, 0, t, false)
  b(steel, x, slope * depth * 0.5 + 0.039, depth * 0.5, width, 0.218, depth, 0, 0, t)
  decal(slab(), x, 0.152 + slope * depth * 0.5, depth * 0.5, width, depth, 0, t)
  // Shallow driveway lip and a transverse trench drain.
  b(steel, x, 0.067, -0.155, width, 0.114, 0.372, 0, 0, -0.174)
  floor(drain, 0, 0.487, width - 0.291, 0.318)
  floor(chrome, 0, 0.321, width - 0.31, 0.016)
  floor(chrome, 0, 0.654, width - 0.31, 0.016)
  const teeth = mobile ? 21 : 53
  for (let j = 0; j < teeth; j++)
    floor(j % 2 ? steel : 0x596165, (width - 0.359) * ((j + 0.5) / teeth - 0.5), 0.487, 0.036, 0.301, 0.169)
  for (const s of [-1, 1]) {
    floor(gold, s * (width * 0.5 - 0.318), depth * 0.5, 0.073, depth - 0.31)
    for (let j = 0; j < 6; j++) floor(enamel, s * 1.33, (stop * (j + 0.5)) / 6, 0.047, stop * 0.104)
    for (const v of site === wizard ? [1.54, 4.55] : [1.24, 5.12, 8.6]) {
      light(x + s * 1.376, H + 0.032, v, 1.487)
    }
    floor(tyre, s * 0.92, stop + 1.976, 0.867, 0.222, 0.19, 0.076)
    for (let j = 0; j < 3; j++)
      floor(gold, s * 0.92 + 0.284 * (j - 1), stop + 1.978, 0.145, 0.226, 0.198, 0.085)
  }
  floor(enamel, 0, stop - 1.42, 2.72, 0.071, 0.166)
  sign('BAY   0' + num, x, H + 0.265, -0.234, 1.543, 0.373, '#142e44', '#fbf6e8', 78)
  const line = depth - 0.331
  b(night, x, 1.516, line, 2.373, 0.755, 0.085)
  sign('STOP', x, 1.518, line - 0.06, 2.272, 0.692, '#98252c', '#ffffff', 92)
  for (const sign of [-1, 1]) {
    b(fogBlue, x + sign * 1.311, 1.54, line, 0.153, 0.491, 0.13)
    rod(steel, x + sign * 1.304, 0.655, line, 0.089, 1.369)
  }
}

function cabinet({ b, rod, put, light, cord, tube, site, sign, lens }, x, z, s) {
  const blue = site === wizard ? marine : navy
  b(night, x, 0.253, z, 0.532, 0.284, 0.612)
  b(blue, x, 0.852, z, 0.505, 1.381, 0.589)
  b(steel, x, 1.494, z, 0.559, 0.138, 0.631)
  b(night, x, 1.251, z - 0.304, 0.436, 0.336, 0.033)
  b(lens, x - 0.064, 1.291, z - 0.329, 0.19, 0.089, 0.016)
  for (let j = 0; j < 3; j++)
    put(orb, [0xd95134, 0x2e7557, gold][j], x - 0.095 + j * 0.096, 1.166, z - 0.328, 0.043, 0.044, 0.016)
  for (let j = 0; j < 7; j++) b(night, x, 0.37 + j * 0.048, z - 0.3, 0.297, 0.015, 0.013)
  sign('JET', x, 0.844, z - 0.315, 0.299, 0.153, '#fff4e7', '#222a39', 79)
  // Wall-mounted hose reel, split supply line and pressure lance.
  const u = x + 0.352 * s
  for (let j = 0; j < 3; j++) {
    const y = 1.912
    put(
      pole,
      j === 1 ? tyre : blue,
      x,
      y,
      z - 0.012 + j * 0.138,
      j === 1 ? 0.496 : 0.551,
      0.149,
      j === 1 ? 0.496 : 0.551,
      0,
      0,
      Math.PI / 2,
    )
  }
  put(pole, chrome, x, 1.912, z - 0.092, 0.138, 0.076, 0.138, 0, 0, Math.PI / 2)
  if (!safe)
    for (let j = 0; j < 5; j++)
      put(pole, steel, x, 1.912, z + 0.066 + j * 0.031, 0.511, 0.008, 0.511, 0, 0, Math.PI / 2)
  cord(
    tyre,
    [
      [x, 1.863, z],
      [u, 1.693, z - 0.046],
      [u, 1.183, z - 0.062],
      [u, 0.581, z - 0.326],
      [u, 0.321, z - 0.607],
      [u, 0.289, z - 0.841],
      [u, 0.422, z - 0.978],
      [u, 1.075, z - 1.026],
    ],
    0.029,
  )
  tube(tyre, [u, 1.049, z - 1.02], [u, 1.492, z - 0.959], 0.084)
  tube(chrome, [u, 1.492, z - 0.959], [u, 2.021, z - 1.083], 0.035)
  rod(gold, u, 2.049, z - 1.091, 0.065, 0.093)
  light(x, 2.606, z, 0.694)
}

function supplies(k, x, z, side) {
  const { b, rod, decal, site } = k
  const y = site.slope * z + 0.17
  for (let i = 0; i < 3; i++) {
    const v = z - i * 0.568
    const m = [marine, enamel, 0x183a62][i]
    rod(m, x, y + 0.407, v, 0.5, 0.814)
    for (const h of [0.036, 0.249, 0.613, 0.793]) rod(i === 1 ? steel : navy, x, y + h, v, 0.519, 0.032)
    rod(night, x, y + 0.828, v, 0.076, 0.037)
    b(enamel, x + 0.232 * side, y + 0.494, v, 0.046, 0.193, 0.23)
    b(gold, x + 0.258 * side, y + 0.524, v, 0.012, 0.095, 0.092)
    decal(blob, x, y + 0.014, v, 0.876, 0.916)
  }
}

function truss(k, z, width, H, h) {
  const { b, tube } = k
  const span = width * 0.5
  b(umber, 0, H + 0.064, z, width, 0.131, 0.105)
  for (const sign of [-1, 1]) {
    const a = Math.atan2(h, span)
    const side = sign * span
    b(umber, side * 0.5, H + h * 0.5 + 0.132, z, Math.hypot(span, h), 0.159, 0.154, 0, -sign * a)
    for (let j = 0; j < 3; j++)
      tube(
        steel,
        [side * (j / 3), H + 0.124, z],
        [(side * (j + 0.5)) / 3, H + 0.126 + ((2.5 - j) * h) / 3, z],
        0.069,
      )
  }
}

function wizardRoof(k) {
  const { b, put, rod, tube, sign, site, wall, lamp } = k
  const { half: w, depth: d, clearance: H } = site
  const rise = 1.417,
    a = Math.atan2(rise, w)
  for (const f of [0, 0.49, 1]) truss(k, d * f, w * 2, H + 0.736, rise)
  for (const s of [-1, 1]) {
    b(0xb1b9b9, s * w, 2.23, d / 2, 0.104, 4.76, d)
    const slope = Math.hypot(w, rise)
    for (let j = 0; j < 13; j++) {
      const z = ((j + 0.5) * d) / 13
      const light = [2, 3, 8, 9].includes(j)
      b(
        light ? rooflight : 0xaca89a,
        s * w * 0.511,
        H + rise * 0.5 + 0.999,
        z,
        slope * 1.041,
        0.124,
        d / 13 + 0.021,
        0,
        -s * a,
      )
      if (!mobile)
        b(0x7f817c, s * w * 0.511, H + rise * 0.5 + 1.075, z, slope * 1.041, 0.044, 0.029, 0, -s * a)
    }
    for (const z of [1.82, 4.819]) {
      rod(steel, s * 2.28, H + 0.983, z, 0.029, 1.441)
      put(pole, chrome, s * 2.28, H + 0.558, z, 0.46, 0.131, 0.46)
      put(pole, lamp, s * 2.28, H + 0.495, z, 0.383, 0.047, 0.383)
    }
    for (let j = 0; j < 15; j++) {
      const h = rise * (1 - (j + 0.5) / 15)
      b(0xdbded7, (s * (j + 0.5) * w) / 15, H + 0.725 + h * 0.5, 0.012, w / 15 + 0.01, h + 0.374, 0.088)
    }
    b(chrome, s * 5.091, H + 0.956, d * 0.5, 0.194, 0.234, d + 0.31)
    rod(steel, s * 4.809, 2.19, -0.161, 0.108, 4.39)
    tube(steel, [s * 4.33, 3.84, -0.096], [s * 4.866, 3.22, -0.036], 0.067)
  }
  b(0xe6e4d8, 0, 2.651, d, w * 2, 5.733, 0.203)
  b(marine, 0, H + 0.572, -0.083, w * 2 + 0.107, 1.125, 0.213)
  sign('WIZARD   HAND CAR WASH', 0, H + 0.779, -0.211, 9.706, 0.625, '#135881', '#fff7e7', 97)
  wall(-w, d, w, d, 6.139)
  wall(-w, 0, w, 0.014, 4.83, H).headroom = H - 0.267
  // Loft ladder and maintenance platform along the right wall.
  b(umber, -4.6, 3.229, 4.126, 0.768, 0.16, 4.911)
  for (let j = 0; j < 11; j++) b(chrome, -4.61, 0.332 + j * 0.257, 0.67 + j * 0.25, 0.646, 0.085, 0.29)
  for (const x of [-4.924, -4.282]) tube(steel, [x, 0.951, 0.62], [x, 3.957, 3.23], 0.042)
}

function marinaRoof(k) {
  const { b, site, sign, light, tube, rod, wall } = k
  const { depth: d, half: w, clearance: H } = site
  const back = 10.662
  for (const s of [-1, 1]) {
    b(fogBlue, w * s, 1.625, back * 0.5, 0.13, 3.743, back)
    for (const z of [1, 5.3, 9.8]) tube(steel, [w * s, 0.18, z - 0.381], [w * s, 3.1, z + 0.417], 0.083)
  }
  // Leave the apron underneath the road deck and the rear inspection strip free.
  b(steel, 0, H + 0.159, back * 0.5, 2 * w + 0.104, 0.193, back + 0.12)
  b(navy, 0, H + 0.402, -0.023, 2 * w + 0.053, 0.823, 0.319)
  b(0x289ccb, 0, H + 0.82, -0.025, 2 * w + 0.106, 0.087, 0.34)
  b(navy, 0, H + 0.622, back * 0.5, 2 * w, 0.074, back)
  for (let j = -20; j <= 20; j++) b(0x375975, j * 0.512, H + 0.681, back / 2, 0.082, 0.125, back + 0.14)
  b(0xd5dcd7, 0, 1.836, d - 0.031, 2 * w, 4.16, 0.226)
  for (let i = -2; i <= 2; i++) {
    b(i % 2 ? marine : steel, i * 3.917, 1.422, d - 0.17, 3.852, 2.739, 0.099)
    light(i * 3.917, 2.851, d - 0.12, 2.878)
  }
  sign(site.name, 0, H + 0.693, -0.254, 6.31, 0.597, '#073777', '#ffffff', 74, 0, site.name)
  for (const s of [-1, 1])
    sign('MARINA    •    VALETING', s * 7.231, H + 0.641, -0.244, 4.198, 0.281, '#14396c', '#d8f6ff', 68)
  wall(-w, d, w, d, 4.45)
  wall(-w, 0, w, 0.01, H + 0.713, H).headroom = H - 0.267
  for (const x of [-9.77, 9.77]) rod(navy, x, 1.73, d - 0.443, 0.11, 3.821)
}

export function* washBuilding(k) {
  const { b, site, rod, wall, guard, sign, tube, decal } = k
  const { depth: d, half: w, lanes, pitch, clearance: H } = site
  const indoor = site === wizard
  const colour = indoor ? marine : navy
  for (const [j, x] of lanes.entries()) {
    lane(k, x, j + 1)
    yield
  }
  for (let j = 0; j <= lanes.length; j++) {
    const u = lanes[0] + (j - 0.5) * pitch
    const side = j === lanes.length ? -1 : 1
    const h = H - 0.519
    const z = indoor ? 5.74 : 9.61
    b(colour, u, H + 0.013, d / 2, 0.128, 0.162, d + 0.191)
    b(chrome, u, 1.736, 0.011, 0.161, 3.473, 0.174)
    b(colour, u, 1.754, 0.013, 0.133, 3.512, 0.207)
    for (let i = 0; i < 3; i++) b(enamel, u, 0.367 + i * 0.211, -0.102, 0.134, 0.098, 0.024)
    const back = indoor ? d : 10.63
    b(colour, u, 1.757, back - 0.179, 0.154, 3.493, 0.14)
    guard(u, -0.359, 0.091)
    const edge = j === 0 || j === lanes.length
    wall(u, 0.017, u, edge ? d : back, H + 0.76)
    if (!indoor && edge) wall(side < 0 ? w : -w, 0, side < 0 ? w : -w, d, H + 0.34)
    // A curtain hangs either side of the shared track, with a visible
    // overlap and a darker weighted hem, clear of the drive-through.
    const span = indoor ? 6.218 : 8.66
    const folds = safe ? 11 : 28
    for (let r = 0; r < folds; r++) {
      const V = 0.342 + ((r + 0.5) * span) / folds
      const hh = h + 0.021 * Math.cos(0.75 * r)
      b(
        indoor ? curtain[r % 4] : [0x4584a7, 0x639dbc, 0x719eb4][r % 3],
        u + (edge && indoor ? 0.134 * side : 0) + 0.03 * (r % 2),
        H - 0.137 - hh / 2,
        V,
        0.037,
        hh,
        span / folds + 0.026,
        r % 2 ? 0.175 : -0.175,
      )
      if (!mobile && r % 2 === 0) rod(steel, u, H - 0.099, V, 0.027, 0.231)
    }
    b(steel, u, 0.403, span * 0.5 + 0.335, 0.069, 0.078, span)
    tube(steel, [u, 0.24, 0.044], [u, 2.084, 0.339], 0.063)
    if (j > 0 || !indoor) cabinet(k, u + side * 0.371, z, side)
    yield
  }
  // Keep bonnets clear of the backboard and the hose cabinets.
  wall(-w, d - 0.705, w, d - 0.705, 2.344)
  if (indoor) wizardRoof(k)
  else marinaRoof(k)
  supplies(k, indoor ? 4.48 : 8.66, d - 0.668, -1)
  for (const x of lanes) {
    const v = site === wizard ? -0.749 : -1.197
    decal(blob, x, 0.151, 2.211, pitch, 5.263)
    // Clearance plaques and the reflective approach chevrons.
    sign((H - 0.27).toFixed(1) + ' m', x + 1.247, H + 0.277, -0.216, 0.76, 0.296, '#ffc03c', '#16191d', 79)
    for (const s of [-1, 1]) {
      const h = k.ground(x + s * 0.27, v) + 0.183
      b(enamel, x + s * 0.27, h, v, 0.69, 0.033, 0.101, -s * 0.601)
    }
  }
}
