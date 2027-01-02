// Paint each custom shop name into the actual street atlas and inspect
// the pixels, including phone densities. Run with the local dev server.
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { citySurvey, extraSigns } from '../ops/shop-survey.mjs'
import { addressKey, signStudy } from '../src/signPlan.js'
import { muteTestPage } from './quiet.mjs'
import catalogue from '../src/shopIdentities.json' with { type: 'json' }

const [base = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
const units = citySurvey().filter((u) => !u.fixture && u.shop[4])
for (const { shop } of extraSigns()) units.push({ id: 5000 + units.length, shop })
const group = (row) => catalogue[addressKey(row.shop)]?.[0] || ''
units.sort(
  (a, b) =>
    group(b).localeCompare(group(a)) ||
    Number(!!(b.style || signStudy(b.shop))) - Number(!!(a.style || signStudy(a.shop))) ||
    addressKey(a.shop).localeCompare(addressKey(b.shop)),
)
const phone = mode !== 'desktop'
const dir = 'checks/signs/'
await mkdir(dir, { recursive: true })
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
try {
  const page = await browser.newPage(
    phone ? { ...devices['iPhone 13'], deviceScaleFactor: 1 } : { viewport: { width: 1088, height: 648 } },
  )
  await page.addInitScript(muteTestPage)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(base + '?start=james&power=low' + (mode === 'safe' ? '&safe=1' : ''))
  await page.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 45000,
  })
  await page.keyboard.press('m')
  await page.evaluate(async () => {
    await document.fonts.ready
  })
  const n = phone ? 36 : 48
  for (let i = 0; i < units.length; i += n) {
    const result = await page.evaluate(
      async (rows) => {
        const { signPage, libraryState, shopMark } = await import('/tests/sign-pages.js')
        const signs = signPage(rows.length, true)
        const signsDrawn = rows.map(signs.paint)
        const start = performance.now()
        while (libraryState().active) {
          if (performance.now() - start > 10000) throw Error('Waiting for sign artwork')
          await new Promise((resolve) => setTimeout(resolve, 12))
        }
        const { waiting, resident, limit, pixels } = libraryState()
        if (waiting || resident > limit || pixels > limit * (limit < 5 ? 512 : 1024) ** 2)
          throw Error('Unbounded sign cache')
        for (const { shop } of rows) {
          const source = shopMark(shop)?.source
          if (source?.retry) throw Error('Missing art on ' + shop[4])
        }
        const sheet = signsDrawn[0].material.map.image
        const context = sheet.getContext('2d', { willReadFrequently: true })
        const blank = []
        for (const [index, row] of rows.entries()) {
          const { uv } = signsDrawn[index]
          const [left, bottom, right, top] = uv
          const x = Math.round(left * sheet.width),
            y = Math.round((1 - top) * sheet.height)
          const w = Math.round((right - left) * sheet.width),
            h = Math.round((top - bottom) * sheet.height)
          const pixels = context.getImageData(x, y, w, h).data
          // A contrast stencil can turn a two-colour badge into a perfectly
          // legible blank disc. Check both inks inside the badge, away from
          // the lettering beside it and the shaded edge of the board.
          if (row.shop[4] === 'The Grosvenor Bar' && row.shop[6] === 'Western Street') {
            let dark = 0,
              light = 0
            for (let j = Math.ceil(0.14 * h); j < h * 0.86; j++) {
              for (let i = Math.floor(0.043 * w); i < w * 0.159; i++) {
                const off = 4 * (j * w + i)
                if (pixels[off] < 133 && pixels[off + 1] < 118) dark++
                if (pixels[off + 1] > 160) light++
              }
            }
            if (!dark || !light) throw Error('Lost the two-colour Western Street badge')
          }
          // Compare horizontally to ignore the lighting gradient on the board.
          let distinct = 0
          for (let line = 0; line < h; line++) {
            const first = line * w * 4
            for (let j = first + 4; j < first + w * 4; j += 4)
              if (
                Math.abs(pixels[j] - pixels[first]) +
                  Math.abs(pixels[j + 1] - pixels[first + 1]) +
                  Math.abs(pixels[j + 2] - pixels[first + 2]) >
                45
              )
                distinct++
          }
          if (distinct < 4) blank.push(row.shop[4])
        }
        const proof = sheet.toDataURL('image/png').split(',')[1]
        signs.dispose()
        return { blank, proof, released: sheet.width === 1 && sheet.height === 1 }
      },
      units.slice(i, i + n),
    )
    await writeFile(dir + mode + '-' + i + '.png', Buffer.from(result.proof, 'base64'))
    assert.deepEqual(result.blank, [], mode + ' blank signs on sheet ' + i + ' ' + result.blank.join(' · '))
    assert(result.released)
    assert.deepEqual(errors, [])
  }
  // A distant shop paints its lettering without starting a request. As we
  // approach, the same canvas must end up identical to an immediate paint.
  const arrived = await page.evaluate(async (rows) => {
    const { signPage, libraryState, shopMark } = await import('/tests/sign-pages.js')
    const unit = rows.find(({ shop }) => {
      const page = shopMark(shop)?.source
      return page?.url && !page.image && !page.loading
    })
    const [x, z] = unit.shop
    const distant = signPage(1, false, true)
    const sheet = distant.paint(unit).material.map.image
    const before = sheet.toDataURL()
    distant.approach({ x: x + 600, z })
    if (libraryState().active || libraryState().waiting) throw Error('Distant sheet requested too soon')
    distant.approach({ x, z })
    const start = performance.now()
    while (libraryState().active) {
      if (performance.now() - start > 10000) throw Error('Approaching shop lost artwork')
      await new Promise((resolve) => setTimeout(resolve, 12))
    }
    const immediate = signPage(1)
    const after = sheet.toDataURL()
    const matches = immediate.paint(unit).material.map.image.toDataURL() === after
    distant.dispose()
    immediate.dispose()
    return before !== after && matches && sheet.width === 1
  }, units.filter(group).slice(0, 250))
  assert(arrived, 'Deferred artwork should match a fresh view of the same shop')
  console.log(mode, units.length, 'signs painted and disposed, approach verified')
} finally {
  await browser.close()
}
