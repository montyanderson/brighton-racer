import assert from 'node:assert/strict'
import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
import { citySurvey, audit } from '../ops/shop-survey.mjs'
import { addressKey, shopStyle, signStudy, sheetPlan } from '../src/signPlan.js'
import { shopLayout } from '../src/shopPlan.js'
import { upstairs } from '../src/roofSurvey.js'
import typeStudies from '../docs/lettering-sources.json' with { type: 'json' }
import lettering from '../src/shopLettering.json' with { type: 'json' }
import survey from '../src/shopSurvey.json' with { type: 'json' }
import marks from '../src/shopMarks.json' with { type: 'json' }
import existing from '../src/brightonMarks.json' with { type: 'json' }
import photos from '../docs/shop-sources.json' with { type: 'json' }
import credits from '../docs/mark-sources.json' with { type: 'json' }

const units = citySurvey()
const rows = audit(units)
const keys = new Set(units.filter((u) => u.shop[3] && !u.fixture).map((u) => addressKey(u.shop)))
assert.deepEqual(Object.keys(lettering).sort(), Object.keys(typeStudies).sort())
for (const [key, [board, ink, type, title, detail = '']] of Object.entries(lettering)) {
  const [url, source] = typeStudies[key]
  assert(keys.has(key), key)
  assert(!survey[key], key)
  assert.equal(new URL(url).protocol, 'https:', key)
  assert(!new URL(url).username && !new URL(url).password, key)
  assert.match(source, /^(Sign|Icon|Wordmark)$/, key)
  for (const c of [board, ink]) assert.match(c, /^[0-9a-f]{6}$/, key)
  assert.notEqual(board, ink, key)
  assert.match(type, /^[bhumtlnsfogwdpv]$/, key)
  assert.ok(title && title.length < 80 && title.split('|').length <= 2, key)
  assert.match(
    detail,
    /^(|barber|border|brass|fan|fuchsia|leaf|peak|rose|round|rule|rx|smiles|tilt|wheat)$/,
    key,
  )
}
for (const u of units) {
  const value = signStudy(u.shop)
  if (!value) continue
  assert.equal(u.style, undefined)
  assert(!('door' in value || 'divisions' in value || 'paint' in value))
}
assert.deepEqual(Object.keys(survey).sort(), Object.keys(photos).sort())
assert.deepEqual(Object.keys(marks).sort(), Object.keys(credits).sort())
for (const [key, [board, ink, frame, type, layout, effect = '', title = '']] of Object.entries(survey)) {
  assert(keys.has(key), 'Frontage no longer matches survey, ' + key)
  for (const c of [board, ink, frame || board]) assert.match(c, /^[0-9a-f]{6}$/, key)
  assert.notEqual(board, ink)
  assert.match(type, /^[bhumtlnsfogw]$/, key)
  assert.match(layout, /^[lcr-][1-6]$/, key)
  assert.match(effect, /^(|band|border|slats|brass|bulbs|[+/][\da-f]{6})$/, key)
  assert(title.length < 80, key)
}
for (const row of rows) {
  if (row.photo) assert.equal(new URL(row.photo).protocol, 'https:')
  assert.equal(Boolean(row.photo), row.frontage === 'Photo', row.name)
}
assert.ok(rows.filter((r) => r.photo).length >= 400)
assert.ok(rows.filter((r) => r.mark).length >= 300)
const bakery = units.find((u) => u.shop[4] === 'Flint Owl Bakery' && u.shop[6] === 'Bond Street')
assert.equal(shopLayout(bakery).door, 0)
const moved = bakery.shop.slice()
moved[4] = 'Next Tenant'
assert.equal(shopStyle(moved), undefined)
const greggs = units.find((u) => u.shop[4] === 'Greggs' && u.shop[6] === 'Western Road')
assert(shopLayout(greggs).door < 0)
const locations = rows.filter((r) => r.name === 'KOKORO' && r.photo).map((r) => r.photo)
assert.equal(new Set(locations).size, 2)
const dim = async (folder, file = 'shopmarks.png') =>
  sharp(fileURLToPath(new URL('../src/' + folder + '/' + file, import.meta.url))).metadata()
for (const [dir, limit] of [
  ['textures', 1536],
  ['phone', 640],
]) {
  const background = await dim(dir, 'shoprooms.jpg')
  assert.equal(background.format, 'jpeg')
  assert.equal(background.width, background.height)
  assert(background.width <= limit && background.width >= 512)
}
const [atlas, phone] = await Promise.all([dim('textures'), dim('phone')])
assert.equal(atlas.width, 2048)
assert.equal(atlas.height, 1634)
assert.equal(phone.width, 768)
assert.equal(phone.height, Math.round((atlas.height * phone.width) / atlas.width))
assert(new Set([...Object.keys(marks), ...Object.keys(existing)]).size <= 16 * 16)
for (const [name, [x, y, w, h, board, rx, ry]] of Object.entries(marks)) {
  assert.equal(new URL(credits[name]).hostname, 'commons.wikimedia.org')
  assert(
    rows.some((r) => r.name === name),
    name,
  )
  assert.match(board, /^[0-9a-f]{6}$/)
  for (const [u, v] of rx == null
    ? [[x, y]]
    : [
        [x, y],
        [rx, ry],
      ]) {
    assert(w > 0 && h > 0 && u >= 0 && v >= 0 && u + w <= atlas.width && v + h <= atlas.height, name)
  }
}
assert.equal(sheetPlan(0, true, false, false), undefined)
for (const near of [true, false]) {
  const size = near ? 48 : 192
  const cells = new Map()
  for (const {
    shop: [x, z],
    fixture,
    skip,
  } of units)
    if (!fixture && !skip) {
      const key = Math.floor(x / size) * 2000 + Math.floor(z / size)
      cells.set(key, 1 + (cells.get(key) || 0))
    }
  for (const [mobile, safe] of [
    [false, false],
    [true, false],
    [true, true],
  ]) {
    const limit = mobile ? 1024 : 2048
    for (const count of cells.values()) {
      const s = sheetPlan(count, near, mobile, safe)
      assert(s.width <= limit && s.height <= limit, count)
      assert(s.rows * s.cols >= count && s.w === s.h * 8)
    }
  }
}
for (const rise of [0, 0.29, 0.86, 1.55]) {
  const head = 3.4 + rise
  for (const H of [8, 12.5, 16, 24, 31]) {
    const { y, h } = upstairs(H, 3, 1, head)
    assert(y - 0.2 > head && y + h < H)
  }
}
console.log(
  'Frontages',
  rows.length,
  'referenced',
  Object.keys(survey).length,
  'lettering',
  Object.keys(lettering).length,
  'new graphics',
  Object.keys(marks).length,
)
