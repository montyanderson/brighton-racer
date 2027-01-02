// Check the real scene and camera on the development build, independently of
// the garage turntable. Include every model with a steering wheel.
import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
const [url = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(url).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
await mkdir('checks/gameplay', { recursive: true })
try {
  const page = await browser.newPage(
    phone
      ? {
          ...devices['iPhone 13'],
          deviceScaleFactor: 1,
          viewport: mode === 'safe' ? { width: 390, height: 844 } : { width: 844, height: 390 },
        }
      : { viewport: { width: 1366, height: 768 } },
  )
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 160))
  })
  await page.goto(url + '?start=pier-drive&light=sunset' + (phone ? '&safe=1' : ''))
  await page.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 48000,
  })
  const types = await page.evaluate(async () => {
    const { catalogue, trafficCar } = await import('/src/car.js')
    const { restoreLook } = await import('/src/finish.js')
    const { state, scene, camera, cameraUpdate } = playa
    const p = state.P
    const dashboard = camera.getObjectByName('Dashboard')
    window.checkModel = (type) => {
      const slot = catalogue.find((c) => c.type === type)
      state.replaceVehicle(restoreLook(trafficCar(scene, slot.id, false, true)), false)
      const car = playa.car
      p.mode = slot.spec.openDeck ? 3 : 2
      const check = () => {
        cameraUpdate(0.05)
        if (
          !camera.position.toArray().every(Number.isFinite) ||
          !camera.quaternion.toArray().every(Number.isFinite)
        )
          throw Error('Non-finite viewpoint ' + type)
        if (
          !dashboard.visible ||
          car.body.visible !== false ||
          !car.root.visible ||
          !car.root.getObjectByName('Bonnet')
        )
          throw Error('Duplicate or missing dashboard ' + type)
        if (car.root.getObjectByName('Seated driver')?.parent?.visible)
          throw Error('Exterior driver in dash ' + type)
      }
      check()
      const limit = dashboard.getObjectByName('Dial mph').userData.limit
      if (![60, 100, 160, 220].includes(limit)) throw Error('Instrument range ' + type)
      if (
        (type === 'dodger' && limit !== 60) ||
        (type === 'fulmar' && limit !== 220) ||
        (type === 'porter' && limit !== 100)
      )
        throw Error('Incorrect speedometer scale ' + type)
      if (type === 'gt' || type === 'tempest' || type === 'sandcat') {
        const part = car.nose.group.children.find((m) => m.material === car.paint)
        if (!part) throw Error('Missing bonnet ' + type)
        const a = part.geometry.getAttribute('position')
        const before = a.version
        car.deform(0.253, -(car.spec.halfLength ?? 2.31), 24)
        check()
        if (a.version <= before) throw Error('Stale damage ' + type)
        car.deform(0, 0, 0)
        check()
      }
      state.keys.rear = true
      cameraUpdate(0.05)
      if (dashboard.visible || car.body.visible !== true || car.root.getObjectByName('Bonnet'))
        throw Error('Rear view ' + type)
      state.keys.rear = false
      check()
    }
    return catalogue.filter(({ spec }) => !spec.bike && !spec.quad).map((i) => i.type)
  })
  assert.equal(types.length, 133)
  for (const type of ['pelican', 'longshore']) assert(types.includes(type))
  await page.keyboard.press('t')
  for (const type of types) {
    await page.evaluate((type) => window.checkModel(type), type)
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
    )
    if (
      [
        'gt',
        'krait',
        'ray',
        'morrow',
        'caldera',
        'solent',
        'fenn',
        'sable',
        'lark',
        'meridian',
        'arrow',
        'razorbill',
        'lookout',
        'dixon',
        'shepherd',
        'pantech',
        'giro',
        'tempest',
        'adur',
        'fulmar',
        'coombe',
        'stanmer',
        'howler',
        'porter',
        'dodger',
        'southdown',
        'skipper',
        'cavalier',
        'broom',
        'hopper',
        'roadster',
        'kite',
        'sandcat',
        'fuse',
        'van',
        'bus',
      ].includes(type)
    )
      await page.screenshot({ path: 'checks/gameplay/' + mode + '-dash-' + type + '.jpg', quality: 91 })
  }
  await page.keyboard.press('c')
  await page.waitForFunction(() => playa.state.P.mode === 0 && playa.car.body.visible === true)
  await page.keyboard.press('c')
  await page.keyboard.press('c')
  await page.locator('#openGarage').click()
  await page.waitForSelector('#garage[open]')
  await page.locator('#dismiss').click()
  assert.ok(await page.evaluate(() => !playa.renderer.getContext().isContextLost()))
  assert.deepEqual(errors, [])
  console.log(mode, types.length, 'driver cameras, steering wheels, reverse view and damage checks passed')
} finally {
  await browser.close()
}
