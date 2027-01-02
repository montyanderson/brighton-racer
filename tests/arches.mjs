import assert from 'node:assert/strict'
import { chromium, webkit, devices } from 'playwright'
import { muteTestPage } from './quiet.mjs'
const [base = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
const errors = []
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
try {
  const page = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 }
      : { viewport: { width: 1200, height: 680 } },
  )
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.addInitScript(muteTestPage)
  await page.goto(base + '?start=metropole-ramp' + (mode === 'safe' ? '&safe=1' : ''))
  await page.waitForFunction(() => window.playa && document.getElementById('startup').hidden, null, {
    timeout: 40000,
  })

  const routes = await page.evaluate(async () => {
    const { frame, state, scene } = playa
    const { keys, P } = state
    const { rampArrival, edgePoint, centreAxes, edgeAt, edgeAngle, piazzaFloor } =
      await import('/src/piazzaPlan.js')
    if (!window.testAudioMuted) throw Error('Expected muted browser')
    for (const site of ['goldenSpiral', 'kingArches']) {
      if (!scene.getObjectByName('Landmark · ' + site)) throw Error('Missing ' + site)
    }
    const out = []
    for (const direction of [-1, 1]) {
      const arrival =
        direction === 1
          ? ['metropole-ramp', 'Up', ...edgePoint(119, 2.12), edgeAngle + Math.PI / 2]
          : rampArrival
      state.coast(arrival)
      keys.w = true
      let err = 0,
        speed = 0,
        drift = 0,
        i = 0,
        u,
        d
      for (; i < 810; i++) {
        frame(1 / 120)
        const [a, b] = centreAxes(P.x, P.z)
        u = a
        d = b - edgeAt(u)
        const floor = piazzaFloor(P.x, P.z, P.y)
        if (!Number.isFinite(floor) || P.afloat) throw Error('Lost road at ' + [u, d, P.y])
        speed = Math.max(speed, P.speed)
        err = Math.max(err, Math.abs(P.y - floor))
        drift = Math.max(drift, Math.abs(d - 2.12))
        if (direction === -1 ? u < 99 : u > 227) break
      }
      keys.w = false
      out.push({ direction, u, d, err, speed, drift, damage: P.damage })
    }
    return out
  })
  console.log(mode, routes)
  assert.ok(routes[0].u < 99 && routes[1].u > 227)
  for (const run of routes) {
    assert.ok(run.err < 0.4 && run.drift < 1.1 && run.speed > 9 && run.damage === 0)
  }
  const doors = await page.evaluate(async () => {
    const { state, driver, frame } = playa
    const {
      archTenants,
      archCounter,
      kiosks,
      pumpSteps,
      edgePoint,
      edgeAt,
      bayU,
      centreAxes,
      edgeAngle,
      stairsY,
      centrePoint,
    } = await import('/src/piazzaPlan.js')
    const { atDoor, crossDoor, leavingShop } = await import('/src/interiors.js')
    const { floorAt } = await import('/src/people.js')
    const p = driver.g.position
    function go(t) {
      state.keys.w = true
      for (let j = 0; j < t * 120; j++) frame(1 / 120)
      state.keys.w = false
    }
    const result = []
    for (const t of archTenants) {
      const u = bayU(t.door)
      const [x, z] = edgePoint(u, 1.46)
      state.visitGarden([t.name, x, z, edgeAngle])
      state.P.eye = true
      const door = atDoor(p, edgeAngle)
      if (!door || door[4] !== t.name || !crossDoor(door)) throw Error('Missing door ' + t.name)
      if (atDoor({ x, z, y: 0.7 }, edgeAngle)?.[4] === t.name) throw Error('Door on upper level')
      go(1.02)
      if (t.first === 85) {
        state.action('KeyE', true)
        state.action('KeyE', false)
        if (state.coffeeUntil < state.time + 44) throw Error('Coffee boost failed')
      }
      const [a, v] = centreAxes(p.x, p.z)
      const exit = atDoor(p, edgeAngle + Math.PI)
      result.push([t.first, a - u, v - edgeAt(a), p.y, leavingShop(exit)])
      state.P.look += Math.PI
      go(1.01)
      if (p.y > -1 || centreAxes(p.x, p.z)[1] - edgeAt(u) < 0.62)
        throw Error('Cannot leave ' + t.name + ' ' + [a, v, p.y])
    }
    for (let v = -11.75; v < -4.2; v += 0.04) {
      if (Math.abs(floorAt(...centrePoint(37, v)) - stairsY(v)) > 0.016) throw Error('Stair floor')
    }
    for (const k of kiosks) {
      const [x, z] = edgePoint(k.u, k.d + 1.39)
      state.visitGarden([k.shop[4], x, z, edgeAngle])
      if (archCounter(p) !== k.order) throw Error('No service at ' + k.shop[4])
    }
    for (const dir of [1, -1]) {
      const start = dir === 1 ? 232.84 : 263.21
      state.visitGarden(['Steps', ...edgePoint(start, 1.257), edgeAngle + (dir * Math.PI) / 2])
      go(4.64)
      const [u, v] = centreAxes(p.x, p.z)
      if (Math.abs(u - 247.9) > 2.5 || Math.abs(p.y - pumpSteps(u)) > 0.026)
        throw Error('Stair to landing ' + [dir, u, v, p.y])
    }
    return result
  })
  console.log(mode, doors)
  for (const [, x, d, y, exit] of doors) assert.ok(Math.abs(x) < 0.25 && d < -1.29 && y < -2 && exit)
  // The old piles are intentionally outside the phone draw radius at
  // the upper ramp. Approach from the seaward side of the square.
  await page.evaluate(async () => {
    const { spiralArrival } = await import('/src/piazzaPlan.js')
    playa.state.coast(spiralArrival)
  })
  await page.waitForFunction(() => !!playa.scene.getObjectByName('Landmark · oldPiles'), null, {
    timeout: 6100,
  })
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
