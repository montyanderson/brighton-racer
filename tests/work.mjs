import { shifts } from '../src/workPlan.js'
import { chromium, webkit, devices } from 'playwright'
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
try {
  const page = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 }
      : { viewport: { width: 1280, height: 720 } },
  )
  const errors = []
  page.on('pageerror', (e) => console.error(e.stack.slice(0, 420)) || errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') {
      if (errors.length < 3) console.error(m.text().slice(0, 720))
      errors.push(m.text().slice(0, 180))
    }
  })
  const prefix = 'checks/gameplay/' + mode + '-'
  const settle = async () =>
    page.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
      timeout: 38000,
    })
  await page.goto(base + '?start=cab' + (mode === 'safe' ? '&safe=1' : ''))
  await settle()
  const shot = async (id) => {
    await page.waitForTimeout(241)
    await page.screenshot({ path: prefix + id + '.jpg', quality: 90 })
  }
  const status = () =>
    page.evaluate(() => ({
      type: playa.car.root.userData.type,
      vehicle: localStorage.getItem('brighton.garage.vehicle.v1'),
      route: playa.state.work?.route.id,
      progress: playa.state.work?.index,
      active: !document.querySelector('#shift').hidden,
      target: playa.state.wp?.label,
      heat: playa.state.P.heat,
    }))
  assert.equal((await status()).route, 'cab')
  await page.keyboard.press('e')
  assert.equal((await status()).active, false)
  for (const job of shifts) {
    if (process.argv.length > 4 && !process.argv.includes(job.id)) continue
    await page.keyboard.press('m')
    await page.locator('#modes').getByText('Play', { exact: true }).click()
    await page.locator('#directory strong').getByText(job.name, { exact: true }).last().click()
    await shot('start-' + job.id)
    const start = await status()
    assert.equal(start.type, job.vehicle)
    assert.equal(start.route, job.id)
    assert.equal(start.vehicle, null)
    assert.ok(start.active && start.progress === 0 && start.target === job.legs[0].title)
    await page.keyboard.press('r')
    assert.equal((await status()).route, job.id)
    // Exercise every stop in the actual scene, including projected terrain,
    // ring triggers, animated passengers, completion and the local score.
    for (let i = 0; i < job.legs.length; i++) {
      const close = await page.evaluate(async (i) => {
        const { state, roadLevel } = playa
        const { P, work } = state
        if (!work || work.index !== i) throw Error('Unexpected stop ' + i)
        const leg = work.route.legs[i]
        state.keys.brake = true
        const x = leg.x - 3 * Math.sin(leg.angle),
          z = leg.z + 3 * Math.cos(leg.angle)
        Object.assign(P, {
          x,
          z,
          y: roadLevel(x, z),
          angle: leg.angle,
          cam: leg.angle,
          steer: 0,
          vx: 0,
          vz: 0,
          vy: 0,
          yaw: 0,
          air: 0,
          speed: 0,
          ground: undefined,
        })
        state.epoch++
        for (let j = 0; j < 5; j++) await new Promise(requestAnimationFrame)
        return [work.index, work.near, Math.round(Math.hypot(P.x - leg.x, P.z - leg.z)), work.progress]
      }, i)
      if (i === 0) await shot('stop-' + job.id)
      console.log(job.id, i + 1, ...close)
      if (job.fire) {
        await page.waitForFunction(() => !!playa.state.work?.spray)
        await page.evaluate(() => {
          const {
            state: { work, keys },
            frame,
          } = playa
          for (const spot of work.field.spots) {
            for (let j = 0; j < 155 && spot.heat > 0; j++) {
              const u = spot.u - work.spray.u,
                v = spot.v - work.spray.v
              keys.a = u < -0.19
              keys.d = u > 0.19
              keys.s = v < -0.19
              keys.w = v > 0.19
              keys.brake = Math.hypot(u, v) < 0.52
              frame(1 / 45)
            }
            if (spot.heat > 0) throw Error('Fire still hot')
          }
        })
      }
      try {
        await page.waitForFunction((i) => !playa.state.work || playa.state.work.index > i, i, {
          timeout: 6700,
        })
      } catch (e) {
        await shot('failed-' + job.id)
        console.error(
          await page.evaluate(() => {
            const { P, work } = playa.state
            const leg = work.route.legs[work.index]
            return [P.x, P.z, P.y, P.speed, P.air, work.progress, Math.hypot(P.x - leg.x, P.z - leg.z)]
          }),
        )
        throw e
      }
      await page.evaluate(() => (playa.state.keys.brake = false))
    }
    const score = await page.evaluate(() => playa.state.lastShift)
    assert.equal(score.id, job.id)
    assert.ok(score.total > job.legs.length * 200)
    assert.equal(
      await page.evaluate((id) => Number(localStorage.getItem('brighton.shift.v1.' + id)), job.id),
      score.total,
    )
    assert.equal((await status()).active, false)
    assert.deepEqual(errors, [])
    console.log(score)
  }
} finally {
  await browser.close()
}
