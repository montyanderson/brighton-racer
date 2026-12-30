// Drive through the actual gates with throttle, boost and steering inputs.
// A second run holds back to verify that the entire field can finish unaided.
import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { races } from '../src/rivals.js'
const [base = 'http://127.0.0.1:4179/', mode = 'desktop', ...which] = process.argv.slice(2)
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
  assert.equal(races.length, 11)
  for (const event of races) {
    if (which.length && !which.includes(event.id)) continue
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
        const maxspeed =
          course.boat === 41
            ? 27
            : course.boat === 42
              ? 43
              : stadium
                ? 17.6
                : course.id === 'surf-cup'
                  ? 13
                  : 57
        // A centre-distance threshold misses head-on overlaps and rejects
        // parallel jet skis. Check the four axes of the actual hulls.
        let penetration = 0,
          closest = Infinity
        function checkGap(t, u) {
          const dx = u.x - t.x,
            dz = u.z - t.z
          if (!t.shape || !u.shape || t.y + t.shape.h < u.y || u.y + u.shape.h < t.y) return
          const d = Math.hypot(dx, dz)
          closest = Math.min(d, closest)
          if (d > t.shape.l + t.shape.w + u.shape.l + u.shape.w) return
          const a = t.angle - u.angle,
            sin = Math.abs(Math.sin(a)),
            cos = Math.abs(Math.cos(a))
          let depth = Infinity
          for (const [v, w] of [
            [t, u],
            [u, t],
          ]) {
            const c = Math.cos(v.angle),
              s = Math.sin(v.angle)
            depth = Math.min(
              depth,
              v.shape.w + w.shape.w * cos + w.shape.l * sin - Math.abs(dx * c + dz * s),
              v.shape.l + w.shape.l * cos + w.shape.w * sin - Math.abs(dx * s - dz * c),
            )
          }
          penetration = Math.max(depth, penetration)
        }
        let ready = true,
          finite = true
        for (const t of trial.cars) if (Math.abs(t.vx) + Math.abs(t.vz) > 0.02 || !t.g.visible) ready = false
        keys.w = true
        frame(0.01)
        keys.w = false
        const field = [P, ...trial.cars]
        const limit = course.road || course.boat ? Math.ceil((course.length / 16 + 66) * 100) : 12500
        let heat = 0
        for (let i = 0; i < limit && state.trial; i++) {
          const [x, z] = course.points[trial.index]
          const angle = Math.atan2(x - P.x, P.z - z)
          const delta = angle - P.angle - P.yaw * (course.road ? 0.22 : 0.2)
          const turn = Math.atan2(Math.sin(delta), Math.cos(delta))
          const dead = course.road ? 0.009 : 0.02
          const room = Math.max(0, Math.hypot(x - P.x, z - P.z) - course.r - 2.9)
          const target = course.road
            ? Math.min(
                49,
                Math.sqrt(course.speeds[trial.index] ** 2 * 0.92 + room * 17),
                Math.abs(turn) > 0.51 ? Math.max(5.9, 7.51 / Math.abs(turn)) : 48,
              )
            : maxspeed
          keys.a = !idle && turn < -dead
          keys.d = !idle && turn > dead
          keys.w = !idle && P.speed < target
          keys.s = course.road && !idle && P.speed > target + 1
          keys.boost = keys.w && !stadium
          frame(0.01)
          heat = Math.max(heat, P.heat)
          for (let j = 0; j < field.length; j++) {
            const t = field[j]
            if (!Number.isFinite(t.x + t.y + t.z + t.angle)) finite = false
            for (let k = 0; k < j; k++) checkGap(t, field[k])
          }
          if (idle && trial.cars.every((t) => t.finish)) break
          if ((course.road || course.boat) && i % 191 === 0) await new Promise(requestAnimationFrame)
        }
        keys.a = keys.d = keys.w = keys.s = keys.boost = false
        return {
          ready,
          separated: penetration < 0.02 && Number.isFinite(closest),
          penetration,
          closest,
          finite,
          other: trial.cars.map((t) => +t.finish.toFixed(2)),
          result: idle ? null : state.result,
          heat,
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
