import * as T from 'three'
import { canvas, pole } from './art.js'
import { mobile } from './device.js'
import { fixedWall } from './streets.js'
import { point, level } from './stationPlan.js'
import { sheds, section, elevation, stationDeck } from './trainShedPlan.js'
import { railArcades } from './railArcades.js'
import { glazing } from './stationGlass.js'

const iron = 0x1a2838,
  blue = 0x223c55,
  ivory = 0xefeada,
  lead = 0x596166
const bulb = new T.MeshBasicMaterial({ color: 0xffedb9 })

// One strip per material, including the end screens. Use the same bay
// coordinates for the crown, glazing bars and contact surfaces.
function strip(root, material, shadows = true) {
  const positions = [],
    uv = [],
    faces = []
  return {
    panel(A, B, C, D, u, v, U, V) {
      const n = positions.length / 3
      positions.push(...A, ...B, ...C, ...D)
      uv.push(u, v, U, v, U, V, u, V)
      faces.push(n, n + 1, n + 2, n, n + 2, n + 3)
    },
    finish() {
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
      geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      geo.setIndex(faces)
      geo.computeVertexNormals()
      const m = new T.Mesh(geo, material)
      m.receiveShadow = m.castShadow = shadows
      m.name = shadows ? 'Station roof' : 'Station glazing'
      root.add(m)
    },
  }
}
function spandrel() {
  const map = canvas(1024, 375, (g, w, h) => {
    const blue = '#182c3c'
    g.fillStyle = blue
    g.fillRect(0, 0, w, 113)
    g.beginPath()
    g.moveTo(0, h)
    g.lineTo(0, 105)
    g.lineTo(w, 105)
    g.lineTo(w, h)
    g.bezierCurveTo(874, 134, 150, 134, 0, h)
    g.fill()
    for (const side of [1, -1]) {
      g.save()
      g.translate(side > 0 ? 0 : w, 0)
      g.scale(side, 1)
      for (let i = 0; i < 9; i++) {
        const x = i * 54 + 46
        g.globalCompositeOperation = 'destination-out'
        g.beginPath()
        g.arc(x, 151 + 0.00046 * (x - 475) ** 2, 23, 0, Math.PI * 2)
        g.fill()
        g.globalCompositeOperation = 'source-over'
      }
      g.lineWidth = 6
      g.strokeStyle = '#dbceae'
      g.beginPath()
      g.moveTo(0, 347)
      g.bezierCurveTo(96, 196, 340, 183, 501, 178)
      g.stroke()
      for (let i = 0; i < 6; i++) {
        const x = 39 + i * 71
        g.beginPath()
        g.arc(x, 78, 5, 0, Math.PI * 2)
        g.fillStyle = '#baa788'
        g.fill()
      }
      // Stylised paired dolphin badges in the arch springing.
      g.translate(511, 135)
      g.strokeStyle = '#e8dfc4'
      g.lineWidth = 12
      g.beginPath()
      g.moveTo(-9, -19)
      g.bezierCurveTo(-50, -52, -86, -19, -73, 6)
      g.bezierCurveTo(-65, 24, -22, 7, -46, -5)
      g.stroke()
      g.beginPath()
      g.moveTo(-61, -30)
      g.lineTo(-90, -55)
      g.lineTo(-39, -40)
      g.fill()
      g.restore()
    }
  })
  return new T.MeshLambertMaterial({ map, alphaTest: 0.46, side: T.DoubleSide })
}
export function* trainShed(root, b, put, pillar, surfaces) {
  const { glass, metal } = glazing(surfaces)
  const sheets = strip(root, metal),
    panes = strip(root, glass, false)
  const trim = strip(root, spandrel())
  const spot = (q, u, y) => {
    const [x, z] = section(q, u)
    return [x, y, z]
  }
  function bar(color, [x, y, z], [X, Y, Z], h, w = h) {
    const dx = X - x,
      dy = Y - y,
      dz = Z - z
    const length = Math.hypot(dx, dz)
    b(
      color,
      (X + x) * 0.5,
      (Y + y) * 0.5,
      (Z + z) * 0.5,
      Math.hypot(length, dy) + 0.028,
      h,
      w,
      -Math.atan2(dz, dx),
      Math.atan2(dy, length),
    )
  }
  function block(A, B, low, h, plot) {
    const w = fixedWall(point(A[0], A[2]), point(B[0], B[2]), level + low, level + h)
    if (plot != null) w.plot = plot
  }
  for (const [i, s] of sheds.entries()) {
    const { left: L, right: R, from, to } = s
    const middle = (R + L) * 0.5,
      half = (R - L) * 0.5
    const small = i === 2,
      id = stationDeck - (small ? 1 : 0)
    const plate = small ? 1.89 : 4.18
    const edge = small ? 1.2 : 2.98
    const seams = [L, L + edge, middle - plate, middle - 0.53, middle + 0.53, middle + plate, R - edge, R]
    const skin = (q, u, pad = 0) => spot(q, u, elevation(s, u) + pad)
    const chord = (u) => {
      const t = (u - middle) / half
      return small ? 10.91 + 4.08 * (1 - t * t) : 10.54 + 7.72 * (1 - t * t)
    }
    for (let q = from; q <= to; q++) {
      if ((q - from) % 5 === 0) yield
      // Continuous sloping panels sit above the curved lower truss.
      if (q < to)
        for (let k = 0; k < seams.length - 1; k++) {
          const a = seams[k],
            c = seams[k + 1],
            isGlass = k === 1 || k === 5
          const target = isGlass ? panes : sheets
          const across = (c - a) / (isGlass ? 7.6 : 3.9)
          for (let j = 0; j < 3; j++) {
            const v = q + j / 3,
              V = v + 1 / 3
            target.panel(skin(v, a), skin(v, c), skin(V, c), skin(V, a), 0, v, across, V)
          }
        }
      const steps = small ? 8 : 16
      for (let j = 0; j < steps; j++) {
        const u = L + ((R - L) * j) / steps,
          U = L + ((R - L) * (j + 1)) / steps
        const a = spot(q, u, chord(u)),
          c = spot(q, U, chord(U))
        const hi = skin(q, u, -0.13),
          hi2 = skin(q, U, -0.13)
        const end = q === from || q === to
        if (end || !mobile || q % 2 === 0) {
          bar(blue, a, c, 0.224, 0.171)
          bar(iron, hi, hi2, 0.19, 0.193)
          bar(blue, j % 2 ? a : hi, j % 2 ? hi2 : c, 0.105, 0.091)
          if (!mobile || end) bar(blue, a, hi, 0.081, 0.112)
        }
        if (end) {
          bar(ivory, skin(q, u), skin(q, U), 0.195, 0.273)
          const low = q === from ? 10.77 : 9.52
          const base = spot(q, u, low),
            base2 = spot(q, U, low)
          panes.panel(base, base2, hi2, hi, 0, 0, 0.347, 1.68)
          block(base, base2, low - 0.27, Math.max(hi[1], hi2[1]) + 0.34, id)
          bar(blue, base, hi, 0.124, 0.141)
          bar(blue, base, base2, 0.217, 0.178)
          bar(ivory, a, c, 0.231, 0.28)
        }
      }
      if (q === to) continue
      for (const [u, d, color] of [
        [L, 0.173, lead],
        [middle, 0.131, ivory],
        [R, 0.15, lead],
      ]) {
        if (u === L && i > 0) continue
        bar(color, skin(q, u, 0.02), skin(q + 1, u, 0.02), d, 0.247)
      }
      for (const sign of [-1, 1]) {
        const a = middle + sign * plate
        bar(blue, skin(q, a, -0.187), skin(q + 1, a, -0.187), 0.17, 0.15)
        if (!mobile) {
          const u = middle + sign * half * 0.62
          bar(lead, skin(q, u, -0.09), skin(q + 1, u, -0.09), 0.108, 0.12)
        }
      }
      if (q % 2 === 1 || q === from) {
        const u = middle
        const [x, z] = section(q, u)
        const h = chord(u)
        put(pole, iron, x, h - 1.096, z, 0.039, 2.177, 0.039)
        put(pole, iron, x, h - 2.29, z, 0.43, 0.24, 0.43)
        put(pole, bulb, x, h - 2.45, z, 0.393, 0.107, 0.393)
      }
    }
    const columns = i === 0 ? [L, R] : [R]
    for (const u of columns)
      for (let q = from; q <= to; q++) {
        const [x, z] = section(q, u)
        pillar(x, z, s.eave - 0.24)
        if (q === to) continue
        const low = s.eave - 3.238
        const a = spot(q, u, low),
          c = spot(q + 1, u, low)
        const A = skin(q, u, -0.072),
          C = skin(q + 1, u, -0.072)
        trim.panel(a, c, C, A, 0, 0, 1, 1)
        bar(blue, A, C, 0.283, 0.275)
      }
  }
  yield
  railArcades({ root, b, bar, strip, spot, block, arcades: surfaces.arcades })
  yield
  sheets.finish()
  panes.finish()
  trim.finish()
  // Give the raised office blocks and the clock pediment solid sides
  // above the lower concourse without blocking the passages below.
  for (const [i, x] of [-22, 8, 35].entries()) {
    const corners = [
      [x - 6.85, 0, -9.35],
      [x + 6.85, 0, -9.35],
      [x + 6.85, 0, 0.35],
      [x - 6.85, 0, 0.35],
    ]
    for (let k = 0; k < 4; k++) block(corners[k], corners[(k + 1) % 4], 10.48, 13.76, stationDeck - 3 - i)
  }
  block([-9.43, 0, -0.33], [-4.57, 0, -0.33], 10.51, 16.4)
  block([-36.1, 0, 0.12], [46.1, 0, 0.12], 5.76, 10.77, stationDeck - 2)
}
