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
await mkdir('checks/valet', { recursive: true })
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
    page.screenshot({ path: 'checks/valet/' + mode + '-' + name + '.jpg', quality: 91, type: 'jpeg' })
  const until = (fn) => page.waitForFunction(fn, null, { timeout: 42000 })
  const open = async (query) => {
    await page.goto(base + '?start=' + query + (mode === 'safe' ? '&safe=1' : ''), {
      waitUntil: 'domcontentloaded',
    })
    await until(() => window.playa && document.getElementById('startup').hidden)
    assert(await page.evaluate(() => window.testAudioMuted))
  }

  const down = async (k) => {
    if (!phone) return page.keyboard.down(k)
    const target = page.locator('i[data-key="Key' + k.toUpperCase() + '"]')
    const { x, y, width, height } = await target.boundingBox()
    await page.mouse.move(x + width / 2, y + height / 2)
    await page.mouse.down()
  }
  const up = (k) => (phone ? page.mouse.up() : page.keyboard.up(k))
  for (const place of ['wizard', 'marina-wash']) {
    const wizard = place === 'wizard'
    await open(place + (wizard ? '&light=day' : '&light=night&car=duke'))
    assert(await page.evaluate(() => playa.car.soil.film.x > 0.8))
    await down('w')
    await until(() => playa.valet.cycle?.progress > 0.035)
    await up('w')
    const start = await page.evaluate(async () => {
      const { serviceLane } = await import('/src/valet/plan.js')
      const { P } = playa.state
      const q = serviceLane(P)
      return [Math.abs(q.remaining), Math.abs(q.off), P.speed, P.damage, playa.car.hood?.progress ?? 1]
    })
    assert(start[0] < 0.26 && start[1] < 0.08)
    assert.deepEqual(start.slice(2), [0, 0, 1])
    await until(() => playa.valet.cycle?.progress > 0.373)
    await shot(place + '-soap')
    assert(await page.evaluate(() => playa.car.soil.sweep.y > 0.6))
    if (wizard) {
      await page.keyboard.press('c')
      await page.keyboard.press('c')
      await until(() => playa.state.P.mode === 2 && !document.querySelector('canvas.rain').hidden)
      await shot('windscreen')
      await page.keyboard.press('c')
    }
    await until(() => playa.valet.cycle?.finished)
    assert.deepEqual(
      await page.evaluate(() => {
        const { car, state } = playa
        return [car.soil.film.x, car.soil.film.y, car.soil.sweep.y, state.P.damage, car.hood?.raised ?? false]
      }),
      [0, 0, 0, 0, false],
    )
    await shot(place + '-clean')
    await down('s')
    await until(() => !playa.valet.cycle && playa.state.P.speed > 5)
    await up('s')
    assert(await page.evaluate(() => playa.scene.getObjectByName('Tyre imprints').visible))
    assert(!(await page.evaluate(() => window.lostContext)))
    console.log(place, mode, 'brake assist, wash, glazing, roof and tyre trails passed')
    // Run immediately while the venue and its walls are streamed in.
    const swept = await page.evaluate(async (place) => {
      const { state, frame } = playa
      const { yards, valetStops } = await import('/src/valet/plan.js')
      const { trafficCar } = await import('/src/car.js')
      const { keys, P } = state
      state.traffic.length = 0
      const tests = []
      for (const [i, site] of yards.entries()) {
        if (site.id !== place) continue
        for (const lane of site.lanes) {
          state.coast(valetStops[i])
          const [x, z] = site.point(lane, site.approach)
          Object.assign(P, { x, z, y: playa.roadLevel(x, z), angle: site.a, cam: site.a })
          keys.w = true
          let bounce = 0
          for (let j = 0; j < 672; j++) {
            // Animation's roof step normally runs just before physics.
            playa.car.hood?.step(1 / 90)
            frame(1 / 90, j % 6 === 5)
            bounce = Math.max(bounce, P.air)
          }
          const [u, v] = site.local(P.x, P.z)
          tests.push([site.id, lane, u - lane, v - site.stop, P.damage, bounce, !!playa.valet.cycle])
          keys.w = false
        }
      }
      state.replaceVehicle(trafficCar(playa.scene, -1, false, true), false)
      const index = yards.findIndex((site) => site.id === place)
      state.coast(valetStops[index])
      keys.w = true
      for (let i = 0; i < 231; i++) frame(0.011, i % 5 === 4)
      keys.w = false
      return { tests, bus: yards[index].local(P.x, P.z)[1], washing: !!playa.valet.cycle }
    }, place)
    for (const result of swept.tests) {
      const [, , lateral, advance, damage, air, wash] = result
      assert(
        Math.abs(lateral) < 0.084 && Math.abs(advance) < 0.25 && damage === 0 && air < 0.031 && wash,
        JSON.stringify(result),
      )
    }
    assert(swept.bus < -2.8 && !swept.washing, JSON.stringify(swept))
  }
  console.log('All five physical approaches, crew clearance and double-decker height limit passed')
  assert.equal(await page.evaluate(() => window.lostContext), false)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
