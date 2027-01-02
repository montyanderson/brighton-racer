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
await mkdir('checks/lighting', { recursive: true })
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
    page.screenshot({ path: 'checks/lighting/' + mode + '-' + name + '.jpg', quality: 91, type: 'jpeg' })
  const until = (fn) => page.waitForFunction(fn, null, { timeout: 42000 })
  const open = async (query) => {
    await page.goto(base + '?start=' + query + (mode === 'safe' ? '&safe=1' : ''), {
      waitUntil: 'domcontentloaded',
    })
    await until(() => window.playa && document.getElementById('startup').hidden)
    assert(await page.evaluate(() => window.testAudioMuted))
  }

  await open('speed-madeira&car=fulmar&light=night&rain=1')
  const lampMenu = page.locator('#lampMenu')
  const press = (selector) => (phone ? page.locator(selector).tap() : page.locator(selector).click())
  const flags = () => page.evaluate(() => playa.state.lights)
  const dip = () => page.locator('#roadLights').getAttribute('data-beam')
  await until(() => document.querySelector('#roadLights').dataset.beam === 'dipped')
  const conditions = page.getByLabel('Weather', { exact: true })
  assert.equal(await conditions.inputValue(), 'rain')
  await until(() => !document.querySelector('.rain').hidden)
  const drops = () => page.evaluate(() => !!playa.scene.getObjectByName('Sea rain')?.visible)
  assert.equal(await drops(), !phone)
  await page.keyboard.press('t')
  await until(() => document.querySelector('.rain').hidden)
  assert.equal(await conditions.inputValue(), 'dry')
  await page.keyboard.press('m')
  await page.locator('#modes').getByText('Controls', { exact: true }).click()
  await conditions.selectOption('rain')
  await shot('weather')
  await page.keyboard.press('m')
  await until(() => !document.querySelector('.rain').hidden)
  await page.keyboard.press('c')
  await page.keyboard.press('c')
  await until(() => playa.state.P.mode === 2 && document.querySelector('.rain').width === innerWidth)
  assert.equal(await drops(), false)
  await shot('wipers')
  await page.keyboard.press('c')
  await until(() => playa.state.P.mode === 0)
  await page.waitForTimeout(680)
  assert.equal(await drops(), !phone)
  assert.equal(await flags(), 0)
  await shot('dipped')
  await press('#lampMenu')
  assert.equal(await lampMenu.getAttribute('aria-expanded'), 'true')
  const fits = () =>
    page.evaluate(() => {
      const r = document.querySelector('#lampKeys').getBoundingClientRect()
      return r.width >= 168 && r.left > 0 && r.right <= innerWidth && r.top > 0 && r.bottom < innerHeight
    })
  assert(await fits())
  await shot('switches')
  await press('#lampKeys [data-key=KeyI]')
  assert.equal(await flags(), 4)
  await until(() => document.getElementById('roadLights').dataset.beam === 'main')
  assert.equal(await dip(), 'main')
  await page.waitForTimeout(680)
  await shot('main')
  await page.keyboard.press(',')
  assert.equal(await flags(), 5)
  await until(() => document.querySelector('#roadLights').dataset.blink === '0')
  await until(() => document.querySelector('#roadLights').dataset.blink === '1')
  await page.keyboard.press('.')
  assert.equal(await flags(), 6)
  await press('#lampMenu')
  await press('#lampKeys [data-key=KeyU]')
  assert.equal(await flags(), 7)
  await until(() => document.querySelector('#roadLights').dataset.blink === '3')
  await shot('hazards')
  await page.keyboard.press('u')
  assert.equal(await flags(), 4)
  await page.keyboard.down('s')
  await until(() => playa.state.lights & 16)
  await shot('reverse')
  await page.keyboard.up('s')
  await page.keyboard.down('Space')
  await until(() => playa.state.lights & 8)
  await until(() => playa.state.P.speed < 0.25)
  await shot('braking')
  await page.keyboard.up('Space')
  await page.keyboard.press('i')
  await until(() => !playa.state.lights)
  await page.keyboard.press('f')
  await until(() => playa.state.P.walk && document.querySelector('#roadLights').hidden)
  await page.keyboard.press('i')
  assert.equal(await flags(), 0)
  await page.keyboard.press('f')
  await until(() => !playa.state.P.walk && !document.querySelector('#roadLights').hidden)
  assert.equal(await flags(), 0)
  if (phone) await page.setViewportSize({ width: 844, height: 390 })
  await press('#lampMenu')
  assert(await fits())
  await shot('wide')
  await press('#lampKeys [data-key=Period]')
  await page.keyboard.down('w')
  await until(() => playa.state.P.speed > 3)
  await page.keyboard.down('d')
  await page.waitForTimeout(410)
  await page.keyboard.up('d')
  await until(() => !(playa.state.lights & 3))
  await page.keyboard.up('w')
  await open('pier-drive&car=duke&light=night')
  await page.waitForTimeout(520)
  await shot('duke')
  const optics = await page.evaluate(async () => {
    const { Group } = await import('/node_modules/three/build/three.module.js')
    const { trafficCar, catalogue } = await import('/src/car.js')
    const scene = new Group(),
      missing = []
    for (const { id, type } of catalogue) {
      const c = trafficCar(scene, id, false, true)
      const { front, rear } = c.lamps
      if (!front.measured || !rear.measured || !(front.z < 0 && rear.z > 0 && front.y > 0 && rear.y > 0))
        missing.push(type)
      c.dispose()
    }
    return { measured: catalogue.length, missing }
  })
  assert.deepEqual(optics.missing, [])
  console.log(
    mode,
    optics.measured,
    'headlight and tail light pairs. Passed main beam, stalk, auto cancel, reverse, stop, exit and touch checks',
  )
  assert.equal(await page.evaluate(() => window.lostContext), false)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
