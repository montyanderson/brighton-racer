// Encode a metre-aligned raster supplied by land_cover.py.
import sharp from 'sharp'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const key = process.argv[2]
assert.match(key, /^[0-5]-[0-3]$/)
const raw = { width: 1536, height: 1536, channels: 3 }
const pixels = fs.readFileSync(0)
assert.equal(pixels.length, raw.width * raw.height * 3)
for (const mobile of [false, true])
  await sharp(pixels, { raw })
    .resize(mobile ? 768 : 1536)
    .jpeg({ quality: mobile ? 66 : 72, mozjpeg: true })
    .toFile('src/cover/' + (mobile ? 'm' : '') + key + '.jpg')
