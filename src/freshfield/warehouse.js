import * as T from 'three'
import { storage, doorway } from '../centre/plan.js'
import { frame } from '../centre/frame.js'
import { mobile } from '../device.js'
import { landingAt } from '../roofRuns.js'
import { landingRoof } from '../roofArt.js'
import { fixedWall } from '../streets.js'
import { portal, lip, streetEnd, rise, level, bay, exit, clearance, shutterWidth } from './plan.js'
import { yardArt } from './materials.js'
import { cutting } from './cutting.js'
import { warehouseFloor } from './rooms.js'

const navy = 0x253749,
  iron = 0x384044,
  white = 0xefece0,
  yellow = 0xf9ab18
const brown = new T.Color(0x9c7057)
const top = storage.h
export function freshfield(pts, surf, along, put, register, brick) {
  const prev = surf.datum
  surf.datum = level
  const block = (A, B, h, _, min = -1, vehicleOnly = false) => {
    if (!register) return
    const w = fixedWall(A, B, level + min, level + h, vehicleOnly)
    if (h === top) w.plot = surf.plot
    return w
  }
  const art = yardArt()
  const ctx = { surf, along, put, level, block, art, brick }
  const f = frame(storage, ctx)
  shell(f, pts)
  yard(f)
  reception(f)
  warehouseFloor(f)
  landingRoof(landingAt(pts[0]), pts, surf, along, put, top, register, art.skin)
  rooflights(f)
  cutting(frame(portal, ctx))
  surf.datum = prev
}

// Leave a clear band on the western roof for the second jump. Low
// flush rooflights cross the corrugations alongside it.
function rooflights({ b }) {
  for (const u of [-8, 3.54, 10.2, 16.89, 23.32, 28.28]) {
    for (let j = 0; j < 6; j++) {
      const v = -4.4 - j * 8.94
      if (v < -51 && u > 26) continue
      b(0x5c707a, u, top + 0.012, v, 1.43, 0.018, 5.03)
      b(0x94a7a9, u, top + 0.022, v, 1.245, 0.013, 4.88)
      for (const k of [-0.82, 0.82]) b(0x556574, u, top + 0.031, v + k, 1.36, 0.014, 0.065)
    }
  }
  for (const u of [-5.91, 6.85, 20.47]) b(0xe2e4dc, u, top + 0.05, -27.7, 0.272, 0.098, 55.17)
}

function shell(f, pts) {
  const {
    b,
    p,
    context: { surf, brick, block, along },
    art,
    sign,
    line,
  } = f
  const upper = (A, B, h = 0, canopy = false) => {
    const [x, z] = A,
      [X, Z] = B
    const w = Math.hypot(x - X, z - Z)
    const spring = canopy ? 4.96 : 4.8
    const place = along((X + x) * 0.5, (Z + z) * 0.5, Math.atan2(Z - z, X - x))
    if (h < spring)
      surf.quad(brick, x, z, X, Z, h, spring - h, 0, (h === 0 ? -4 : h) / 3.8, w / 3.8, spring / 3.8, brown)
    surf.quad(art.metal, x, z, X, Z, spring, top - spring, 0, 0, w / 3.43, 0.31, canopy ? 0.76 : 0.96)
    block(A, B, top, false, h || -2)
    if (!canopy) {
      place(navy, 0, spring, 0.018, w + 0.027, 0.16, 0.177)
      place(0x184a72, 0, top - 0.129, 0, w + 0.069, 0.293, 0.19)
      if (h === 0) {
        place(0x574b41, 0, 0.376, 0, w, 0.36, 0.124)
        for (let i = 0; i < Math.floor(w / 10.7); i++) {
          const u = i * 10.7 - w * 0.5 + 5.28
          place(iron, u, 3.76, 0, 0.154, 7.22, 0.224)
          if (!mobile) for (let j = 1; j <= 4; j++) place(0x626060, u, j * 1.57, 0, 0.203, 0.102, 0.258)
        }
      }
    }
  }
  for (let i = 0; i < pts.length; i++) {
    const canopy = i >= 6 && i <= 8
    upper(pts[i], pts[(i + 1) % pts.length], canopy ? 4.95 : 0, canopy)
  }
  b(navy, 13.09, 4.93, 3.19, 26.32, 0.308, 6.47)
  for (let i = 0; i <= 33; i++) b(iron, i * 0.79, 4.723, 3.18, 0.105, 0.116, 6.34)
  for (const u of [0.18, 6.84, 17.94, 25.96]) {
    b(navy, u, 2.55, 5.89, 0.197, 4.8, 0.202)
    b(yellow, u, 0.7, 5.89, 0.242, 1.067, 0.237)
    line(u - 0.083, 5.89, u + 0.083, 5.89, 4.88)
    b(iron, u, 4.55, 3.03, 0.208, 0.244, 6.03)
  }
  b(white, 13.09, 4.86, 6.39, 26.54, 1.174, 0.176)
  b(yellow, 13.09, 5.442, 6.4, 26.58, 0.078, 0.237)
  b(yellow, 13.09, 4.26, 6.405, 26.59, 0.078, 0.237)
  sign('shop', 3, 4.367, 6.498, 5.1, 1.004)
  for (const [id, u, w] of [
    ['store', 8.38, 4.5],
    ['reception', 13.68, 4.6],
    ['supplies', 21.04, 7.33],
  ]) {
    sign(id, u, 4.298, 6.495, w, 1.125)
  }
  const l = exit - shutterWidth * 0.5,
    r = exit + shutterWidth * 0.5
  const L = bay - shutterWidth * 0.5,
    R = bay + shutterWidth * 0.5
  for (const [x, X, h] of [
    [0, l, 0],
    [l, r, clearance],
    [r, 7.5, 0],
    [7.5, 17.55, 2.83],
    [17.55, L, 0],
    [L, R, clearance],
    [R, storage.width, 0],
  ])
    upper(p(x), p(X), h)
  for (const u of [bay, exit]) {
    b(iron, u, clearance - 0.07, -0.184, shutterWidth + 0.26, 0.268, 0.526)
    b(yellow, u, 4.174, 0.159, shutterWidth + 0.35, 0.883, 0.256)
    sign(u === bay ? 'bay1' : 'bay2', u, 3.779, 0.298, shutterWidth + 0.25, 0.807)
    b(art.light, u, 4.49, 2.72, 2.86, 0.046, 0.162)
    for (const d of [-1, 1]) {
      const x = u + d * shutterWidth * 0.5
      b(0x62696b, x, 2.018, 0.001, 0.089, 3.725, 0.29)
      b(0xc9cbc4, x + d * 0.1, 1.45, 0.071, 0.124, 0.307, 0.11)
      b(0xb32519, x + d * 0.1, 1.52, 0.133, 0.06, 0.077, 0.037)
    }
  }
}

