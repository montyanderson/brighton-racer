// Fast travel can interrupt an approach. Check the Open Market and every
// pier ride through the real controls while the other districts unload.
import assert from 'node:assert/strict'
import { chromium, devices, webkit } from 'playwright'
import { fairStops } from '../src/pierPlan.js'
import { muteTestPage } from './quiet.mjs'

const [base = 'http://127.0.0.1:5173/', ...profiles] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
for (const mode of profiles.length ? profiles : ['desktop', 'phone', 'safe']) {
  const mobile = mode !== 'desktop'
  const browser = mobile
    ? await webkit.launch()
    : await chromium.launch({
        executablePath: process.env.CHROMIUM_PATH,
        args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
      })
  try {
    const page = await browser.newPage(
      mobile
        ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 } }
        : { viewport: { width: 1220, height: 720 } },
    )
    await page.addInitScript(muteTestPage)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    await page.goto(base + '?start=james-run' + (mode === 'safe' ? '&safe=1' : ''))
    await page.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
      timeout: 45000,
    })
    assert(await page.evaluate(() => window.testAudioMuted))
    const market = async () => page.evaluate(async () => {
      const { scene, state, localWalls, renderer } = window.playa
      await new Promise(requestAnimationFrame)
      const root = scene.getObjectByName('Brighton Open Market')
      let parts = 0
      root.traverse((m) => {
        if (m.isInstancedMesh) parts += m.count
      })
      return {
        parts, visible: root.visible, inside: state.inMarket, walls: localWalls(state.focus).length,
        lost: renderer.getContext().isContextLost(),
      }
    })
    const wait = async (count = 4) =>
      page.evaluate(async (n) => {
        const start = window.playa.state.time
        for (let i = 0; i < n || window.playa.state.time === start; i++) {
          if (i > 60) throw Error('Venue simulation stopped')
          await new Promise(requestAnimationFrame)
        }
      }, count)
    assert.equal((await market()).parts, 0)
    await page.evaluate(() => {
      const { state } = window.playa
      state.travel(0)
      state.visitMarket(3)
    })
    await wait(9)
    const first = await market()
    assert(first.visible && first.inside && first.parts > 5000 && first.walls > 0 && !first.lost, JSON.stringify(first))
    assert.deepEqual(errors, [])
    for (const stop of fairStops) {
      await page.evaluate((stop) => window.playa.state.coast(stop), stop)
      await wait()
      await page.keyboard.press('e')
      await wait()
      const visit = await page.evaluate(() => window.playa.state.ride?.name)
      assert.equal(visit, stop[1], stop[0] + ' boarding')
      await page.keyboard.press('c')
      await wait()
      assert(await page.evaluate(() => window.playa.camera.matrixWorld.elements.every(Number.isFinite)))
      await page.keyboard.press('e')
      await wait()
      assert(await page.evaluate(() => !window.playa.state.ride))
      assert.deepEqual(errors, [])
    }
    assert.equal((await market()).visible, false)
    await page.evaluate(() => window.playa.state.visitMarket(3))
    await wait(9)
    const again = await market()
    assert.deepEqual(again, first)
    assert.deepEqual(errors, [])
    console.log(mode, first.parts, 'market placements,', fairStops.length, 'rides and return visit passed')
  } finally {
    await browser.close()
  }
}
