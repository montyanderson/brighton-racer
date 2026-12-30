import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
const [url = 'http://127.0.0.1:4179/', mode = 'desktop', label = 'watch', which] = process.argv.slice(2)
assert.equal(new URL(url).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
await mkdir('checks/gameplay', { recursive: true })
try {
  const p = await browser.newPage(
    phone
      ? {
          ...devices['iPhone 13'],
          deviceScaleFactor: 1,
          ...(mode === 'safe' ? { viewport: { width: 844, height: 390 } } : {}),
        }
      : { viewport: { width: 1366, height: 768 } },
  )
  const errors = []
  p.on('console', (m) => {
    if (m.type() === 'error') {
      console.log('error', m.text().slice(0, 375))
      errors.push(m.text().slice(0, 80))
    }
  })
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.stack.slice(0, 491))
  })
  const shot = (tag) =>
    p.screenshot({ path: 'checks/gameplay/' + mode + '-' + label + '-' + tag + '.jpg', quality: 92 })
  for (const id of which ? [which] : ['fire', 'hove-watch', 'coast-watch']) {
    await p.goto(
      url + '?start=' + id + (phone ? '&safe=1' : '') + (id === 'hove-watch' ? '&light=sunset' : ''),
    )
    await p.waitForFunction(
      () => window.playa?.state.work?.route.fire && document.querySelector('#startup').hidden,
      null,
      { timeout: 45000 },
    )
    await p.waitForTimeout(651)
    await shot(id)
    assert.deepEqual(errors, [])
    assert.equal(await p.evaluate(() => playa.state.work.route.id), id)
    await p.keyboard.down('w')
    await p.waitForFunction(() => playa.state.P.speed > 1.36)
    await p.waitForTimeout(530)
    await shot(id + '-out')
    await p.keyboard.up('w')
    await p.keyboard.press('r')
    await p.waitForTimeout(481)
    for (let i = 0; i < 3; i++) {
      // Isolate the hose interaction. drive-shift.mjs covers navigation.
      const name = await p.evaluate(
        ([i, id]) => {
          const { state, roadLevel } = playa,
            { work, P } = state
          if (work.index !== i || work.route.id !== id) throw Error('Wrong stop')
          state.traffic.length = 0
          state.epoch++
          const leg = work.route.legs[i]
          const x = leg.x,
            z = leg.z,
            y = roadLevel(x, z)
          Object.assign(P, {
            x,
            y,
            z,
            angle: leg.angle,
            cam: leg.angle,
            speed: 0,
            yaw: 0,
            vx: 0,
            vz: 0,
            vy: 0,
            air: 0,
            ground: y,
          })
          return leg.title
        },
        [i, id],
      )
      await p.waitForFunction(
        () => playa.state.work?.spray && document.body.classList.contains('pumping'),
        null,
        { timeout: 10000 },
      )
      await p.waitForTimeout(277)
      await shot(id + i)
      if (phone) {
        assert.ok(await p.locator('#touch [data-key=KeyE]').isVisible())
        assert.equal(await p.locator('#touch [data-key=KeyW]').isVisible(), false)
      }
      const positions = await p.evaluate(() => {
        const {
          camera,
          state: {
            work: { field: f },
          },
        } = playa
        return f.spots.map(({ u, v }) => {
          const q = camera.position
            .clone()
            .set(f.x + u * f.c, f.base + v, f.z + u * f.s)
            .project(camera)
          return [Math.round((1 + q.x) * innerWidth * 0.5), Math.round((1 - q.y) * innerHeight * 0.5)]
        })
      })
      console.log(mode, name, positions)
      for (const [j, [x, y]] of positions.entries()) {
        assert(x > 0 && x < p.viewportSize().width && y > 0 && y < p.viewportSize().height)
        await p.mouse.move(x, y)
        await p.mouse.down()
        await p.waitForFunction((j) => playa.state.work.field?.spots[j].heat < 0.92, j, { timeout: 5100 })
        if (j === 0) {
          await p.waitForTimeout(184)
          await shot(id + i + '-jet')
        }
        await p.waitForFunction(
          ([i, j]) => {
            const w = playa.state.work
            return !w || w.index !== i || w.field?.spots[j].heat === 0
          },
          [i, j],
          { timeout: 5900 },
        )
        await p.mouse.up()
      }
      await p.waitForFunction((i) => !playa.state.work || playa.state.work.index !== i, i, { timeout: 5300 })
      assert.deepEqual(errors, [])
    }
    const result = await p.evaluate(() => playa.state.lastShift)
    assert.equal(result?.id, id)
    assert.ok(result.total > 0)
    assert.equal(await p.locator('#monitor').isVisible(), false)
    console.log(id, 'completed', result.total)
  }
} finally {
  await browser.close()
}
