// Check the shipped pixels rather than intermediate source images. No network required.
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { checkSource, checkStyle, identityKeys } from '../ops/identity.mjs'
import { citySurvey, signInventory } from '../ops/shop-survey.mjs'
import art from '../src/shopIdentities.json' with { type: 'json' }
import evidence from '../docs/identity-sources.json' with { type: 'json' }

const addresses = identityKeys()
const pages = new Map()
const marks = Object.keys(art)
assert.deepEqual(marks.sort(), Object.keys(evidence).sort())
for (const key of marks) {
  assert(addresses.has(key), 'Unknown address ' + key)
  const [source, kind, branch] = evidence[key]
  const [id, x, y, w, h, panel, ink, icon] = art[key]
  assert.equal(evidence[key].length, branch ? 3 : 2)
  if (branch) {
    checkSource(branch)
    assert.notEqual(branch, source)
  }
  assert.equal(art[key].length, 8)
  checkSource(source)
  assert(icon === 0 || icon === 1, key)
  checkStyle(panel, ink, Boolean(icon), kind)
  assert.match(id, /^[a-z][a-z0-9]{0,14}-\d{2,}$/)
  assert([x, y, w, h].every(Number.isInteger), key)
  assert(x >= 2 && y >= 2 && x % 2 === 0 && y % 2 === 0, key)
  assert(w > 3 && h > 3 && w <= 340 && h <= 76, key)
  if (!pages.has(id)) pages.set(id, new Map())
  const rects = pages.get(id)
  const pos = x + ',' + y
  // Multiple branches can share one image, but never two different crops at one origin.
  if (rects.has(pos)) assert.deepEqual(art[rects.get(pos)].slice(1, 5), [x, y, w, h], key)
  else rects.set(pos, key)
}

const dir = new URL('../src/signs/', import.meta.url)
const expected = new Set()
const rect = (key) => art[key].slice(1, 5)
let count = 0
for (const [id, rects] of pages) {
  const entries = [...rects.values()]
  count += entries.length
  for (let i = 0; i < entries.length; i++) {
    const [x, y, w, h] = rect(entries[i])
    for (let j = 0; j < i; j++) {
      const [left, top, width, height] = rect(entries[j])
      assert(
        left + width + 4 <= x || top + height + 4 <= y || x + w + 4 <= left || y + h + 4 <= top,
        'Overlapping marks on ' + id + ' ' + entries[i] + ' and ' + entries[j],
      )
    }
  }
  let fullHeight = 0
  for (const factor of [1, 2]) {
    const file = id + (factor === 1 ? '' : '-small') + '.png'
    expected.add(file)
    const { data, info } = await sharp(fileURLToPath(new URL(file, dir)))
      .ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    assert.equal(info.width, 1024 / factor, file)
    if (factor === 1) fullHeight = info.height
    assert(fullHeight <= 1024 && fullHeight % 4 === 0, file)
    assert.equal(info.height, fullHeight / factor, file)
    assert.equal(info.channels, 4, file)
    for (const key of entries) {
      const [x, y, w, h] = rect(key).map((a) => a / factor)
      assert(x + w + 2 / factor <= info.width && y + h + 2 / factor <= info.height, key)
      let covered = 0, shape = 0
      const first = (y * info.width + x) * 4
      for (let j = y; j < y + h; j++) {
        for (let i = x; i < x + w; i++) {
          const p = (j * info.width + i) * 4
          if (data[p + 3] > 64) covered++
          if (
            Math.abs(data[p + 3] - data[first + 3]) > 40 ||
            data[p + 3] > 64 && Math.abs(data[p] - data[first]) + Math.abs(data[p + 1] - data[first + 1]) +
              Math.abs(data[p + 2] - data[first + 2]) > 55
          ) shape++
        }
      }
      assert(covered >= 5 && shape >= 5, 'Empty or solid art in ' + file + ' for ' + key)
    }
  }
}
assert.deepEqual(readdirSync(dir).filter((s) => s.endsWith('.png')).sort(), [...expected].sort())
const inventory = signInventory(citySurvey())
assert(inventory.filter((r) => r.display === 'Frontage' && r.mark && r.mark !== 'Operator').length >= 2300)
for (const section of ['Market studios', 'Open Market', 'Directory', 'Venue', 'Entrance', 'Churchill Square'])
  assert(inventory.some((r) => r.display === section && r.mark), section)
for (const key of [
  "St James's Street|31|The Bulldog",
  "St James's Street|38|Neapolis",
  'Southwick Square|18|Little Waitrose',
  'Gardner Street|55|North Laine news & off licence',
  "St James's Street|90|Malo",
  'Sydney Street|37|We Love Falafel',
  'Brighton Open Market|Unit 3|Lunch',
  'Brighton Palace Pier||Horatio’s',
  'Village Way||Amex Stadium',
]) assert(Object.hasOwn(art, key), key)
assert.throws(() => checkSource('http://example.org'))
assert.throws(() => checkSource('https://example.org/?token=x'))
assert.throws(() => checkStyle('ffffff', '', false, 'Operator'))
console.log(count, 'distinct atlas marks for', marks.length, 'addresses on', pages.size, 'pairs of pages')
