// Dimensions are in metres, in the same local grid as the street survey.
// Looking towards the facade, u goes to the right and v goes into the street.
export function edge([x, z], [X, Z]) {
  const width = Math.hypot(X - x, Z - z),
    c = (X - x) / width,
    s = (Z - z) / width
  const a = Math.atan2(s, c)
  const point = (u, v = 0) => [x + u * c - v * s, z + u * s + v * c]
  const local = (X, Z) => [(X - x) * c + (Z - z) * s, (Z - z) * c - (X - x) * s]
  return { x, z, a, c, s, width, point, local }
}

// The old bank occupies two adjoining footprints. Share the street datum
// so the painted frontage and the inside floor meet across the party line.
const formerBank = [[-41.7, -537.7], [-39.1, -526.8], 10.28, 8.86, 1.48]
const sites = [
  ['presuming', [-39.1, -526.8], ...formerBank, "Presuming Ed's", 'A23'],
  ['bank-wing', [-41.7, -537.7], ...formerBank, null, 'A23'],
  [
    'library',
    [-217.7, 138.7],
    [-217.7, 138.7],
    [-182.3, 148.8],
    14.1,
    3.54,
    2.3,
    'Jubilee Library',
    'Jubilee Street',
  ],
  [
    'pizzeria',
    [-186.9, 147.5],
    [-189.3, 149.7],
    [-193.7, 165.4],
    8.26,
    7.42,
    2.31,
    'PizzaExpress',
    'Jubilee Street',
  ],
  [
    'hotel',
    [-235.1, 208.1],
    [-222.1, 164.8],
    [-235.1, 208.1],
    14.28,
    37.84,
    2.37,
    'Numa Brighton Pavilion',
    'Jubilee Street',
  ],
  [
    'books',
    [-588.1, 288.8],
    [-576.9, 292.8],
    [-588.1, 288.8],
    16.65,
    2.63,
    2.42,
    'Waterstones',
    'North Street',
  ],
  ['north-unit', [-591.5, 298.9], [-588.1, 288.8], [-595.4, 286], 13.16, 3.79, 0, null, 'North Street'],
  ['maxx', [-420, 378], [-375.9, 357.1], [-404.8, 345.3], 12.22, 23.12, 2.83, 'TK Maxx', 'North Street'],
  [
    'market-inn',
    [-270.1, 505.1],
    [-260.4, 499],
    [-266.7, 499.4],
    12.45,
    3.12,
    1.36,
    'The Market Inn',
    'Market Street',
  ],
]
export const west = edge([-585.3, 318.6], [-576.9, 292.8])
export const chocolate = {
  ...edge([-335.8, 542.8], [-331.8, 536.6]),
  door: 1.86,
  gap: 1.94,
  name: 'Knoops Chocolate',
  street: 'Market Street',
  id: 'knoops',
  h: 14,
}
export const engraving = {
  ...edge([-266.7, 499.4], [-270.3, 500.2]),
  door: 0.79,
  gap: 1.06,
  name: 'Inscriptions',
  street: 'Market Street',
  id: 'inscriptions',
  h: 12.45,
}
// Freshfield Unit 9 sits behind the full-width loading canopy.
export const storage = {
  ...edge([882.1, 336.7], [906.2, 347.1]),
  id: 'storage',
  name: 'StorageMart',
  street: 'Stevenson Road',
  number: 'Unit 9',
  door: 13.4,
  gap: 2.28,
  h: 7.45,
}
const anchors = new Map()
const tenants = new Map([
  ['Stevenson Road|StorageMart', storage],
  ['Market Street|Knoops Chocolate', chocolate],
  ['Market Street|Inscriptions', engraving],
])
export const halls = {}
for (const [id, anchor, A, B, h, door, gap, name, street] of sites) {
  const plan = { ...edge(A, B), id, h, door, gap, name, street }
  halls[id] = plan
  anchors.set(anchor[0] * 1e6 + anchor[1], plan)
  if (name) tenants.set(street + '|' + name, plan)
}
// Three independent shops share the stone piers of the Vokins elevation.
export const northTenants = [
  ['Moss', 'clothes', '32', 0, 7.16, 3.65, 1.86],
  ['size?', 'shoes', '32-36', 7.16, 13.48, 12.06, 1.92],
  ['TK Maxx', 'department_store', '36-37', 13.48, halls.maxx.width, halls.maxx.door, halls.maxx.gap],
].map(([name, kind, number, x, end, door, gap]) => {
  const { point, h } = halls.maxx
  const unit = { ...edge(point(x), point(end)), door: door - x, gap, name, street: 'North Street', number, h }
  tenants.set('North Street|' + name, unit)
  return { unit, shop: [...unit.point(unit.door), unit.a, unit.width, name, kind, 'North Street', number] }
})

