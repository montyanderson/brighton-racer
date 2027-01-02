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
await mkdir('checks/pavement', { recursive: true })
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
    page.screenshot({ path: 'checks/pavement/' + mode + '-' + name + '.jpg', quality: 91, type: 'jpeg' })
  const until = (fn) => page.waitForFunction(fn, null, { timeout: 42000 })
  const open = async (query) => {
    await page.goto(base + '?start=' + query + (mode === 'safe' ? '&safe=1' : ''), {
      waitUntil: 'domcontentloaded',
    })
    await until(() => window.playa && document.getElementById('startup').hidden)
    assert(await page.evaluate(() => window.testAudioMuted))
  }

  const check = async () => assert.equal(await page.evaluate(() => window.lostContext), false)
  const staff = () =>
    page.evaluate(() => {
      const { scene, state } = playa
      let n = 0
      ;(state.shop?.room ?? scene).traverseVisible((m) => {
        if (m.userData.crowd === 'staff') n += m.geometry.instanceCount
      })
      return n
    })
  await open('gardner&rain=1')
  await until(() => playa.people.some((p) => p.g.visible && p.carry === 1))
  const rain = await page.evaluate(() => {
    const { people, scene, crowd, state, camera } = playa
    const locals = people.filter((p) => p.g.visible)
    const b = locals.find((p) => p.carry === 1)
    const clock = b.outfit.clock
    crowd.render(state.focus, 0, camera, true)
    const fixed = b.outfit.clock === clock
    let count = 0
    scene.traverseVisible((m) => {
      if (m.userData.crowd === 'walker') count += m.geometry.instanceCount
    })
    const close = locals.filter((p) => p.g.position.distanceTo(camera.position) < 6)
    return {
      fixed,
      near: close.length,
      missing: close.filter((p) => p.lod !== 0).length,
      people: locals.length,
      drawn: count,
      counts: crowd.models.counts.slice(),
    }
  })
  assert(rain.fixed)
  assert.equal(rain.missing, 0)
  assert.equal(rain.drawn, rain.people)
  assert.equal(
    rain.counts.reduce((a, b) => a + b, 0),
    rain.drawn,
  )
  await shot('rain')
  await page.evaluate(() => {
    const weather = document.querySelector('select[aria-label=Weather]')
    weather.value = 'dry'
    weather.dispatchEvent(new Event('change'))
  })
  await until(() => playa.people.every((p) => !p.g.visible || p.carry !== 1))
  await check()
  await open('pearls')
  const visits = []
  for (let i = 0; i < 4; i++) {
    await until(() => document.getElementById('help').textContent.includes('Enter Pearls'))
    await page.keyboard.press('KeyE')
    await until(() => playa.state.shop?.name === 'Pearls')
    await page.waitForTimeout(233)
    assert.equal(await staff(), 1)
    if (!i) await shot('pearls')
    const groups = await page.evaluate(() => {
      const g = (window.insideMeshes = [])
      playa.state.shop.room.traverseVisible((m) => {
        if (!m.userData.crowd) return
        const record = { geometry: false, depth: false, colour: false }
        g.push(record)
        for (const [key, src] of [
          ['geometry', m.geometry],
          ['colour', m.material],
          ['depth', m.customDepthMaterial],
        ]) {
          src.addEventListener('dispose', () => (record[key] = true))
        }
      })
      return g.length
    })
    assert.equal(groups, 1)
    await page.keyboard.press('Escape')
    await until(() => !playa.state.shop)
    assert(await page.evaluate(() => window.insideMeshes.every((m) => m.geometry && m.colour && m.depth)))
    visits.push(await page.evaluate(() => playa.renderer.info.memory.geometries))
  }
  await check()
  await page.evaluate(() => playa.state.visitMarket())
  await until(() => playa.scene.children.some((m) => m.visible && m.userData.crowd === 'staff'))
  const market = await staff()
  assert(market >= 2)
  await shot('market')
  await check()
  await open('mall')
  await until(() => playa.state.shop?.name === 'Churchill Square')
  await page.keyboard.down('KeyW')
  await page.waitForTimeout(630)
  await page.keyboard.up('KeyW')
  const mall = await page.evaluate(() =>
    playa.state.shop.room.children
      .filter((m) => m.visible && m.userData.crowd === 'walker')
      .reduce((a, m) => a + m.geometry.instanceCount, 0),
  )
  assert.equal(mall, 22)
  await shot('mall')
  await page.keyboard.press('KeyF')
  await until(() => !playa.state.shop)
  console.log(mode, { rain, visits, market, mall })
  assert.equal(await page.evaluate(() => window.lostContext), false)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
