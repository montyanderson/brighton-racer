import { crestWidth } from './marinePlan.js'
import coast from './foreshore.json' with { type: 'json' }

export const { start, step } = coast
// The Ovingdean retaining wall interrupts the sloping, eroded profile.
// Recess the foot of the cliff behind the cafe, stair flights and stores.
// The fifth ordinate is the toe setback, measured inland from the path.
function windowAt(x, a, b, r) {
  return Math.max(0, Math.min(1, (x - a) / r, (b - x) / r))
}
export const rows = coast.rows.map(([z, y, d, h], i) => {
  const x = start + i * step
  const ramp = windowAt(x, 4532, 4568, 10)
  const gap = windowAt(x, 4496, 4592, 8)
  return [z, y, d + (21.9 - d) * ramp, h + (7.41 - h) * ramp, 6 + gap * 5.36 + ramp * 6.48]
})
export const end = start + step * (rows.length - 1)
const span = 40
export const sections = Array.from({ length: Math.ceil((rows.length - 1) / span) }, (_, i) => {
  const first = i * span,
    last = Math.min(rows.length - 1, first + span)
  const mid = (first + last) >> 1
  return { id: 'chalk', x: start + mid * step, z: rows[mid][0], w: 187, a: 0, first, last }
})
export const blend = (a, b, t) => a + (b - a) * t
function at(x) {
  const f = (x - start) / step,
    i = Math.min(rows.length - 2, Math.floor(f))
  const p = rows[i],
    q = rows[i + 1],
    t = f - i
  return [
    blend(p[0], q[0], t),
    blend(p[1], q[1], t),
    blend(p[2], q[2], t),
    blend(p[3], q[3], t),
    blend(p[4], q[4], t),
  ]
}
// This ribbon replaces the old low-resolution terrain hung diagonally
// between the clifftop and the tide line, including its driving surface.
export function trimCoast(xs, zs, values) {
  for (let i = 0; i < xs.length; i++) {
    const x = xs[i]
    if (x < start || x > end) continue
    const [z, y] = at(x)
    for (let j = 0; j < zs.length; j++) {
      const d = zs[j] - z
      if (d < (x >= 4532 && x <= 4568 ? -26 : -21) || d > 13) continue
      const k = j * xs.length + i
      values[k] = Math.min(values[k], y - 0.86)
    }
  }
}
export function cliffHeight(x, z, relief) {
  if (x < start || x > end || z < 1496 || z > 3110) return
  const [centre, low, run, high, toe] = at(x)
  const d = z - centre
  if (d < -40 || d > 13) return
  const width = crestWidth(x, centre)
  if (d < -width) return
  if (d > 4.45) return blend(low, relief(x, centre + 13), (d - 4.45) / 8.55)
  if (d >= -toe) return low
  if (d >= -run) return blend(high, low, (d + run) / (run - toe))
  const base = relief(x, centre - width)
  return Math.max(relief(x, z), blend(base, high, (d + width) / (width - run)))
}
