import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit, devices } from 'playwright'
const [url = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(url).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
try {
  const p = await browser.newPage(
    phone
      ? {
          ...devices['iPhone 13'],
          viewport: mode === 'portrait' ? { width: 390, height: 844 } : { width: 844, height: 390 },
          deviceScaleFactor: 1,
        }
      : { viewport: { width: 1390, height: 769 } },
  )
  const errors = []
  await mkdir('checks/gameplay', { recursive: true })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error' || m.text().includes('NaN')) errors.push(m.text().slice(0, 190))
  })
  await p.goto(url + '?start=crazy-golf' + (phone ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 51000,
  })
  await p.waitForTimeout(550)
  const snap = async (n) =>
    p.screenshot({ path: 'checks/gameplay/' + mode + '-golf-' + n + '.jpg', quality: 91 })
  const help = (word) =>
    p.waitForFunction((s) => document.querySelector('#help').textContent.includes(s), word, { timeout: 5600 })
  const key = async (code) =>
    phone ? p.locator('#touch [data-key=Key' + code.toUpperCase() + ']').tap() : p.keyboard.press(code)
  await help('Play crazy golf')
  await key('e')
  const turn = (phase) =>
    p.waitForFunction((n) => document.querySelector('#bowl')?.dataset.turn === n, phase, { timeout: 7400 })
  await turn('aim')
  await p.waitForTimeout(512)
  await snap('aim')
  const shoot = p.locator('[data-action=throw]')
  if (phone) {
    const r = await shoot.boundingBox()
    await p.mouse.move(r.x + r.width * 0.5, r.y + r.height * 0.5)
    await p.mouse.down()
  } else await p.keyboard.down('Space')
  await p.waitForTimeout(533)
  if (phone) await p.mouse.up()
  else await p.keyboard.up('Space')
  await turn('roll')
  await snap('roll')
  await turn('aim')
  const state = await p.evaluate(() => {
    const game = playa.state.ride,
      board = document.querySelector('#bowl')
    const slider = board.querySelector('input')
    const read = () => board.dataset.turn
    let shots = 1,
      swings = 0,
      rolls = 0
    while (read() !== 'done' && shots < 84) {
      const t = 1 / 60
      game.step({}, t)
      slider.value = String([0, 0, 0, 19, 0, -13, 0][shots % 7])
      slider.dispatchEvent(new Event('input'))
      const pace = [33, 19, 12, 31, 11, 32, 32][shots % 7]
      for (let n = 0; n < pace; n++) game.step({ w: true }, t)
      game.step({}, t)
      if (read() === 'roll') swings++
      for (let n = 0; n < 600 && read() !== 'aim' && read() !== 'done'; n++) {
        rolls++
        game.step({}, 1 / 48)
      }
      shots++
    }
    const cells = document.querySelector('#golfRound').children
    return {
      shots,
      swings,
      rolls,
      finished: read() === 'done',
      total: Number(cells[3].lastElementChild.textContent),
      hole: cells[0].lastElementChild.textContent,
      best: Number(localStorage.getItem('brighton.golf.v1')),
    }
  })
  console.log(mode, state)
  assert.ok(state.finished && state.swings === state.shots - 1)
  assert.equal(state.total, state.shots)
  assert.equal(state.best, state.total)
  assert.equal(state.hole, '12 / 12')
  await snap('finished')
  await shoot.click()
  await turn('aim')
  assert.equal(await p.locator('#golfRound>div:first-child b').textContent(), '1 / 12')
  await p.locator('#bowl [data-action=leave]').click()
  await help('Play crazy golf')
  await key('e')
  await turn('aim')
  await p.evaluate(() => playa.state.coast(['trial', 'Street', 87, 584, 0.12]))
  await p.waitForFunction(() => playa.camera.layers.mask === 1 && !playa.state.ride && !playa.state.P.walk)
  assert.equal(await p.locator('#bowl').count(), 0)
  assert.deepEqual(errors, [])
  console.log('A full round, replay, exit and freeplay passed.')
} finally {
  await browser.close()
}
