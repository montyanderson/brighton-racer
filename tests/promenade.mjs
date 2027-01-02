import assert from 'node:assert/strict'
import { chromium, webkit, devices } from 'playwright'
import { muteTestPage } from './quiet.mjs'
import { groyneArrivals } from '../src/groynePlan.js'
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
  await page.goto(base + '?start=albion-groyne' + (mode === 'safe' ? '&safe=1' : ''))
  await page.waitForFunction(() => window.playa && document.getElementById('startup').hidden, null, {
    timeout: 40000,
  })
  const toggle = () =>
    phone ? page.locator('i[data-key=KeyF]').tap({ timeout: 5400 }) : page.keyboard.press('f')
  for (const spot of groyneArrivals) {
    const [id, name] = spot
    await page.evaluate((a) => playa.state.coast(a), spot)
    await page.waitForFunction((name) => playa.state.district === name, name, { timeout: 5000 })
    const floor = await page.evaluate(async (id) => {
      const { state, scene, crossings } = playa
      const { stoneWalks, promenadePoint, groyneHeight } = await import('/src/groynePlan.js')
      const { floorAt } = await import('/src/people.js')
      const { shingleAt } = await import('/src/surface.js')
      const g = stoneWalks.find((g) => g.id === id)
      const root = scene.getObjectByName(g.name)
      const heights = []
      for (let i = 2; i < g.sections.at(-1)[0] - 2; i += 0.47) {
        const [x, z] = promenadePoint(g, -0.2, i),
          y = groyneHeight(x, z)
        if (shingleAt(x, z)) throw Error('Loose stones registered on the paved promenade')
        heights.push(
          Math.abs(crossings.drivingSurface(x, z, 1, false, false, y) - y),
          Math.abs(floorAt(x, z, y) - 0.01 - y),
        )
      }
      return {
        muted: window.testAudioMuted,
        error: Math.max(...heights),
        mesh: root.children.length,
        vehicle: !state.P.walk && !state.P.afloat,
      }
    }, id)
    assert.ok(floor.muted && floor.mesh >= 2 && floor.vehicle && floor.error < 0.002, JSON.stringify(floor))
    await toggle()
    await page.waitForFunction(() => playa.state.P.walk, null, { timeout: 6000 })
    await page.waitForTimeout(260)
    const seat = await page.evaluate(() => Math.abs(playa.driver.g.position.y - playa.state.P.y))
    assert.ok(seat < 0.16, 'Doors must open onto level ground')
    await toggle()
    await page.waitForFunction(() => !playa.state.P.walk, null, { timeout: 6000 })
    const drive = await page.evaluate(async (id) => {
      const { frame, state } = playa
      const { P, keys } = state
      const { stoneWalks, groyneHeight } = await import('/src/groynePlan.js')
      const g = stoneWalks.find((g) => g.id === id)
      keys.w = true
      let end = 0,
        drift = 0,
        speed = 0
      for (let i = 0; i < 840; i++) {
        frame(1 / 120)
        const v = (P.z - g.z) * g.c - (P.x - g.x) * g.s
        end = Math.max(end, v)
        speed = Math.max(speed, P.speed)
        const top = groyneHeight(P.x, P.z)
        if (top == null || P.afloat) throw Error('Car escaped through a parapet')
        if (v < g.sections.at(-1)[0] - 5) drift = Math.max(drift, Math.abs(P.y - top))
      }
      keys.w = false
      return { speed, drift, end, length: g.sections.at(-1)[0] }
    }, id)
    console.log(mode, id, drive)
    assert.ok(drive.speed > 7 && drive.drift < 0.31)
    assert.ok(drive.end > drive.length - 8 && drive.end < drive.length - 1)
  }
  const hove = await page.evaluate(async () => {
    const { stops } = await import('/src/coast.js')
    const { medina } = await import('/src/groynePlan.js')
    playa.state.coast(stops.find((a) => a[0] === medina.id))
    return medina.name
  })
  await page.waitForFunction((name) => playa.state.district === name, hove, { timeout: 5000 })
  const walk = await page.evaluate(async () => {
    const { medina, groyneHeight } = await import('/src/groynePlan.js')
    const { frame, state, driver } = playa
    state.keys.w = true
    let advance = 0,
      error = 0
    for (let i = 0; i < 1800; i++) {
      frame(1 / 120)
      const { x, y, z } = driver.g.position
      const h = groyneHeight(x, z)
      if (h == null) throw Error('Player passed through a railing')
      advance = Math.max(advance, (z - medina.z) * medina.c - (x - medina.x) * medina.s)
      error = Math.max(error, Math.abs(y - h))
    }
    state.keys.w = false
    return { walk: state.P.walk, advance, error }
  })
  console.log(mode, 'Medina Terrace', walk)
  assert.ok(walk.walk && walk.advance > 38 && walk.error < 0.12)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
