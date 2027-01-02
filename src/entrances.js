import { relocateForecourt } from './valet/plan.js'
import { theatreDoors } from './dome/plan.js'
import { archTenants, kiosks } from './piazzaPlan.js'
import { locateShop, northTenants } from './centre/plan.js'
import { venueDoors } from './lanesPlan.js'
import { point } from './esplanadePlan.js'
import { liftSite } from './terracePlan.js'

// Shared by the renderer, search directory, interiors and offline audit.
// Don't mutate the source array when moving a hand-built venue's door.
export function placeEntrances(shops) {
  const result = shops.map((s) =>
    s[4] === 'Brighton Bandstand' ? [...s.slice(0, 3), 0, ...s.slice(4)] : relocateForecourt(locateShop(s)),
  )
  for (const [name, x, z, a, w] of [
    ...venueDoors,
    ...theatreDoors,
    ['Concorde 2', ...point(liftSite, -10.801, 13.839), liftSite.a, 2.675],
  ]) {
    const i = result.findIndex((s) => s[4] === name)
    if (i < 0) result.push([x, z, a, w, name, 'restaurant', 'Madeira Drive', ''])
    else result[i] = [x, z, a, w, ...result[i].slice(4)]
  }
  for (const { shop } of northTenants) {
    if (!result.some((s) => s[4] === shop[4] && s[6] === shop[6])) result.push(shop.slice())
  }
  for (const { shop } of archTenants) {
    const i = result.findIndex((s) => s[4] === shop[4] && s[6] === shop[6])
    if (i < 0) result.push(shop.slice())
    else result[i] = shop.slice()
  }
  for (const { shop } of kiosks) {
    const i = result.findIndex((s) => s[4] === shop[4] && (s[6] === 'Kings Road Arches' || s[4] === 'V360'))
    if (i >= 0) result[i] = shop.slice()
  }
  return result
}
