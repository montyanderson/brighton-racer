import { chromium, webkit, devices } from 'playwright'
import { muteTestPage } from './quiet.mjs'
import assert from 'node:assert/strict'
import readings from '../src/roadTests.json' with { type: 'json' }
import { mkdir } from 'node:fs/promises'
const [base = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--enable-unsafe-swiftshader', '--use-angle=metal'],
    })
await mkdir('checks/gameplay', { recursive: true })
try {
  const page = await browser.newPage({
    ...(phone ? devices['iPhone 13'] : {}),
    viewport: phone
      ? mode === 'safe'
        ? { width: 390, height: 844 }
        : { width: 844, height: 390 }
      : { width: 1376, height: 810 },
    deviceScaleFactor: 1,
  })
  await page.addInitScript(muteTestPage)
  const errors = [],
    pics = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (res) => {
    if (res.status() >= 400) errors.push([res.url(), res.status()])
    if (/showroom.*\.jpg/.test(res.url())) pics.push(res.url())
  })
  const at = (q) => page.locator(q)
  const use = async (q) => (phone ? at(q).tap() : at(q).click())
  const show = async (name) => {
    await page.waitForTimeout(407)
    await page.screenshot({ path: `checks/gameplay/${mode}-collection-${name}.jpg`, quality: 93 })
    assert.deepEqual(errors, [])
  }
  const go = async (query) => {
    await page.goto(new URL('?start=pitch&' + query + (phone ? '&safe=1' : ''), base).href)
    await page.waitForSelector('#startup', { state: 'hidden', timeout: 50000 })
    await page.waitForSelector('#vehicle:not(:empty)')
  }
  const saved = () => page.evaluate(() => localStorage.getItem('brighton.garage.vehicle.v1'))
  const cards = '#showCards article:not([hidden])'
  await go('car=breaker')
  await show('arrival')
  assert.equal(await saved(), null)
  await use('#openGarage')
  assert.equal(await at('#modelList').inputValue(), 'breaker')
  await show('studio')
  assert.equal(pics.length, 0)
  assert.equal(await at('#ratings b').first().textContent(), String(readings.breaker.top))
  await use('#roadTest')
  assert.equal(await at('#rival').inputValue(), 'breaker')
  assert.equal(await at('#testResults tbody .gain').count(), 0)
  assert.equal(await at('#testResults tbody .loss').count(), 0)
  await at('#rival').selectOption('gt')
  await show('road')
  assert.ok((await at('#testResults tbody').innerText()).includes('0–60 mph'))
  assert.ok(await at('#testResults .loss').count())
  await at('#rival').selectOption('broom')
  assert.ok((await at('#testResults tbody').innerText()).includes('0–20 mph'))
  assert.ok(!(await at('#testResults tbody').innerText()).includes('null'))
  assert.ok(await at('#testResults .gain').count())
  await at('#modelList').selectOption('gt')
  assert.equal(await at('#rival').inputValue(), 'broom')
  await at('#modelList').selectOption('skipper')
  assert.match(await at('.testNote').textContent(), /Sea Skipper afloat/)
  await at('#modelList').selectOption('duke')
  assert.match(await at('.testNote').textContent(), /Convertible/)
  await at('#modelList').selectOption('gt')
  assert.equal(await at('#testResults .testCar').innerText(), 'Kestrel S6')
  await show('compare')
  await use('#roadTest')
  assert.ok(await at('#testResults').isHidden())
  await at('#modelList').selectOption('breaker')
  const loaded = page.waitForResponse((r) => /showroom.*\.jpg/.test(r.url()))
  await use('#browseModels')
  await loaded
  await show('browse')
  assert.equal(pics.length, 1)
  assert.equal(pics[0].includes('small'), phone)
  assert.equal(await at(cards).count(), 138)
  const vehicleOrder = () =>
    at(cards + ' [data-model]').evaluateAll((list) => list.map((b) => b.dataset.model))
  const original = await vehicleOrder()
  for (const metric of ['top', 'zero60', 'stop60', 'zero100', 'stop100', 'radius', 'mass']) {
    await at('#showOrder').selectOption(metric)
    const ordered = await vehicleOrder()
    const score = (id) => readings[id][metric] ?? Infinity
    const sign = ['top', 'mass'].includes(metric) ? -1 : 1
    assert.deepEqual(
      ordered,
      original.slice().sort((a, b) => sign * (score(a) - score(b))),
    )
    if (metric === 'zero60') await show('sorted')
  }
  await at('#showOrder').selectOption('')
  assert.deepEqual(await vehicleOrder(), original)
  const union = new Set()
  for (let i = 3; i < 10; i++) {
    await use(`[data-cat="${i}"]`)
    const models = await at(cards + ' [data-model]').evaluateAll((all) => all.map((c) => c.dataset.model))
    for (const type of models) union.add(type)
    assert.ok(models.length > 3)
  }
  assert.equal(union.size, 138)
  await use('[data-cat="2"]')
  assert.equal(await at(cards).count(), 22)
  await show('new')
  await at('#motorShow input').fill('adur')
  assert.equal(await at(cards).count(), 1)
  await use('[data-cat="0"]')
  await at('#motorShow input').fill('shingle')
  assert.equal(await at(cards).count(), 1)
  await use('[data-save="shingle"]')
  await use('[data-cat="1"]')
  await show('star')
  await use('[data-model="shingle"]')
  assert.equal(await at('#modelList').inputValue(), 'shingle')
  await use('[aria-label="Lagoon"]')
  await use('#browseModels')
  await use('[data-cat="0"]')
  await use('[data-model="float"]')
  await use('#browseModels')
  await use('[data-cat="1"]')
  await use('[data-model="shingle"]')
  assert.equal(await at('[aria-label="Lagoon"]').getAttribute('aria-pressed'), 'true')
  await use('#applyLook')
  await show('drive')
  assert.equal(await saved(), 'shingle')
  await go('car=osprey')
  await use('#openGarage')
  assert.equal(await at('#modelList').inputValue(), 'osprey')
  await use('#browseModels')
  await use('[data-cat="1"]')
  assert.equal(await at(cards).count(), 1)
  await use('[data-save="shingle"]')
  assert.equal(await at(cards).count(), 0)
  await page.keyboard.press('Escape')
  assert.equal(await at('#modelList').isVisible(), true)
  await use('#dismiss')
  assert.equal(await saved(), 'shingle')
  await go('')
  await use('#openGarage')
  assert.equal(await at('#modelList').inputValue(), 'shingle')
  assert.deepEqual(errors, [])
  console.log(
    mode,
    '138 previews, comparative road tests, sorting, categories, search, favourites, drafts, shared car URL and persistent garage passed',
  )
} finally {
  await browser.close()
}
