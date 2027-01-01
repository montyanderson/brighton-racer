// Local axes follow Marshalls Row. Coordinates are in metres from its eastern gate.
export const axis = -0.253,
  heading = Math.PI / 2 + axis
const c = Math.cos(axis),
  s = Math.sin(axis)
export const world = (u, v) => [-24.2 + u * c - v * s, -577.5 + u * s + v * c]
export const local = (x, z) => [(x + 24.2) * c + (z + 577.5) * s, (z + 577.5) * c - (x + 24.2) * s]
export const westGate = -2,
  eastGate = 106
export const stairs = [19.1, 63.12]
export const gallery = 4.12
export function inMarket(x, z) {
  if (x < -43 || x > 86 || z > -544 || z < -627) return false
  const [u, v] = local(x, z)
  if (u >= 95 && u <= 106 && v < -2 && v >= -12.9) return true
  return u >= -2.91 && u < 106.28 && (u > 16.7 && u < 65.3 ? v >= -9 && v <= 16.6 : v >= -3.65 && v < 6)
}
export function marketFloor(x, z) {
  if (!inMarket(x, z)) return 0
  const [u, v] = local(x, z)
  if (u > 17.18 && u < 65.03 && v >= 11.45) return gallery
  if (stairs.some((U) => Math.abs(u - U) < 1.02) && v > 3.45 && v < 11.45)
    return 0.105 + ((gallery - 0.105) * (v - 3.45)) / 8
  return 0.105
}
// Unit numbers follow the official market map. Joined units occupy their combined bays.
// 11 is vacant on the map, 15 and 40 are unlabelled.
const tenants = {
  1: ['Freegle', 'Reuse & exchange'],
  2: ['Little Loaf', 'Bakery', 'little-loaf-open-market'],
  3: ['Lunch', 'Vietnamese', 'lunch-open-market'],
  4: ['Rooted & Co', 'Plants', 'rooted-and-co-open-market'],
  5: ['Flying Saucer', 'Breakfast & coffee', 'flyingsaucer-open-market'],
  6: ['Bharkers', 'Pets'],
  7: ['Buttons & Bows', 'Haberdashery', 'buttons-and-bows-open-market'],
  8: ['Radio Reverb', 'Community radio', 'radio-reverb-open-market'],
  9: ['Candles & More', 'Candles & crystals', 'candles-and-more-open-market'],
  10: ['QB Unity', 'Fashion'],
  12: ['The Drop', 'Craft beer & wine', 'drop-open-market'],
  13: ['Rat & Strumpet', 'Shop'],
  14: ['Streets Cafe', 'Cafe', 'streets-cafe-open-market'],
  16: ['Giant', 'Vintage clothing', 'giant-open-market'],
  17: ['Rocket Artists', 'Art studio', 'rocket-artists-open-market'],
  18: ['18 Grocery', 'Groceries'],
  19: ['Mohammed Spice of Life', 'Curry', 'spice-of-life-open-market'],
  20: ['Baka Neko', 'Anime & gaming', 'baka-neko-open-market'],
  21: ['Brighton Fruit Co.', 'Fruit & vegetables'],
  22: ['Lazy Bird', 'Japanese listening cafe', 'jazzkissa-open-market'],
  23: ['Good Times Deli', 'Delicatessen'],
  24: ['BeQute', 'Children’s clothing', 'bequte-open-market'],
  25: ['Vintage & Vintage', 'Vintage clothing'],
  26: ['Bayit Bagel', 'Bagels', 'bayit-bagel-open-market'],
  27: ['MD Tea', 'Tea shop', 'md-tea-open-market'],
  28: ['Vinyl Selector', 'Records', 'vinyl-selector-open-market'],
  29: ['OM Things', 'Jewellery & clothing', 'om-things-open-market'],
  30: ['Three Eees', 'Collectibles', 'three-eees-open-market'],
  31: ['Green Valleys', 'Honey', 'green-valleys-open-market-2'],
  32: ['Korpan', 'Korean & Japanese', 'korpan-open-market'],
  33: ['Tony’s Original Pizza', 'Pizza', 'tonys-open-market'],
  35: ['Guru', 'World foods & spices', 'guru-open-market'],
  36: ['Little Piggy', 'Sausage rolls', 'little-piggy-open-market'],
  37: ['Ovett & Son', 'Bacon, eggs & cheese'],
  39: ['Kouzina', 'Greek kitchen', 'kouzina-open-market'],
  41: ['Stop Look Listen', 'Books & music'],
  42: ['Jason’s Eggs', 'Farm eggs'],
  43: ['Butcher’s Cat', 'Hot sandwiches', 'butchers-cat-open-market'],
  44: ['Mermaid Life', 'Art & jewellery', 'mermaid-life-open-market'],
  45: ['Casa Azul', 'Mexican', 'casaazul-open-market'],
}
export const units = []
function row(start, end, v, side, ids) {
  const span = (n) => ([5, 7, 12, 33, 37].includes(n) ? 2 : n === 14 ? 2.4 : 1)
  const size = (end - start) / ids.reduce((a, n) => a + span(n), 0)
  for (const n of ids) {
    const w = size * span(n)
    const [name, kind, photo] = tenants[n] || []
    units.push({ n, name, kind, photo, u: start + w / 2, v, w, side })
    start += w
  }
}
row(0, 17.2, -3.1, 1, [1, 2, 3, 4])
row(17.2, 64.94, -8.4, 1, [5, 6, 7, 8, 9, 10, 11, 12, 13, 14])
row(64.94, 95.14, -2, 1, [15, 16, 17, 18, 19, 20, 21, 22])
// In the small court off Ditchling Road the final three units face west.
for (const n of [23, 24, 25]) {
  const [name, kind, photo] = tenants[n]
  units.push({ n, name, kind, photo, u: 104.9, v: -10.88 + (n - 23) * 3.55, w: 3.55, side: 1, west: true })
}
export function visitorPoint(t) {
  return t.west ? world(t.u - 2.32, t.v) : world(t.u, t.v + t.side * 2.32)
}
row(64.94, 85, 5.82, -1, [29, 28, 27, 26])
row(20.8, 61.6, 11.46, -1, [40, 39, 37, 36, 35, 33, 32, 31, 30])
row(-2, 17.2, 4.32, -1, [45, 44, 43, 42, 41])
export const traders = units.filter((t) => t.name)
export const marketWalks = [
  [
    [84, 1.7],
    [99.46, 1.7],
    [99.46, -10.51],
  ],
  [
    [-22, 1],
    [17, 1],
    [59, 1],
    [97, 1],
  ],
  [
    [2, -0.86],
    [16, -0.86],
    [19, -6.3],
    [62, -6.3],
  ],
  [
    [18, -6.65],
    [61, -6.65],
    [61, 1.25],
    [85, 2.1],
  ],
  [
    [9, 2.3],
    [21, 2.3],
    [59, 2.3],
    [78, 3.7],
  ],
  [
    [22, 9.13],
    [60, 9.13],
  ],
  [
    [23, 14.12],
    [59, 14.12],
  ],
  [
    [20.45, -5.7],
    [20.45, 9.11],
    [60.77, 9.11],
    [60.77, -6.24],
  ],
].map((path) => path.map((p) => world(...p)))
export function traderAt(x, z) {
  if (!inMarket(x, z)) return
  const [u, v] = local(x, z)
  return traders.find((t) =>
    t.west
      ? Math.abs(t.v - v) < t.w / 2 && t.u - u > 0 && t.u - u < 3.07
      : Math.abs(t.u - u) < t.w / 2 && (v - t.v) * t.side > 0 && (v - t.v) * t.side < 3.07,
  )
}
export const studios = [
  'Anniek Verholt',
  'Barreflies',
  'Damien Evans Design',
  'FMF Podiatry',
  'Harriett’s Press',
  'Lazarus',
  'Little River Press',
  'Novak James',
  'Pine & Bear',
  'Sew Fabulous',
  'Twilight Layat',
]
export const plazaName = 'Brighton Open Market'
// The gallery directory lists practices alphabetically. Use the published
// trading name without assigning the business to an unconfirmed door.
export const studioListings = studios.map((name) => [
  ...world(19, 13.35), axis + Math.PI, 0, name, 'studio', plazaName, 'Studios',
])
export const landmark = [
  ...world(21, 1),
  axis,
  0,
  plazaName,
  'marketplace',
  'Marshalls Row',
  '',
  ...world(41, 1),
]
export const listings = [
  landmark,
  ...traders.map((t) => {
    const point = visitorPoint(t)
    return [...point, axis, 0, t.name, t.kind, plazaName, 'Unit ' + t.n, ...point, t.n]
  }),
]
export function fitMarket(data) {
  const old = data.buildings.find(
    (b) =>
      b[2].some(([x, z]) => Math.hypot(x + 27.2, z + 581.7) < 0.16) &&
      b[2].some(([x, z]) => x > 75 && z < -600),
  )
  if (!old) throw Error('Cannot find the Marshalls Row market footprint')
  return {
    ...data,
    buildings: data.buildings.filter((b) => b !== old),
    shops: data.shops.filter(
      (p) => p[6] !== 'Marshalls Row' || ['Specky Wren', 'Andrews Fish Shop'].includes(p[4]),
    ),
    trees: data.trees.filter(([x, z]) => !inMarket(x, z)),
  }
}
