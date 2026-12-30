import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { cadence } from '../src/sprint.js'
const [base = 'http://127.0.0.1:4179/', mode = 'desktop', pace = 'fast'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
const phone = mode !== 'desktop',
  portrait = mode === 'portrait'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
try {
  const page = await browser.newPage(
    phone
      ? {
          ...devices['iPhone 13'],
          viewport: portrait ? { width: 390, height: 844 } : { width: 844, height: 390 },
          deviceScaleFactor: 2,
        }
      : { viewport: { width: 1432, height: 814 } },
  )
  const errors = []
  page.on('pageerror', (e) => {
    console.error(e.stack?.slice(0, 241))
    errors.push(e.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text().slice(0, 271))
      console.error(errors.at(-1))
    }
  })
  await mkdir('checks/gameplay', { recursive: true })
  await page.goto(base + '?start=swim' + (phone ? '&safe=1' : ''))
  await page.waitForFunction(() => window.playa && document.getElementById('startup').hidden, null, {
    timeout: 49000,
  })
  const shot = async (id) => {
    await page.waitForTimeout(205)
    await page.screenshot({ path: 'checks/gameplay/' + mode + '-sprint-' + id + '.jpg', quality: 93 })
    console.log(
      id,
      await page.evaluate(() => {
        const { renderer, state } = playa
        return [
          document.querySelector('.raceStrip')?.innerText.replaceAll('\n', ' ') || state.railHelp,
          renderer.info.render.triangles,
          renderer.info.render.calls,
          renderer.info.memory.geometries,
          renderer.info.memory.textures,
        ].join(' ')
      }),
    )
  }
  const tap = async (button) =>
    page.locator('#beachGame button[data-act=' + button + ']')[phone ? 'tap' : 'click']()
  const step = async (t) =>
    page.evaluate((t) => {
      const r = playa.state.ride
      while (r.heat.time < t && !r.heat.finish) {
        r.step({}, Math.min(0.04, t - r.heat.time + 1e-6))
      }
    }, t)
  await shot('entry')
  const walkingInWater = await page.evaluate(async () => {
    const { local } = await import('/src/esplanadePlan.js')
    const { pool } = await import('/src/lanesPlan.js')
    return playa.people.filter((p) => {
      const [x, z] = local(pool, p.x, p.z)
      return Math.abs(x) < 25 && Math.abs(z) < 7.12
    }).length
  })
  assert.equal(walkingInWater, 0)
  assert.match(await page.evaluate(() => playa.state.railHelp), /Swim/)
  await page.keyboard.press('e')
  await shot('line')
  await step(0)
  if (phone) await tap('left')
  else await page.keyboard.press('a')
  assert.equal(await page.evaluate(() => playa.state.ride.heat.chain), 1)
  await shot('go')
  if (pace === 'live') {
    // Read the running race clock, send real keyboard/touch events, never edit the heat.
    for (let i = 1; i <= 80; i++) {
      await page.waitForFunction(
        (t) => {
          const r = playa.state.ride.heat
          return r.time >= t || r.finish
        },
        i * cadence - (phone ? 0.083 : 0.015),
      )
      if (await page.evaluate(() => playa.state.ride.heat.finish)) break
      if (phone) await tap(i % 2 ? 'right' : 'left')
      else await page.keyboard.press(i % 2 ? 'd' : 'a')
    }
  } else {
    await step(4.89)
    await shot('chase')
    await tap('view')
    await shot('aerial')
    await page.keyboard.press('c')
    await shot('surface')
    await page.keyboard.press('c')
    await step(99)
    await shot('lose')
    assert.equal(await page.evaluate(() => playa.state.ride.heat.place), 6)
    await tap('again')
    await page.evaluate((c) => {
      const r = playa.state.ride
      while (!r.heat.finish) {
        r.step({}, 0.016)
        if (Math.abs(r.heat.time - r.heat.beat * c) < 0.012) r.input(r.heat.beat % 2 ? 'KeyD' : 'KeyA')
      }
      r.step({}, 0.016)
    }, cadence)
  }
  await shot('finish')
  const result = await page.evaluate(() => {
    const { place, finish, perfect, bestChain } = playa.state.ride.heat
    return { place, finish, perfect, bestChain, best: Number(localStorage.getItem('brighton.swim.50.best')) }
  })
  console.log('Freestyle', result)
  assert.equal(result.place, 1)
  assert.equal(result.finish, result.best)
  assert.ok(result.finish > 22 && result.finish < 26)
  await tap('leave')
  await page.waitForFunction(() => !playa.state.ride)
  await shot('left')
  assert.equal(await page.locator('#beachGame').count(), 0)
  assert.match(await page.evaluate(() => playa.state.railHelp), /Swim/)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
