import { court } from './beachCourt.js'

// Local axes at the i360. U increases towards Palace Pier. V increases
// towards the sea. The upper retaining wall follows OSM way 96648782.
const c = Math.cos(0.263),
  s = Math.sin(0.263)
export const centrePoint = (u, v) => [-1085.3 + u * c - v * s, 539.6 + u * s + v * c]
export const centreAxes = (x, z) => [c * (x + 1085.3) + s * (z - 539.6), c * (z - 539.6) - s * (x + 1085.3)]
export const edgeAt = (u) => -17.9 + (u - 38.5) / 64
export const edgePoint = (u, d) => centrePoint(u, edgeAt(u) + d)
export const edgeAngle = 0.263 + Math.atan(1 / 64)
export const widthOfBay = 2.408
export const bayU = (n) => 45.1 + (n - 72.5) * widthOfBay

// Perpendicular to the arch line. Heights in game metres, from the
// first-return surface and bare ground at TQ3000. The cycleway at the top
// has a slight eastward rise. The foot of the ramp stays near -2.7 m.
const clamp = (k) => Math.max(0, Math.min(1, k))
export const parapet = (u) => 0.493 + (u - 38.5) * 0.00451
const seafront = (u, d) =>
  -2.65 -
  0.0187 * d -
  0.0034 * clamp((u - 119) / 8.4) * 8.4 -
  0.0173 * Math.max(0, Math.min(165, u) - 127.4) -
  0.0084 * Math.max(0, u - 165)
export const sandCentre = 247.13,
  sandLevel = -3.799
export function pumpSteps(u) {
  const k = clamp(Math.min((u - 233.2) / 10.4, (262.9 - u) / 10.9))
  return -3.864 + k * (parapet(u) + 3.864)
}
export function terraceY(u, d) {
  // Keep the new court level. The outer strips meet the grade at the
  // foot of the ramp and the lower promenade without a step.
  if (u >= 225) return -3.864
  const t = clamp((u - 173) / 10) * clamp((d - 4.26) / 3.19) * clamp((30 - d) / 2.46)
  const y = seafront(u, d)
  const grade = y + (court.y - y) * t
  return grade + (-3.864 - grade) * clamp((u - eastFoot) / (225 - eastFoot))
}
export const footOfRamp = 127.4,
  headOfRamp = 166.55,
  eastLanding = 174.25,
  eastFoot = 221.3,
  end = 282.91
export const laneY = (u) => {
  if (u >= eastLanding) {
    const t = clamp((u - eastLanding) / (eastFoot - eastLanding))
    return (1 - t) * parapet(eastLanding) + t * terraceY(eastFoot, 2.23)
  }
  if (u >= headOfRamp) return parapet(u)
  const k = clamp((u - footOfRamp) / (headOfRamp - footOfRamp))
  return terraceY(footOfRamp, 2.23) * (1 - k) + k * parapet(headOfRamp)
}
export const stairsY = (v) =>
  terraceY(37.4, 13.7) + clamp((-v - 4.2) / 7.6) * (parapet(38.5) - terraceY(37.4, 13.7))
export function piazzaCut(x, z, h) {
  const [u, v] = centreAxes(x, z)
  const d = v - edgeAt(u)
  if (u <= 30 || u >= 305 || d < -13.5 || d > 38) return h
  // Keep the face vertical under the deck by dropping the mesh inside
  // the vault. The two levels of paving meet the same ground at the ends.
  let y = d < -5.36 ? parapet(u) - 0.108 : terraceY(u, d) - 0.166
  if (d < -5.36) y += Math.max(0, -d - 7.5) * 0.031
  if (u < 39.3 && d > -2.9 && d < 14.4) y = Math.min(y, stairsY(v) - 0.264)
  // Exit below the next retaining wall and return to the surveyed base
  // grid without a vertical terrain edge outside the masonry.
  if (u > end - 2.4 && d > -5.36 && d < 0)
    y += clamp((u - end + 2.4) / 3.41) * clamp(-d / 5.36) * (parapet(u) - 0.165 - y)
  const mix = Math.min(
    clamp((u - 30) / 5.5),
    clamp((305 - u) / 19.5),
    clamp((d + 13.5) / 6),
    clamp((38 - d) / 9),
  )
  return h + (y - h) * mix * mix * (3 - 2 * mix)
}

