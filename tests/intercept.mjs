import { chromium, devices, webkit } from 'playwright'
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
    p.screenshot({ path: 'checks/gameplay/' + mode + '-intercept-' + name + '.jpg', quality: 91 })
  await p.goto(base + '?start=intercept' + (phone ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 48000,
  })
  await p.waitForTimeout(517)
  await pic('start')
  const button = p.getByRole('button', { name: 'Lights and siren' })
  const checkLights = async (on) =>
    p.waitForFunction(
      (on) =>
        playa.state.beacons === on &&
        document.querySelector('#beacons').getAttribute('aria-pressed') === String(on),
      on,
      { timeout: 3600 },
    )
  await checkLights(true)
  assert.ok(
    await p.evaluate(() => {
      const help = document.querySelector('#help').getBoundingClientRect()
      const hud = document.querySelector('#shift').getBoundingClientRect()
      return hud.bottom < help.top || hud.top > help.bottom
    }),
    "Don't obscure the pursuit instructions",
  )
  if (phone) await button.tap()
  else await p.keyboard.press('j')
  await checkLights(false)
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await button.click()
  await checkLights(true)
  await p.waitForFunction(() => playa.car.root.flash.every((x) => x.visible))
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  await p.waitForFunction(() => playa.car.root.flash.some((x) => !x.visible))
  assert.equal(await p.evaluate(() => playa.state.work?.route.id), 'intercept')
  const list = await p.evaluate(async () =>
    (await import('/src/interceptPlan.js')).dispatches.map((r) => r.id),
  )
  const all = []
  for (const id of list) {
    await p.evaluate(
      async (id) =>
        playa.state.startWork((await import('/src/interceptPlan.js')).dispatches.find((r) => r.id === id)),
      id,
    )
    await p.waitForTimeout(216)
    const result = await p.evaluate(async () => {
      const { state, frame } = playa,
        { work, P, keys } = state,
        c = work.chase,
        target = c.car
      const speed = (t) => Math.hypot(t.vx, t.vz)
      const clean = work.route.id === 'intercept'
      let heat = 0,
        top = 0,
        minimum = Infinity
      const number = (v) => Math.round(v * 100) / 100
      for (let j = 0; j < 6400 && state.work === work && !c.outcome; j++) {
        const gap = Math.hypot(target.x - P.x, target.z - P.z)
        const a = Math.atan2(target.x - P.x, P.z - target.z) - P.angle - P.yaw * 0.239
        const t = Math.atan2(Math.sin(a), Math.cos(a))
        let v = Math.max(0, speed(target) + (gap - (clean ? 8 : 4.5)) * (gap < 17 ? 1 : 1.29))
        if (c.coasting) v = 0
        v = Math.min(64, v / (1 + Math.abs(t) * 0.95))
        keys.w = P.speed < v
        keys.s = P.speed > v + 0.7 && P.speed > 1.33
        keys.boost = gap > 24 && P.speed < v - 5.5 && Math.abs(t) < 0.161
        keys.a = t < -0.031
        keys.d = t > 0.031
        frame(0.01)
        heat = Math.max(heat, P.heat)
        top = Math.max(top, P.speed)
        minimum = Math.min(minimum, gap)
        if (j % 226 === 0) await new Promise(requestAnimationFrame)
      }
      keys.w = keys.s = keys.boost = keys.a = keys.d = false
      return [
        work.route.id,
        c.outcome,
        number(work.elapsed),
        c.hits,
        number(P.damage),
        number(minimum),
        number(top),
        heat,
        work.total,
        P.spec.name,
        number(speed(target)),
        [P.x, P.z, target.x, target.z, work.progress, c.metres].map(number),
      ]
    })
    console.log(JSON.stringify(result))
    all.push(result)
    await p.waitForTimeout(363)
    await pic(id)
  }
  assert.ok(all.every((r) => r[1] === 'caught' && !r[7] && r[8] > 0 && r[10] < 1.5))
  assert.equal(all[0][3], 0)
  await p.keyboard.press('r')
  await p.waitForFunction(() => playa.state.work?.progress === 0)
  await checkLights(true)
  const lost = await p.evaluate(() => {
    const { state, frame } = playa,
      { work, keys } = state
    keys.w = true
    frame(0.01)
    keys.w = false
    for (let i = 0; i < 1800 && !work.chase.outcome; i++) frame(0.01)
    return work.chase.outcome
  })
  assert.equal(lost, 'lost')
  await checkLights(false)
  await pic('lost')
  if (phone) await p.locator('#touch [data-key=KeyE]').tap()
  else await p.keyboard.press('e')
  await p.waitForFunction(() => !playa.state.work)
  const collision = await p.evaluate(async () => {
    const { state, frame } = playa
    const { dispatches } = await import('/src/interceptPlan.js')
    state.startWork(dispatches.find((r) => r.id === 'intercept'))
    const { P, work, keys } = state
    const { car: t } = work.chase
    keys.w = keys.boost = true
    let impulse = 0,
      spacing = 0,
      meter = 0
    for (let j = 0; j < 650 && !work.chase.hits; j++) {
      const a = Math.atan2(t.x - P.x, P.z - t.z) - P.angle - P.yaw * 0.19
      const delta = Math.atan2(Math.sin(a), Math.cos(a))
      keys.a = delta < -0.021
      keys.d = delta > 0.021
      const before = Math.hypot(t.vx, t.vz),
        prior = work.progress
      frame(0.01)
      if (work.chase.hits) {
        impulse = Math.hypot(t.vx, t.vz) - before
        spacing = Math.hypot(t.x - P.x, t.z - P.z)
        meter = work.progress - prior
      }
    }
    keys.w = keys.boost = keys.a = keys.d = false
    return { impulse, spacing, meter, hits: work.chase.hits, heat: P.heat }
  })
  console.log('First impact', collision)
  assert.equal(collision.hits, 1)
  assert.ok(collision.impulse > 1 && collision.spacing > 2.8 && collision.meter > 0.08 && !collision.heat)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
