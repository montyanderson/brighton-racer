import assert from 'node:assert/strict'
import { chromium, webkit, devices } from 'playwright'
import { muteTestPage } from './quiet.mjs'
const [base = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
const errors = []
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
try {
  const page = await browser.newPage(
    phone
      ? {
          ...devices['iPhone 13'],
          viewport: mode === 'portrait' ? { width: 390, height: 844 } : { width: 844, height: 390 },
          deviceScaleFactor: 1,
        }
      : { viewport: { width: 1200, height: 680 } },
  )
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.addInitScript(muteTestPage)
  await page.goto(base + '?start=beach-hoops' + (phone ? '&safe=1' : ''))
  await page.waitForFunction(() => window.playa && document.getElementById('startup').hidden, null, {
    timeout: 40000,
  })

  const board = page.locator('.hoopsBoard')
  await board.waitFor({ state: 'visible' })
  const button = page.locator('[data-action="throw"]')
  const hook = page.locator('[data-action="hook"]')
  const layout = await page.evaluate(() => {
    const rect = (sel) => document.querySelector(sel).getBoundingClientRect()
    return {
      muted: window.testAudioMuted,
      visible: playa.driver.g.visible,
      marker: !!playa.scene.getObjectByName('Beach shootaround'),
      stage: playa.state.ride.round.phase,
      pos: rect('.hoopsCard').top,
      inside: [...document.querySelectorAll('#bowl button,#aim input,.hoopsCard,#delivery')].every((n) => {
        const r = n.getBoundingClientRect()
        return r.x >= 0 && r.y >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && r.width > 15
      }),
    }
  })
  console.log(mode, layout)
  assert.ok(layout.muted && layout.marker && layout.visible && layout.inside)
  assert.equal(layout.stage, 'ready')
  if (phone) await hook.tap()
  else await page.keyboard.press('c')
  await page.waitForFunction(() => playa.state.ride.round.bank)
  const pos = await button.boundingBox()
  if (phone) {
    await page.mouse.move(pos.x + pos.width / 2, pos.y + pos.height / 2)
    await page.mouse.down()
  } else await page.keyboard.down('Space')
  await page.waitForFunction(() => playa.state.ride.round.power > 0.284)
  if (phone) await page.mouse.up()
  else await page.keyboard.up('Space')
  await page.waitForFunction(() => playa.state.ride.round.phase === 'air')
  if (!phone) await page.keyboard.press('r')
  else await page.waitForFunction(() => playa.state.ride.round.index === 1)
  const match = await page.evaluate(() => {
    const { state, driver } = playa
    const game = state.ride
    game.key('KeyR')
    game.step({}, 1 / 60)
    const m = game.round
    let y = Infinity
    for (let j = 0; j < 10; j++) {
      if (j % 2) game.key('KeyC')
      const slider = document.querySelector('.hoopsBoard input')
      slider.value = String(-Math.round(100 * m.windShift))
      slider.dispatchEvent(new Event('input'))
      const time = m.target * 1.36,
        n = Math.ceil(time * 60)
      for (let i = 0; i < n; i++) game.step({ brake: true }, time / n)
      game.step({}, 1 / 60)
      let k = 0
      while (k++ < 240 && m.index === j && m.phase !== 'over') {
        game.step({}, 1 / 60)
        y = Math.min(y, driver.g.position.y)
      }
      if (!m.record[j]) throw Error('Miss on rack ' + j)
    }
    return { phase: m.phase, score: m.score, swish: m.swishes, banks: m.banks, y }
  })
  console.log(mode, match)
  assert.ok(
    match.score === 26 && match.swish === 5 && match.banks === 5 && match.phase === 'over' && match.y < -3.5,
  )
  if (phone) await button.tap()
  else await page.keyboard.press('Enter')
  await page.waitForFunction(
    () => playa.state.ride.round.phase === 'ready' && playa.state.ride.round.score === 0,
  )
  if (phone) await page.locator('#bowl [data-action=leave]').tap()
  else await page.keyboard.press('e')
  await board.waitFor({ state: 'detached' })
  assert.ok(
    await page.evaluate(
      () => playa.state.P.walk && !playa.state.ride && !playa.scene.getObjectByName('Beach shootaround'),
    ),
  )
  await page.keyboard.press('e')
  await board.waitFor({ state: 'visible' })
  await page.reload()
  await page.waitForFunction(() => window.playa && document.getElementById('startup').hidden, null, {
    timeout: 40000,
  })
  await board.waitFor({ state: 'visible' })
  assert.equal(await board.locator('.hoopsBest b').innerText(), '26')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
