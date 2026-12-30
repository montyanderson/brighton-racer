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
    p.screenshot({ path: 'checks/gameplay/' + mode + '-saddle-' + name + '.jpg', quality: 91 })
  await p.goto(base + '?start=brush-run' + (phone ? '&safe=1' : ''))
  await p.waitForFunction(
    () => window.playa?.state.ride?.riding && document.querySelector('#startup').hidden,
    null,
    { timeout: 36000 },
  )
  const shot = async (name, delay = 476) => {
    await p.waitForTimeout(delay)
    await pic(name)
    const state = await p.evaluate(() => {
      const { state, renderer } = playa,
        r = state.ride?.riding
      return [
        r?.stage,
        r?.p.style,
        Math.round(r?.p.speed),
        Math.round(r?.p.s),
        renderer.info.render.calls,
        renderer.info.render.triangles,
      ]
    })
    console.log(name, state.join(' '))
  }
  const key = async (code) =>
    phone
      ? await p.locator('#touch [data-key=Key' + code.toUpperCase() + ']').tap()
      : await p.keyboard.press(code)
  await shot('stalls', 665)
  await key('f')
  assert.equal(await p.evaluate(() => playa.state.ride.riding.p.style), 1)
  await p.keyboard.down('w')
  await shot('gates', 318)
  await shot('field', 2300)
  await key('c')
  await shot('ears')
  await key('c')
  await shot('side')
  await key('c')
  await p.waitForFunction(() => playa.state.ride.riding.p.s > -1090)
  await shot('approach', 30)
  await p.waitForFunction(() => playa.state.ride.riding.p.s > -1060)
  if (phone) await p.locator('#touch [data-key=Space]').tap()
  else await p.keyboard.press('Space')
  await shot('jump', 281)
  await p.waitForFunction(() => playa.state.ride.riding.p.next === 1)
  assert.equal(await p.evaluate(() => playa.state.ride.riding.p.cleared), 1)
  await p.keyboard.up('w')
  const simulate = async (stop) =>
    p.evaluate((stop) => {
      const { ride } = playa.state,
        { riding: r } = ride
      const p = r.p
      for (let i = 0; i < 2000 && p.s < stop; i++) {
        const gap = r.plan.hurdles[p.next] - p.s
        if (gap < 8.5 && gap > 0) ride.input('Space')
        ride.step({ w: true, boost: p.s > -(183 + r.plan.length * 0.054) }, 0.105)
      }
      return [p.cleared, r.rank, r.stage, p.finish]
    }, stop)
  assert.equal((await simulate(-129))[0], 5)
  await key('c')
  await key('c')
  await p.keyboard.down('Shift')
  await p.waitForFunction(() => playa.state.ride.riding.p.s >= -113)
  await p.keyboard.press('Space')
  await shot('last', 360)
  await p.waitForFunction(() => playa.state.ride.riding.p.s >= -55)
  await shot('run-in', 36)
  await p.waitForFunction(() => playa.state.ride.riding.stage === 'finished')
  await p.keyboard.up('Shift')
  await shot('result', 2042)
  assert.deepEqual(
    await p.evaluate(() => {
      const r = playa.state.ride.riding
      return [r.p.cleared, r.rank, !!r.record?.first]
    }),
    [6, 1, true],
  )
  await key('r')
  await p.waitForFunction(() => playa.state.ride.riding.stage === 'ready')
  await key('e')
  assert.equal(await p.locator('#turfClock').count(), 0)
  await p.keyboard.press('m')
  const hit = async (e) => (phone ? e.tap() : e.click())
  await hit(p.locator('#modes').getByText('Play', { exact: true }))
  await hit(p.locator('#activityTypes').getByText('Turf', { exact: true }))
  assert.equal(await p.locator('.eventRow:visible').count(), 5)
  await shot('card')
  await hit(p.locator('#directory strong').getByText('Ride out', { exact: true }))
  await p.waitForFunction(() => playa.state.ride?.riding?.plan.id === 'ride')
  await shot('hack')
  await key('e')
  await p.waitForTimeout(250)
  await key('e')
  await p.waitForFunction(() => playa.state.ride?.riding?.plan.id === 'ride')
  await p.keyboard.down('Shift')
  await shot('gallop', 3108)
  await p.keyboard.up('Shift')
  assert.ok(await p.evaluate(() => playa.state.ride.riding.p.s > 12))
  await key('e')
  for (const index of [1, 2, 3]) {
    await p.evaluate(async (index) => {
      const { meetings } = await import('/src/horsePlan.js')
      playa.state.startRide(meetings[index])
    }, index)
    const result = await simulate(0.01)
    console.log(index, result)
    assert.deepEqual(result.slice(1, 3), [1, 'finished'])
    await key('e')
  }
  assert.equal(await p.locator('#turfClock').count(), 0)
  assert.equal(await p.locator('#touch [data-key=Space]').textContent(), 'DRIFT')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
