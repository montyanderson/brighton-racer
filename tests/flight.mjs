import { chromium, devices, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { flights as catalog } from '../src/flightPlan.js'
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
    p.screenshot({ path: 'checks/gameplay/' + mode + '-fly-' + name + '.jpg', quality: 91 })
  await p.goto(base + '?start=air-rescue' + (phone ? '&safe=1' : ''))
  await p.waitForFunction(
    () => window.playa?.state.ride?.flight && document.querySelector('#startup').hidden,
    null,
    { timeout: 36000 },
  )
  const report = async (id) => {
    await p.waitForTimeout(850)
    const data = await p.evaluate(() => {
      const { state, renderer } = playa,
        { ride } = state
      const r = ride?.flight,
        craft = r?.p
      return {
        mission: r?.stage,
        help: state.rideHint,
        ui: document.querySelector('#flight')?.innerText?.slice(0, 72),
        alt: craft?.y,
        speed: craft?.speed,
        dist: r?.reach,
        triangles: renderer.info.render.triangles,
        calls: renderer.info.render.calls,
      }
    })
    console.log(id, JSON.stringify(data))
    await pic(id)
    if (errors.length) throw Error(errors.join(' ').slice(0, 195))
  }
  const step = async (sec, key, auto = false) =>
    p.evaluate(
      ({ sec, key, auto }) => {
        const { state } = playa
        const r = state.ride
        if (auto) r.key('KeyF')
        for (let j = 0; j < Math.round(sec * 25); j++) {
          state.time += 0.04
          r.step(key, 0.04)
        }
      },
      { sec, key, auto },
    )
  const key = async (k) =>
    phone ? await p.locator('#touch [data-key=Key' + k.toUpperCase() + ']').tap() : await p.keyboard.press(k)
  await report('pad')
  await p.keyboard.down('w')
  await p.waitForTimeout(2500)
  await p.keyboard.up('w')
  await report('lift')
  await key('r')
  await step(11, { w: true })
  await report('town')
  await step(7, { w: true })
  await report('shore')
  await step(10.5, { w: true })
  await report('pier')
  const auto = async (stage) =>
    await p.evaluate((stage) => {
      const { state } = playa
      const r = state.ride
      let n = 0
      for (; n < 3400; n++) {
        const { current: q, p } = r.flight
        const d = Math.hypot(p.x - q.x, p.z - q.z)
        if (d < 104) break
        const diff = Math.atan2(q.x - p.x, p.z - q.z) - p.angle
        const a = Math.atan2(Math.sin(diff), Math.cos(diff)) - p.yaw * 0.162
        state.time += 0.04
        r.step({ w: Math.abs(a) < 0.42, a: a < -0.019, d: a > 0.019 }, 0.04)
      }
      if (n === 3400) throw Error('Could not approach ' + stage + JSON.stringify(r.flight.p))
      r.key('KeyF')
      for (
        let j = 0;
        j < 700 && r.flight.stage === stage && r.flight.progress < (stage === 'return' ? 2 : 0.562);
        j++
      ) {
        state.time += 0.04
        r.step({}, 0.04)
      }
      return n
    }, stage)
  console.log('assist', await auto('rescue'))
  await report('hoist')
  await p.waitForFunction(() => playa.state.ride.flight.stage === 'return', null, { timeout: 8800 })
  await report('return')
  await key('c')
  await report('cockpit')
  await key('c')
  await report('top')
  await key('c')
  console.log('landing', await auto('return'))
  await report('land')
  assert.equal(await p.evaluate(() => playa.state.ride.flight.won), true)
  await key('e')
  await p.waitForTimeout(890)
  await pic('street')
  assert.ok(await p.evaluate(() => !playa.state.ride && !document.querySelector('#flight')))
  assert.ok(
    await p.evaluate(
      () =>
        !playa.state.focus.flying &&
        Math.hypot(playa.state.focus.x - 1345.56, playa.state.focus.z - 839.91) < 3.56,
    ),
  )
  await key('e')
  await p.waitForFunction(() => playa.state.ride?.flight?.plan.id === 'helicopter')
  await p.keyboard.press('m')
  const hit = async (e) => (phone ? e.tap() : e.click())
  await hit(p.locator('#modes').getByText('Play', { exact: true }))
  await hit(p.locator('#activityTypes').getByText('Air', { exact: true }))
  const offers = await p.locator('.eventRow:visible strong').allTextContents()
  assert.deepEqual(offers.sort(), catalog.map((f) => f.name).sort())
  assert.equal(new Set(offers).size, offers.length)
  await pic('menu')
  await hit(p.locator('#directory strong').getByText('Skyline dash', { exact: true }).last())
  await p.waitForFunction(() => playa.state.ride?.flight?.plan.id === 'skyline' && !playa.state.paused)
  await step(4.8, { w: true })
  await report('sprint')
  await p.keyboard.press('n')
  await report('sunset')
  await key('r')
  // Fast-forward every route over the real district roofs, bypassing
  // rendering between ticks. Pilot by input alone all the way back to pad.
  const results = await p.evaluate(async () => {
    const { command } = await import('/tests/piloting.mjs')
    const { flights } = await import('/src/flightPlan.js')
    const { state } = playa
    return flights
      .filter((plan) => !plan.plane && plan.mode !== 'free')
      .map((plan) => {
        state.startFlight(plan)
        const s = state.ride,
          r = s.flight
        let high = 0,
          clear = Infinity
        for (let j = 0; j < (plan.distance / 17 + 112) * 25 && !r.won; j++) {
          const k = command(r)
          if (k.assist) s.key('KeyF')
          state.time += 0.04
          s.step(k, 0.04)
          high = Math.max(high, r.p.ground)
          if (r.p.speed > 2) clear = Math.min(clear, r.p.y - r.p.ground)
        }
        const { index, won, elapsed } = r
        return {
          id: plan.id,
          won,
          index,
          time: Math.round(elapsed),
          peak: Math.round(high),
          clear,
          stuck: won ? undefined : r.p,
        }
      })
  })
  for (const r of results)
    console.log(r.id, r.index, r.time, r.peak, r.clear.toFixed(2), r.stuck ? JSON.stringify(r.stuck) : '')
  assert.equal(results.length, 10)
  assert.ok(results.every((r) => r.won && r.clear >= -0.01))
  await key('e')
  assert.equal(await p.locator('#flight').count(), 0)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
