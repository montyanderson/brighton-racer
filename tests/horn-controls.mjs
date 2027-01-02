import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { muteTestPage } from './quiet.mjs'
const [base = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
await mkdir('checks/shore', { recursive: true })
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
try {
  const errors = []
  const page = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }
      : { viewport: { width: 1366, height: 768 } },
  )
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.addInitScript(muteTestPage)
  await page.goto(base + '?start=west-pier' + (mode === 'safe' ? '&safe=1' : ''))
  await page.waitForFunction(() => window.playa && document.getElementById('startup').hidden, null, {
    timeout: 41000,
  })
  const voices = await page.evaluate(async () => {
    const { playHorn, hornVoice } = await import('/src/horn.js')
    const { models } = await import('/worker/vehicles.mjs')
    const specs = [{}, { boat: true }, { bus: true }, { bike: true }, { mass: 0.67 }, models.brook]
    const rate = 32000
    const voices = []
    for (const [i, spec] of specs.entries()) {
      const ctx = new OfflineAudioContext(2, rate / 2, rate)
      const release = playHorn(ctx, ctx.destination, spec, 0.61, 0.55, 0.24)
      if (i % 2 === 0) release()
      const out = await ctx.startRendering()
      const rms = (channel, t) => {
        let sq = 0
        const samples = out.getChannelData(channel)
        for (let j = Math.round(t * rate); j < Math.round((t + 0.055) * rate); j++) sq += samples[j] ** 2
        return Math.sqrt(sq / (0.055 * rate))
      }
      voices.push({
        voice: hornVoice(spec).hz.join('-'),
        left: rms(0, 0.081),
        right: rms(1, 0.081),
        tail: rms(1, 0.44),
      })
    }
    return voices
  })
  assert.equal(new Set(voices.map((v) => v.voice)).size, 6)
  for (const { left, right, tail } of voices)
    assert.ok(
      left > 0.001 && right > left * 1.2 && right < 0.3 && tail < right * 0.08,
      JSON.stringify(voices),
    )
  const horn = page.locator('#horn')
  assert.ok(await horn.isHidden())
  await page.keyboard.press('k')
  assert.ok(await page.evaluate(() => window.testAudioMuted && playa.state.hornAt == null))
  await page.evaluate(async () => {
    const { groyneArrivals } = await import('/src/groynePlan.js')
    playa.state.coast(groyneArrivals[0])
  })
  await horn.waitFor()
  const countBirds = () =>
    page.evaluate(() => {
      const {
        scene,
        state: { P },
      } = playa
      const a = scene.getObjectByName('Perching gulls')
      const b = scene.getObjectByName('Distant gulls')
      let perched = 0
      for (const mesh of [a, b]) {
        const m = mesh.instanceMatrix.array
        const wing = mesh.geometry.attributes.movement
        for (let i = 0; i < mesh.count; i++) {
          const d = Math.hypot(m[16 * i + 12] - P.x, m[16 * i + 14] - P.z)
          if (wing.getX(i) < 0.01 && d < 24) perched++
        }
      }
      return { perched, close: a.count, total: a.count + b.count }
    })
  await page.waitForTimeout(525)
  const before = await countBirds()
  await page.keyboard.down('k')
  await page.waitForSelector('#horn[aria-pressed=true]', { timeout: 2500 })
  await page.waitForSelector('#horn[aria-pressed=false]', { timeout: 4000 })
  await page.keyboard.up('k')
  const after = await countBirds()
  console.log('Gulls', before, after)
  assert.ok(before.perched >= 1 && after.perched === 0)
  assert.ok(Math.max(before.close, after.close) <= (mode === 'safe' ? 8 : 29))
  assert.ok(Math.max(before.total, after.total) <= (mode === 'safe' ? 24 : 86))
  const old = await page.evaluate(() => playa.state.hornAt)
  if (phone) await horn.tap()
  else await horn.click()
  assert.ok(await page.evaluate((o) => playa.state.hornAt > o, old))
  await page.waitForSelector('#horn[aria-pressed=false]', { timeout: 4000 })
  const layouts = phone
    ? [
        [320, 568],
        [390, 844],
        [844, 390],
        [667, 375],
      ]
    : [
        [1366, 768],
        [1024, 644],
      ]
  for (const [width, height] of layouts) {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(370)
    const box = await page.evaluate(() => {
      const get = (sel) => document.querySelector(sel).getBoundingClientRect()
      const brand = get('.identity'),
        top = get('.top'),
        b = get('#horn')
      return [
        brand.right,
        top.left,
        top.right,
        b.width,
        document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)?.closest('button')?.id,
      ]
    })
    await page.screenshot({ path: 'checks/shore/horn-' + mode + '-' + width + '.jpg', quality: 86 })
    assert.ok(
      box[1] >= box[0] - 1 && box[2] <= width + 0.5 && box[3] >= 26 && box[4] === 'horn',
      width + ' header ' + JSON.stringify(box),
    )
  }
  await page.keyboard.press('f')
  await horn.waitFor({ state: 'hidden', timeout: 3500 })
  assert.deepEqual(errors, [])
  console.log(mode, 'Horn key, press timeout, tap, header bounds and exit passed')
} finally {
  await browser.close()
}
