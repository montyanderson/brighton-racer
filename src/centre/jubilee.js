import { CylinderGeometry } from 'three'
import { mobile, safe } from '../device.js'
import { edge, readingColumns, libraryRows } from './plan.js'
import { frame, threshold, stacks } from './frame.js'

const metal = 0x232d35,
  concrete = 0xd1cbbb,
  seal = 0x172428
const fan = new CylinderGeometry(Math.SQRT1_2, 0.049, 1, 4, 1, true, Math.PI / 4)

// Paired rows of four columns branch out beneath two concrete tables.
function readingRoom(f) {
  const { b, p, base, solid, line, rod, panel, sign, art, context, plan } = f
  f.floor(art.paving, 16.1, -18.72, 31.78, 37.99, 6.9)
  f.floor(art.paving, 19.96, 1.27, 24.1, 1.45, 6.9)
  b(0xa77f5d, 16, 6.12, -37.72, 32, 12.32, 0.2)
  panel(art.ash, 16, 0.02, -37.6, 31.83, 12.43, 8, 2)
  line(0.12, -37.58, 32, -37.58, 13)
  b(0x936545, 31.98, 6.11, -18.15, 0.27, 13, 39.75)
  line(31.77, -37.56, 31.77, 2, 13)
  const side = f.rotate(31.82, -18.59, Math.PI / 2)
  side.panel(art.ash, 0, 0.01, 0, 38.61, 12.4, 9, 2)
  b(0x936346, 7.88, 6.13, -22.5, 0.32, 12.5, 30.21)
  f.rotate(8.07, -22.5, -Math.PI / 2).panel(art.ash, 0, 0.01, 0, 30, 12.54, 7, 2)
  line(7.9, -37.63, 7.9, -7.31, 13)
  b(0xb17e4e, 4, 4.74, -7.48, 7.86, 9.6, 0.17)
  panel(art.ash, 4, 0.05, -7.38, 7.62, 9.66, 3, 2)
  line(0, -7.37, 7.82, -7.37, 11)
  for (const y of [6.3, 12.39]) {
    const high = y > 10
    b(concrete, 19.9, y, -19.68, 21.98, 0.43, 35.48)
    for (const [u, v] of readingColumns) {
      const foot = high ? 6.46 : base(u, v)
      rod(0xe6dccc, u, (foot + y - 0.96) / 2, v, 0.68, y - foot - 0.96, 0.68)
      rod(metal, u, y - 1.13, v, 0.88, 0.25, 0.88)
      const [x, z] = p(u, v)
      context.put(fan, art.soffit, x, y - 0.69, z, 10.84, 0.97, 8.68, -plan.a)
      if (!high) {
        line(u - 0.09, v, u + 0.09, v, 12)
        f.shade(u, v, 0.71, 0.71)
      }
      for (const i of [-1, 1]) {
        b(0xbeb6a5, u + 2.698 * i, y - 0.674, v, 5.641, 0.083, 0.19, i * 0.174)
        b(0xc9c0ad, u, y - 0.678, v + i * 2.109, 0.16, 0.093, 4.502, 0, -i * 0.211)
      }
      for (const k of [-1, 1])
        for (const j of [-1, 1]) {
          const x = u + 3.73 * k,
            z = v + 3.04 * j
          rod(art.strip, x, y - 0.624, z, 0.33, 0.072, 0.33)
          if (!mobile) rod(metal, x, y - 0.548, z, 0.39, 0.104, 0.39)
        }
    }
    for (const j of [-1, 1]) {
      const u = 19.93 + j * 9.61
      for (let i = 0; i < 4; i++) {
        const v = -7.23 - 8.5 * i
        b(0x3f4041, u, y - 1.26, v, 0.14, 0.19, 5.73)
        b(art.strip, u, y - 1.37, v, 0.064, 0.037, 5.31)
        for (const k of [-1, 1]) rod(metal, u, y - 0.74, v + 2.59 * k, 0.022, 1.1, 0.022)
      }
    }
  }
  // Readers can see the upper floor across the double-height perimeter.
  for (let i = 0; i <= 14; i++) b(0x92948f, 8.98 + 1.56 * i, 7.08, -1.99, 0.054, 1.09, 0.054)
  for (const y of [6.61, 7.56]) b(metal, 19.91, y, -1.99, 21.93, 0.061, 0.064)
  f.glass(19.91, 6.61, -2, 21.88, 0.91)
  for (const u of [12.4, 19.9, 27.4]) {
    b(0x45525a, u, 8.75, -37.54, 4.95, 3.55, 0.21)
    for (const k of [-1, 1]) b(concrete, u, 8.75 + k * 1.55, -37.41, 5, 0.11, 0.24)
    b(0xd0b284, u, 8.36, -37.38, 4.88, 0.22, 0.15)
  }
  // The ground-floor aisles have a continuous clear path to the square.
  for (const [j, v] of libraryRows.entries())
    for (const [i, u] of [11.94, 19.93, 27.9].entries()) {
      stacks(f, u, v, 5.22, {
        height: 1.67,
        colour: 0xae3b2e,
        section: i === 2 ? 'brighton' : i === 0 ? 'fiction' : 'children',
      })
      if (j < 2 && !safe) stacks(f, u, v + 4.2, 5.27, { height: 1.47, top: true, colour: 0xb7915b })
    }
  for (const u of [11.9, 19.95, 27.97]) stacks(f, u, -35.63, 5.2, { height: 1.99, colour: 0x9b3c31 })
  for (const u of [14.6, 21.15, 27.31]) {
    const v = -1.49,
      y = base(u, v)
    b(0xb28d63, u, y + 0.836, v, 4.31, 0.119, 1.02)
    for (const k of [-1, 1]) b(0x604e3f, u + 2 * k, y + 0.47, v, 0.114, 0.786, 0.86)
    solid(u, v, 4.31, 0.99, 0.97)
    f.shade(u, v - 0.41, 4.63, 1.64)
    for (const k of [-1, 1]) {
      const x = u + k * 0.974
      b(0x395b6a, x, y + 0.53, v - 1.05, 0.63, 0.158, 0.61)
      b(0x365461, x, y + 0.801, v - 1.34, 0.612, 0.62, 0.088)
      rod(metal, x, y + 0.29, v - 1.05, 0.142, 0.61, 0.14)
      line(x - 0.25, v - 1.11, x + 0.25, v - 1.11, 0.88)
      b(0xf7e9cc, x, y + 0.93, v, 0.46, 0.049, 0.29)
    }
  }
  // Entry, return slots and staffed enquiry desk.
  for (const k of [-1, 1]) {
    const u = plan.door + k * 1.1
    b(0x9ea9a9, u, 0.68, -1.57, 0.115, 1.2, 0.95)
    b(art.strip, u, 1.295, -1.57, 0.083, 0.039, 0.76)
    line(u, -1.99, u, -1.19, 1.2)
  }
  f.guest(8.42, -4.77, Math.PI + 0.1, false, true)
  if (!safe) f.guest(20.17, -2.59, Math.PI, true)
  if (!mobile) {
    f.guest(28.24, -2.59, Math.PI, true)
    f.guest(11.37, -13.39, Math.PI - 0.2, false, true)
  }
  b(0x32616b, 7.92, 0.613, -3.78, 4.71, 1.25, 1.37)
  b(0xd7ac7f, 7.92, 1.28, -3.78, 4.87, 0.11, 1.48)
  solid(7.92, -3.78, 4.73, 1.48, 1.3)
  f.shade(7.92, -3.78, 4.86, 1.47)
  for (const u of [6.43, 8.75]) {
    b(metal, u, 1.539, -3.81, 0.08, 0.44, 0.084)
    b(0x344048, u, 1.8, -3.69, 0.596, 0.361, 0.089)
  }
  sign('desk', 7.89, 0.56, -3.08, 2.61, 0.44)
  sign('returns', 2.01, 1.81, -7.35, 2.51, 0.5)
  b(metal, 2.07, 0.906, -7.08, 2.77, 1.491, 0.615)
  b(0xe1ded0, 2.07, 1.199, -6.71, 2.71, 0.38, 0.28)
  for (const u of [1.4, 2.69]) b(seal, u, 1.183, -6.55, 0.8, 0.149, 0.115)
  line(0.57, -6.53, 3.52, -6.53, 1.65)
}

