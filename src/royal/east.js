import { bath, cream, buff, dusk, joint } from './mason.js'
import {
  sides,
  main,
  round,
  fronts,
  east,
  frontRow,
  foot,
  arc,
  circle,
  radial,
  hallPlan,
  bays,
  bayPlan,
} from './plan.js'
import { rotunda, tentRoof } from './roofs.js'
import { arcade, leafColumn, windowBay, cornice, spire } from './stone.js'

function deck(m) {
  const f = m.face(main, 0)
  f.block(0xcabfb0, 0, -0.55, 10.53, 89.28, foot + 0.437, 3.45)
  f.block(0xffedd2, 0, 0.071, 10.31, 88.95, foot - 0.071, 3.171)
  m.turn(main, round.z, 38, [
    [9.08, -0.55],
    [9.08, foot - 0.113, dusk],
    [8.69, foot - 0.113, buff],
    [8.69, foot, cream],
    [0, foot, 0xf6ead1],
  ])
  // Shading inside the colonnade. Lower stones are darker under
  // the open portico and pick up the contact between every column.
  for (const x of east) {
    m.face(x, 0).block(0xc5b8a8, 0, foot - 0.016, 9.448, 17.96, 0.018, 3.03)
  }
}
function circularSaloon(m) {
  const z = round.z
  // Three glazed openings line up with the middle three bays. Short
  // blind returns contain the doors without flattening the rounded wall.
  const path = arc(main, z, 5.71, 1.34, 7)
  m.chain(path, (f, w, j) => {
    f.panel(bath, 0, 0.14, 0, w, 7.54, [0.518, 0.501, 0.306, 0.283], 0.113)
    if (j > 1 && j < 5) windowBay(m, f, 0, foot + 0.025, 0.016, 1.833, 5.78, 'saloon', 0.659)
    else if (j !== 0 && j !== 6) f.block(buff, 0, 0.937, 0.008, w * 0.73, 4.803, 0.037, true, 0.069)
    f.block(dusk, 0, 0.259, 0.076, w, 0.246, 0.18, true)
  })
  arcade(m, radial, foot, 7.593, 'saloon')
  rotunda(m)
}
function conservatory(m, x) {
  const z = 1.91,
    center = 0.9
  m.shell(hallPlan(x), buff)
  for (const side of [0, 1, 2, 3]) {
    const f = m.face(
      ...circle(x, center, side % 2 ? 8.954 : 7.185, side * Math.PI * 0.5),
      side * Math.PI * 0.5,
    )
    const w = side % 2 ? 14.42 : 17.96
    if (side !== 2) {
      const count = side === 0 ? 6 : 5
      for (let i = 0; i < count; i++) {
        const width = (side === 0 ? 16.76 : w - 0.3) / count
        const u = (i + 0.5 - count / 2) * width
        if (side !== 0 && (x < 0 ? side !== 3 : side !== 1)) continue
        f.panel(bath, u, 0.188, 0.004, width, 7.562, [0.656, 0.619, 0.316, 0.361], 0.084)
        windowBay(m, f, u, foot + 0.03, 0.022, 1.778, 5.69, 'saloon', 0.518)
      }
    }
    f.block(bath, 0, 7.5, 0.171, w + 0.2, 3.19, 0.399)
    for (let i = -1; i <= 1; i++) {
      const u = i * 3.443
      f.trim('lead', u, 8.19, 0.388, 3.461, 1.371, 0.161)
      f.block(buff, u, 9.446, 0.404, 3.489, 0.176, 0.194, true)
      f.block(cream, u, 8.096, 0.421, 3.531, 0.127, 0.151, true)
    }
    for (const s of sides) {
      f.block(buff, s * w * 0.453, 7.34, 0.477, 0.929, 3.51, 0.442)
      f.block(dusk, s * w * 0.453, 9.829, 0.472, 1.096, 0.273, 0.789)
    }
    for (let i = -6; i <= 6; i++) {
      const u = (w * i) / 13.8
      f.block(dusk, u, 9.963, 0.678, 0.191, 0.401, 1.14)
      if (!m.compact) f.block(cream, u, 9.876, 0.603, 0.333, 0.117, 0.821)
    }
    f.block(cream, 0, 10.337, 0.58, w + 1.98, 0.221, 1.47)
    f.block(buff, 0, 10.546, 0.576, w + 2.06, 0.223, 1.516)
    for (const i of sides) f.trim('finials', i * w * 0.25, 10.769, 1.192, w * 0.5, 0.829, 0.174)
  }
  const row = frontRow(x)
  arcade(m, row, foot, 7.781)
  for (const s of sides) {
    const xx = x + s * 8.38
    const a = [xx, 8.06],
      b = [xx, 10.78]
    const [f, w] = m.link(...(s === 1 ? [b, a] : [a, b]))
    f.trim('lace', 0, 4.461, 0.05, w - 0.133, 3.157)
    cornice(f, w + 0.271, 7.781, 0)
    leafColumn(m, xx, 8.236, foot, 7.781 - foot)
  }
  const apron = m.face(x, 0)
  apron.block(0xc4b39c, 0, 7.331, 9.37, 17.329, 0.451, 3.029)
  // The clerestory is set back from the parapet of the portico.
  for (let j = 0; j < 3; j++) apron.trim('finials', (j - 1) * 5.689, 7.756, 10.818, 5.69, 0.68)
  tentRoof(m, x, z)
}
function bow(m, x) {
  const path = bayPlan(x)
  m.chain(path, (f, w) => {
    f.panel(bath, 0, 0.249, 0, w, 7.732, [0.751, 0.713, 0.838, 0.897], 0.176)
    f.block(buff, 0, 0.262, 0.087, w + 0.23, 0.244, 0.36)
    windowBay(m, f, 0, 0.476, 0.055, w * 0.683, 3.624, 'blind', 0.426)
    f.block(buff, 0, 4.294, 0, w + 0.231, 0.296, 0.661)
    f.block(joint, 0, 4.432, 0.271, w + 0.143, 0.072, 0.099)
    windowBay(m, f, 0, 5.293, 0.045, w * 0.627, 1.952, 'sash', 0.358)
    f.trim('balustrade', 0, 4.58, 0.168, w, 0.698, 0.123)
    cornice(f, w + 0.218, 8.007, 0)
  })
  for (const [x, z] of path) {
    leafColumn(m, x, z, foot, 4.06, 0.164, false)
    m.face(x, z).block(cream, 0, 4.456, 0, 0.22, 0.862, 0.261)
  }
}
function linkRooms(m, x) {
  const f = m.face(x, 10.081),
    w = 10.71,
    h = 4.358
  m.shell([x, 8.872, w, 2.419, h], buff, 0.147)
  for (let i = -2; i <= 2; i++) {
    const u = (i * w) / 5
    f.panel(bath, u, 0.431, 0.006, w / 5, 3.796, [0.77, 0.74, 0.585, 0.522])
    windowBay(m, f, u, 0.428, 0.032, 1.564, 3.744, 'blind', 0.53)
    windowBay(m, f, u, 5.342, -1.969, 1.184, 1.958, 'sash', 0.291)
    f.trim('balustrade', u, h + 0.019, 0.155, w / 5, 0.696)
  }
  f.block(cream, 0, h - 0.202, 0.018, w + 0.486, 0.206, 0.584)
  f.block(buff, 0, 5.08, 0.157, w + 0.267, 0.091, 0.248, true)
  cornice(f, w + 0.132, 8.158, -1.992)
  for (const [u, v] of bays(x, 10.182, w, 5)) {
    leafColumn(m, u, v, foot, h - foot, 0.172, false)
    f.block(buff, u - x, h, 0.146, 0.269, 0.93, 0.394)
    if (!m.compact) {
      f.trim('square', u - x, h + 0.12, 0.347, 0.22, 0.684)
      spire(m, u, v, 5.274, 0.297)
    }
  }
}
export function eastLawn(m) {
  deck(m)
  circularSaloon(m)
  for (const x of fronts) bow(m, x)
  for (const s of sides) linkRooms(m, main + s * 15.73)
  for (const x of east) conservatory(m, x)
}
