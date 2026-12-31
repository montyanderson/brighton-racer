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
const dir = 'checks/roofs/' + mode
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
  p.on('pageerror', (e) => errors.push(e.message.slice(0, 170)))
  await p.goto(base + '?start=jump-roofs&power=low' + (phone ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 65000,
  })
  const frames = (n = 20) =>
    p.evaluate(async (n) => {
      for (let i = 0; i < n; i++) await new Promise(requestAnimationFrame)
    }, n)
  assert(await p.evaluate(() => window.testAudioMuted))
  await frames()
  // Ease over an eave at walking pace. The rear bumper is still above
  // the old roof when the front drops to street level.
  const edge = await p.evaluate(async () => {
    const { roofscape, state, frame } = playa
    const { P } = state
    const { jumps } = await import('/src/jumps.js')
    const { resetChassis } = await import('/src/chassis.js')
    const j = jumps.find((j) => j.roof === 'roofs')
    function point(u, v) {
      return [j.x + j.c * u + j.s * v, j.z + j.s * u - j.c * v]
    }
    const v = 100
    const r = roofscape.at(...point(0, v))
    let u = 0
    while (u > -90 && roofscape.at(...point(u - 0.01, v)) === r) u -= 0.01
    const trials = []
    for (const speed of [0.57, 1.45, 2.62, 4.8]) {
      const [x, z] = point(u + 0.04, v)
      resetChassis(P)
      Object.assign(P, {
        x,
        z,
        y: r.y,
        roof: r,
        ground: r.y,
        speed,
        angle: j.angle - Math.PI * 0.5,
        cam: j.angle - Math.PI * 0.5,
        vx: -j.c * speed,
        vz: -j.s * speed,
        yaw: 0,
        damage: 0,
        heat: 0,
        afloat: false,
      })
      state.epoch++
      let air = 0
      const distance = () => (j.x - P.x) * j.c + (j.z - P.z) * j.s + u
      let landed = null
      for (let n = 0; n < 300; n++) {
        frame(0.01)
        air = Math.max(air, P.air)
        if (air && !P.air) landed ??= distance()
      }
      trials.push({
        speed,
        id: r.id,
        u,
        air,
        landed,
        distance: distance(),
        drop: r.y - P.y,
        inside: roofscape.at(P.x, P.z) === r,
        damage: P.damage,
      })
    }
    return trials
  })
  console.log('Eave', edge)
  await p.evaluate(() => playa.state.travel(0))
  await frames(27)
  assert(await p.evaluate(() => !playa.state.P.roof && !playa.state.P.departed))
  const city = await p.evaluate(async () => {
    const { roofscape, state, frame } = playa
    const { P, keys } = state
    const { roofHeight } = await import('/src/roofDrive.js')
    const { resetChassis } = await import('/src/chassis.js')
    // Find standing room on ordinary gables and hip roofs in central Brighton.
    const tests = new Map()
    for (let dz = -135; dz <= 135; dz += 2) {
      for (let dx = -135; dx <= 135; dx += 2) {
        const x = P.x + dx,
          z = P.z + dz
        const r = roofscape.at(x, z)
        if (!r?.planes || tests.has(r.id) || Math.abs(roofHeight(r, x, z) - r.y) < 0.4) continue
        if ([-1, 0, 1].some((a) => [-1, 0, 1].some((b) => roofscape.at(x + 3.3 * a, z + 3.3 * b) !== r)))
          continue
        tests.set(r.id, { x, z, r })
      }
    }
    const samples = []
    for (const { x, z, r } of [...tests.values()].slice(0, 12)) {
      const y = roofHeight(r, x, z)
      resetChassis(P)
      Object.assign(P, {
        x,
        z,
        y: y + 6,
        angle: 0,
        cam: 0,
        vx: 0,
        vz: 0,
        speed: 0,
        air: 0.01,
        vy: -1,
        takeoffX: x,
        takeoffZ: z,
        yaw: 0,
        afloat: false,
      })
      state.epoch++
      for (let i = 0; i < 120; i++) frame(0.01)
      const height = P.y - y
      const tilt = Math.abs(P.pitch) + Math.abs(P.bank)
      const landed = P.roof === r
      keys.w = true
      for (let i = 0; i < 58; i++) frame(0.01)
      keys.w = false
      const id = P.roof?.id
      const d = Math.hypot(P.x - x, P.z - z)
      const error = Math.abs(P.y - roofHeight(r, P.x, P.z))
      samples.push({ id: r.id, landed, height, tilt, d, stayed: id === r.id, error })
    }
    return samples
  })
  console.log(
    'Hills',
    JSON.stringify(city, (_, v) => (typeof v === 'number' ? +v.toFixed(3) : v)),
  )
  assert(city.length >= 6)
  assert(city.every((t) => t.landed && t.stayed && t.d > 0.48 && Math.abs(t.height) < 0.32 && t.error < 0.32))
  assert(city.filter((t) => t.tilt > 0.1).length >= 3)
  await frames(6)
  await p.screenshot({ path: dir + '/pitched.jpg', quality: 90 })
  await p.keyboard.press('r')
  await frames(16)
  assert(await p.evaluate(() => !playa.state.P.roof && !playa.state.P.air && !playa.state.P.departed))
  assert(
    edge.every(
      (t) => t.air > 0.3 && t.landed > 0 && t.distance > 2.1 && !t.inside && t.drop > 2 && !t.damage,
    ),
  )
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