function yard({ b, sign, context: { surf }, rod, solid, art }) {
  const { point: pt, local } = portal
  const project = (X, Z) => local(X, Z).map((t) => t / 5.4)
  surf.flat(art.slab, [pt(-47, 0.41), pt(7, 0.41), pt(7, lip), pt(-47, lip)], 0.18, 1, [], true, project)
  surf.flat(
    art.slab,
    [pt(-47, lip), pt(7, lip), pt(7, streetEnd), pt(-47, streetEnd)],
    rise,
    1,
    [],
    true,
    project,
  )
  // Drain channels, bay markings, canopy shadow and footway.
  for (const x of [exit, bay]) {
    b(iron, x, 0.188, 6.94, 5.68, 0.014, 0.29)
    if (!mobile)
      for (let j = 0; j < 42; j++) b(0x828484, x - 2.77 + j * 0.135, 0.199, 6.94, 0.056, 0.015, 0.247)
    for (const d of [-1, 1]) {
      b(white, x + d * 2.39, 0.192, 4.326, 0.087, 0.022, 8.48)
      const u = x + d * 2.58
      rod(yellow, u, 0.76, 0.69, 0.196, 1.174, 0.196)
      rod(iron, u, 1.065, 0.69, 0.206, 0.19, 0.206)
      solid(u, 0.69, 0.15, 0.13, 1.283)
    }
  }
  for (let j = 0; j < 5; j++) b(white, 7.64 + j * 2.41, 0.199, 6.58, 0.076, 0.019, 3.75)
  for (let i = 0; i < 4; i++) {
    const u = 8.84 + i * 2.41
    if (i === 2) continue
    b(iron, u, 0.251, 4.76, 1.653, 0.139, 0.223)
    for (const d of [-1, 1]) b(yellow, u + d * 0.423, 0.299, 4.76, 0.394, 0.064, 0.248)
  }
  b(0x995b4a, 12.532, 0.183, 1.806, 10.12, 0.024, 3.56)
  if (!mobile) for (let i = 0; i < 17; i++) b(0x663e32, 12.532, 0.198, 0.21 * i + 0.093, 10.09, 0.008, 0.014)
  for (const u of [17.976, 25.89]) {
    const v = 3.55
    b(0xbcb7aa, u, v, 0.265, 1.016, 0.945, 0.418)
    rod(iron, u, v, 0.508, 0.714, 0.089, 0.714, 0, Math.PI * 0.5)
    for (let j = -2; j <= 2; j++) b(0x98968c, u, v + j * 0.11, 0.568, 0.651, 0.031, 0.023)
  }
  b(navy, -4.45, 2.64, 0.04, 4.82, 1.13, 0.124)
  sign('one', -4.45, 2.15, 0.12, 3.54, 0.967)
}

