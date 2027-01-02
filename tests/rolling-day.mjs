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
await mkdir('checks/sky', { recursive: true })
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
    page.screenshot({ path: 'checks/sky/' + mode + '-' + name + '.jpg', quality: 91, type: 'jpeg' })
  const until = (fn) => page.waitForFunction(fn, null, { timeout: 42000 })
  const open = async (query) => {
    await page.goto(base + '?start=' + query + (mode === 'safe' ? '&safe=1' : ''), {
      waitUntil: 'domcontentloaded',
    })
    await until(() => window.playa && document.getElementById('startup').hidden)
    assert(await page.evaluate(() => window.testAudioMuted))
  }

  const click = async (locator) => (phone ? locator.tap() : locator.click())
  const choice = page.locator('select[aria-label="Time of day"]')
  await open('dawn')
  assert.equal(await choice.inputValue(), 'dawn')
  await page.waitForTimeout(1600)
  assert(
    await page.evaluate(() => {
      const { P, focus } = playa.state
      return P.walk && P.eye && Math.hypot(focus.x + 192, focus.z - 811) < 1
    }),
  )
  await shot('palace')
  await page.keyboard.press('m')
  await click(page.locator('#modes').getByText('Controls', { exact: true }))
  await choice.selectOption('cycle')
  await page.keyboard.press('m')
  await until(() => !document.getElementById('solarClock').hidden)
  await page.waitForTimeout(1290)
  assert.equal(await page.evaluate(() => localStorage.getItem('brighton.sky')), 'cycle')
  await open('james&car=fenn')
  assert.equal(await choice.inputValue(), 'cycle')
  const time = page.locator('#solarClock')
  const sky = () =>
    page.evaluate(() => {
      const dome = playa.scene.children.find((x) => x.isMesh && x.material?.uniforms?.sidereal)
      const stars = playa.scene.children.find((x) => x.isPoints && x.material?.uniforms?.sidereal)
      const light = dome.material.uniforms
      const p = light.solar.value
      return {
        stars: stars.visible,
        count: stars.geometry.drawRange.count,
        night: light.night.value,
        dawn: light.dawn.value,
        lamps: light.lamps.value,
        cover: light.sunlight.value,
        wind: light.wind.value.x,
        mapped: light.mapped.value,
        ray: [p.x, p.y, p.z],
        lost: playa.renderer.getContext().isContextLost(),
      }
    })
  const at = async (hour, minute) => {
    const minutes = hour * 60 + minute
    await page.evaluate((t) => {
      const now = Math.floor(Date.now() / 2160000) * 2160000 + t * 1500 + 50
      Date.now = () => now
    }, minutes)
    const clock = [hour, minute].map((x) => String(x).padStart(2, '0')).join(':')
    await page.waitForFunction((v) => document.getElementById('solarClock').textContent === v, clock, {
      timeout: 5200,
    })
    await page.waitForTimeout(300)
    const view = await sky()
    assert(view.mapped && !view.lost && view.ray[1] > 0)
    assert(Math.abs(Math.hypot(...view.ray) - 1) < 1e-6)
    return view
  }
  await until(() => playa.scene.children.some((x) => x.material?.uniforms?.mapped?.value))
  const midnight = await at(0, 0)
  assert(midnight.stars && midnight.night === 1 && midnight.lamps === 1 && midnight.count === 1600)
  const rise = await at(5, 57)
  assert(rise.dawn > 0.97 && rise.ray[0] > 0.86)
  await shot('clock')
  const noon = await at(12, 0)
  assert(!noon.stars && noon.night === 0 && noon.lamps === 0)
  assert(Math.abs(noon.ray[0]) < 0.001 && noon.ray[2] > 0.6)
  const west = await at(17, 46)
  assert(west.ray[0] < -0.86 && west.dawn === 0)
  await at(19, 54)
  await page.keyboard.press('t')
  await page.waitForTimeout(380)
  assert(!(await sky()).stars)
  await page.keyboard.press('t')
  await page.waitForTimeout(380)
  assert((await sky()).stars)
  await at(23, 59)
  const next = await at(0, 0)
  assert.deepEqual(next, midnight)
  await at(21, 36)
  const box = await time.boundingBox(),
    mini = await page.locator('#mini').boundingBox()
  assert(box.x > mini.x && box.x + box.width < mini.x + mini.width && box.y >= mini.y)
  await click(page.locator('#openPhoto'))
  await page.waitForSelector('#finder[open]')
  const press = page.locator('[data-shot=time]')
  assert.equal(await press.getAttribute('data-hour'), 'cycle')
  await click(press)
  await page.waitForTimeout(521)
  assert.equal(await press.getAttribute('data-hour'), 'day')
  await page.keyboard.press('Escape')
  await until(() => !playa.state.photo)
  await page.waitForTimeout(328)
  assert.equal(await choice.inputValue(), 'cycle')
  assert.equal(await time.textContent(), '21:36')
  for (const value of ['day', 'sunset', 'night', 'dawn', 'day']) {
    await page.keyboard.press('n')
    assert.equal(await choice.inputValue(), value)
    await page.waitForTimeout(811)
  }
  assert(await time.isHidden())
  await page.keyboard.press('m')
  await click(page.locator('#modes').getByText('Play', { exact: true }))
  await click(page.locator('#activityTypes').getByText('Drives', { exact: true }))
  await click(page.locator('#directory strong').getByText('First light', { exact: true }).last())
  await until(() => playa.state.P.walk && !playa.state.paused)
  assert.equal(await choice.inputValue(), 'dawn')
  await page.waitForTimeout(1051)
  assert((await sky()).dawn > 0.98)
  console.log(mode, 'Both dawn arrivals, solar time, live lamps, rain, clock, photo and keyboard passed')
  assert.equal(await page.evaluate(() => window.lostContext), false)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
