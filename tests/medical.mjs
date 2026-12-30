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
    p.screenshot({ path: 'checks/gameplay/' + mode + '-medical-' + name + '.jpg', quality: 91 })
  await p.goto(base + '?start=ambulance' + (phone ? '&safe=1' : ''))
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
  if (phone) await button.tap()
  else await p.keyboard.press('j')
  await checkLights(false)
  await button.click()
  await checkLights(true)
  const calls = await p.evaluate(async () =>
    (await import('/src/workPlan.js')).shifts.filter((s) => s.medic).map((s) => s.id),
  )
  assert.equal(calls.length, 7)
  for (const id of calls) {
    if (id !== calls[0])
      await p.evaluate(async (id) => {
        const { shifts } = await import('/src/workPlan.js')
        playa.state.startWork(shifts.find((s) => s.id === id))
      }, id)
    await checkLights(true)
    for (const i of [0, 1]) {
      const check = await p.evaluate((i) => {
        const { state, roadLevel, frame, car } = playa
        const { P, work } = state
        state.traffic.length = 0
        const l = work.route.legs[i]
        const x = l.x - 1.4 * Math.sin(l.angle),
          z = l.z + 1.4 * Math.cos(l.angle)
        Object.assign(P, {
          x,
          z,
          angle: l.angle,
          cam: l.angle,
          y: roadLevel(x, z),
          speed: 0,
          steer: 0,
          air: 0,
          vx: 0,
          vz: 0,
          vy: 0,
          yaw: 0,
          ground: undefined,
        })
        state.keys.brake = true
        state.epoch++
        for (let t = 0; t < 47; t++) frame(0.025)
        return [work.index, work.near, work.progress, car.root.doors?.length, state.wp.label, work.comfort]
      }, i)
      assert.equal(check[0], i)
      assert.ok(check[1] && check[2] > 0.27, JSON.stringify(check))
      assert.equal(check[3], 2)
      await p.waitForFunction(() => playa.car.root.doors.every((door) => Math.abs(door.rotation.y) > 1.6))
      const [hud, cam] = await p.evaluate(() => {
        const crew = playa.scene.getObjectByName('Stretcher crew')
        if (!crew.visible || !crew.children.some((q) => q.isInstancedMesh))
          throw Error('Missing transfer crew')
        for (const q of crew.children)
          if (q.isInstancedMesh && !q.instanceMatrix.array.every(Number.isFinite))
            throw Error('Invalid crew pose')
        const { camera } = playa
        const rect = (id) => document.querySelector(id).getBoundingClientRect()
        const hud = rect('#shift'),
          base = rect('#help')
        return [
          hud.right <= innerWidth + 1 && hud.left >= -1 && (base.top >= hud.bottom || hud.top >= base.bottom),
          camera.position.y,
        ]
      })
      if (id === calls[0]) {
        await pic(i ? 'arrive' : 'load')
        await p.waitForFunction(() => playa.state.work?.progress > 0.629)
        await pic(i ? 'unload' : 'stow')
      }
      console.log(id, check[4], check[5], hud, cam)
      assert.ok(hud, 'Status must remain clear of the instructions')
      if (i) assert.ok(cam < 44.4, 'Keep camera below A&E canopy')
      await p.evaluate((i) => {
        const { state, frame } = playa
        for (let n = 0; n < 135 && state.work?.index === i; n++) frame(0.025)
        state.keys.brake = false
      }, i)
      await p.waitForFunction(() => playa.car.root.doors.every((door) => Math.abs(door.rotation.y) < 0.01))
    }
    const report = await p.evaluate(() => playa.state.lastShift)
    assert.equal(report.id, id)
    assert.ok(report.total > 0 && report.comfort >= 0.99)
    await checkLights(false)
  }
  await p.evaluate(async () =>
    playa.state.startWork((await import('/src/workPlan.js')).shifts.find((s) => s.id === 'ambulance')),
  )
  await p.keyboard.press('r')
  await checkLights(true)
  await p.keyboard.press('e')
  await checkLights(false)
  assert.ok(
    await p.evaluate(
      () =>
        !playa.state.work &&
        document.querySelector('#shift').hidden &&
        !document.querySelector('#shift').dataset.medic,
    ),
  )
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
