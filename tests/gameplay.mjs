// Development-only. Use the real collision grid, NPCs and drivetrain in
// the browser, then advance fixed substeps for repeatable manoeuvres.
import assert from 'node:assert/strict'
import { chromium, webkit, devices } from 'playwright'
const [base = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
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
  await page.goto(base + '?start=jump' + (mode === 'safe' ? '&safe=1' : ''))
  await page.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 60000,
  })
  const go = async (id) => {
    await page.evaluate(async (id) => {
      const { stops } = await import('/src/coast.js')
      window.playa.state.coast(stops.find((s) => s[0] === id))
    }, id)
    await page.waitForTimeout(530)
  }
  for (const id of ['jump', 'pier-jump', 'sea']) {
    await go(id)
    const result = await page.evaluate((id) => {
      const {
        state: { P, keys, traffic },
        frame,
      } = playa
      const z = P.z
      let highest = 0,
        pitch = 0,
        water = 0,
        air = 0,
        landed = false
      keys.w = keys.boost = true
      for (let i = 0; i < (id === 'sea' ? 360 : id === 'jump' ? 455 : 272); i++) {
        frame(0.01)
        highest = Math.max(highest, P.y - P.ground)
        pitch = Math.max(pitch, P.pitch)
        air = Math.max(air, P.air)
        if (air > 0.25 && !P.air) landed = true
        if (P.afloat) water++
      }
      const { damage, heat } = P
      const outbound = P.z - z
      keys.w = keys.boost = false
      if (id === 'sea') {
        keys.s = true
        for (let i = 0; i < 1750 && P.z > z + 9; i++) frame(0.01)
        keys.s = false
      }
      return {
        id,
        highest,
        pitch,
        air,
        landed,
        water,
        outbound,
        inbound: P.z - z,
        damage,
        heat,
        wet: P.afloat,
        vehicles: traffic.length,
      }
    }, id)
    console.log(result)
    assert.equal(result.damage, 0)
    assert.equal(result.heat, 0)
    assert.ok(result.vehicles > 700)
    if (id === 'sea') {
      assert.ok(result.water > 80 && result.outbound > 40)
      assert.ok(result.inbound < 12 && !result.wet)
    } else assert.ok(result.highest > 1.2 && result.landed && result.pitch > 0.12)
  }
  const rides = await page.evaluate(async () => (await import('/src/pierPlan.js')).fairStops.map((s) => s[0]))
  assert.equal(rides.length, 13)
  for (const id of rides) {
    await go(id)
    const result = await page.evaluate(async (id) => {
      const { state, renderer, camera } = playa
      const frames = async (n) => {
        for (let i = 0; i < n; i++) await new Promise(requestAnimationFrame)
      }
      const { x, z } = state.focus
      const hint = state.railHelp
      state.action('KeyE', true)
      state.keys.w = id === 'dodgems'
      await frames(15)
      const name = state.ride?.name
      const a = camera.position.clone()
      await frames(10)
      const distance = camera.position.distanceTo(a)
      state.action('KeyC', true)
      await frames(5)
      state.keys.w = false
      const swapped = camera.position.distanceTo(a)
      state.action('KeyE', true)
      await frames(4)
      return {
        hint,
        name,
        distance,
        swapped,
        returned: !state.ride && state.P.walk && Math.hypot(x - state.focus.x, z - state.focus.z) < 2,
        loss: renderer.getContext().isContextLost(),
      }
    }, id)
    console.log(id, result)
    assert.match(result.hint, /Ride/)
    assert.ok(result.name && result.distance > 0.01 && result.swapped > 1 && result.returned && !result.loss)
  }
  await go('jump')
  const mix = await page.evaluate(() =>
    Array.from(new Set(playa.state.traffic.filter((t) => t.lane).map((t) => t.g.userData.i))),
  )
  for (const id of [43, 44, 46, 48, 49, 55, 61, 62, 68, 69, 70, 71, 72, 73, 89, 90, 95, 96, 97])
    assert.ok(mix.includes(id), 'Missing traffic model ' + id)
  const bumps = await page.evaluate(() => {
    const { state, frame, law } = playa
    const { traffic, P, keys, patrol } = state
    const lane = traffic.find((c) => c.g.userData.type === 'sedan')
    const reset = () => {
      const { x, z, angle } = P
      Object.assign(lane, {
        x: x - 5.2 * Math.sin(angle),
        z: z + 5.2 * Math.cos(angle),
        angle,
        ground: undefined,
        y: P.y,
        spin: 0,
        hit: 1,
        lane: null,
        speed: 0,
        vx: 17 * Math.sin(angle),
        vz: -17 * Math.cos(angle),
      })
      state.epoch++
    }
    reset()
    for (let i = 0; i < 23; i++) frame(0.01)
    const rear = { heat: P.heat, speed: P.speed, gap: Math.hypot(P.x - lane.x, P.z - lane.z) }
    // Place a stopped vehicle ahead and hit it under power.
    state.action('KeyR', true)
    for (let i = 0; i < 151; i++) frame(0.01)
    Object.assign(lane, {
      x: P.x + 6.4 * Math.sin(P.angle),
      z: P.z - 6.4 * Math.cos(P.angle),
      y: P.y,
      angle: P.angle,
      hit: 0,
      vx: 0,
      vz: 0,
      ground: undefined,
    })
    P.vx = Math.sin(P.angle) * 21
    P.vz = -Math.cos(P.angle) * 21
    keys.w = true
    state.epoch++
    for (let i = 0; i < 23; i++) frame(0.01)
    keys.w = false
    const ram = {
      heat: P.heat,
      charge: P.charge,
      push: Math.hypot(lane.vx, lane.vz),
      active: patrol[0].active,
    }
    law.clear()
    state.action('KeyR', true)
    law.offence('Vehicle theft')
    frame(0.01)
    const cop = patrol[0]
    Object.assign(cop, {
      x: P.x - 5.6 * Math.sin(P.angle),
      z: P.z + 5.6 * Math.cos(P.angle),
      angle: P.angle,
      y: P.y,
      ground: undefined,
      vx: 0,
      vz: 0,
    })
    const history = []
    for (let i = 0; i < 360; i++) {
      frame(0.01)
      if (i % 80 === 0) history.push(P.custody)
    }
    return { rear, ram, history, busted: !P.heat && Math.hypot(P.x + 178.4, P.z - 593.49) < 6 }
  })
  console.log(bumps)
  assert.ok(bumps.rear.heat === 0 && bumps.rear.speed > 3 && bumps.rear.gap >= 4.59)
  assert.ok(bumps.ram.heat === 1 && bumps.ram.push > 3 && bumps.ram.active)
  assert.ok(bumps.busted)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
