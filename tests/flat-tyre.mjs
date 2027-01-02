// Full workshop and roadside paths against a muted local development build.
import assert from 'node:assert/strict'
import { chromium, webkit, devices } from 'playwright'
import { muteTestPage } from './quiet.mjs'
const [base = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
const b = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
try {
  const page = await b.newPage(
    phone
      ? {
          ...devices['iPhone 13'],
          viewport: mode === 'portrait' ? { width: 390, height: 844 } : { width: 844, height: 390 },
          deviceScaleFactor: 1,
        }
      : { viewport: { width: 1280, height: 720 } },
  )
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(muteTestPage)
  const key = (code) =>
    phone
      ? page.locator('#touch [data-key="Key' + code + '"]').tap({ timeout: 5000 })
      : page.keyboard.press(code.toLowerCase())
  const wait = (fn) => page.waitForFunction(fn, null, { timeout: 10000 })
  await page.goto(base + '?start=flat-tyre&car=gt' + (phone ? '&safe=1' : ''))
  await page.waitForFunction(() => window.playa && document.getElementById('startup').hidden, null, {
    timeout: 60000,
  })
  await wait(() => playa.car.wear.tyres?.flat[0] === 1)
  const initial = await page.evaluate(() => {
    const { state, car } = playa
    state.traffic.length = 0
    state.epoch++
    return [state.P.damage, car.wheels[0].hub.position.y, car.wheels[1].hub.position.y]
  })
  assert(initial[0] > 0 && initial[1] + 0.056 < initial[2])
  await key('F')
  await wait(() => playa.state.railHelp?.includes('Change tyre'))
  await key('E')
  await wait(() => playa.state.job?.lift > 0.093)
  await key('E')
  await wait(() => !playa.state.job)
  assert.equal(await page.evaluate(() => playa.car.wear.tyres.count), 1, 'cancel before fitting')
  await key('E')
  await wait(() => playa.state.job?.out > 0.115)
  const lifted = await page.evaluate(() => {
    const { car, state, camera } = playa
    return [
      car.wheels[0].hub.position.y,
      car.wheels[0].hub.position.x,
      state.P.walk,
      Number.isFinite(camera.quaternion.x),
    ]
  })
  assert.ok(lifted[0] > 0.39 && lifted[1] < -1.019 && lifted[2] && lifted[3])
  await wait(() => !playa.state.job)
  assert.deepEqual(
    await page.evaluate(() => {
      const { car, state } = playa
      return [state.P.damage, !!car.wear.tyres, car.wheels[0].hub.position.x, !!car.wheels[0].patch]
    }),
    [initial[0], false, -0.923, false],
    'replace only the tyre',
  )
  await key('F')
  await wait(() => !playa.state.P.walk)
  const garage = await page.evaluate(() => {
    const { state, frame, car } = playa,
      { P, keys } = state
    const x = P.x,
      z = P.z
    // Two cuts balance steering while the car enters the workshop.
    car.deform(0.92, 1.42, 29)
    car.deform(-0.92, 1.42, 29)
    P.damage = car.wear.total
    const count = car.wear.tyres.count
    for (let i = 0; i < 600 && P.damage; i++) {
      keys.w = !state.serviceHelp && P.speed < 4
      keys.brake = !!state.serviceHelp
      frame(1 / 60)
    }
    keys.w = keys.brake = false
    return { count, gap: Math.hypot(P.x - x, P.z - z), damage: P.damage, tyres: !!car.wear.tyres }
  })
  assert.ok(
    garage.count === 2 && garage.gap > 9 && garage.damage === 0 && !garage.tyres,
    JSON.stringify(garage),
  )
  const hit = await page.evaluate(async () => {
    const { state, frame, car, localWalls } = playa,
      { P } = state
    const { gates } = await import('/src/speedPlan.js')
    state.startSpeed(gates[1])
    const c = Math.cos(P.angle),
      s = Math.sin(P.angle)
    const x = P.x - 1.24 * c + 1.71 * s,
      z = P.z - 1.24 * s - 1.71 * c
    const wall = { x, z, c: -s, s: c, X: x - s * 0.78, Z: z + c * 0.78, length: 0.78, h: 7, min: -4 }
    const barriers = localWalls(P)
    barriers.push(wall)
    P.vx = -26 * c
    P.vz = -26 * s
    try {
      for (let i = 0; i < 4; i++) frame(1 / 75)
      return { tyre: car.wear.tyres?.worst, damage: P.damage }
    } finally {
      barriers.pop()
    }
  })
  assert.equal(hit.tyre, 0, JSON.stringify(hit))
  assert.ok(hit.damage > 2)
  await key('R')
  await wait(() => !playa.car.wear.tyres)
  assert.ok(await page.evaluate(() => window.testAudioMuted))
  assert.deepEqual(errors, [])
  console.log(
    mode,
    'wheel collision, interrupted swap, tyre replacement, bay repair and recovery passed',
    garage,
    hit,
  )
} finally {
  await b.close()
}
