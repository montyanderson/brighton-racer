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
      ? {
          ...devices['iPhone 13'],
          viewport: mode === 'portrait' ? { width: 390, height: 844 } : { width: 844, height: 390 },
          deviceScaleFactor: 1,
        }
      : { viewport: { width: 1376, height: 774 } },
  )
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') console.log('error', m.text().slice(0, 141))
  })
  const pic = async (name) =>
    p.screenshot({ path: 'checks/gameplay/' + mode + '-carball-' + name + '.jpg', quality: 91 })
  const touch = (code) => p.locator('#touch [data-key="' + code + '"]')
  const key = (code) => (phone ? touch(code).tap() : p.keyboard.press(code))
  const waitFor = (fn) => p.waitForFunction(fn, null, { timeout: 18000 })
  await p.goto(base + '?start=carball' + (phone ? '&safe=1' : ''))
  await waitFor(
    () => window.playa?.state.ride?.game?.phase === 'ready' && document.querySelector('#startup').hidden,
  )
  await p.waitForTimeout(820)
  await pic('ready')
  await p.keyboard.down('Shift')
  await p.keyboard.down('w')
  await waitFor(() => playa.state.ride.game.phase === 'play')
  await p.waitForTimeout(565)
  await pic('run')
  await waitFor(() => playa.state.ride.game.hits > 0)
  await p.keyboard.up('Shift')
  await p.keyboard.up('w')
  await pic('kick')
  await waitFor(() => playa.state.ride.game.phase === 'goal')
  console.log(
    mode,
    await p.evaluate(() => [
      playa.state.ride.game.score,
      playa.state.ride.game.best,
      playa.renderer.info.render.calls,
    ]),
  )
  assert.equal(await p.evaluate(() => playa.state.ride.game.scored), 1)
  await p.waitForTimeout(360)
  await pic('goal')
  await key('KeyC')
  await p.waitForTimeout(246)
  await pic('chase')
  await key('KeyC')
  await waitFor(() => playa.state.ride.game.phase === 'play')
  await key('Space')
  await waitFor(() => playa.state.ride.game.home.y > 0.1)
  await pic('tactical')
  await key('KeyR')
  await waitFor(() => playa.state.ride?.game.phase === 'ready')
  await key('KeyC')
  // Exercise the full-time screen and cup continuation from a one-goal lead.
  await p.evaluate(() => {
    const m = playa.state.ride.game
    m.score[0] = 1
    m.clock = 0.25
  })
  await key('KeyW')
  await waitFor(() => playa.state.ride.game.phase === 'done')
  await pic('result')
  assert.equal(
    await p
      .locator('.cbEnd button')
      .last()
      .innerText()
      .then((s) => s.toLowerCase()),
    'semi-final',
  )
  await p.locator('.cbEnd button').last().click()
  await waitFor(() => playa.state.ride.game.level === 1)
  await key('KeyE')
  await waitFor(() => !playa.state.ride)
  assert.equal(await p.locator('#carball').count(), 0)
  assert.equal(await touch('Space').textContent(), 'DRIFT')
  await p.waitForTimeout(788)
  await pic('out')
  assert.equal(await p.evaluate(() => playa.state.P.walk), false)
  await key('KeyE')
  await waitFor(() => playa.state.ride?.carball)
  assert.equal(await p.evaluate(() => playa.state.ride.game.level), 1)
  await p.keyboard.press('Escape')
  await waitFor(() => !playa.state.ride)
  await p.keyboard.down('w')
  await p.waitForTimeout(3100)
  await p.keyboard.up('w')
  const pos = await p.evaluate(() => [playa.state.P.x, playa.state.P.z, playa.state.P.damage])
  console.log('Through the gate', pos)
  await pic('free')
  assert(pos[1] > 1697)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