function solarWall(f) {
  const { b, art, panel, glass, sign, line, plan } = f
  threshold(f, 3.3)
  for (const [u, w] of [
    [1.18, 2.36],
    [6.04, 2.52],
  ]) {
    glass(u, 0.057, -0.042, w, 3.21)
    b(metal, u, 1.64, -0.03, 0.063, 3.23, 0.081)
    for (const dy of [0.14, 2.42, 3.29]) b(metal, u, dy, 0, w, 0.073, 0.119)
  }
  for (const u of [0.085, 7.44]) b(metal, u, 1.68, 0, 0.18, 3.41, 0.25)
  sign('library', plan.door, 2.67, 0.061, 2.35, 0.527)
  b(metal, plan.door, 2.65, -0.03, 2.57, 0.641, 0.144)
  sign('council', 6.97, 1.48, 0.019, 0.7, 0.168)
  for (const [y, h] of [
    [3.24, 0.639],
    [10.27, 1.43],
  ])
    panel(art.ceramic, 3.83, y, 0.061, 7.71, h, 2, h / 4)
  for (const u of [0.12, 7.35]) panel(art.ceramic, u, 3.86, 0.07, u < 1 ? 0.26 : 0.74, 6.47, 0.18, 1.56)
  b(metal, 3.77, 7.178, -4.92, 7.26, 7.4, 0.34)
  panel(art.ash, 3.68, 3.58, -4.69, 7.16, 7.2, 2, 2)
  for (const y of [3.69, 6.61, 10.41]) {
    b(0xd0b896, 3.6, y, -2.75, 7.41, 0.18, 5.341)
    b(art.strip, 3.63, y - 0.12, -1.287, 5.37, 0.054, 0.182)
  }
  glass(3.61, 3.8, 0.016, 6.87, 6.53, true)
  for (let i = 0; i <= 3; i++) b(seal, 0.216 + 2.272 * i, 7.06, 0.046, 0.093, 6.58, 0.118)
  for (let j = 0; j <= 3; j++) b(seal, 3.64, 3.828 + j * 2.17, 0.042, 6.9, 0.079, 0.125)
  sign('window', 2.43, 9.19, 0.107, 4.32, 1.03)
  // The larger nine-bay curtain wall projects two metres into Jubilee Square.
  line(7.69, 0, 7.69, 2.06, 13.72)
  line(7.69, 2.06, 32.05, 2.06, 13.72)
  const left = f.rotate(7.71, 1, Math.PI / 2)
  left.glass(0, 0.041, 0, 2.16, 13.32)
  b(metal, 7.715, 6.65, 0.971, 0.146, 13.48, 2.13)
  const start = 7.76,
    length = 24.31
  const n = 9
  for (let i = 0; i <= n; i++) {
    const x = start + (i * length) / n
    b(metal, x, 6.81, 2.096, 0.075, 13.68, 0.105)
    b(0x53616b, x, 7.35, 1.78, 0.114, 12.19, 0.243)
    if (i < n) {
      const u = x + length / (2 * n)
      glass(u, 0.07, 2.062, length / n, 3.375)
      glass(u, 3.434, 2.062, length / n, 10.16, true)
      b(metal, u, 1.771, 2.096, 0.057, 3.31, 0.068)
      if (i > 2 && i < 8) {
        b(0xf0e6d8, u, 1.88, 1.933, 0.918, 1.43, 0.055)
        b([0x277286, 0x8e4337, 0x3a644c][i % 3], u, 2.095, 1.973, 0.792, 0.74, 0.014)
        b(metal, u, 1.538, 1.974, 0.727, 0.087, 0.014)
      }
    }
  }
  for (const y of [0.154, 3.437, 5.421, 7.47, 9.49, 11.49, 13.59]) {
    b(seal, 19.91, y, 2.075, 24.46, 0.072, 0.134)
    if (y > 3) b(0xaab2b1, 19.91, y - 0.16, 1.52, 24.37, 0.049, 0.064)
  }
  for (const y of [4.199, 10.73])
    for (let i = 0; i < 9; i++) {
      const u = start + (length * (i + 0.5)) / n
      b(0x93999b, u, y, 1.437, 3.274, 0.046, 0.053, 0.596)
    }
  // Flat steel brise soleil and a projecting grid visible in low flyovers.
  for (let i = 0; i <= 6; i++) b(seal, 19.908, 13.934, -0.83 + 0.856 * i, 25.72, 0.123, 0.138)
  for (let i = 0; i <= 10; i++) b(seal, 7.1 + i * 2.56, 13.941, 1.738, 0.093, 0.183, 5.25)
  for (const u of [7.71, 32.097]) b(metal, u, 12.56, 0.961, 0.097, 2.79, 0.092)
}
function cladding(f, pts) {
  const { art, b, context } = f
  // Side and service elevations follow the recessed loading bays on the survey.
  for (let i = 4; i < pts.length; i++) {
    const A = pts[i],
      B = pts[(i + 1) % pts.length],
      framePlan = edge(A, B)
    const g = frame(framePlan, context),
      w = framePlan.width
    const west = i === pts.length - 1
    const h = west ? 11.64 : 11.7
    g.panel(
      art.ceramic,
      w / 2,
      west ? 3.29 : 0,
      0,
      w,
      h - (west ? 3.29 : 0),
      w / 3.6,
      (h + (west ? -3.29 : 4)) / 3.6,
    )
    g.b(seal, w / 2, h, 0.01, w + 0.06, 0.177, 0.232)
    if (w > 8.75) {
      const bays = Math.floor(w / 2.72)
      for (let k = 0; k < bays; k++) {
        const u = ((k + 0.5) * w) / bays
        const y = k % 3 === 0 ? 9.27 : 9.81
        g.b(seal, u, y, 0.028, 1.21, 0.96, 0.11)
        g.b(0x687e89, u, y, 0.088, 1.03, 0.749, 0.045)
        if (k % 3 !== 1) {
          g.b(seal, u, 6.289, 0.065, 2.33, 1.75, 0.165)
          g.b(0x3e4a50, u, 6.262, 0.188, 2.15, 1.549, 0.137)
          g.b(metal, u + 0.364, 6.287, 0.269, 0.111, 1.69, 0.114)
          g.b(0x46535a, u, 5.399, 0.166, 2.4, 0.095, 0.38)
        }
        if (west) {
          g.glass(u, 0.01, 0.041, w / bays, 3.33)
          g.b(seal, u - w / bays / 2, 1.68, 0.076, 0.09, 3.58, 0.145)
          if (u < w - 7.51) {
            const top = g.base(u, 0)
            g.b(0x45505a, u, top + 1.655, -1.07, w / bays + 0.07, 3.61, 0.1)
            g.b(0x96724e, u, top + 1.173, -0.725, 1.93, 0.113, 0.55)
            g.b(art.strip, u, 3.145, -0.68, 1.6, 0.037, 0.068)
          }
        }
      }
    }
    if (west) g.b(seal, w / 2, 3.31, 0.08, w, 0.168, 0.232)
    if (i !== 4) context.block(A, B, 12.5)
  }
  context.surf.flat(context.roof, pts, 11.622, 4.72, [
    [f.p(8.18, 1.58), f.p(31.76, 1.58), f.p(31.76, -37.41), f.p(8.18, -37.41)],
  ])
  context.surf.roofs?.add(
    context.surf.plot,
    [f.p(7.74, 2.016), f.p(32.08, 2.016), f.p(32.08, -37.596), f.p(7.74, -37.596)],
    context.level + 13.782,
  )
  b(0x505558, 19.91, 12.97, -17.819, 24.31, 1.29, 39.32)
  b(0x424d53, 19.91, 13.68, -17.79, 24.34, 0.204, 39.611)
  for (let i = 0; i <= 16; i++) b(metal, 7.79 + 1.51 * i, 13.799, -17.79, 0.096, 0.065, 39.55)
  for (const u of [7.844, 31.949]) b(seal, u, 13.892, -17.79, 0.231, 0.27, 39.561)
  for (const v of [-36.77, -29.46, -18.94, -8.39]) {
    b(0x232f38, 19.93, 13.874, v, 3.47, 0.21, 1.21)
    for (const i of [-1, 0, 1]) b(0x648090, 19.93 + i * 1.093, 14.013, v, 1.04, 0.125, 1.08)
  }
  for (const u of [12.13, 19.91, 27.69]) {
    b(0x363f41, u, 12.37, -44.34, 3.36, 1.91, 3.62)
    for (let i = 0; i < 6; i++) b(0x929994, u, 12.032 + i * 0.221, -44.34, 3.51, 0.095, 3.75)
    b(0x4c5961, u, 13.55, -44.34, 3.82, 0.515, 3.97, 0.095)
  }
}

