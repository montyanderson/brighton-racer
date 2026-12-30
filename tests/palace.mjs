// Integration checks on the private Vite instrumentation. The aim points
// are projected from the real 3D cabinet into CSS pixels, then sent as
// mouse or touch input to catch shifts caused by the mobile viewport.
import { muteTestPage } from './quiet.mjs'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit, devices } from 'playwright'
const [base = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
const phone = mode !== 'desktop'
assert.equal(new URL(base).hostname, '127.0.0.1')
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
      ? {
          ...devices['iPhone 13'],
          viewport: mode === 'wide' ? { width: 844, height: 390 } : { width: 390, height: 844 },
          deviceScaleFactor: 1,
        }
      : { viewport: { width: 1440, height: 810 } },
  )
  await p.addInitScript(muteTestPage)
  const errors = []
  p.on('pageerror', (e) => {
    if (!errors.length) console.error(e.message)
    errors.push(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error' || m.text().includes('NaN')) errors.push(m.text().slice(0, 132))
  })
  const tick = () =>
    p.evaluate(
      () =>
        new Promise((d) =>
          requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => d()))),
        ),
    )
  async function go(id) {
    await p.evaluate(async (id) => {
      const { stops } = await import('/src/coast.js')
      playa.state.coast(stops.find((s) => s[0] === id))
    }, id)
    await tick()
  }
  async function pic(id) {
    await tick()
    await p.screenshot({ path: 'checks/gameplay/' + mode + '-palace-' + id + '.jpg', quality: 92 })
    assert.deepEqual(errors, [])
  }
  async function press(action, code) {
    if (phone) await p.locator(`[data-game="${action}"]`).tap()
    else await p.keyboard.press(code)
  }
  async function aim(index) {
    const [x, y] = await p.evaluate(async (i) => {
      const {
        camera,
        scene,
        state: { ride },
      } = playa
      const m = ride.cabinet,
        q = ride.round
      const { shoal } = await import('/src/arcadePhysics.js')
      const target =
        m.i === 0
          ? q.pieces[i]
          : m.i === 2
            ? shoal(q.time + 0.476)[i]
            : { x: Math.sin(i * 1.191) * 0.62, z: -0.86 }
      const v = camera.position.clone().set(target.x, [1.091, 1.254, 1.193][m.i], target.z)
      scene.getObjectByName(m.name).localToWorld(v)
      v.project(camera)
      return [((v.x + 1) * innerWidth) / 2, ((1 - v.y) * innerHeight) / 2]
    }, index)
    assert.equal(
      await p.evaluate(([x, y]) => document.elementFromPoint(x, y)?.className, [x, y]),
      'machineAim',
    )
    if (phone) await p.touchscreen.tap(x, y)
    else await p.mouse.click(x, y)
  }
  const query = '?start=claw' + (phone ? '&safe=1' : '')
  await p.goto(base + query)
  const ready = () =>
    p.waitForFunction(
      () => window.playa && document.querySelector('#startup').hidden && playa.state.ride?.cabinet,
      null,
      { timeout: 42000 },
    )
  await ready()
  await tick()
  await p.waitForTimeout(283)
  await pic('claw')
  await press('camera', 'c')
  await tick()
  await aim(8)
  await press('play', 'Space')
  await p.waitForFunction(() => playa.state.ride.round.active > 1.14)
  await pic('lift')
  await p.waitForFunction(() => !playa.state.ride.round.active)
  const result = () => p.evaluate(() => playa.state.ride.round.score)
  assert.equal(await result(), 1)
  await press('shelf', 'i')
  await pic('collection')
  const earned = p.locator('.prizes button:enabled')
  assert.equal(await earned.count(), 1)
  assert.equal(await earned.getAttribute('aria-pressed'), 'true')
  await earned.click()
  assert.equal(await earned.getAttribute('aria-pressed'), 'false')
  await earned.click()
  await press('back', 'i')
  await press('exit', 'e')
  await tick()
  assert.match(await p.evaluate(() => playa.state.railHelp), /Play Prize Grabber/)
  await p.keyboard.press('e')
  await ready()
  await go('pusher')
  await pic('penny')
  for (let n = 0; n < 12; n++) {
    await p.waitForFunction(() => playa.state.ride.round.wait <= 0)
    await aim(n)
    await press('play', 'Space')
    assert.equal(await p.evaluate(() => playa.state.ride.round.left), 11 - n, 'missed drop ' + (n + 1))
  }
  await p.waitForFunction(() => playa.state.ride.round.done)
  const score = await result()
  assert.ok(score > 0)
  await pic('payout')
  await press('play', 'Space')
  assert.equal(await p.evaluate(() => playa.state.ride.round.left), 12)
  await go('ducks')
  await pic('ducks')
  for (let j = 0; j < 3 && (await result()) === 0; j++) {
    await aim(10)
    await press('play', 'Space')
    await p.waitForFunction(() => !playa.state.ride.round.active)
  }
  assert.ok((await result()) > 0)
  await press('exit', 'e')
  await pic('pond')
  await p.reload()
  await ready()
  await press('shelf', 'i')
  assert.ok((await p.locator('.prizes button:enabled').count()) >= 2)
  await pic('prizes')
  await press('back', 'i')
  await press('exit', 'e')
  await go('pier-drive')
  await p.keyboard.press('c')
  await p.keyboard.press('c')
  await pic('dash')
  assert.equal(await p.evaluate(() => playa.camera.getObjectByName('Palace Pier souvenir')?.visible), true)
  for (const [id, end] of [
    ['clock', 61],
    ['arcade-drive', 159.1],
    ['palace', 143],
  ]) {
    await go(id)
    await pic(id)
    const course = await p.evaluate(
      async ([id, end]) => {
        const { locatePier } = await import('/src/palacePlan.js')
        const { state, frame, cameraUpdate, camera } = playa
        const { P, keys } = state
        const point = () => locatePier(state.focus.x, state.focus.z)
        let u0 = point()[0],
          max = 0,
          height = 0
        for (let i = 0; i < 2822; i++) {
          const [u, v] = point()
          if (v >= end) break
          max = Math.max(max, Math.abs(u - u0))
          keys.w = P.walk || P.speed < 9
          frame(0.01)
          if (i % 9 === 0) {
            cameraUpdate(0.081)
            if (v > 75 && v < 143) height = Math.max(height, camera.position.y)
          }
          if (i % 265 === 0) await new Promise(requestAnimationFrame)
        }
        keys.w = false
        return { id, at: point(), max, height, damage: P.damage, heat: P.heat }
      },
      [id, end],
    )
    console.log(course)
    assert.ok(course.at[1] >= end)
    assert.ok(course.height < 3.67)
    assert.equal(course.damage, 0)
    assert.equal(course.heat, 0)
    assert.ok(course.max < 0.61)
  }
  assert.deepEqual(errors, [])
  console.log(
    'Cabinets, ' + score + ' points, saved prizes, cockpit, clock and both passage tests passed',
    mode,
  )
} finally {
  await browser.close()
}
