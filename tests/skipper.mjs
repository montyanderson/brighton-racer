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
await mkdir('checks/downs', { recursive: true })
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
    page.screenshot({ path: 'checks/downs/' + mode + '-' + name + '.jpg', quality: 91, type: 'jpeg' })
  const until = (fn) => page.waitForFunction(fn, null, { timeout: 42000 })
  const open = async (query) => {
    await page.goto(base + '?start=' + query + (mode === 'safe' ? '&safe=1' : ''), {
      waitUntil: 'domcontentloaded',
    })
    await until(() => window.playa && document.getElementById('startup').hidden)
    assert(await page.evaluate(() => window.testAudioMuted))
  }
  const press = (k) =>
    phone ? page.locator('#touch [data-key=Key' + k + ']').tap() : page.keyboard.press(k.toLowerCase())
  await open('skipper&light=sunset')
  await until(() => playa.car.spec.amphibious && playa.state.P.seaDist === 0)
  const drive = async (back) =>
    page.evaluate(async (back) => {
      const {
        state: { P: p, keys },
        frame,
        car,
      } = playa
      const hz = 70
      let count = 0,
        steps = 0,
        rise = 0,
        top = 0
      if (back) keys.s = true
      else keys.w = true
      while ((back ? p.z > 809 : p.z < 868) && steps < 2000) {
        const last = !!p.afloat,
          y = p.y
        frame(1 / hz)
        if (last !== !!p.afloat) count++
        if (!Number.isFinite(p.y + p.x + p.z + p.pitch + p.dist + p.seaDist + p.retraction))
          throw Error('Non-finite hull')
        rise = Math.max(rise, p.y - y)
        top = Math.max(top, p.speed)
        steps++
      }
      keys.w = keys.s = false
      // The render pass applies suspension and wheel transforms once after
      // stepping physics. Sample what reaches the camera, as in a real frame.
      playa.cameraUpdate(1 / hz)
      return {
        count,
        steps,
        rise,
        top,
        afloat: p.afloat,
        speed: p.speed,
        y: p.y,
        planing: p.planing,
        t: p.retraction,
        x: Math.abs(car.wheels[0].hub.position.x),
        kind: car.spec.slot,
      }
    }, back)
  await shot('beach')
  const water = await drive(false)
  console.log(mode, 'out', water)
  assert.ok(water.afloat && water.planing && water.speed > 14 && water.speed < 21 && water.kind === 128)
  assert.ok(water.count === 1 && water.t > 0.96 && water.x < 0.61)
  await shot('channel')
  await press('E')
  await until(() => playa.state.P.spec.jet)
  await press('E')
  await until(() => playa.state.P.spec.kind === 42)
  await press('F')
  await until(() => playa.state.P.spec.amphibious && playa.state.P.planing)
  const land = await drive(true)
  console.log(mode, 'in', land)
  assert.ok(!land.afloat && !land.planing && land.y > -8.9 && land.kind === 128)
  assert.ok(land.rise < 0.09 && land.x > 0.79 && land.count === 1 && land.t < 0.08)
  await shot('ashore')
  assert.equal(await page.evaluate(() => localStorage.getItem('brighton.garage.vehicle.v1')), null)
  console.log(mode, 'Sea Skipper launch, retraction, speed, boat swaps, return and landing passed')
  assert.equal(await page.evaluate(() => window.lostContext), false)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