function square(f) {
  const { b, rod, base, art, solid, line, floor } = f
  floor(art.paving, 15.17, 14.16, 30.29, 24.17, 4.32, 0.151)
  floor(art.paving, 3.86, 1.01, 7.69, 2.01, 4.32, 0.151)
  for (const v of [1.4, 4.3, 7.2, 10.1, 13, 15.9, 18.8, 21.7, 24.6]) {
    const u = -1.07,
      y = base(u, v)
    rod(0x8d9697, u, y + 0.536, v, 0.148, 0.977, 0.148)
    rod(seal, u, y + 0.163, v, 0.186, 0.135, 0.186)
    rod(0xc8c7bd, u, y + 0.982, v, 0.169, 0.114, 0.169)
    line(u - 0.051, v, u + 0.051, v, 1.06)
  }
  for (const [u, v] of [
    [13, 4.6],
    [25.2, 4.6],
    [8.31, 22.37],
    [19.05, 22.37],
  ]) {
    const y = base(u, v)
    b(0xa79e8e, u, y + 0.311, v, 3.1, 0.406, 0.68)
    for (let j = 0; j < 5; j++) b(0x94674b, u, y + 0.557, v + (j - 2) * 0.136, 3.19, 0.091, 0.119)
    for (const k of [-1, 1]) b(metal, u + 0.976 * k, y + 0.638, v, 0.062, 0.196, 0.691)
    solid(u, v, 3.13, 0.693, 0.71)
    f.shade(u, v, 3.16, 0.77)
    if (u === 13 || (!mobile && u === 19.05)) f.guest(u - 0.25, v + 0.147, Math.PI, true)
  }
}

export function jubilee(f, pts) {
  cladding(f, pts)
  readingRoom(f)
  solarWall(f)
  square(f)
}
