// Royal Sussex County Hospital. Building axes and entrances from OSM,
// roof and apron levels from Environment Agency DTM and DSM, in game metres.
// The main hospital follows Bristol Gate. The entrance follows Eastern Road.
export const county = { id: 'county', x: 1343.69, z: 718.9, w: 235, a: 0.334, level: 1, extent: 108 }
export const martindale = { id: 'martindale', x: 1353.3, z: 841.6, w: 177, a: 0.431, level: 1, extent: 127 }
export const horizon = { id: 'horizon', x: 1427, z: 799, w: 39, a: 0.334, extent: 26 }
export const eye = { id: 'eye', x: 1259, z: 830, w: 52, a: 0.334, extent: 27 }
export const hospitalLift = [1345.56, 839.91, 0.431]
export const padHeight = 108.16
export const campus = [county, martindale, eye, horizon]
// Match footprint anchors only, keeping surrounding streets, houses and shops.
const replaced = new Map([
  [1353.3, 841.6], // Louisa Martindale
  [1293.8, 724.1], // Thomas Kemp Tower
  [1286.7, 725.4], // Royal Alexandra Children's Hospital
  [1381.3, 709.5], // Emergency department
  [1256, 661.9], // North Car Park
  [1296.2, 676.8], // Kidney unit
  [1325.1, 684.2], // Millennium Wing and annex
  [1234.6, 825.4], // Sussex Eye Hospital
  [1440.8, 813.1], // Macmillan Horizon Centre
  [1354.3, 791.1], // Cancer Centre
])
export function hospitalFootprint([x, z]) {
  return x >= 1234.6 && x <= 1440.8 && z >= 661.9 && z <= 841.6 && replaced.get(x) === z
}
export const hospitalStops = [
  [
    'hospital',
    'Royal Sussex County Hospital',
    1375.84,
    866.28,
    -0.53,
    'Eastern Road · Louisa Martindale Building',
  ],
  ['emergency', 'Emergency Department', 1409.63, 777.21, -1.038, 'Bristol Gate · Ambulance bay'],
  ['sussex-eye', 'Sussex Eye Hospital', 1244.6, 797.4, 2.66, 'Eastern Road · Art Deco frontage'],
]
// A&E drop-off is on the service road below the pedestrian entrance.
// Round the junction so a long-wheelbase van can reach the covered bay.
export const arrival = [
  [1408.52, 783.53],
  [1409.56, 782.12],
  [1409.99, 780.4],
  [1409.8, 778.03],
  [1408.97, 775.74],
  [1406.87, 772.84],
  [1404.12, 770.09],
  [1401.35, 768.38],
  [1396.17, 766.15],
  [1389.13, 763.61],
  [1382.93, 761.4],
]
export const hospitalCalls = [
  ['ambulance', 'Blue light run', 'Kemp Town', 'Eastern Road'],
  ['park-medic', 'Park response', 'St Peter’s', 'Queen’s Park Road'],
  ['pier-medic', 'Promenade response', 'West Pier', 'Marine Parade'],
  ['station-medic', 'Station response', 'St Ann’s Well Gardens', 'Brighton Station'],
  ['downs-medic', 'Downland response', 'Rottingdean', 'Roedean'],
  ['hove-medic', 'Hove response', 'Aldrington', 'Hove seafront'],
  ['east-medic', 'Coastal response', 'Saltdean', 'Ovingdean'],
]

// Render and drive on the same strip of asphalt. It bends from Bristol
// Gate onto the OSM service road, ending at the access shutter.
const route = [
  [1415.23, 780.3],
  [1408.226, 772.505],
  [1404.253, 768.84],
  [1396.5, 765.612],
  [1369.52, 755.81],
  [1356.91, 751.909],
]
const strips = route.slice(1).map(([X, Z], i) => {
  const [x, z] = route[i],
    length = Math.hypot(X - x, Z - z)
  return { x, z, c: (X - x) / length, s: (Z - z) / length, length }
})
export function inBay(x, z) {
  if (x < 1353 || x > 1421 || z < 747 || z > 785) return false
  for (const k of strips) {
    const u = (x - k.x) * k.c + (z - k.z) * k.s
    if (u >= -1.1 && u < k.length + 1.1 && Math.abs((z - k.z) * k.c - (x - k.x) * k.s) < 3.64) return true
  }
  return false
}
export function ambulancePaving(at) {
  const cell = at(1391, 763)
  const pieces = (cell.boulevard ??= [])
  for (const { x, z, c, s, length } of strips) {
    const p = (u, v) => [x + u * c - v * s, z + u * s + v * c]
    const band = (lo, hi, l, r, t = 2) => pieces.push([[p(lo, l), p(lo, r), p(hi, r), p(hi, l)], t])
    band(-1.2, length + 1.2, -3.65, 3.65, 1)
    if (length < 10) continue
    for (const side of [-1, 1]) band(0.16, length - 0.07, side * 3.196, side * 3.326)
    for (let i = 0; i < length - 2; i += 4.52) band(i, i + 1.58, -0.096, 0.035)
  }
}

const cos = Math.cos(county.a),
  sin = Math.sin(county.a)
export function bayCeiling(x, z, y) {
  if (x < 1362 || x > 1404 || z < 749 || z > 774 || y > 44.33) return null
  const dx = x - county.x,
    dz = z - county.z
  const along = dx * cos + dz * sin,
    over = dz * cos - dx * sin
  return along > 36.8 && along < 65.9 && over > 22.2 && over < 32.3 ? 44.834 : null
}

// Remove crossfall on the covered ambulance stand, blending into the
// natural slope underneath the adjoining buildings and approach road.
export function bayGrade(x, z, original) {
  const dx = x - county.x,
    dz = z - county.z
  const along = dx * cos + dz * sin,
    over = dz * cos - dx * sin
  const w = Math.min(1, (along - 16) / 9, (75 - along) / 11, (over - 15) / 8, (39 - over) / 8)
  if (w <= 0) return original
  return original + (40.406 - 0.008 * (along - 50) - original) * w * w * (3 - 2 * w)
}
