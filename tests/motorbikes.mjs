// Exercise the real menu, suspension, stunt records and both camera paths.
import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { bikeStarts } from '../src/balance.js'
import { models } from '../worker/vehicles.mjs'
import { mkdir } from 'node:fs/promises'
const [base = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
await mkdir('checks/gameplay', { recursive: true })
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
      : { viewport: { width: 1216, height: 684 } },
  )
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 168))
  })
  const load = () =>
    p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
      timeout: 49000,
    })
  const press = async (key) => {
    await p.keyboard.press(key)
    await p.waitForTimeout(266)
  }
  const shot = async (name) =>
    p.screenshot({ path: 'checks/gameplay/' + mode + '-bikes-' + name + '.jpg', quality: 93 })
  await p.goto(base + '?start=bike' + (phone ? '&safe=1' : ''))
  await load()
  let best = 0
  for (const [id, name, x, z, a, , type] of bikeStarts) {
    if (id !== 'bike') {
      await press('m')
      await p.locator('#modes').getByText('Play', { exact: true }).click()
      await p.locator('#activityTypes').getByText('Drives', { exact: true }).click()
      await p.locator('#directory strong').getByText(name, { exact: true }).click()
    }
    await p.waitForTimeout(630)
    await shot(type)
    const seat = await p.evaluate(() => {
      const {
        car,
        state: { P },
      } = playa
      return [
        car.root.userData.type,
        car.wheels.length,
        !!car.root.getObjectByName('Seated driver'),
        P.x,
        P.z,
        P.angle,
      ]
    })
    console.log(mode, id, seat)
    assert.deepEqual(seat.slice(0, 3), [type, 2, true])
    assert.ok(Math.hypot(seat[3] - x, seat[4] - z) < 1.49 && Math.abs(seat[5] - a) < 0.01)
    await press('f')
    assert.ok(await p.evaluate(() => playa.state.P.walk && !playa.car.root.getObjectByName('Seated driver')))
    await press('f')
    assert.ok(await p.evaluate(() => !playa.state.P.walk && !playa.state.P.heat))
    await press('c')
    await press('c')
    assert.ok(await p.evaluate(() => !!playa.car.root.getObjectByName('Clocks')))
    await shot(type + '-cockpit')
    await press('c')
    const action = await p.evaluate(() => {
      const {
        frame,
        state: { keys, P },
        cameraUpdate,
        car,
      } = playa
      keys.w = keys.boost = true
      for (let j = 0; j < 103; j++) frame(0.01)
      cameraUpdate(0.01)
      return [
        P.tip,
        P.stunt,
        P.heat,
        P.damage,
        car.root.rotation.x - P.pitch,
        car.root.position.y - P.y,
        !!car.root.getObjectByName('Clocks'),
      ]
    })
    await shot(type + '-boost')
    console.log('Wheelie', action)
    assert.ok(action[0] > models[type].rise * 0.68 && action[1] > 1)
    assert.deepEqual(action.slice(2, 4), [0, 0])
    assert.ok(Math.abs(action[0] - action[4]) < 0.0001 && action[5] > 0.12 && !action[6])
    const done = await p.evaluate(() => {
      const { state, frame } = playa
      const { keys, P } = state
      keys.w = keys.boost = false
      for (let j = 0; j < 44; j++) frame(0.01)
      const score = state.wheelie
      keys.d = keys.w = true
      for (let j = 0; j < 26; j++) frame(0.01)
      keys.w = keys.d = false
      return [P.balance, score?.m || 0, +localStorage.getItem('brighton.wheelie.v1'), P.heat, P.damage]
    })
    console.log('Lean and record', done)
    assert.ok(done[0] < -0.108 && done[1] >= 4 && done[2] >= best && done[2] > 0)
    best = done[2]
    await shot(type + '-lean')
    await press('r')
    assert.ok(await p.evaluate(() => !playa.state.P.tip && !playa.state.P.stunt && !playa.state.P.heat))
  }
  await p.reload()
  await load()
  assert.equal(await p.evaluate(() => Number(localStorage.getItem('brighton.wheelie.v1'))), best)
  assert.ok(
    await p.evaluate(
      () =>
        !playa.renderer.getContext().isContextLost() && !localStorage.getItem('brighton.garage.vehicle.v1'),
    ),
  )
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
