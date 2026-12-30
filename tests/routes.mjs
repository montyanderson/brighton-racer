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
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 220))
  })
  await page.goto(base + '?start=amex' + (mode === 'safe' ? '&safe=1' : ''))
  await page.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 60000,
  })
  const shot = async (n) =>
    page.screenshot({ path: 'checks/gameplay/' + mode + '-' + n + '.jpg', quality: 90 })
  await page.waitForTimeout(1440)
  await shot('amex')
  const stadium = await page.evaluate(() => {
    const {
      frame,
      state: { keys, P },
    } = playa
    const start = [P.x, P.z]
    keys.w = true
    for (let i = 0; i < 704; i++) frame(0.01)
    keys.w = false
    return {
      walk: P.walk,
      distance: Math.hypot(P.x - start[0], P.z - start[1]),
      damage: P.damage,
      x: P.x,
      z: P.z,
    }
  })
  console.log('Tunnels', stadium)
  await page.keyboard.press('m')
  await page.locator('#modes').getByText('Play', { exact: true }).click()
  await shot('play')
  const list = page.locator('#directory button')
  assert.ok((await list.count()) >= 33)
  await list.filter({ hasText: 'Clifftop sprint' }).click()
  await page.waitForTimeout(720)
  await shot('cliff-run')
  const trials = await page.evaluate(async () => {
    const { courses, record } = await import('/src/trials.js')
    const { state, frame } = playa
    const { P, keys } = state
    const ready = state.trial?.course.id === courses[0].id && !state.trial.rolling
    keys.w = true
    for (let i = 0; i < 51; i++) frame(0.01)
    keys.w = false
    const started = state.trial.time > 0.45
    state.action('KeyR', true)
    const reset = !state.trial.rolling
    state.action('KeyE', true)
    const quit = !state.trial
    // Move across the gate triggers in and out of order. Drivability has
    // separate tests with normal acceleration, traffic and impact response.
    let finished = 0
    for (const course of courses) {
      state.startTrial(course)
      keys.w = true
      for (const [x, z, floor] of course.points.slice(1)) {
        if (!state.trial) break
        Object.assign(P, { x, z, y: floor ?? playa.roadLevel(x, z), vx: 0, vz: 0, ground: undefined })
        state.trial.lastX = x
        state.trial.lastZ = z
        frame(0.01)
      }
      keys.w = false
      if (record(course) > 0 && !state.trial) finished++
    }
    return { ready, started, reset, quit, finished, total: courses.length }
  })
  console.log('Trials', trials)
  const dive = await page.evaluate(async () => {
    const { stops } = await import('/src/coast.js')
    const { state, frame } = playa
    const { P, keys } = state
    state.coast(stops.find((s) => s[0] === 'cliff-jump'))
    for (let i = 0; i < 10; i++) await new Promise(requestAnimationFrame)
    keys.w = keys.boost = true
    let peak = 0,
      air = 0
    for (let i = 0; i < 545; i++) {
      frame(0.01)
      peak = Math.max(peak, P.y - P.ground)
      air = Math.max(air, P.air)
    }
    keys.w = keys.boost = false
    return { peak, air, damage: P.damage, wet: P.afloat }
  })
  console.log('Cliff dive', dive)
  assert.ok(dive.peak > 27 && dive.air > 1.3 && dive.damage === 0 && dive.wet)
  const count = await page.evaluate(async () => (await import('/src/trials.js')).launchPads.length)
  const runs = []
  for (let i = 0; i < count; i++) {
    if (phone && i > 2 && i < count - 1) continue
    const run = await page.evaluate(async (i) => {
      const { launchPads } = await import('/src/trials.js')
      const { state, frame } = playa
      const { P, keys } = state
      state.coast(launchPads[i])
      for (let j = 0; j < 9; j++) await new Promise(requestAnimationFrame)
      let peak = 0,
        air = 0,
        initial = [P.x, P.z],
        land = 0
      keys.w = keys.boost = true
      for (let j = 0; j < 500; j++) {
        frame(0.01)
        peak = Math.max(peak, P.y - P.ground)
        air = Math.max(air, P.air)
        if (air > 0.23 && !P.air) {
          land = state.stunt?.metres || 0
          break
        }
      }
      keys.w = keys.boost = false
      return [
        i,
        launchPads[i][1],
        peak,
        air,
        land,
        P.damage,
        P.heat,
        Math.hypot(P.x - initial[0], P.z - initial[1]),
        P.x,
        P.z,
      ].map((n) => (typeof n === 'number' ? +n.toFixed(2) : n))
    }, i)
    console.log(run.join(' '))
    runs.push(run)
    if (run[4] < 5 || run[5]) await shot('ramp-' + i)
  }
  assert.deepEqual(errors, [])
  assert.ok(stadium.distance > 185 && !stadium.damage && !stadium.walk)
  assert.ok(trials.ready && trials.started && trials.reset && trials.quit && trials.finished === trials.total)
  assert.deepEqual(
    runs.filter((r) => r[4] < 5 || r[5]),
    [],
  )
} finally {
  await browser.close()
}
