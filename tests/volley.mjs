import { chromium, devices, webkit } from 'playwright'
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
const errors = []
try {
  const p = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }
      : { viewport: { width: 1376, height: 774 } },
  )
  p.on('pageerror', (e) => {
    console.error(e.message)
    errors.push(e.message)
  })
  const pic = async (id) => {
    await p.waitForTimeout(421)
    await p.screenshot({ path: 'checks/gameplay/' + mode + '-sand-' + id + '.jpg', quality: 90 })
  }
  for (const id of ['volley', 'hove-volley']) {
    await p.goto(base + '?start=' + id + (phone ? '&safe=1' : ''))
    await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
      timeout: 32000,
    })
    await pic(id)
    assert.equal(await p.locator('#volley').count(), 1)
    if (phone)
      console.log(
        'viewport',
        await p.evaluate(() => [
          innerWidth,
          innerHeight,
          visualViewport.width,
          outerWidth,
          playa.camera?.aspect,
          document.body.className,
        ]),
      )
    const rect = await p.locator('[data-volley=aim]').boundingBox()
    const u = rect.x + rect.width * 0.111,
      v = rect.y + rect.height * 0.099
    if (phone) await p.locator('[data-volley=aim]').tap({ position: { x: 6, y: 6 } })
    else await p.mouse.click(u, v)
    const snap = () =>
      p.evaluate(() => {
        const {
            state: { P, ride, focus },
            renderer,
          } = playa,
          m = ride?.match
        return [
          P.walk,
          P.eye,
          !!ride?.volley,
          m?.aimX,
          m?.aimZ,
          m?.phase,
          renderer.info.render.triangles,
          renderer.info.render.calls,
          focus.x,
          focus.z,
        ]
      })
    const first = await snap()
    console.log(id, first.join(' '))
    assert.deepEqual(first.slice(0, 3), [true, true, true])
    assert.ok(first[3] < -3.028 && first[4] < -7.362)
    if (phone) await p.locator('[data-volley=hit]').tap()
    else await p.keyboard.press('Space')
    await pic(id + '-action')
    assert.notEqual((await snap())[5], 'serve')
    const result = await p.evaluate(() => {
      const { ride } = playa.state,
        m = ride.match
      let steps = 0
      for (; steps < 6000 && m.phase !== 'over'; steps++) {
        const k = m.phase === 'serve' || (m.phase === 'set' && m.attacking === 1 && m.duration - m.t < 0.175)
        if (k) ride.input('Space')
        ride.step({ brake: k }, 1 / 30)
      }
      return { win: m.win, score: m.score, time: m.gameTime, rally: m.best }
    })
    console.log('result', result)
    await pic(id + '-result')
    assert.equal(result.win, 1)
    if (phone) await p.locator('[data-volley=hit]').tap()
    else await p.keyboard.press('Enter')
    await p.waitForTimeout(560)
    assert.equal((await snap())[5], 'serve')
    if (phone) await p.locator('[data-volley=exit]').tap()
    else await p.keyboard.press('KeyE')
    await pic(id + '-leave')
    assert.equal(await p.locator('#volley').count(), 0)
    assert.equal((await snap())[2], false)
    await p.keyboard.press('KeyE')
    assert.equal(await p.locator('#volley').count(), 1)
    await p.keyboard.press('Escape')
    assert.equal(await p.locator('#volley').count(), 0)
    if (phone && id === 'volley') await p.setViewportSize({ width: 844, height: 390 })
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
