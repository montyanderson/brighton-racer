// Run from a clean checkout. Only game data and the checked-in credit
// lists are needed. The audit never contacts the linked businesses.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { fitMarket, listings, studioListings } from '../src/marketPlan.js'
import { mallDoor, stops } from '../src/coast.js'
import { pierPoint } from '../src/pierPlan.js'
import { parkPoint } from '../src/deckPlan.js'
import { placeEntrances } from '../src/entrances.js'
import { planShops } from '../src/shopPlan.js'
import { addressKey } from '../src/signPlan.js'
import identities from '../src/shopIdentities.json' with { type: 'json' }
import evidence from '../docs/identity-sources.json' with { type: 'json' }
import mall from '../src/retail.json' with { type: 'json' }
import marks from '../src/shopMarks.json' with { type: 'json' }
import beach from '../src/brightonMarks.json' with { type: 'json' }
import sources from '../docs/shop-sources.json' with { type: 'json' }
import typeStudies from '../docs/lettering-sources.json' with { type: 'json' }
import logos from '../docs/mark-sources.json' with { type: 'json' }
import { lanesBusinesses } from '../src/lanesPlan.js'
import { replacesShop } from '../src/esplanadePlan.js'

export function citySurvey() {
  const read = (name) => JSON.parse(readFileSync(new URL('../src/' + name + '.json', import.meta.url)))
  const centre = read('brighton')
  centre.shops = placeEntrances(centre.shops)
  return planShops(fitMarket(centre).shops, read('districts')).units
}

// These names also occur in the phone or on hand-built scenery. They are
// outside the ordinary shop grid and have their own surfaces to check.
export function extraSigns() {
  const items = []
  const add = (display, shop) => items.push({ display, shop, custom: true })
  for (const shop of listings.slice(1)) add('Open Market', shop)
  for (const shop of studioListings) add('Market studios', shop)
  for (const shop of [listings[0], mallDoor]) add('Entrance', shop)
  add('Venue', [...parkPoint(34, 84.29), 0, 0, 'David Lloyd', 'gym', 'The Boulevard', ''])
  add('Venue', [...pierPoint(22.35, 420.68), 0, 9.6, 'Horatio’s', 'landmark', 'Brighton Palace Pier', ''])
  for (const [name, street] of [
    ['Hollywood Bowl', 'The Boulevard'],
    ['Brighton Marina', 'Marina Way'],
    ['Brighton Marina Yacht Club', 'Western Concourse'],
    ['Brighton Girls', 'Montpelier Road'],
    ['Saltdean Lido', 'Saltdean Park Road'],
    ['Brighton Palace Pier', 'Madeira Drive'],
    ['Sea Lanes', 'Madeira Drive'],
    ['Brighton Dome', 'Church Street'],
    ['Brighton Centre', 'King’s Road'],
    ['Brighton i360', 'King’s Road'],
    ['Brighton Racecourse', 'Freshfield Road'],
    ['Royal Pavilion', 'Pavilion Gardens'],
    ['Palace of Fun', 'Brighton Palace Pier'],
    ['Palm Court', 'Brighton Palace Pier'],
    ['Victoria’s Bar', 'Brighton Palace Pier'],
    ['Amex Stadium', 'Village Way'],
    ['Volk’s Electric Railway', 'Madeira Drive'],
    ['Brighton Zip', 'Madeira Drive'],
  ]) {
    const [, , x, z, angle] = stops.find((stop) => stop[1] === name)
    add('Venue', [x, z, angle, 0, name, 'landmark', street, ''])
  }
  return items
}

// A physical frontage, a directory board and an interior can refer to
// the same tenant. Keep these counts separate when measuring coverage.
export function signInventory(units) {
  const rows = []
  for (const unit of [...units, ...extraSigns()]) {
    const { shop, fixture, skip, custom, style } = unit
    const [x, z, , w, name, kind, street, number] = shop
    if (fixture || !name) continue
    const key = addressKey(shop)
    const display = unit.display || (w ? 'Frontage' : 'Directory')
    const special = skip || custom || lanesBusinesses.has(name) || name === 'Concorde 2' || replacesShop(shop)
    const [ref, kindOfMark, branch = ''] = Object.hasOwn(identities, key) ? evidence[key] : []
    const mark = kindOfMark || (Object.hasOwn(marks, name)
      ? 'Commons'
      : Object.hasOwn(beach, name)
        ? 'Local'
        : name === 'Pearls'
          ? 'Pearls'
          : '')
    const source = sources[key] || ''
    const [study = '', brandSource = ''] = typeStudies[key] || []
    rows.push({
      display,
      street,
      number,
      name,
      kind,
      x,
      z,
      model: unit.display || (!w ? display : street === 'Gardner Street' ? 'Gardner' : special ? 'Custom' : 'Street'),
      frontage: display !== 'Frontage' ? '' : style ? 'Photo' : 'Unverified',
      mark,
      photo: source,
      artwork: ref || logos[name] || '',
      branch,
      brandSource,
      study,
    })
  }
  for (const { name: title, logo } of mall) {
    const name = title.trim()
    const [ref, type, branch] = evidence['Churchill Square||' + name] || []
    rows.push({
      display: 'Churchill Square',
      street: 'Churchill Square',
      number: '',
      name,
      model: 'Interior',
      mark: type || (logo ? 'Centre' : ''),
      artwork: ref || (logo ? 'https://churchillsquare.com/' : ''),
      branch,
    })
  }
  return rows
}

export function audit(units) {
  return signInventory(units).filter((r) => r.display === 'Frontage')
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const inventory = signInventory(citySurvey())
  const records = inventory.filter((r) => r.display === 'Frontage')
  const missing = records.filter((r) => !r.photo)
  const absent = records.filter((r) => !r.mark)
  console.table({
    'Named frontages': records.length,
    'With visual reference': records.length - missing.length,
    'Without verified frontage': missing.length,
    'With dedicated mark': records.filter((r) => r.mark && r.mark !== 'Operator').length,
    'With operator logo': records.filter((r) => r.mark === 'Operator').length,
    'Without artwork': absent.length,
    'With both': records.filter((r) => r.photo && r.mark).length,
    'With lettering study only': records.filter((r) => r.study && !r.photo && !r.mark).length,
    'Without any of these': records.filter((r) => !r.study && !r.mark && !r.photo).length,
  })
  const breakdown = {}
  for (const { display, mark } of inventory) {
    const count = breakdown[display] ??= { total: 0, artwork: 0, operator: 0, missing: 0 }
    count.total++
    if (mark === 'Operator') count.operator++
    else if (mark) count.artwork++
    else count.missing++
  }
  console.table(breakdown)
  mkdirSync('checks', { recursive: true })
  const cols = Object.keys(records[0])
  const cell = (v) => {
    let s = String(v ?? '')
    if (typeof v === 'string' && /^[=+@-]/.test(s)) s = "'" + s
    return '"' + s.replaceAll('"', '""') + '"'
  }
  for (const [name, list] of [
    ['frontages', records],
    ['gaps', records.filter((r) => !r.photo || !r.mark)],
    ['logos', inventory],
    ['logo-gaps', inventory.filter((r) => !r.mark || r.mark === 'Operator')],
  ]) {
    const out = 'checks/shop-' + name + '.csv'
    writeFileSync(
      out,
      [cols.join(','), ...list.map((r) => cols.map((k) => cell(r[k])).join(','))].join('\n') + '\n',
    )
    console.log(out)
  }
}
