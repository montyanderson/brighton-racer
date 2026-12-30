import { chromium, devices, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { muteTestPage } from './quiet.mjs'

const [base = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
await mkdir('checks/gameplay', { recursive: true })
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
try {
  const p = await browser.newPage(
    phone
      ? {
          ...devices['iPhone 13'],
          viewport: { width: 390, height: 844 },
          deviceScaleFactor: 1,
        }
      : { viewport: { width: 1280, height: 720 } },
  )
  await p.addInitScript(muteTestPage)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 130))
  })
  await p.goto(base + '?start=seaplane' + (phone ? '&safe=1' : '&power=low'))
  await p.waitForFunction(
    () => window.playa?.state.ride?.flight?.p.plane && document.querySelector('#startup').hidden,
    null,
    { timeout: 35000 },
  )
  const press = (k) =>
    phone ? p.locator('#touch [data-key="Key' + k.toUpperCase() + '"]').tap() : p.keyboard.press(k)
  const shot = async (s) => {
    await p.waitForTimeout(310)
    assert.deepEqual(errors, [])
    await p.screenshot({ path: 'checks/gameplay/' + mode + '-seaplane-' + s + '.jpg', quality: 92 })
  }
  const validate = () =>
    p.evaluate(() => {
      const rect = (id) => document.querySelector(id).getBoundingClientRect()
      const ids = [
        '#brand',
        '#online',
        '.top',
        '#help',
        '#flight .fPlate',
        '#flight .fRead',
        '#location',
        '#mini',
      ]
      const clashes = []
      for (let i = 0; i < ids.length; i++) {
        if (!document.querySelector(ids[i])) continue
        const r = rect(ids[i])
        if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) clashes.push(ids[i])
        for (let j = i + 1; j < ids.length; j++) {
          if (!document.querySelector(ids[j])) continue
          const b = rect(ids[j])
          if (
            Math.min(r.right, b.right) - Math.max(r.left, b.left) > 1 &&
            Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > 1
          )
            clashes.push([ids[i], ids[j]])
        }
      }
      return clashes
    })
  await shot('mooring')
  assert.deepEqual(await validate(), [])
  const input = p.locator('#touch [data-key=KeyW]')
  if (phone) {
    await input.hover()
    await p.mouse.down()
  } else await p.keyboard.down('w')
  await p.waitForFunction(() => playa.state.ride.flight.p.speed > 12)
  await shot('taxi')
  await p.waitForFunction(() => playa.state.ride.flight.p.radar > 26, null, { timeout: 15500 })
  if (phone) await p.mouse.up()
  else await p.keyboard.up('w')
  await shot('flight')
  assert.deepEqual(await validate(), [])
  await press('f')
  await p.waitForFunction(() => Math.abs(playa.state.ride.flight.p.roll) > 1)
  await shot('roll')
  await p.waitForFunction(() => !playa.state.ride.flight.p.rollDir)
  await press('c')
  assert.equal(await p.evaluate(() => playa.state.ride.flight.view), 1)
  await shot('cockpit')
  await press('c')
  await shot('overhead')
  await press('r')
  assert.equal(await p.evaluate(() => playa.state.ride.flight.p.speed), 0)
  await press('e')
  assert.ok(await p.evaluate(() => !playa.state.ride && !playa.state.focus.flying && playa.state.P.walk))
  await shot('beach')
  await press('e')
  await p.waitForFunction(() => playa.state.ride?.flight?.p.plane)
  await p.keyboard.press('m')
  const click = (q) => (phone ? q.tap() : q.click())
  await click(p.locator('#modes').getByText('Play', { exact: true }))
  await click(p.locator('#activityTypes').getByText('Air', { exact: true }))
  await click(p.locator('#directory strong').getByText('Two Piers Run', { exact: true }).last())
  await p.waitForFunction(() => playa.state.ride?.flight?.plan.id === 'two-piers' && !playa.state.paused)
  await shot('course')
  assert.deepEqual(await validate(), [])
  if (phone) {
    await p.locator('#online').evaluate((node) => {
      node.hidden = false
      node.textContent = '24 online'
    })
    for (const [width, height] of [
      [320, 568],
      [375, 667],
      [390, 844],
      [844, 390],
    ]) {
      await p.setViewportSize({ width, height })
      await p.waitForTimeout(180)
      assert.deepEqual(await validate(), [], 'Flight panels at ' + width + ' × ' + height)
    }
  }
  await p.keyboard.press('t')
  const until = (target) =>
    p.evaluate(async (target) => {
      const { seaplaneCommand } = await import('/tests/piloting.mjs')
      const { state } = playa,
        ride = state.ride,
        run = ride.flight
      let min = Infinity
      for (let i = 0; i < 3500 && !run.won && (run.index < target || target > 14); i++) {
        const input = seaplaneCommand(run)
        state.time += 1 / 30
        ride.step(input, 1 / 30)
        if (!run.p.landed) min = Math.min(min, run.p.y - run.p.ground)
      }
      return {
        gates: run.index,
        stage: run.stage,
        won: run.won,
        landed: run.p.landed,
        time: run.time,
        min,
        record: Number(localStorage.getItem('brighton.air.v1.two-piers')),
      }
    }, target)
  for (const [n, tag] of [
    [3, 'west'],
    [8, 'skyline'],
    [14, 'final'],
    [15, 'splashdown'],
  ]) {
    const result = await until(n)
    console.log(tag, result)
    assert.equal(result.gates, Math.min(14, n))
    assert.ok(result.min > -0.28)
    if (n === 15) assert.ok(result.won && result.landed && result.record === result.time)
    await shot(tag)
  }
  await press('e')
  await p.keyboard.press('1')
  await p.waitForFunction(() => !playa.state.P.walk && !playa.state.ride)
  assert.equal(await p.locator('#flight').count(), 0)
  assert.deepEqual(errors, [])
  console.log(
    mode,
    'water takeoff, roll, cameras, exit, beach reboarding, 14 wet gates, landing and return to car passed',
  )
} finally {
  await browser.close()
}