tenants.set('North Place|PizzaExpress', halls.pizzeria)
tenants.set('Jubilee Street|MyHotel Brighton', halls.hotel)
tenants.set("Jubilee Street|Rudy's Pizza Napoletana", {
  ...halls.hotel,
  name: "Rudy's Pizza Napoletana",
  door: 5.74,
  width: 14.6,
})
tenants.set('Jubilee Street|North Laine Café', {
  ...halls.hotel,
  name: 'North Laine Café',
  door: 28.33,
  width: 9.3,
})
// The mobile kiosk is by the West Street windows, not the bookshop's main door.
const mobileTech = { ...west, door: 6.36, width: 2.92, street: 'West Street', number: '39', offset: 1.32 }
tenants.set('North Street|Mobile Tech', mobileTech)
tenants.set('West Street|Mobile Tech', mobileTech)

export const mainShop = ([x, z]) => anchors.get(x * 1e6 + z)
export const centreShop = (shop) => tenants.get(shop[6] + '|' + shop[4])
export function locateShop(shop) {
  const plan = centreShop(shop)
  if (!plan) return shop
  const { door, a, width, offset, street, number } = plan
  return [
    ...plan.point(door, offset),
    a,
    width,
    plan.name ?? shop[4],
    shop[5],
    street,
    number ?? shop[7],
    ...shop.slice(8),
  ]
}

export const bookDoor = 2.41

// Public rooms that are part of the street scene. The door opening,
// directory entry and interaction should all lead to that same room.
export function openDoors(shop) {
  const site = centreShop(shop)
  if (!site?.gap || site.id === 'hotel') return []
  return site === halls.books
    ? [site, { ...west, door: bookDoor, gap: 2.09, name: site.name, street: 'West Street' }]
    : [site]
}
export const kiosk = { u: mobileTech.door, width: mobileTech.width, depth: mobileTech.offset }
// Shared portal cuts for the jambs, pedestrian collision and vehicle barrier.
export function doorway({ door, gap }) {
  return [door - gap / 2, door + gap / 2]
}
export function portal({ point, h, ...rest }, block) {
  const [l, r] = doorway(rest)
  block(point(0), point(l), h)
  block(point(r), point(rest.width), h)
  block(point(l), point(r), h, false, 2.51)
  block(point(l), point(r), 2.51, false, 0, true)
}
export const centreStops = [
  [
    'presuming',
    "Presuming Ed's",
    ...halls.presuming.point(1.05, 18.23),
    halls.presuming.a + 0.268,
    'Coffeehouse · 114–115 A23',
  ],
  [
    'knoops',
    'Knoops Chocolate',
    ...chocolate.point(0.43, 4.41),
    chocolate.a + 0.492,
    'Market Street · The Lanes',
  ],
  [
    'library',
    'Jubilee Library',
    ...halls.library.point(8.43, 19.92),
    halls.library.a + 0.405,
    'Jubilee Square · Reading room',
  ],
  [
    'books',
    'Waterstones',
    ...halls.books.point(7.34, 15.46),
    halls.books.a - 0.155,
    'Clock Tower · North Street',
  ],
  ['maxx', 'TK Maxx', ...halls.maxx.point(20.48, 3.32), halls.maxx.a + 0.615, 'North Street · Former Vokins'],
  [
    'market-inn',
    'The Market Inn',
    ...halls['market-inn'].point(9.35, 5.49),
    halls['market-inn'].a - 0.721,
    'Market Street · The Lanes',
  ],
]
export const libraryRows = [-12.6, -17.91, -21.393, -28.71]
export const readingColumns = [13.82, 25.93].flatMap((u) =>
  [-6.41, -15.27, -24.13, -32.99].map((v) => [u, v]),
)
