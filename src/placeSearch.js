import { listings, studioListings } from './marketPlan.js'
import { stops } from './coast.js'
import { data, survey, nearest, outer, shops } from './streets.js'
import { transit } from './streetlife.js'

const normal = (s) =>
  String(s ?? '')
    .toLowerCase()
    .trim()
    .replace(/[’'.]/g, '')
    .replace(/jamess/g, 'james')
    .replace(/old stine/g, 'old steine')
    .replace(/gardener/g, 'gardner')

function entry(place) {
  const [, , , , title, kind, street, number] = place
  return { place, name: normal(title), text: normal([title, kind, street, number].join(' ')) }
}

// Keep the actual doorway objects for walk-in checks. Locations with no
// frontage still use the original survey coordinate.
function shopIndex() {
  const district = outer.shops.slice()
  outer.fronts.forEach(([index], j) => {
    district[index] = shops.outer[j]
  })
  const places = [...listings, ...studioListings, ...data.shops, ...district]
  for (const [name, x, z] of survey.sites)
    places.push([x, z, 0, 0, name, 'landmark', nearest(x, z).name, '', x, z])
  for (const [, name, x, z, , street] of stops) places.push([x, z, 0, 0, name, 'landmark', street, '', x, z])
  return places.map(entry)
}
function streetIndex() {
  const roads = new Map()
  for (const [name, , pts] of data.roads) {
    if (!name || roads.has(name)) continue
    const [x, z] = pts[Math.floor(pts.length / 2)]
    roads.set(name, [x, z, 0, 0, name, 'street', 'Brighton & Hove', '', x, z])
  }
  const places = [...roads.values()]
  for (const [kind, x, z, name] of transit) {
    if (kind === 'rail' && (name === 'Brighton Station' || name === 'Hove Station')) continue
    places.push([x, z, 0, 0, name, kind === 'rail' ? 'station' : 'bus stop', nearest(x, z).name, '', x, z])
  }
  return places.map(entry)
}
let places, streets
export function findPlaces(query, focus) {
  const term = normal(query)
  const found = [],
    seen = new Map()
  function collect(index) {
    for (const { place, name, text } of index) {
      if (!text.includes(term)) continue
      const group = seen.get(name) || []
      const [x, z] = place
      if (group.some((p) => (p[0] - x) ** 2 + (p[1] - z) ** 2 < 18 ** 2)) continue
      group.push(place)
      seen.set(name, group)
      const distance = Math.hypot(place[8] - focus.x, place[9] - focus.z)
      found.push({ place, distance, score: name.startsWith(term) ? 0 : 1 })
    }
  }
  collect((places ??= shopIndex()))
  if (term) collect((streets ??= streetIndex()))
  return found.sort((a, b) => a.score - b.score || a.distance - b.distance)
}
