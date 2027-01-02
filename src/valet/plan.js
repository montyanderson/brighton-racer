// The longitudinal axis points into the bays. All collision strips,
// sign locations, approach marks and spray positions use the same frame.
function yard(options) {
  const { x, z, heading, half, depth, lanes, slope, level } = options
  const apron = {
    start: options.id === 'wizard' ? -17.14 : -21.76,
    left: options.id === 'wizard' ? -19.87 : -10.63,
    right: half + 0.078,
  }
  const c = Math.cos(heading),
    s = Math.sin(heading)
  const point = (u, v) => [x + c * u - s * v, z + s * u + c * v]
  const local = (X, Z) => [(X - x) * c + (Z - z) * s, (Z - z) * c - (X - x) * s]
  const ground = (v) => level + slope * v
  const a = heading + Math.PI
  const lane = (u) => lanes.reduce((q, p) => (Math.abs(p - u) < Math.abs(q - u) ? p : q))
  const clips = (X, Z) => {
    const [u, v] = local(X, Z)
    return Math.abs(u) < half && v >= 0 && v < depth
  }
  return { ...options, apron, c, s, point, local, ground, a, lane, clips }
}

// OSM 332896016. The open end faces the forecourt at 236 Eastern Road.
// Two short wash lanes share the 10.1 m truss span.
export const wizard = yard({
  id: 'wizard',
  name: 'Wizard Hand Car Wash',
  street: 'Eastern Road',
  x: 1635.21,
  z: 997.475,
  heading: Math.atan2(3.29, 9.58),
  half: 5.059,
  depth: 6.761,
  lanes: [-2.515, 2.515],
  pitch: 5.03,
  stop: 3.196,
  clearance: 3.45,
  level: 24.161,
  slope: -0.013,
  approach: -11.77,
  entry: 1,
})

// OSM 674873607. The west side gives a clear approach below Marina Way.
// The longer bays leave space for vans behind the painted stop line.
export const marina = yard({
  id: 'marina-wash',
  name: 'Car Wash Company',
  street: 'Marina Way',
  x: 1996.695,
  z: 1423.255,
  heading: Math.atan2(-20.19, 5.31),
  half: 10.344,
  depth: 14.48,
  lanes: [-6.24, 0, 6.24],
  pitch: 6.24,
  stop: 5.954,
  clearance: 3.172,
  level: -7.483,
  slope: -0.0128,
  approach: -12,
  entry: 1,
})

export const yards = [wizard, marina]
export const valetStops = yards.map((y) => [
  y.id,
  y.name,
  ...y.point(y.lanes[y.entry], y.approach),
  y.a,
  y.street + ' · Drive-in hand wash',
])
export function atYard(x, z) {
  if (x >= 1594 && x <= 1662 && z >= 959 && z <= 1016) return wizard
  if (x >= 1960 && x <= 2026 && z >= 1393 && z <= 1443) return marina
}

const fade = (d, n) => {
  const f = Math.max(0, Math.min(1, 1 - d / n))
  return f * f * (3 - 2 * f)
}
export function levelYard(x, z, y) {
  const site = atYard(x, z)
  if (!site) return y
  const [u, v] = site.local(x, z)
  const inland = site === wizard
  const side = Math.max(u - site.half, inland ? -u - 13.3 : -u - site.half)
  const blend =
    fade(side, inland ? 3.3 : 7.1) *
    fade(v - site.depth, inland ? 4.1 : 1.64) *
    fade(-v - (inland ? 4.327 : 7.5), inland ? 15.4 : 20.67)
  return y + (site.ground(v) - y) * blend
}
export const onApron = ({ apron }, u, v) => u >= apron.left && u <= apron.right && v >= apron.start && v < 0
export function padLift({ apron }, u, v) {
  const shoulder = Math.max(0, Math.min(1, u - apron.left, apron.right - u, (v - apron.start) * 0.61))
  return 0.084 + 0.073 * shoulder
}
export function bayFloor(x, z, relief) {
  const site = atYard(x, z)
  if (!site) return
  const [u, v] = site.local(x, z)
  if (Math.abs(u) < site.half && v >= -0.039 && v <= site.depth) return site.ground(v) + 0.157
  if (onApron(site, u, v)) return relief(x, z) + padLift(site, u, v)
}
export function washDistrict({ x, z, y }) {
  const site = atYard(x, z)
  if (!site) return
  const [u, v] = site.local(x, z)
  if (
    Math.abs(y - site.ground(v)) < 2.234 &&
    ((Math.abs(u) <= site.half && v >= 0 && v < site.depth) || onApron(site, u, v))
  )
    return site.street
}
export function washCeiling(x, z, y) {
  const site = atYard(x, z)
  if (!site) return
  const [u, v] = site.local(x, z)
  if (site === wizard && u < -5.02 && u > -13.34 && v > -16.34 && v < 0.018 && y < 28.46) return 28.46
  if (Math.abs(u) <= site.half && v > -0.24 && v < site.depth) {
    const h = site.level + site.clearance
    if (y < h + 0.31) return h
  }
}

const fixtures = [
  [wizard.name, 'Sussex Mews', wizard, 0, 0, 9.87, '236'],
  [marina.name, 'Marina Way', marina, 0, 0, 18.34, ''],
  ['Esso', 'Eastern Road', wizard, -9.21, -16.294, 7.9, '236'],
  ["Shop'N Drive", 'Eastern Road', wizard, -10.94, -0.024, 7.33, '236'],
  ['Costa Express', 'Sussex Mews', wizard, -6.919, -0.027, 0, '236'],
]
export function relocateForecourt(shop) {
  const [x, z, , , name, , street] = shop
  const loc = atYard(x, z)
  if (!loc) return shop
  const entry = fixtures.find(([n, r]) => name === n && street === r)
  if (!entry) return shop
  const [, , site, u, v, w, address] = entry
  return [...site.point(u, v), site.a, w, name, shop[5], site.street, address, ...shop.slice(8)]
}
export function forecourtShop([x, z, , , name]) {
  return !!atYard(x, z) && fixtures.some(([n]) => n === name)
}

export function serviceLane(p) {
  const site = atYard(p.x, p.z)
  if (!site || p.air > 0 || p.walk || p.roof || p.afloat) return
  const [u, v] = site.local(p.x, p.z)
  const lane = site.lane(u)
  if (
    v < site.approach - 1.11 ||
    v > site.depth ||
    Math.abs(lane - u) > site.pitch * 0.489 ||
    Math.abs(p.y - site.ground(v)) > (v < -4 ? 2.65 : 1.27)
  )
    return
  const yaw = p.angle - site.a
  return {
    site,
    lane,
    u,
    v,
    off: u - lane,
    remaining: site.stop - v,
    heading: Math.atan2(Math.sin(yaw), Math.cos(yaw)),
  }
}
