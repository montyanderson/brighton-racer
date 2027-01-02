import { centreStops } from './centre/plan.js'
import { peters } from './valley/plan.js'
import { hospitalStops } from './hospitalPlan.js'
import { palace, gardenPoint } from './royal/plan.js'
import { workshops } from './workshopPlan.js'
import { halls, visits } from './firePlan.js'
import { lidoCentre } from './lidoPlan.js'
import { tunnelVisit } from './freshfield/plan.js'
import { stadiumPoint, falmer } from './falmerPlan.js'
// Match stable survey coordinates, not a transient index in the phone tiles.
// (Anchor, front centre, rotation of street edge, eaves, visible width, finish.)
export const sites = [
  ['grand', -863.1, 538.2, -833.5, 543.1, 0.242, 26, 74, 0xf4ead8],
  ['metropole', -964, 472.5, -934, 523, 0.262, 25.4, 87, 0x994c35],
  ['centre', -794.3, 487.1, -775, 568, 0.279, 17.6, 58, 0xc9c5b9],
  ['waterfront', -733.5, 578.1, -697.9, 588.65, 0.288, 20.3, 75, 0xe8e2d9],
  ['dome', -222.6, 328.4, -194.4, 267.2, Math.PI + 0.405, 11.3, 42, 0xd4c096],
  ['lido', 6551.3, 2744.3, ...lidoCentre, 6.3, 59, 0xf6f3e8],
].map(([id, ax, az, x, z, a, h, w, tint]) => ({ id, ax, az, x, z, a, h, w, tint }))
sites.push(palace, peters, ...halls, ...workshops)
const anchors = new Map(sites.filter((s) => s.ax != null).map((def) => [def.ax * 1000000 + def.az, def]))
export function footprintSite([x, z], next) {
  const site = anchors.get(x * 1000000 + z)
  return site?.nextX == null || site.nextX === next?.[0] ? site : undefined
}
export const sights = [
  ...visits,
  ...centreStops,
  ...hospitalStops,
  ['grand', 'The Grand Brighton', -859, 579, 0.56, 'King’s Road · Grand Hotel'],
  ['metropole', 'Metropole', -947, 552, 0.29, 'King’s Road · Seafront hotel'],
  ['centre', 'Brighton Centre', -765, 603, -0.19, 'King’s Road · Concert hall'],
  ['pavilion', 'Royal Pavilion', ...gardenPoint(-5.64, 58.162), -1.133, 'Pavilion Gardens · Eastern lawn'],
  [
    'india-gate',
    'India Gate',
    ...gardenPoint(-49.3, -33.14),
    0.443,
    'Pavilion Buildings · Drive through the arch',
  ],
  ['carriage', 'Pavilion entrance', ...gardenPoint(1, -47.3), 2.262, 'Pavilion Gardens · Carriage drive'],
  ['dome', 'Brighton Dome', -208, 252.8, 2.294, 'Church Street · Concert hall'],
  ['dunstans', 'St Dunstan’s', 4642, 2072, 1.007, 'Ovingdean · Former veterans’ centre'],
  ['windmill', 'Rottingdean Windmill', 5082.4, 2274.6, 1.041, 'Beacon Hill · Smock mill'],
  ['coffee', 'The Undercliff Café', 4519.25, 2210.21, 0.771, 'Ovingdean · Order an iced coffee'],
  ['gap', 'Ovingdean Gap', 4544.6, 2224.25, 0.225, 'Undercliff Walk · Steps to Marine Drive'],
  ['roedean', 'Roedean School', 3553.15, 1561.6, 0.474, 'Marine Drive · Clock tower court'],
  ['viaduct', 'Railway viaduct', -397, -984, -0.824, 'Preston Road · Railway arches'],
  ['terrace', 'Madeira Terrace', 623, 919, 2 * Math.PI - 1.07, 'Madeira Drive · Iron arches'],
  tunnelVisit,
  ['peters', 'St Peter’s Church', 35.91, -164, 0.039, 'Valley Gardens'],
  ['lido', 'Saltdean Lido', 6570, 2791, 0.25, 'Saltdean · Art Deco pool'],
  ['amex', 'Amex Stadium', ...stadiumPoint(0, 108), falmer.a, 'Falmer · West stand'],
  ['pitch', 'Falmer pitch', 3652.2, -3934.95, 0.53, 'Inside the stadium'],
]
