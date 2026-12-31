import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { muteTestPage } from './quiet.mjs'

const [base = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
const dir = 'checks/freshfield/' + mode
await mkdir(dir, { recursive: true })
try {
  const p = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 }
      : { viewport: { width: 1160, height: 696 } },
  )
  await p.addInitScript(muteTestPage)
  const errors = []
  p.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text().slice(0, 138))
  })
  p.on('pageerror', (e) => errors.push((e.stack || e.message).slice(0, 491)))
  await p.goto(base + '?start=storage&power=low' + (phone ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 65000,
  })
  const frames = (n = 20) =>
    p.evaluate(async (n) => {
      for (let i = 0; i < n; i++) await new Promise(requestAnimationFrame)
    }, n)
  assert(await p.evaluate(() => window.testAudioMuted))
  const shot = async (name) => p.screenshot({ path: dir + '/' + name + '.jpg', quality: 92 })

  await frames(14)
  await shot('canopy')
  const result = await p.evaluate(async () => {
    const { P, keys } = playa.state
    const { storage } = await import('/src/centre/plan.js')
    const { bay, exit, level } = await import('/src/freshfield/plan.js')
    const point = () => storage.local(P.x, P.z)
    const [sx, sv] = point()
    const trace = [],
      bumps = []
    const { nearest, relief } = playa.crossings
    const { portal } = await import('/src/freshfield/plan.js')
    function wheel(u, v) {
      const c = Math.cos(P.angle),
        s = Math.sin(P.angle)
      const x = P.x + c * u - s * v,
        z = P.z + s * u + c * v
      const r = nearest(x, z, true)
      return [portal.local(x, z)[1], playa.roadLevel(x, z) - relief(x, z), r.distance - 0.5 * r.width].map(
        (n) => +n.toFixed(3),
      )
    }
    const tyres = () => {
      const a = P.spec?.axle ?? 1.43,
        w = P.spec?.track ?? 0.923
      return [wheel(w, -a), wheel(-w, -a), wheel(w, a), wheel(-w, a)]
    }
    let previous = tyres()
    let rear = 0,
      heightError = 0,
      roof = false,
      step = 0,
      lastY = P.y
    // Follow a half circle linking the bays. Only the normal drive,
    // brake and steer inputs are used from the public arrival position.
    const guide = []
    for (let z = 14; z >= -24; z--) guide.push([bay, z])
    for (let i = 1; i <= 28; i++) {
      const turn = (i * Math.PI) / 28,
        r = (bay - exit) * 0.5
      guide.push([exit + r + r * Math.cos(turn), -24 - r * Math.sin(turn)])
    }
    for (let z = -23; z <= 18; z++) guide.push([exit, z])
    let index = 0
    for (let i = 0; i < 2200; i++) {
      const [u, v] = point()
      while (index < guide.length && Math.hypot(guide[index][0] - u, guide[index][1] - v) < 3.94) index++
      if (index >= guide.length) break
      const [U, V] = guide[index]
      const dir = storage.a + Math.atan2(U - u, v - V) - P.angle
      const angle = Math.atan2(Math.sin(dir), Math.cos(dir))
      keys.a = angle < -0.047
      keys.d = angle > 0.047
      keys.w = P.speed < 6.2
      keys.s = P.speed > 7.1
      playa.frame(0.01)
      rear = Math.min(rear, v)
      roof ||= !!P.roof || !!P.air
      if (v < 8) heightError = Math.max(heightError, Math.abs(P.y - level - 0.18))
      const wheels = tyres()
      if (Math.abs(P.y - lastY) > 0.009) bumps.push([Math.round(i), +v.toFixed(3), previous, wheels])
      previous = wheels
      step = Math.max(step, Math.abs(P.y - lastY))
      lastY = P.y
      if (i % 125 === 0) trace.push([u, v, P.speed].map((q) => +q.toFixed(2)))
    }
    keys.a = keys.d = keys.w = keys.s = false
    const [x, z] = point()
    return {
      sx,
      sv,
      x,
      z,
      index,
      rear,
      roof,
      heightError,
      step,
      bumps,
      trace,
      damage: P.damage,
      lost: playa.renderer.getContext().isContextLost(),
    }
  })
  console.log('bay drive', JSON.stringify(result))
  // Real render frames, moving from the street into cover in the rain.
  await p.evaluate(async () => {
    const { storageVisit } = await import('/src/freshfield/plan.js')
    playa.state.coast(storageVisit)
  })
  await frames(7)
  await p.keyboard.press('t')
  await p.waitForFunction(() => !document.querySelector('.rain').hidden)
  await p.keyboard.down('w')
  await p.waitForFunction(
    () => {
      const { P } = playa.state
      return Math.hypot(P.x - 896, P.z - 358) > 19
    },
    null,
    { timeout: 11000 },
  )
  await p.keyboard.up('w')
  await p.keyboard.down('s')
  await p.waitForFunction(() => playa.state.P.speed < 1.11, null, { timeout: 4500 })
  await p.keyboard.up('s')
  await frames(7)
  const wet = await p.evaluate(async () => {
    const { storage } = await import('/src/centre/plan.js')
    const { P } = playa.state
    return {
      pos: storage.local(P.x, P.z),
      camera: playa.camera.position.y,
      dry: document.querySelector('.rain').hidden,
      damage: P.damage,
      heat: P.heat,
    }
  })
  console.log('under cover', JSON.stringify(wet))
  await shot('covered')
  assert(wet.pos[1] < -4 && wet.pos[1] > -35 && wet.camera < 34.37 && wet.dry && !wet.damage && !wet.heat)
  await p.keyboard.press('t')
  await p.evaluate(async () => {
    const { tunnelVisit } = await import('/src/freshfield/plan.js')
    playa.state.coast(tunnelVisit)
    document.body.classList.add('cinematic')
  })
  await frames(17)
  await shot('cutting')
  for (const [id, u, v, a, tilt] of [
    ['unit', 24.89, 15.19, -0.655, -0.125],
    ['bay', 21.431, -6.15, 0, -0.024],
    ['lift', 21.19, -32.3, 0, -0.091],
    ['yard', 1, 10, 0.724, -0.083],
    ['turn', 6.23, -31.07, 2.81, -0.097],
  ]) {
    await p.evaluate(
      async ([u, v, a, tilt]) => {
        const { storage } = await import('/src/centre/plan.js')
        const { state } = playa
        state.visitGarden(['Unit', ...storage.point(u, v), storage.a + a])
        state.P.tilt = tilt
        state.P.eye = true
        document.querySelector('#announce').style.opacity = 0
      },
      [u, v, a, tilt],
    )
    await frames(12)
    await shot(id)
  }
  assert.deepEqual(errors, [])
  assert(Math.abs(result.sx - 21.31) < 0.24 && result.sv > 13)
  assert(!result.roof && !result.damage && !result.lost)
  assert(result.rear < -31 && result.z > 10 && Math.abs(result.x - 3.45) < 0.88)
  assert(result.heightError < 0.022 && result.step < 0.012)
} finally {
  await browser.close()
}
