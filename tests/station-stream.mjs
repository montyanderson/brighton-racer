import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit, devices } from 'playwright'
import { muteTestPage } from './quiet.mjs'

const [base = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
await mkdir('checks/rail', { recursive: true })
const errors = []
try {
  const page = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }
      : { viewport: { width: 1376, height: 810 } },
  )
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 160))
  })
  await page.addInitScript(muteTestPage)
  await page.addInitScript(() => {
    window.lostContext = false
    document.addEventListener('webglcontextlost', () => (window.lostContext = true), true)
  })
  const shot = (name) =>
    page.screenshot({ path: 'checks/rail/' + mode + '-' + name + '.jpg', quality: 91, type: 'jpeg' })
  const until = (fn) => page.waitForFunction(fn, null, { timeout: 42000 })
  const open = async (query) => {
    await page.goto(base + '?start=' + query + (mode === 'safe' ? '&safe=1' : ''), {
      waitUntil: 'domcontentloaded',
    })
    await until(() => window.playa && document.getElementById('startup').hidden)
    assert(await page.evaluate(() => window.testAudioMuted))
  }

  const pending = []
  let allow
  const gate = new Promise((resolve) => (allow = resolve))
  await page.route('**/textures/station/*.jpg*', async (route) => {
    // Vite also serves tiny JS modules here which only export each URL.
    const request = route.request()
    if (!['fetch', 'image', 'xhr'].includes(request.resourceType())) return route.continue()
    pending.push(new URL(request.url()).pathname.split('/').pop())
    await gate
    await route.continue()
  })
  await open('skipper')
  const exists = () => page.evaluate(() => !!playa.scene.getObjectByName('Brighton Station'))
  const visit = (x, z) =>
    page.evaluate(
      ([x, z]) => {
        const { state } = playa
        state.visitGarden(['Brighton Station', x, z, 0.11])
        state.P.eye = true
        state.P.tilt = -0.18
      },
      [x, z],
    )
  assert.equal(await exists(), false)
  assert.deepEqual(pending, [])
  // Visit the preparation ring. Geometry must be hidden and able to
  // progress without any of the five downloads completing.
  await visit(-403, -364 + (phone ? 398 : 754) + 37)
  await until(() => playa.scene.getObjectByName('Station shops and information'))
  const visible = () => page.evaluate(() => playa.scene.getObjectByName('Brighton Station').visible)
  assert.equal(await visible(), false)
  // An abrupt arrival in the hall must enable collision immediately.
  await visit(-401.3, -299.4)
  await until(() => playa.scene.getObjectByName('Brighton Station').visible)
  const first = await page.evaluate(async () => {
    const { stationDeck } = await import('/src/trainShedPlan.js')
    const { point } = await import('/src/stationPlan.js')
    const roof = playa.roofscape.at(...point(-7, -4))
    const hall = playa.scene.getObjectByName('Brighton Station')
    window.railMaps = new Map()
    hall.traverse((o) => {
      for (const map of [o.material?.map, o.material?.uniforms?.pane?.value]) {
        if (map?.name.startsWith('Station ')) railMaps.set(map.name, map)
      }
    })
    return {
      id: hall.id,
      roof: roof?.id === stationDeck - 2,
      sizes: [...railMaps.values()].map((map) => map.image.width),
    }
  })
  assert(first.roof)
  assert.deepEqual(first.sizes, [1, 1, 1, 1, 1])
  allow()
  await until(() => [...railMaps.values()].every((m) => m.image.width > 1))
  const suffix = mode === 'safe' ? '-safe' : phone ? '-small' : ''
  assert.deepEqual(
    pending.slice().sort(),
    ['arcades', 'flags', 'lead', 'pane', 'tracks'].map((k) => k + suffix + '.jpg'),
  )
  const widths = await page.evaluate(() =>
    Object.fromEntries([...railMaps].map(([k, m]) => [k, m.image.width])),
  )
  const scale = mode === 'safe' ? 0.28 : phone ? 0.425 : 1
  for (const [key, width] of Object.entries({
    arcades: 1280,
    flags: 512,
    lead: 768,
    pane: 768,
    tracks: 1024,
  })) {
    assert.equal(widths['Station ' + key], Math.floor(width * scale))
  }
  await page.waitForTimeout(280)
  await shot('inside')
  await visit(-148, 1362)
  await until(() => !playa.scene.getObjectByName('Brighton Station').visible)
  await visit(-401.3, -299.4)
  await until(() => playa.scene.getObjectByName('Brighton Station').visible)
  assert.equal(await page.evaluate(() => playa.scene.getObjectByName('Brighton Station').id), first.id)
  assert.equal(pending.length, 5)
  console.log(mode, 'station streamed once, roof safe before images arrived', widths)
  assert.equal(await page.evaluate(() => window.lostContext), false)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