function reception(f) {
  const { b, glass, line, art, solid, sign, guest } = f
  const [left, right] = doorway(storage)
  line(7.5, 0, left, 0, 2.87)
  line(right, 0, 17.55, 0, 2.87)
  line(left, 0, right, 0, 2.69, false, 0, true)
  line(left, 0, right, 0, 2.84, false, 2.69)
  for (const [l, r, n] of [
    [7.5, left, 3],
    [right, 17.55, 2],
  ]) {
    const dx = (r - l) / n
    for (let j = 0; j < n; j++) {
      const u = l + dx * j
      glass(u + dx * 0.5, 0.314, 0.017, dx - 0.039, 2.223, true)
      b(iron, u, 1.43, 0.034, 0.089, 2.55, 0.11)
      b(navy, u + dx * 0.5, 0.261, 0.018, dx, 0.127, 0.139)
      b(navy, u + dx * 0.5, 1.17, 0.05, dx, 0.072, 0.092)
    }
    b(navy, r, 1.43, 0.034, 0.106, 2.55, 0.134)
    sign('shop', (l + r) * 0.5, 1.18, 0.084, Math.min(2.95, r - l - 0.12), 0.479)
  }
  b(navy, 12.534, 2.744, 0.013, 10.14, 0.451, 0.165)
  sign('shop', 13.4, 2.583, 0.115, 2.1, 0.342)
  for (const u of [left - 0.48, right + 0.48]) {
    b(0xbdcad0, u, 1.341, 0.076, 0.063, 0.5, 0.097)
    b(0xe5d3af, u, 0.668, 0.048, 0.799, 0.619, 0.045)
  }
  // Carpet, back office, sales desk, cartons, water cooler, staff.
  b(0xcec9bc, 12.525, 2.894, -3.51, 10.06, 0.125, 7.07)
  for (let i = 0; i < 9; i++) b(0x8d8d84, 12.525, 2.823, -0.819 * i, 10.06, 0.032, 0.028)
  for (let i = 0; i < 11; i++) b(0x939186, 7.93 + i * 0.927, 2.824, -3.51, 0.028, 0.033, 7.07)
  for (const u of [9.315, 13.015, 15.79]) {
    for (const v of [-2.044, -5.325]) b(art.light, u, 2.809, v, 0.817, 0.025, 0.698)
  }
  b(0xd2cdc3, 12.525, 1.54, -7.08, 10.08, 2.728, 0.13)
  line(7.5, -7.08, 17.55, -7.08, 3)
  b(0xb2bbb7, 12.748, 1.605, -6.968, 5.6, 2.53, 0.09)
  sign('shop', 12.748, 1.757, -6.906, 2.817, 0.5)
  for (const u of [7.5, 17.55]) {
    b(0xd2ccc1, u, 1.565, -3.51, 0.116, 2.75, 7.09)
    line(u, 0, u, -7.08, 3.1)
  }
  b(0x2f2523, 12.693, 0.777, -4.164, 4.977, 1.086, 0.839)
  b(0x3b3732, 12.693, 1.353, -4.164, 5.155, 0.096, 0.96)
  solid(12.693, -4.164, 5, 0.915, 1.4)
  for (let j = 0; j < 6; j++) b(0xc48c59, 10.66 + j * 0.819, 0.781, -3.725, 0.724, 0.948, 0.052)
  sign('shop', 12.693, 1.007, -3.686, 1.29, 0.228)
  b(iron, 11.054, 1.572, -4.256, 0.085, 0.404, 0.064)
  b(0x1d2021, 11.054, 1.739, -4.246, 0.73, 0.477, 0.088)
  guest(13.57, -5.23, Math.PI, false, true)
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3 - i; j++) {
      const u = 16.727 - i * 0.649,
        y = 0.579 + j * 0.741
      b(0xbe8852, u, y, -3.948, 0.628, 0.725, 0.647)
      b(0xd2af7d, u, y + 0.304, -3.948, 0.135, 0.132, 0.655)
      sign('cartons', u, y, -3.608, 0.416, 0.102)
    }
  solid(16.084, -3.95, 1.942, 0.61, 1.481)
  rodCooler(f)
}
function rodCooler({ b, rod, solid }) {
  b(0xdddeda, 9.16, 0.781, -4.236, 0.472, 1.147, 0.57)
  rod(0x648da3, 9.16, 1.583, -4.236, 0.419, 0.447, 0.419)
  b(iron, 9.16, 1.106, -3.943, 0.311, 0.27, 0.04)
  solid(9.16, -4.236, 0.44, 0.55, 1.54)
}
