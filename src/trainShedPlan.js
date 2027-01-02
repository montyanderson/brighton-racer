import { angle, bend, level, local, point } from './stationPlan.js'

// In station coordinates x is measured east across the curved tracks.
// The two principal spans have different centre lines. Their northern
// edge is skewed, with the eastern ridge running further north.
export const sheds = [
  { left: -36.22, right: 0.13, eave: 12.32, top: 22.58, bays: 21, from: 0, to: 21 },
  { left: 0.13, right: 34.18, eave: 12.32, top: 22.62, bays: 21, from: 0, to: 21 },
  { left: 34.18, right: 49.27, eave: 12.32, top: 17.37, bays: 12, from: 4, to: 16 },
]
export const front = -24
export const stationDeck = -40671061
// Terminus Road comes tight against the train shed before flaring away
// towards the north. The brick arcade follows the inside of the bend.
// These offsets are relative to the track curve, one per truss.
export const westArcade = [-36.46, -36.38, -36.32, -36.29, -36.29, -36.48, -36.94, -37.48, -38.13, -38.74]

export const transverse = (u, v) => u - bend(v)
export const endAt = (q, u) => front - ((178 + 0.436 * u) * q) / 21
// The east aisle tapers towards its north end. Project the nominal
// module used for each scissor truss into that narrower cross-section.
const aisleWidth = (v) => Math.max(0.635, Math.min(1, 1 + (v + 62) * 0.00298))
export function across(u, v) {
  const hinge = sheds[2].left
  return bend(v) + (u > hinge ? hinge + (u - hinge) * aisleWidth(v) : u)
}
export const section = (q, u) => {
  const v = endAt(q, u)
  return [across(u, v), v]
}
export function elevation(span, u) {
  const dx = Math.abs(u - (span.left + span.right) * 0.5)
  const rise = span.top - span.eave
  return span.top - rise * Math.min(1, Math.max(0, dx - 0.53) / ((span.right - span.left) * 0.5 - 0.53))
}
export function shedHeight(x, z) {
  const [u, v] = local(x, z)
  const axis = transverse(u, v)
  const s = axis < sheds[0].right ? sheds[0] : sheds[1]
  return level + elevation(s, axis)
}
function outline(left, right, start, end) {
  const pts = []
  for (let j = start; j <= end; j++) pts.push(point(...section(j, Array.isArray(left) ? left[j] : left)))
  for (let j = end; j >= start; j--) pts.push(point(...section(j, right)))
  return pts
}
export function stationRoofs(tile) {
  const [west, east, half] = sheds
  const large = tile.add(stationDeck, outline(west.left, east.right, 0, 21), level + west.eave)
  large.contour = shedHeight
  large.finish = 'vault'
  const side = tile.add(
    stationDeck - 1,
    outline(half.left, half.right, half.from, half.to),
    level + half.eave,
  )
  side.contour = (x, z) => {
    const [u, v] = local(x, z)
    return level + elevation(half, half.left + (transverse(u, v) - half.left) / aisleWidth(v))
  }
  side.finish = 'vault'
  // Keep the forebuilding and the lower canopy separate. The raised centre
  // and flanking wings are high enough to interrupt a drive across the top.
  function slab(i, l, r, v, V, h) {
    return tile.add(stationDeck - i, [point(l, v), point(r, v), point(r, V), point(l, V)], level + h)
  }
  slab(2, -36.32, 46.32, front, 0.28, 10.77)
  for (const [i, x] of [-22, 8, 35].entries()) slab(3 + i, x - 6.85, x + 6.85, -9.35, 0.35, 13.76)
  const canopy = slab(6, -34.23, 14.23, -0.36, 15.25, 6.97)
  canopy.contour = (x, z) => {
    const [u] = local(x, z)
    const d = Math.abs((u + 34.0) / 8 - Math.round((u + 34.0) / 8))
    return level + 7.005 + 2.293 * d
  }
  // The short western extension and low eastern range run under
  // the spring of the arches and stop at the ends of their own bays.
  tile.add(stationDeck - 7, outline(westArcade, west.left, 0, westArcade.length - 1), level + 9.63)
  tile.add(stationDeck - 8, outline(east.right, half.right, 0, 4), level + 8.28)
  return large
}

export const isTakeoff = ([x, z]) => x === -392.1 && z === -264.6
const heading = angle - 0.018
const [x, z] = point(11.18, 25.74)
export const vaultJump = {
  name: 'Brighton Station',
  roof: 'vault',
  high: true,
  angle: heading,
  x,
  z,
  s: Math.sin(heading),
  c: Math.cos(heading),
  height: 5.92,
  runup: 28.853,
}

export function aboveStation(x, z) {
  if (x < -502 || x > -315 || z < -517 || z > -247) return
  const [u, v] = local(x, z)
  const t = transverse(u, v)
  if (t < -45 || t > 56 || v > 22 || v < endAt(21, t) - 9) return
  if (v > front + 8) return level + 19
  return level + (t > 42 ? 20 : 25.3)
}
