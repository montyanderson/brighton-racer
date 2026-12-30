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
  page.on('pageerror', (e) => console.error(e.stack.slice(0, 420)) || errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') {
      if (errors.length < 3) console.error(m.text().slice(0, 720))
      errors.push(m.text().slice(0, 180))
    }
  })
  const prefix = 'checks/gameplay/' + mode + '-marina-'
  if (!phone) await page.routeWebSocket(/127\.0\.0\.1:4179/, () => {})
  await page.goto(base + '?start=marina' + (mode === 'safe' ? '&safe=1' : ''))
  await page.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 32000,
  })
  const save = async (id) => {
    const data = await page.evaluate(async () => {
      const { state, scene, renderer } = playa
      document.querySelector('#announce').style.opacity = 0
      const { deckHeight } = await import('/src/harbourPlan.js')
      const times = []
      let frame = -1
      while (times.length < 24) {
        const t = await new Promise(requestAnimationFrame)
        if (renderer.info.render.frame === frame) continue
        frame = renderer.info.render.frame
        times.push(t)
      }
      const { x, y, z } = state.focus
      const { render, memory } = renderer.info
      return {
        n: scene.getObjectByName('Brighton Marina').userData.berthCount,
        where: [x, y, z, deckHeight(x, z)].map((k) => k?.toFixed(2)),
        meshes: memory.geometries,
        calls: render.calls,
        triangles: render.triangles,
        ft: Math.round(((times[23] - times[5]) / 18) * 10) / 10,
        live: scene.getObjectByName('Brighton Marina').visible,
      }
    })
    console.log(id, JSON.stringify(data))
    assert.ok(data.n >= 300)
    assert.deepEqual(errors, [])
    assert.equal(await page.evaluate(() => playa.renderer.getContext().isContextLost()), false)
    await page.screenshot({ path: prefix + id + '.jpg', quality: 93 })
    return data
  }
  const visit = async (id) =>
    page.evaluate(async (key) => {
      const { stops } = await import('/src/coast.js')
      playa.state.coast(stops.find(([k]) => key === k))
    }, id)
  const view = async (id, x, z, X, Z, tilt = 0.03) => {
    await page.evaluate(
      ([x, z, X, Z, tilt]) => {
        const { state } = playa
        state.visitGarden(['View', x, z, Math.atan2(X - x, z - Z)])
        state.P.eye = true
        state.P.tilt = tilt
      },
      [x, z, X, Z, tilt],
    )
    return save(id)
  }
  await save('boardwalk')
  await visit('yacht-club')
  const club = await save('club')
  assert.ok(club.live && club.where[3])
  await view('tables', 2386.44, 1662.42, 2374, 1657, 0.163)
  await view('jetty', 2395.29, 1648.58, 2397, 1665, 0.08)
  await view('sails', 2362.77, 1661.32, 2364, 1648, -0.15)
  await visit('west-arm')
  await save('west')
  await visit('east-arm')
  const east = await save('east')
  assert.equal(east.where[3], '-4.07')
  const drive = await page.evaluate(async () => {
    const { state, frame } = playa
    const { P, keys } = state
    const { x, z } = P
    let error = 0
    keys.w = true
    for (let j = 0; j < 340; j++) {
      frame(0.01)
      error = Math.max(error, Math.abs(P.y + 4.07))
      if (j % 80 === 0) await new Promise(requestAnimationFrame)
    }
    keys.w = false
    return [Math.round(Math.hypot(x - P.x, z - P.z)), +error.toFixed(2), P.air, P.damage, P.heat]
  })
  console.log('Drive', drive)
  assert.ok(drive[0] > 23 && drive[1] < 0.28 && drive.slice(2).every((k) => !k))
  await page.keyboard.press('n')
  await page.waitForTimeout(774)
  await view('beacon', 2116, 1850, 2066, 1853, -0.043)
  await visit('marina')
  await save('dusk')
  await page.keyboard.press('n')
  await page.waitForTimeout(899)
  await visit('yacht-club')
  await save('club-night')
  await visit('marina')
  await save('night')
  await visit('station')
  assert.equal((await save('leave')).live, false)
  await visit('marina')
  await save('return')
} finally {
  await browser.close()
}
