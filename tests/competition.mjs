// Drive through the actual gates with throttle, boost and steering inputs.
// A second run holds back to verify that the entire field can finish unaided.
import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { races } from '../src/rivals.js'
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
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 } }
      : { viewport: { width: 1280, height: 720 } },
  )
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 220))
  })
  await p.goto(base + '?start=speed-trial' + (mode === 'safe' ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 60000,
  })
  for (const event of races) {
    await p.keyboard.press('m')
    await p.locator('#modes').getByText('Play', { exact: true }).click()
    await p.locator('#directory strong').getByText(event.name, { exact: true }).last().click()
    await p.waitForTimeout(840)
    await p.screenshot({ path: 'checks/gameplay/' + mode + '-' + event.id + '.jpg', quality: 92 })
    for (const idle of phone ? [false] : [false, true]) {
      if (idle) {
        await p.evaluate(async (id) => {
          const { races } = await import('/src/rivals.js')
          playa.state.startTrial(races.find((r) => r.id === id))
        }, event.id)
        await p.waitForTimeout(510)
      }
      const run = await p.evaluate(async (idle) => {
        const { frame, state, renderer } = playa
        const { P, trial, keys } = state
        const course = trial.course
        const stadium = course.id === 'stadium-cup'
        const maxspeed = stadium ? 17.6 : course.id === 'surf-cup' ? 13 : 57
        let separated = true,
          ready = true,
          finite = true
        for (const t of trial.cars) if (Math.abs(t.vx) + Math.abs(t.vz) > 0.02 || !t.g.visible) ready = false
        keys.w = true
        frame(0.01)
        keys.w = false
        const field = [P, ...trial.cars]
        for (let i = 0; i < 12500 && state.trial; i++) {
          const [x, z] = course.points[trial.index]
          const angle = Math.atan2(x - P.x, P.z - z)
          const delta = angle - P.angle - P.yaw * 0.2
          const turn = Math.atan2(Math.sin(delta), Math.cos(delta))
          keys.a = !idle && turn < -0.02
          keys.d = !idle && turn > 0.02
          keys.w = !idle && P.speed < maxspeed
          keys.boost = keys.w && !stadium
          frame(0.01)
          for (const t of field) {
            if (!Number.isFinite(t.x + t.y + t.z + t.angle)) finite = false
            for (const u of field) if (t !== u && Math.hypot(u.x - t.x, u.z - t.z) < 1.8) separated = false
          }
          if (idle && trial.cars.every((t) => t.finish)) break
        }
        keys.a = keys.d = keys.w = keys.boost = false
        return {
          ready,
          separated,
          finite,
          other: trial.cars.map((t) => +t.finish.toFixed(2)),
          result: idle ? null : state.result,
          heat: P.heat,
          live: !!state.trial,
          loss: renderer.getContext().isContextLost(),
        }
      }, idle)
      console.log(event.id, idle ? 'Rivals' : 'Player', run)
      assert.ok(run.ready && run.separated && run.finite && !run.loss && !run.heat)
      assert.equal(run.other.length, event.opponents)
      if (idle) {
        assert.ok(run.other.every((t) => t > 0))
        await p.keyboard.press('r')
        assert.ok(await p.evaluate(() => playa.state.trial?.index === 1 && !playa.state.trial.rolling))
        await p.keyboard.press('e')
        assert.ok(await p.evaluate(() => !playa.state.trial))
      } else {
        assert.ok(!run.live && run.result?.id === event.id)
        assert.ok(run.result.place >= 1 && run.result.place <= event.opponents + 1)
        if (event.id === 'speed-trial') assert.equal(run.result.place, 1)
      }
      assert.deepEqual(errors, [])
    }
  }
} finally {
  await browser.close()
}
