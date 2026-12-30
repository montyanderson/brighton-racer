// Run from a clean checkout. Only game data and the checked-in credit
// lists are needed. The audit never contacts the linked businesses.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { fitMarket } from '../src/marketPlan.js'
import { placeEntrances } from '../src/entrances.js'
import { planShops } from '../src/shopPlan.js'
import { addressKey } from '../src/signPlan.js'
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

export function audit(units) {
  const rows = []
  for (const unit of units) {
    const { shop, fixture, skip, custom, style } = unit
    const [x, z, , w, name, kind, street, number] = shop
    if (fixture || !w || !name) continue
    const special = skip || custom || lanesBusinesses.has(name) || name === 'Concorde 2' || replacesShop(shop)
    const mark = Object.hasOwn(marks, name)
      ? 'Commons'
      : Object.hasOwn(beach, name)
        ? 'Local'
        : name === 'Pearls'
          ? 'Pearls'
          : ''
    const source = sources[addressKey(shop)] || ''
    const [study = '', brandSource = ''] = typeStudies[addressKey(shop)] || []
    rows.push({
      street,
      number,
      name,
      kind,
      x,
      z,
      model: street === 'Gardner Street' ? 'Gardner' : special ? 'Custom' : 'Street',
      frontage: style ? 'Photo' : 'Unverified',
      mark,
      photo: source,
      artwork: logos[name] || '',
      brandSource,
      study,
    })
  }
  return rows
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const records = audit(citySurvey())
  const missing = records.filter((r) => !r.photo)
  const absent = records.filter((r) => !r.mark)
  console.table({
    'Named frontages': records.length,
    'With visual reference': records.length - missing.length,
    'Without verified frontage': missing.length,
    'With dedicated mark': records.length - absent.length,
    'Without dedicated mark': absent.length,
    'With both': records.filter((r) => r.photo && r.mark).length,
    'With lettering study only': records.filter((r) => r.study && !r.photo && !r.mark).length,
    'Without any of these': records.filter((r) => !r.study && !r.mark && !r.photo).length,
  })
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
  ]) {
    const out = 'checks/shop-' + name + '.csv'
    writeFileSync(
      out,
      [cols.join(','), ...list.map((r) => cols.map((k) => cell(r[k])).join(','))].join('\n') + '\n',
    )
    console.log(out)
  }
}
