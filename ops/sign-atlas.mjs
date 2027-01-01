// Append a district's prepared, transparent shop marks without repacking other
// districts. Only the two sizes of the sheet and the catalogues ship in Git.
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { checkSource, checkStyle, identityKeys } from './identity.mjs'

const [, , batch, input] = process.argv
assert(/^[a-z][a-z0-9]{0,14}$/.test(batch || '') && input, 'Expected a batch name and a JSON file')
const read = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {})
const data = 'src/shopIdentities.json'
const credits = 'docs/identity-sources.json'
const index = read(data)
const sources = read(credits)
const addresses = identityKeys()
const retired = new Set()
// Rebuilding the same batch must remove retired tenant keys. Other
// contributors' batches remain byte-for-byte untouched.
for (const [key, [page]] of Object.entries(index)) {
  if (!page.startsWith(batch + '-')) continue
  assert(/^[a-z][a-z0-9]*-\d+$/.test(page))
  retired.add(page)
  delete index[key]
  delete sources[key]
}
const entries = read(input)
assert(Array.isArray(entries) && entries.length)
const folder = 'src/signs/'
mkdirSync(folder, { recursive: true })
const size = 1024
const pages = []
const keysUsed = new Set()
sharp.concurrency(1)

// Put neighbours close together in the input. First fit within the last
// two pages limits downloads while travelling from one area to the next.
function fit(page, w, h) {
  let row = page.rows.find((r) => r.h >= h && r.h < h + 24 && r.x + w <= size)
  if (!row) {
    if (page.height + h > size) return
    row = { x: 0, y: page.height, h }
    page.rows.push(row)
    page.height += h
  }
  row.x += w
  return [row.x - w + 2, row.y + 2]
}

for (const { keys, file, ink = '', board, icon, source, kind, branches = {}, replaces = {} } of entries) {
  assert(Array.isArray(keys) && keys.length)
  checkStyle(board, ink, icon, kind)
  checkSource(source)
  for (const [key, link] of Object.entries(branches)) {
    assert(keys.includes(key), 'Unknown branch ' + key)
    checkSource(link)
  }
  for (const [key, page] of Object.entries(replaces)) {
    assert(keys.includes(key) && index[key] && index[key][0] === page, 'Check the existing address ' + key)
    assert(/^[a-z][a-z0-9]{0,14}-\d+$/.test(page))
    retired.add(page)
  }
  const { data: buffer, info } = await sharp(file)
    .toColourspace('srgb')
    .resize(340, 76, { fit: 'inside', withoutEnlargement: true })
    .ensureAlpha()
    .png()
    .toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = info
  assert(w > 3 && h > 3, keys[0])
  let sheet, position
  for (let i = Math.max(0, pages.length - 2); i <= pages.length; i++) {
    if (i === pages.length) {
      const id = batch + '-' + String(i).padStart(2, '0')
      pages.push({ id, rows: [], height: 0, stamps: [] })
    }
    sheet = pages[i]
    position = fit(sheet, Math.ceil(w / 2) * 2 + 4, Math.ceil(h / 4) * 4 + 4)
    if (position) break
  }
  const [left, top] = position
  sheet.stamps.push({ input: buffer, left, top })
  for (const key of keys) {
    assert(addresses.has(key), 'No matching business in Brighton, ' + key)
    assert(!keysUsed.has(key), 'Repeated address ' + key)
    assert(!Object.hasOwn(index, key) || Object.hasOwn(replaces, key), 'Address already in another batch, ' + key)
    keysUsed.add(key)
    index[key] = [sheet.id, left, top, w, h, board, ink, Number(icon)]
    sources[key] = branches[key] && branches[key] !== source ? [source, kind, branches[key]] : [source, kind]
  }
}

const palette = { palette: true, dither: 0, effort: 5 }
for (const { id, height, stamps } of pages) {
  const path = folder + id
  const result = await sharp({
    create: { width: size, height, channels: 4, background: '#00000000' },
  })
    .composite(stamps)
    .png()
    .toBuffer()
  await sharp(result).png(palette).toFile(path + '.png')
  await sharp(result).resize({ width: size / 2 }).png(palette).toFile(path + '-small.png')
  console.log(id, stamps.length, 'marks', size, '×', height)
}
function save(file, values) {
  const lines = Object.keys(values)
    .sort()
    .map((key) => '  ' + JSON.stringify(key) + ': ' + JSON.stringify(values[key]))
  writeFileSync(file, '{\n' + lines.join(',\n') + '\n}\n')
}
save(data, index)
save(credits, sources)
// A branch replacement can retire the final sign on an older sheet.
// Retain every page that still has any tenants, including other batches.
for (const [id] of Object.values(index)) retired.delete(id)
for (const id of retired) {
  for (const suffix of ['.png', '-small.png']) {
    const path = folder + id + suffix
    if (existsSync(path)) unlinkSync(path)
  }
}
console.log(keysUsed.size, 'addresses added or updated')
