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
  await p.goto(url + '?start=bowling' + (phone ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 51000,
  })
  await p.waitForTimeout(550)
  const snap = async (n) =>
    p.screenshot({ path: 'checks/gameplay/' + mode + '-lane-' + n + '.jpg', quality: 91 })
  const help = (word) =>
    p.waitForFunction((s) => document.querySelector('#help').textContent.includes(s), word, { timeout: 5600 })
  const key = async (code) =>
    phone ? p.locator('#touch [data-key=Key' + code.toUpperCase() + ']').tap() : p.keyboard.press(code)
  const entrance = await p.evaluate(async () => {
    const { parkPoint, parkLocal, angle } = await import('/src/deckPlan.js')
    const { driver, state, frame } = playa
    state.visitGarden(['Marina', ...parkPoint(100.75, 81.63), Math.PI + angle])
    const { P, keys } = state
    let reached = 0
    const o = driver.g.position
    keys.w = true
    keys.boost = true
    for (const [u, v] of [
      [100.75, 92],
      [102.44, 98.2],
      [102.44, 106.6],
      [101.442, 110.56],
    ]) {
      const [x, z] = parkPoint(u, v)
      for (let i = 0; i < 460; i++) {
        const dx = x - o.x,
          dz = z - o.z
        if (Math.hypot(dx, dz) < 0.12) {
          reached++
          break
        }
        P.look = Math.atan2(dx, -dz) - P.cam
        frame(0.01)
      }
    }
    P.eye = true
    P.look = angle + Math.PI - P.cam
    P.tilt = 0.093
    keys.w = keys.boost = false
    return { reached, at: parkLocal(o.x, o.z), height: o.y, walk: P.walk }
  })
  console.log('On foot from the plaza', entrance)
  assert.ok(entrance.walk && entrance.reached === 4)
  await help('Lane 13')
  await key('e')
  const turn = (phase) => p.waitForSelector('#bowl[data-turn=' + phase + ']', { timeout: 6500 })
  await turn('aim')
  await p.waitForTimeout(580)
  await snap('aim')
  assert.ok(await p.evaluate(() => playa.camera.layers.mask === 64 && playa.renderer.info.render.calls < 130))
  const overlap = await p.evaluate(() => {
    const frame = document.querySelector('#frames').getBoundingClientRect()
    const throwBox = document.querySelector('#delivery').getBoundingClientRect()
    return (
      frame.bottom > innerHeight * 0.38 ||
      throwBox.top < innerHeight * 0.59 ||
      throwBox.right > innerWidth + 1
    )
  })
  assert.equal(overlap, false)
  // Enter using touch on phones. Then test a real hold, release and sweep.
  if (phone) {
    const r = await p.locator('[data-action=throw]').boundingBox()
    await p.mouse.move(r.x + r.width * 0.5, r.y + r.height * 0.5)
    await p.mouse.down()
  } else await p.keyboard.down('Space')
  await p.waitForTimeout(548)
  if (phone) await p.mouse.up()
  else await p.keyboard.up('Space')
  await turn('roll')
  await p.waitForTimeout(1480)
  await snap('roll')
  await p.waitForSelector('#pinResult:not([hidden])', { timeout: 8500 })
  await snap('score')
  await turn('aim')
  const game = await p.evaluate(() => {
    const lane = playa.state.ride
    const board = document.querySelector('#bowl')
    const slider = board.querySelector('input')
    const read = () => board.dataset.turn
    let shots = 1
    for (; shots < 21 && read() !== 'done'; shots++) {
      slider.value = String(shots % 2 === 1 ? -149 : 51)
      slider.dispatchEvent(new Event('input'))
      lane.step({}, 1 / 60)
      for (let i = 0; i < 42; i++) lane.step({ w: true }, 1 / 60)
      lane.step({}, 1 / 60)
      if (read() !== 'roll') throw Error('Throw did not launch')
      for (let i = 0; i < 230 && read() !== 'aim' && read() !== 'done'; i++) lane.step({}, 0.04)
    }
    return {
      end: read(),
      shots,
      score: Number(document.querySelector('#frames>div:last-child b').textContent),
      best: Number(localStorage.getItem('brighton.tenpin.best')),
    }
  })
  console.log(mode, 'Final frame', game)
  assert.ok(game.end === 'done' && game.score > 0 && game.score === game.best)
  await snap('result')
  await p.locator('[data-action=throw]').click()
  await turn('aim')
  await p.locator('[data-action=leave]').click()
  await help('Lane 13')
  await p.waitForSelector('#bowl', { state: 'detached' })
  assert.equal(await p.evaluate(() => playa.camera.layers.mask), 1)
  await key('e')
  await turn('aim')
  await p.evaluate(() => playa.state.coast(['trial', 'Street', 87, 584, 0.12]))
  await p.waitForFunction(() => playa.camera.layers.mask === 1 && !playa.state.ride && !playa.state.P.walk)
  assert.equal(await p.locator('#bowl').count(), 0)
  assert.deepEqual(errors, [])
  console.log('Left the lane, replayed and returned to street driving.')
} finally {
  await browser.close()
}