export function piazzaFloor(x, z, prior) {
  if (x < -1066 || x > -799 || z < 513 || z > 655) return
  const u = c * (x + 1085.3) + s * (z - 539.6),
    v = c * (z - 539.6) - s * (x + 1085.3)
  if (u < 35.31 || u > end) return
  const d = v - edgeAt(u)
  if (u <= 38.5 && v >= -19.5 && v <= -4.2) return stairsY(v)
  if (u < 38.5) return
  if (d < -7.2) return
  if (d < 0.065) {
    if (u < 126 && prior != null && prior < -1.1 && d > -3.97) return terraceY(u, d)
    return parapet(u)
  }
  if (u >= footOfRamp && u <= eastFoot && d <= 4.26) return laneY(u)
  if (u >= 233.2 && u <= 262.9 && d < 2.69) return pumpSteps(u)
  if (Math.abs(u - sandCentre) < 20.34 && Math.abs(d - 17.14) < 9.52) return sandLevel
  if (d < 28.6 && u < footOfRamp) return terraceY(u, d)
  if (d < (u >= 165 ? 28.6 : 14.3) && u >= footOfRamp) return terraceY(u, d)
}

// The centres are from ways 878415983–878416006 on the piazza and
// 878416011–878416018 by the waterline. The mapped circles include the
// footings. The iron shafts are narrower than the outlines.
export const spiral = [
  [-996.374, 569.595],
  [-997.569, 567.818],
  [-999.329, 568.9],
  [-999.329, 570.55],
  [-998.437, 571.904],
  [-997.161, 572.687],
  [-994.565, 572.714],
  [-992.449, 572.037],
  [-990.741, 570.496],
  [-989.763, 568.495],
  [-989.438, 566.033],
  [-989.904, 563.329],
  [-990.796, 560.812],
  [-992.474, 558.623],
  [-994.425, 557.269],
  [-996.867, 555.971],
  [-1000.279, 555.375],
  [-1003.609, 555.431],
  [-1006.916, 556.107],
  [-1010.058, 557.432],
  [-1012.691, 559.381],
  [-1015.071, 561.787],
  [-1016.888, 564.628],
  [-1018.189, 567.818],
]
export const beachPiles = [
  [-1106.064, 588.817],
  [-1099.948, 590.091],
  [-1101.811, 597.679],
  [-1107.921, 595.981],
  [-1106.112, 612.695],
  [-1106.858, 615.879],
  [-1111.909, 611.263],
  [-1112.867, 614.075],
]
export const seats = [
  [61.8, 10.7, 66.2, 10.7],
  [58.3, 5.8, 58.3, 3.9],
  [58.4, -2.6, 58.4, -4.4],
  [76.7, -9.2, 74.9, -9.1],
  [61.8, -9.3, 66.2, -9.2],
  [101, -9.1, 99.1, -9],
  [101.2, 10.6, 99.4, 10.7],
  [107.9, 10.8, 112.3, 10.9],
  [106.1, -9, 112, -8.9],
  [114.9, -9, 121.1, -9],
  [124.5, -6.4, 124.6, -0.5],
  [124.5, 2.2, 124.5, 8.3],
  [121.1, 11, 115.2, 10.8],
]
export const archTenants = [
  [73, 75, 'The West Tap', 'bar', 74],
  [76, 81, 'Rampion Offshore Wind Farm Visitor Centre', 'attraction', 76],
  [85, 90, 'The Flour Pot Bakery', 'cafe', 87],
  [91, 96, 'Salt Shed', 'restaurant', 93],
  [103, 105, 'West Pier Centre', 'gallery', 104],
].map(([first, last, name, type, door]) => {
  const [x, z] = edgePoint(bayU(door), 0.192)
  return {
    first,
    last,
    name,
    type,
    door,
    shop: [x, z, edgeAngle, widthOfBay - 0.24, name, type, 'Kings Road Arches', first + '-' + last, x, z],
  }
})
export const kiosks = [
  [183.7, 4.56, 'V360', '112', 3.716, 'gelato'],
  [248.71, 3.03, 'The World Famous Pump Room', '121-122', 6.59, 'chips'],
  [270.8, 3.42, 'cafe de la mer', '124A', 9.113, 'lemon'],
].map(([u, d, name, n, w, order]) => {
  const [x, z] = edgePoint(u, d)
  return { u, d, order, shop: [x, z, edgeAngle, w, name, 'cafe', 'Kings Road Arches', n, x, z] }
})
export const kioskShop = (shop) =>
  shop[6] === 'Kings Road Arches' && kiosks.some((k) => k.shop[4] === shop[4])
