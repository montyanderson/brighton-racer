import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
const [base = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
await mkdir('checks/gameplay', { recursive: true })
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
try {
  const page = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 }
      : { viewport: { width: 1280, height: 720 } },
  )
  const errors = []
  page.on('pageerror', (e) => console.error(e.stack.slice(0, 420)) || errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') {
      if (errors.length < 3) console.error(m.text().slice(0, 720))
      errors.push(m.text().slice(0, 180))
    }
  })
  const prefix = 'checks/gameplay/' + mode + '-'
  const settle = async () =>
    page.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
      timeout: 38000,
    })
  await page.goto(base + '?start=james' + (mode === 'safe' ? '&safe=1' : ''))
  await settle()
  const save = async (id) => {
    await page.evaluate(async () => {
      document.querySelector('#announce').style.opacity = 0
      for (let i = 0; i < 12; i++) await new Promise(requestAnimationFrame)
    })
    await page.screenshot({ path: prefix + id + '.jpg', quality: 94 })
    console.log(
      id,
      await page.evaluate(() => {
        const { renderer, scene } = playa
        return [scene.fog.color.getHexString(), renderer.info.memory.textures, renderer.info.render.triangles]
      }),
    )
    assert.equal(await page.evaluate(() => playa.renderer.getContext().isContextLost()), false)
    assert.deepEqual(errors, [])
  }
  const look = async (key, x, z, X, Z, tilt = 0.018) => {
    await page.evaluate(
      ([x, z, X, Z, tilt]) => {
        const { state } = playa
        state.visitGarden(['View', x, z, Math.atan2(X - x, z - Z)])
        state.P.eye = true
        state.P.tilt = tilt
      },
      [x, z, X, Z, tilt],
    )
    await save(key)
  }
  const lighting = page.getByLabel('Time of day')
  const change = async (name) => {
    await page.keyboard.press('n')
    assert.equal(await lighting.inputValue(), name)
    await page.waitForTimeout(1080)
  }
  await save('day')
  await change('sunset')
  await save('gold')
  await change('night')
  await save('dark')
  await page.keyboard.press('t')
  await save('wet-night')
  await page.keyboard.press('t')
  await look('town-night', -506, 304, -573, 275, -0.061)
  await look('north-laine-night', -296.48, 189.29, -302.45, 182.02, -0.069)
  await look('pier-night', -103.6, 1177, -115, 1241, -0.095)
  await look('hove-night', -3760.75, -459.7, -3810, -471, -0.064)
  await look('sea-night', -518, 733, -362, 833, 0.078)
  await page.keyboard.press('m')
  await page.locator('#modes').getByText('Controls', { exact: true }).click()
  await lighting.selectOption('sunset')
  await save('time-controls')
  await page.keyboard.press('m')
  await page.waitForTimeout(1175)
  await look('sea-gold', -1084, 609, -1289, 680, -0.071)
  await look('town-gold', -506, 304, -573, 275, -0.076)
  await page.reload()
  await settle()
  assert.equal(await lighting.inputValue(), 'sunset')
  for (const key of ['night', 'dawn', 'day', 'sunset', 'night', 'dawn', 'day']) await change(key)
  await save('day-return')
} finally {
  await browser.close()
}
