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
  await open('sea&car=adur&light=sunset')
  const control = page.locator('#foldRoof')
  const press = async () => (phone ? control.tap() : page.keyboard.press('o'))
  for (const type of ['adur', 'duke', 'monarch', 'selsey']) {
    if (type !== 'adur')
      await page.evaluate(async (type) => {
        const { catalogue, trafficCar } = await import('/src/car.js')
        const { restoreLook } = await import('/src/finish.js')
        const car = trafficCar(playa.scene, catalogue.find((c) => c.type === type).id, false, true)
        playa.state.replaceVehicle(restoreLook(car), false)
      }, type)
    await until(
      () =>
        playa.car.body.getObjectByName('Seated driver') &&
        !document.getElementById('foldRoof').hidden &&
        document.getElementById('foldRoof').getAttribute('aria-pressed') === 'false',
    )
    assert.equal(await control.getAttribute('aria-pressed'), 'false')
    if (type === 'adur') {
      const rect = await control.boundingBox()
      assert(rect && rect.x > 0 && rect.x + rect.width <= page.viewportSize().width)
      await shot(type + '-open')
    }
    await press()
    await until(() => playa.car.hood.progress > 0)
    const result = await page.evaluate(async () => {
      const { Box3, Matrix4, Raycaster, Vector3 } = await import('/node_modules/three/build/three.module.js')
      const { car } = playa
      const { hood, body, spec } = car
      const driver = body.getObjectByName('Seated driver')
      const [x, y, z] = spec.seat
      body.updateWorldMatrix(true, true)
      const inverse = body.matrixWorld.clone().invert()
      const box = new Box3()
      driver.traverseVisible((m) => {
        if (!m.isMesh) return
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox()
        const mat = new Matrix4().multiplyMatrices(inverse, m.matrixWorld)
        box.union(m.geometry.boundingBox.clone().applyMatrix4(mat))
      })
      const parts = [hood.head, hood.mid, hood.rear]
      const ray = new Raycaster()
      const direction = new Vector3(0, 1, 0).transformDirection(body.matrixWorld)
      let clearance = Infinity,
        covered = 0
      // Sweep a grid over the hat. Random frame phase and a reversal
      // halfway through a fold must preserve the hinge positions.
      const fraction = hood.progress
      for (let j = 0; j <= 40; j++) {
        hood.progress = j / 40
        hood.step(0)
        for (const part of parts) part.updateWorldMatrix(false, true)
        for (const dx of [-0.104, 0, 0.104])
          for (const dz of [-0.086, 0.04, 0.133]) {
            const source = new Vector3(x + dx, y + 0.397, z + dz).applyMatrix4(body.matrixWorld)
            ray.set(source, direction)
            const [hit] = ray.intersectObjects(parts, true)
            if (!hit) continue
            if (j === 40) covered++
            clearance = Math.min(clearance, y + 0.397 + hit.distance - box.max.y)
          }
      }
      hood.progress = fraction
      hood.step(0)
      return { clearance, covered }
    })
    console.log(mode, type, result)
    assert.equal(result.covered, 9, type)
    assert.ok(result.clearance > 0.004, type + ' clips the driver')
    if (type === 'adur') {
      await press()
      await until(() => !playa.car.hood.raised)
      await press()
    }
    await until(
      () =>
        playa.car.hood.raised && document.getElementById('foldRoof').getAttribute('aria-pressed') === 'true',
    )
    await page.evaluate(() => playa.car.hood.step(4))
    await until(() => playa.car.hood.windows.visible && playa.car.hood.progress === 1)
    assert.equal(await control.getAttribute('aria-pressed'), 'true')
    await shot(type + '-up')
    await page.evaluate(() => {
      playa.state.P.mode = 2
    })
    await until(() => playa.car.nose?.group.parent)
    assert(await page.evaluate(() => playa.car.nose.group.getObjectByName('Cabriolet head')?.visible))
    await shot(type + '-cab')
    await page.evaluate(() => {
      playa.state.P.mode = 0
    })
    await press()
    await until(() => !playa.car.hood.raised)
    await page.evaluate(() => playa.car.hood.step(4))
    await until(() => !playa.car.hood.windows.visible && playa.car.hood.progress === 0)
  }
  await page.keyboard.down('w')
  await until(() => playa.state.P.speed > 10)
  await press()
  assert.equal(await page.evaluate(() => playa.car.hood.raised), false)
  await page.keyboard.up('w')
  console.log(mode, 'roof clearance, input, reverse, speed lock and cockpit passed')
  assert.equal(await page.evaluate(() => window.lostContext), false)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
