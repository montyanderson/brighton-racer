import { edge } from './plan.js'

// Left and right returns in metres relative to the shop origin. The original
// survey point can be offset from the middle of a building. The actual
// entrances, window bays and mouldings use this same local frame.
const dimensions = {
  "Morley's": [-3.26, 2.77, -1.994, 1.169],
  Prowler: [-7.47, 7.47, -2.261, 1.694],
  'The Black Dove': [-6.44, 7.56, 4.447, 1.489],
  'Souvlaki Greekery': [-1.86, 2.18, 0.019, 0.96],
  "McDonald's": [-4.84, 4.13, -0.095, 3.187],
  Poundland: [-12.31, 16.17, 5.61, 4.67],
}

export function streetPlan([x, z, a, , name]) {
  const [left, right, door, gap] = dimensions[name]
  return {
    ...edge([x, z], [x + Math.cos(a), z + Math.sin(a)]),
    left,
    right,
    width: right - left,
    mid: (left + right) / 2,
    name,
    door,
    gap,
  }
}

// Both footprints at the blue corner shop have the same frontage. Keep
// collision continuous for interiors entered through a scene change.
export function cutsShop(plan, A, B) {
  if (!plan) return false
  const [u, v] = plan.local(...A),
    [U, V] = plan.local(...B)
  return (
    Math.abs(v) < 0.056 && Math.abs(V) < 0.056 && U > u && u >= plan.left - 0.06 && U <= plan.right + 0.06
  )
}

// Cars arrive opposite the real portal rather than the footprint midpoint.
export function driveOrigin(shop) {
  const plan = streetPlan(shop)
  const [x, z] = plan.point(plan.door)
  return { x, z, angle: shop[2], gap: plan.gap }
}
export function driveStart(shop, distance) {
  const { x, z, angle } = driveOrigin(shop)
  return [x - distance * Math.sin(angle), z + distance * Math.cos(angle), angle, shop[4]]
}
export function canDriveIn(p, door, automatic = false) {
  const { x, z, angle, gap } = door
  const c = Math.cos(angle),
    s = Math.sin(angle)
  const depth = (p.z - z) * c - (p.x - x) * s
  const along = (p.x - x) * c + (p.z - z) * s
  if (depth < 0.01 || depth > (automatic ? 3.45 : 10.3)) return false
  if (automatic) return Math.abs(along) < gap * 0.47 && Math.cos(angle - p.angle) > 0.62
  return Math.abs(along) < gap * 0.5 + 2.25
}
