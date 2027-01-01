// Drop requests deliberately on a private build. Never run against a public site.
import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { muteTestPage } from './quiet.mjs'
const [base = 'http://127.0.0.1:4188/', mode = 'desktop', only] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
const phone = mode === 'safe'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
try {
  for (const id of ['sound', 'traffic', 'entry', 'chunk', 'style', 'rollout', 'rolling', 'blocked']) {
    if (only && only !== id) continue
    const p = await browser.newPage(
      phone ? { ...devices['iPhone 13'] } : { viewport: { width: 1280, height: 720 } },
    )
    await p.addInitScript(muteTestPage)
    let navigations = 0,
      manual = false
    p.on('framenavigated', (f) => {
      if (f === p.mainFrame()) navigations++
    })

    const errors = []
    p.on('pageerror', (e) => {
      errors.push(e.message)
      console.log('browser', e.message.slice(0, 126))
    })
    let probes = 0
    let drops = 0,
      count = 0
    const target =
      id === 'entry' || id === 'rollout' || id === 'rolling'
        ? /\/assets\/index-.*\.js$/
        : id === 'style'
          ? /\/assets\/index-.*\.css$/
          : id === 'sound'
            ? /\/audio\/motor.wav$/
            : id === 'traffic'
              ? /\/assets\/trafficShells-.*\.js(?:\?.*)?$/
              : /\/assets\/game-.*\.js(?:\?.*)?$/
    await p.route(target, (route) => {
      count++
      const probe = route.request().method() === 'HEAD'
      if (probe) probes++
      const outage = id === 'sound' ? count === 1 : id === 'rollout' ? probes < 3 : !probe && navigations <= 1
      if (outage || (id === 'blocked' && !manual)) {
        drops++
        return id === 'sound'
          ? route.abort('failed')
          : route.fulfill({
              status: 404,
              contentType: 'text/plain',
              headers: { 'cache-control': 'no-store' },
              body: 'Offline',
            })
      }
      return route.continue()
    })
    // The entry point is back, but the large terrain module is still
    // missing. Don't spend the single reload on this incomplete build.
    let terrainProbes = 0
    if (id === 'rolling')
      await p.route(/\/assets\/relief-.*\.js(?:\?.*)?$/, (route) => {
        if (route.request().method() === 'HEAD') terrainProbes++
        return terrainProbes < 3 ? route.fulfill({ status: 404, body: 'Rollout' }) : route.continue()
      })
    const ready = () =>
      p.waitForFunction(() => document.querySelector('#startup')?.hidden === true, null, { timeout: 14400 })
    await p.goto(base + '?start=cab&light=night' + (phone ? '&safe=1' : ''), { waitUntil: 'commit' })
    if (id === 'style') {
      const start = Date.now()
      while (navigations < 2 && Date.now() - start < 8000) await p.waitForTimeout(100)
    }
    if (id === 'blocked') {
      await p.locator('#reconnect button').waitFor({ timeout: 15000 })
      await p.waitForTimeout(3530)
      assert.equal(navigations, 1)
      await p
        .locator('#reconnect')
        .getByText(/still updating/)
        .waitFor({ timeout: 61000 })
      assert.equal(navigations, 1)
      manual = true
      await p.locator('#reconnect button').click()
    }
    await ready().catch(async (err) => {
      console.log(
        'Startup failed',
        count,
        navigations,
        await p.evaluate(() => [
          navigator.onLine,
          document.getElementById('reconnect')?.textContent,
          sessionStorage.getItem('brighton.retry'),
        ]),
        await p
          .locator('body')
          .innerText()
          .then((t) => t.slice(-180)),
        await p.locator('#reconnect').count(),
      )
      throw err
    })
    assert(await p.locator('#shift').isVisible())
    assert.equal(await p.locator('#reconnect').count(), 0)
    if (id === 'sound' || id === 'traffic') {
      await p.keyboard.press('w')
      await p.waitForTimeout(2150)
    }
    if (id === 'rollout') assert.equal(probes, 3)
    if (id === 'rolling') assert.ok(terrainProbes >= 3)
    console.log(mode, id, { drops, count, probes })
    assert.equal(navigations, id === 'sound' || id === 'traffic' ? 1 : 2)
    assert(drops >= 1)
    if (id === 'traffic') assert.equal(drops, count)
    else assert(count > drops)
    assert.deepEqual(errors, [])
    await p.close()
  }
} finally {
  await browser.close()
}
