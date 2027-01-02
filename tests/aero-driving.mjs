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
await mkdir('checks/aero', { recursive: true })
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
    page.screenshot({ path: 'checks/aero/' + mode + '-' + name + '.jpg', quality: 91, type: 'jpeg' })
  const until = (fn) => page.waitForFunction(fn, null, { timeout: 42000 })
  const open = async (query) => {
    await page.goto(base + '?start=' + query + (mode === 'safe' ? '&safe=1' : ''), {
      waitUntil: 'domcontentloaded',
    })
    await until(() => window.playa && document.getElementById('startup').hidden)
    assert(await page.evaluate(() => window.testAudioMuted))
  }

  await open('james&car=fenn&light=day')
  const at = (selector) => page.locator(selector)
  const tap = (selector) => (phone ? at(selector).tap() : at(selector).click())
  const wait = (ms) => page.waitForTimeout(ms)
  const fits = async (selector) => {
    const box = await at(selector).boundingBox()
    assert(box && box.x >= 0 && box.x + box.width <= page.viewportSize().width && box.height > 18, selector)
  }
  await until(() => playa.car.body.openPods === 0 && !!playa.car.hood && !playa.state.P.air)
  assert.equal(await page.evaluate(() => playa.state.P.walk), false)
  await wait(450)
  await page.keyboard.press('o')
  assert(await page.evaluate(() => playa.car.hood.raised))
  await until(() => playa.car.hood.progress === 1)
  await shot('fenn')
  await page.keyboard.press('c')
  await page.keyboard.press('c')
  await until(() => playa.state.P.mode === 2 && !!playa.car.nose)
  await shot('stowed')
  await page.keyboard.press('i')
  await until(() => playa.car.body.openPods === 1)
  await shot('open')
  assert(
    await page.evaluate(() => {
      const q = playa.car.nose.group.children.filter((p) => p.visible)
      const link = playa.car.body.linkages.find((p) => p.geometry.userData.joint.inner)
      return q.length > 2 && link.visible && Math.abs(link.rotation.x) < 0.01
    }),
  )
  await page.keyboard.press('c')
  await page.keyboard.press('i')
  await until(() => playa.car.body.openPods === 0)
  assert(
    await page.evaluate(() =>
      playa.car.body.linkages.filter((p) => p.geometry.userData.joint.inner).every((p) => !p.visible),
    ),
  )
  await page.keyboard.press('t')
  await until(() => playa.car.body.openPods === 1)
  await tap('#openGarage')
  await fits('#mechanism')
  await tap('#mechanism')
  await wait(620)
  assert.equal(await at('#mechanism').getAttribute('aria-pressed'), 'false')
  await shot('shut')
  await at('#modelList').selectOption('krait')
  await fits('#mechanism')
  await tap('#mechanism')
  await wait(883)
  assert.equal(await at('#mechanism').getAttribute('aria-pressed'), 'true')
  await shot('wing')
  await tap('#roadTest')
  await at('#rival').selectOption('sable')
  await fits('#sprintTarget button[value="100"]')
  await tap('#sprintTarget button[value="100"]')
  const table = await at('#testResults tbody').innerText()
  assert(
    table.includes('0–100 mph') &&
      table.includes('100–0 mph') &&
      table.includes('34.8') &&
      table.includes('55.8'),
  )
  await wait(270)
  assert.equal(await at('#sprintTarget button[value="100"]').getAttribute('aria-pressed'), 'true')
  assert.equal(await at('#sprintTarget button[value="60"]').getAttribute('aria-pressed'), 'false')
  await shot('hundred')
  await at('#rival').selectOption('broom')
  assert(await at('#sprintTarget').isHidden())
  assert((await at('#testResults tbody').innerText()).includes('0–20 mph'))
  await at('#rival').selectOption('ray')
  assert((await at('#testResults tbody').innerText()).includes('0–100 mph'))
  await tap('#dismiss')
  assert(await page.evaluate(() => playa.car.root.userData.type === 'fenn'))
  await open('speed-madeira&car=krait&light=day')
  await until(() => playa.car.spec.aero && !playa.state.P.wing)
  await wait(420)
  const run = await page.evaluate(() => {
    const {
      state: { P, keys },
      car,
      frame,
      cameraUpdate,
    } = playa
    let onset = 0
    keys.w = true
    for (let i = 0; i < 510; i++) {
      frame(1 / 120)
      if (P.wing === 1 && !onset) onset = P.speed
      if (P.speed >= 46) break
    }
    keys.w = false
    cameraUpdate(1 / 60)
    const cruise = P.wingRise,
      v = P.speed,
      pose = () => car.body.linkages.find((p) => p.geometry.userData.joint.flap).rotation.x
    const angle = pose()
    keys.s = true
    for (let i = 0; i < 45; i++) frame(1 / 120)
    cameraUpdate(1 / 60)
    const info = {
      cruise,
      onset,
      v,
      angle,
      hinge: pose(),
      detent: P.wing,
      brake: P.airBrake,
      slowed: P.speed,
    }
    keys.s = false
    return info
  })
  console.log(mode, run)
  assert(run.cruise === 1 && run.onset > 28 && run.onset < 30 && run.v >= 46)
  assert(
    run.angle < -0.05 && run.hinge < -0.84 && run.detent === 2 && run.brake === 1 && run.slowed < run.v - 5,
  )
  await shot('braking')
  await until(() => playa.state.P.airBrake === 0)
  await shot('speed')
  console.log(
    mode,
    'Pop-up lights, shared bonnet motion, rain, canopy, garage preview, 100 mph comparison and active air brake passed',
  )
  assert.equal(await page.evaluate(() => window.lostContext), false)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
