import { forecourtShop } from './valet/plan.js'
import { theatreNames } from './dome/plan.js'
import { archShop } from './piazzaPlan.js'
import { centreShop } from './centre/plan.js'
import { shopStyle } from './signPlan.js'
import { volleyShop } from './volleyPlan.js'
import { customBay } from './leisurePlan.js'
// Both survey formats describe a frontage by its centre and outward normal.
// Keep the source shop IDs stable, including the six bespoke landmark shops.
export function planShops(shops, districts) {
  const outer = districts.fronts.map(([i, x, z, a, w]) => [x, z, a, w, ...districts.shops[i].slice(4)])
  const grid = new Map()
  const cell = (x) => Math.floor(x / 16)
  const units = shops.concat(outer).map((shop, id) => {
    const [x, z, a, w, name, type, street] = shop
    const fixture =
      /^(motorcycle_parking|bicycle_rental|information|bicycle_parking|charging_station|parking|drinking_water|recycling|post_box|telephone|bench|toilets)$/.test(
        type,
      )
    const custom = id < 6 || (street === 'Ship Street' && name === 'Trading Post Coffee Roasters')
    const skip =
      type === 'fire_station' ||
      (name === 'Kwik Fit' && street === 'Station Road' && x < -5100 && x > -5200) ||
      forecourtShop(shop) ||
      theatreNames.has(name) ||
      archShop(shop) ||
      centreShop(shop) ||
      volleyShop(name) ||
      customBay(shop) ||
      (street === 'Gardner Street' && w) ||
      name === 'Brighton Bandstand' ||
      (x > -430 && x < -339 && z < -268 && z > -312) ||
      (x > -95 && x < -45 && z > 760 && z < 790)
    const unit = { shop, id, fixture, custom, skip: !!skip, style: shopStyle(shop) }
    if (custom || skip || fixture || !w) return unit
    const key = cell(x) * 2000 + cell(z)
    if (!grid.has(key)) grid.set(key, [])
    grid.get(key).push({ x, z, c: Math.cos(a), s: Math.sin(a), half: w * 0.5 - 0.078, unit })
    return unit
  })
  // Look only along this edge. A nearby parallel wall can belong to the
  // neighbouring building. Opposite faces and overhanging signs must stay solid.
  function openings([x, z], [X, Z], L) {
    if (L < 1.5) return
    let cuts
    const c = (X - x) / L,
      s = (Z - z) / L
    for (let i = cell(Math.min(x, X) - 0.08); i <= cell(Math.max(x, X) + 0.08); i++)
      for (let j = cell(Math.min(z, Z) - 0.08); j <= cell(Math.max(z, Z) + 0.08); j++) {
        const rows = grid.get(i * 2000 + j)
        if (!rows) continue
        for (const r of rows) {
          if (c * r.c + s * r.s < 0.999 || Math.abs((r.z - z) * c - (r.x - x) * s) > 0.08) continue
          const u = (r.x - x) * c + (r.z - z) * s
          if (Math.min(u, L - u) < r.half - 0.14) continue
          ;(cuts ??= []).push({ from: Math.max(0, u - r.half), to: Math.min(L, u + r.half), unit: r.unit })
        }
      }
    return cuts?.sort((a, b) => a.from - b.from)
  }
  return { units, outer, openings }
}

// Packed in reading order, two views per row. Keep these separate from
// street survey data. They describe the use of a room, not its tenant.
const roomIndex = {
  pub: 0,
  bar: 0,
  pharmacy: 1,
  music: 2,
  hairdresser: 3,
  barber: 3,
  beauty: 3,
  laundry: 4,
  books: 5,
  fast_food: 6,
  restaurant: 7,
}
export function roomView(type, id) {
  if (type === 'restaurant' && id % 3 === 1) return
  if (type === 'bar' && id % 3 === 2) return 7
  return Object.hasOwn(roomIndex, type) ? roomIndex[type] : undefined
}

export function shopLayout({ id, shop: [, , , w, name, type], style }) {
  const cafe = /^(bakery|restaurant|cafe|coffee|fast_food|ice_cream|food_court)$/.test(type)
  const pub = /^(pub|bar|alcohol|wine|nightclub)$/.test(type)
  const clothing = /^(clothes|shoes|charity|tailor|second_hand|boutique|fashion_accessories)$/.test(type)
  const flower = /^(florist|garden_centre|greengrocer)$/.test(type) || /Bloom/.test(name)
  const food = /^(convenience|supermarket|newsagent|deli|butcher|health_food|farm|variety_store)$/.test(type)
  const hotel = /^(hotel|guest_house|hostel|apartment|motel)$/.test(type)
  const civic =
    /^(place_of_worship|social_facility|college|doctors|school|university|childcare|community_centre|dentist|kindergarten|library|clinic|hospital|funeral_directors|bank|estate_agent|solicitor|company)$/.test(
      type,
    )
  const display = clothing ? 0 : type === 'bakery' ? 1 : cafe || pub ? 3 : flower ? 4 : food ? 5 : 2
  const middle = style?.door === 'c' && w >= 3.1
  const width = middle ? (w > 5 ? 1.48 : 1.08) : Math.min(w * 0.47, w > 7.3 ? 1.55 : 1.04)
  const side = style?.door === 'l' ? -1 : style?.door === 'r' ? 1 : id % 2 ? 1 : -1
  const door = middle ? 0 : side * (w * 0.5 - width * 0.5 - 0.219)
  // A pane ends at the inner face of the door jamb. All three detail
  // passes use the same spans, including tables behind the glass.
  const span = middle ? (w - width - 0.656) * 0.5 : w - width - 0.54
  const offset = middle ? (width + span) / 2 + 0.116 : (width + 0.116) * 0.5
  const bays = style?.divisions
    ? Math.max(1, Math.min(style.divisions, Math.floor(span / 0.57)))
    : Math.max(1, Math.round(span / (pub || civic ? 1.17 : 1.84)))
  const windows = [{ center: -side * offset, span, bays, side }]
  if (middle) windows.push({ center: side * offset, span, bays, side: -side })
  const canopy = style
    ? style.cloth != null
    : hotel || (cafe && id % 4 !== 2) || flower || (!civic && id % 13 === 0)
  return {
    display,
    room: roomView(type, id),
    cafe,
    pub,
    clothing,
    flower,
    food,
    hotel,
    civic,
    width,
    door,
    windows,
    double: width >= 1.38,
    ...windows[0],
    canopy: w > 2.6 && canopy,
    // Shorter sheets on narrow units let a pedestrian on the opposite
    // pavement see the lettering above the projecting valance.
    overhang: Math.max(0.58, Math.min(1.06, w * 0.194)),
  }
}
