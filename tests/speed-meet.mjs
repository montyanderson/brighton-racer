import assert from 'node:assert/strict'
import { chromium, webkit, devices } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { heats } from '../src/strip.js'
const [url = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(url).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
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
          viewport: mode === 'wide' ? { width: 844, height: 390 } : { width: 390, height: 844 },
          deviceScaleFactor: 1,
        }
      : { viewport: { width: 1440, height: 810 } },
  )
  await mkdir('checks/gameplay', { recursive: true })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.stack.slice(0, 480)))
  p.on('console', (m) => {
    if (m.type() === 'error' || m.text().includes('NaN')) errors.push(m.text().slice(0, 148))
  })
  await p.goto(url + '?start=veteran' + (phone ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 49000,
  })
  const panel = p.locator('#timing')
  const primary = panel.locator('button[data-push=Space]')
  const act = () => (phone ? primary.tap() : p.keyboard.press('Space'))
  const key = (k) => (phone ? panel.locator('button[data-push=Key' + k + ']').tap() : p.keyboard.press(k))
  await primary.waitFor()
  await key('C')
  for (const c of heats) {
    await p.waitForFunction(
      (id) => playa.state.trial?.course.id === id && playa.state.trial.book.stage === 'ready',
      c.id,
    )
    await p.waitForTimeout(200)
    if (c.plan.i === 9 || c.plan.i === 0) {
      await p.screenshot({ path: 'checks/gameplay/' + mode + '-speed-' + c.id + '.jpg', quality: 95 })
      const camera = await p.evaluate(() => playa.state.P.mode)
      assert.equal(camera, 1)
    }
    await act()
    const res = await p.evaluate(async () => {
      const { along, lateral, grid } = await import('/src/strip.js')
      const { needle } = await import('/src/clutch.js')
      const { state, car, frame } = playa
      const { P, trial, action } = state
      const { book } = trial
      const { me, other } = book
      const t = trial.cars[0]
      let max = 0,
        maxAir = 0,
        heat = 0,
        shakes = 0
      for (let i = 0; i < 3840; i++) {
        if (!me.finish && book.time >= 0.16 && (me.launch === null || needle(me, P.speed) > 0.894)) {
          action('Space', true)
          action('Space', false)
        }
        frame(0.01)
        max = Math.max(max, Math.abs(lateral(P) - grid), Math.abs(lateral(t) + grid))
        heat = Math.max(heat, P.heat)
        maxAir = Math.max(maxAir, P.air, t.air)
        shakes = Math.max(shakes, P.shake)
        if (me.finish && other.finish && P.speed < 0.003 && Math.hypot(t.vx, t.vz) < 0.002) break
        if (i % 325 === 324) await new Promise(requestAnimationFrame)
      }
      return {
        max,
        dam: P.damage,
        heat,
        maxAir,
        shakes,
        length: along(P),
        type: car.root.userData.type,
        ai: other.finish,
        time: me.finish,
        place: book.place,
        perfect: me.perfect,
        stopped: P.speed,
      }
    })
    console.log(c.id, res)
    assert.equal(res.type, c.plan.model)
    assert.equal(res.place, 1)
    assert(res.ai > res.time && res.time > 6)
    assert(res.length >= 402.336 && res.length < 690)
    assert(res.max < 0.15)
    assert.equal(res.dam + res.heat + res.maxAir, 0)
    assert(res.stopped <= 0.005)
    assert.equal(res.perfect, c.plan.gears.length - 1)
    await panel.locator('.ticket').waitFor()
    assert.equal(await panel.locator('li.gold').count(), c.plan.i + 1)
    assert.equal(await panel.locator('table').getByText('—').count(), 0)
    if (c.plan.i === heats.length - 1)
      assert.equal(await panel.locator('.ticket b').textContent(), 'Champion')
    await act()
  }
  await key('R')
  await p.waitForFunction(() => playa.state.trial.book.stage === 'ready')
  await act()
  await act()
  assert((await p.evaluate(() => playa.state.trial.book.me.launch)) < 0)
  await key('E')
  await panel.waitFor({ state: 'hidden' })
  const saved = await p.evaluate(async () => {
    const { heats, result } = await import('/src/strip.js')
    return {
      gold: heats.map((c) => result(c.plan)).filter((r) => r.clean).length,
      visible: playa.scene.getObjectByName('Madeira speed meeting').visible,
      free: !playa.state.trial && !playa.state.P.walk,
    }
  })
  assert.deepEqual(saved, { gold: heats.length, visible: false, free: true })
  assert.deepEqual(errors, [])
  console.log(mode, 'All ten cars and rivals finished. Timing, medals, restart and exit passed.')
} finally {
  await browser.close()
}
