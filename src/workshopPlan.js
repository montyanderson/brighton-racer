import { driveBay } from './firePlan.js'

// The workshop frontage on May Road and the attached house share a
// footprint vertex. Allow the roller shutter a playable width, expanding
// the tapered east side at the front, without replacing the house.
const madeFront = [
  [1636.55, -703.39],
  [1640.8, -704.18],
  [1643.2, -716],
  [1634.6, -714.6],
]
export const madeiraGarage = driveBay([
  'madeiraGarage',
  1636.6,
  -703.7,
  4.29,
  7,
  0x9e6350,
  0,
  madeFront[0],
  madeFront[1],
  2.155,
  3.57,
  9.67,
  3.04,
  [-2.2, 0, 2.23, 6.81],
])
madeiraGarage.outline = madeFront
madeiraGarage.nextX = 1636.1

export const tyreCentre = driveBay([
  'tyreCentre',
  -5163.5,
  -557.8,
  5.62,
  34,
  0xe0e4e1,
  1,
  [-5145.2, -553.4],
  [-5137.6, -583.1],
  14.6,
  4.41,
  15.53,
  4.02,
  [-14.7, 0, 15.84, 17.14],
])

// The Ditchling Road forecourt leads into a small unit behind the front
// of the terrace. Its shed doesn't have a separate survey footprint.
export const marineGarage = driveBay([
  'marineGarage',
  null,
  null,
  4.86,
  22,
  0x303b4c,
  0,
  [153.2, -1316.24],
  [152.68, -1310.74],
  2.76,
  4.09,
  12.75,
  3.6,
  [-7.62, 0, 2.62, 11.58],
])
export const workshops = [marineGarage, madeiraGarage, tyreCentre]

export const serviceYard = (x, z) => !!atBay(x, z)
export function atBay(x, z) {
  if (z > -536 || z < -1332) return false
  const building = x < -5100 ? tyreCentre : z < -1298 ? marineGarage : madeiraGarage
  if (Math.abs(building.x - x) > 27 || Math.abs(building.z - z) > 27) return false
  const {
    bay: { c, s, apron, width, depth },
  } = building
  const u = (x - building.x) * c + (z - building.z) * s
  const v = (z - building.z) * c - (x - building.x) * s
  const inside =
    v < 0 ? v >= -depth && Math.abs(u) <= width * 0.5 : v <= apron[3] && u > apron[0] && u < apron[2]
  return inside ? { site: building, u, v } : null
}

export const garageStops = [
  ['marine-garage', 'Marine Garage', 'Ditchling Road', 13.22],
  ['madeira-garage', 'Madeira Garage', 'May Road', 8.59],
  ['tyre-centre', 'Kwik Fit', 'Station Road · Portslade', 17.23],
].map(([id, name, road, setback], i) => {
  const site = workshops[i]
  site.name = name
  return [id, name, ...site.bay.toWorld(0, setback), site.a, road + ' · Drive-in repairs']
})

// Optional pit stops in freeplay. Service clears the same material and
// handling damage that an impact produces. It never changes the location,
// vehicle, finish, pursuit status or the driver's activity progress.
export function repair(p, rig) {
  rig.deform(0, 0, 0)
  p.bag = p.damage = 0
}

export function serviceStop(state, rig, dt, announce) {
  const p = state.P
  state.serviceHelp = ''
  const bay =
    !p.walk &&
    !state.work &&
    !state.trial &&
    !state.drift &&
    !state.shop &&
    !p.air &&
    !state.ride &&
    atBay(p.x, p.z)
  if (!bay || bay.v > -2.31 || Math.abs(bay.u) > bay.site.bay.width / 2 - 0.414) {
    state.repairs = 0
    return
  }
  if (!rig.wear.total) {
    state.serviceHelp = bay.site.name + '  ·  Ready to drive'
    state.repairs = 0
    return
  }
  if (p.speed > 0.75) {
    state.serviceHelp = 'Park inside for repairs'
    state.repairs = 0
    return
  }
  state.repairs = (state.repairs || 0) + dt
  state.serviceHelp = 'Repairing  ·  ' + Math.min(100, Math.floor(state.repairs * 57)) + '%'
  if (state.repairs < 1.76) return
  repair(p, rig)
  state.repairs = 0
  announce(bay.site.name, 'Repairs complete')
}