export function archCounter(p) {
  if (p?.y < -2 && p.x > -925 && p.x < -804 && p.z > 551 && p.z < 628) {
    const [u, v] = centreAxes(p.x, p.z)
    const d = v - edgeAt(u)
    return kiosks.find((k) => d >= k.d - 0.31 && d < k.d + 2.38 && Math.abs(u - k.u) < k.shop[3] / 2)?.order
  }
  if (!p || p.y >= -1.2 || p.x < -1053 || p.x > -971 || p.z < 524 || p.z > 565) return
  const [u, v] = centreAxes(p.x, p.z)
  const d = v - edgeAt(u)
  if (d > -1 || d < -3.9) return
  if (Math.abs(u - bayU(87)) < 3.82) return 'flatWhite'
  if (Math.abs(u - bayU(93)) < 3.82) return 'burger'
  if (Math.abs(u - bayU(74)) < 2.72) return 'ginger'
}
export function archShop(shop) {
  return kioskShop(shop) || (shop[6] === 'Kings Road Arches' && archTenants.some((t) => t.name === shop[4]))
}
// Keep a clear aisle between the cafe enclosures and the vaulted doors.
export const esplanadeWalks = [
  [
    [39.8, 3.49],
    [51.2, 3.56],
    [101, 3.423],
    [114.8, 3.317],
    [125, 3.11],
  ],
  [
    [42, 8.82],
    [51, 8.93],
    [66, 9.86],
    [78, 10.32],
    [95, 9.85],
    [99, 8.18],
    [121, 8.427],
    [129, 9.352],
  ],
  [
    [40, 30.5],
    [79, 30.3],
    [105, 30.15],
    [137, 30.87],
    [169, 31.6],
  ],
].map((path) => path.map((p) => edgePoint(...p)))

export const spiralArrival = [
  'golden-spiral',
  'The Golden Spiral',
  ...centrePoint(70.3, 11.21),
  0.764,
  '24 West Pier columns · Lower promenade',
]
export const archesArrival = [
  'west-arches',
  'King’s Road Arches',
  ...edgePoint(85.96, 7.21),
  edgeAngle - 0.89,
  'West Pier Centre · Rampion · Flour Pot',
]

export const rampArrival = [
  'metropole-ramp',
  'Metropole ramp',
  ...edgePoint(166.1, 2.12),
  edgeAngle - Math.PI / 2,
  'Drive down to the arches',
]
export function archDistrict(x, z, y) {
  if (x < -1062 || x > -799 || z < 513 || z > 655 || y > 1.6) return
  const [u, v] = centreAxes(x, z),
    d = v - edgeAt(u)
  if (u < 35.3 || u > end || d < -4) return
  if (u >= footOfRamp && u < eastFoot && d >= 0 && d < 4.4) return 'Metropole ramp'
  if (y > -0.21 || d > 29) return
  if (u > 224) return d > 7.33 ? 'West Pier volleyball courts' : 'King’s Road Arches'
  if (u < 127.4 && d <= 0.95) {
    const tenant = archTenants.find(
      (t) => Math.abs(u - (bayU(t.first) + bayU(t.last)) * 0.5) < widthOfBay * (t.last - t.first + 1) * 0.5,
    )
    if (tenant) return tenant.name
  }
  if (u < 127.4 && d < 8.1) return 'King’s Road Arches'
  if (u < 127.4) return 'The Golden Spiral'
}
