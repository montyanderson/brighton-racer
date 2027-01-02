import { muteTestPage } from './quiet.mjs'
import { chromium, webkit, devices } from 'playwright'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const [url = 'http://127.0.0.1:4179/', mode = 'desktop', label = 'aquarium'] = process.argv.slice(2)
assert.equal(new URL(url).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
const errors = []
try {
  await mkdir('checks/gameplay', { recursive: true })
  const p = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 }
      : { viewport: { width: 1440, height: 810 } },
  )
  await p.addInitScript(muteTestPage)
  p.on('pageerror', (e) => {
    console.log('ERROR', e.message.slice(0, 146))
    errors.push(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error' || m.text().includes('NaN')) errors.push(m.text().slice(0, 606))
  })
  const shot = async (n, pose) => {
    if (pose) await p.evaluate((o) => Object.assign(playa.state.shop.pose, o), pose)
    await p.waitForTimeout(263)
    await p.screenshot({ path: 'checks/gameplay/' + mode + '-' + label + '-' + n + '.jpg', quality: 92 })
    const info = await p.evaluate(() => {
      const {
        state: { door, shop },
        renderer,
      } = playa
      return [
        door?.[4],
        shop?.pose?.z,
        document.querySelector('#oceanSpot:not([hidden])')?.textContent,
        renderer.info.render.triangles,
        renderer.info.render.calls,
        renderer.info.memory.geometries,
        renderer.info.memory.textures,
        renderer.getContext().isContextLost(),
      ]
    })
    console.log(n, ...info)
    assert(!info.at(-1))
    return info
  }
  const key = (k) => p.keyboard.press(k)
  await p.goto(url + '?start=aquarium' + (phone ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 49000,
  })
  await p.waitForTimeout(740)
  const start = await shot('entrance')
  assert.equal(start[0], 'SEA LIFE Brighton')
  await key('e')
  const enter = await shot('vaults')
  assert(enter[1] < 0)
  await key('c')
  await p.waitForTimeout(931)
  assert(await p.evaluate(() => playa.state.shop.pose.z < -1.5))
  await key('c')
  await shot('aisle', { x: 4.16, z: -7.15, yaw: -0.15, tilt: 0.119 })
  await shot('glass', { x: 4.01, z: -9.856, yaw: 1.36, tilt: 0.089 })
  await shot('reef', { x: -4.41, z: -2.138, yaw: -1.441, tilt: 0.037 })
  await shot('light', { x: 0, z: -28.84, yaw: 0.11, tilt: 0.383 })
  await shot('threshold', { x: 0, z: -57.3, yaw: 0, tilt: 0.047 })
  await p.keyboard.down('w')
  await p.waitForFunction(() => playa.state.shop.pose.z < -64.6, null, { timeout: 19000 })
  await p.keyboard.up('w')
  await shot('deep', { tilt: 0.32 })
  await shot('shark', { tilt: 0.647, z: -67 })
  await shot('blue', { tilt: 0.29, yaw: 1.91, z: -74.9 })
  await shot('turtle', { tilt: 1.234, yaw: 0, z: -68 })
  await key('r')
  assert(await p.evaluate(() => playa.state.shop.pose.z > -1))
  await key('r')
  const info = await shot('tunnel')
  assert(info[1] < -63)
  await key('c')
  await p.evaluate(async () => {
    const { shop } = playa.state
    for (let i = 0; i < 601 && shop.stamp.size < 3; i++) {
      shop.update({}, 0.04, playa.camera)
      if (!document.querySelector('#oceanSpot').hidden) shop.key('KeyE')
    }
    console.log(shop.stamp.size)
  })
  const total = await p.evaluate(() => playa.state.shop.stamp.size)
  console.log('Found', total)
  await key('f')
  const exit = await shot('exit')
  for (let i = 0; i < 4; i++) {
    await key('e')
    await p.waitForTimeout(151)
    assert.equal(await p.evaluate(() => playa.state.shop.stamp.size), total)
    await key('f')
    await p.waitForTimeout(183)
  }
  const end = await shot('again')
  assert(end[5] - exit[5] < 32 && end[6] - exit[6] < 10)
  // Walk the mapped approach too, with the same walls and vertical
  // contacts as keyboard and touch input. A point beside the fountain
  // leaves room to negotiate both flights without hitting its rim.
  const walk = (returning) =>
    p.evaluate(async (returning) => {
      const { court, courtLocal, stairHeight } = await import('/src/aquariumPlan.js')
      const { state, frame, driver, renderer } = playa
      const { P, keys } = state
      const pos = driver.g.position
      const goal = returning ? -10 : 28.2
      const facing = (returning ? -Math.PI / 2 : Math.PI / 2) + court.a
      const samples = [],
        seen = new Set()
      let jump = 0,
        verticalError = 0
      P.eye = true
      keys.w = true
      for (let j = 0; j < 950; j++) {
        const [u, v] = courtLocal(pos.x, pos.z)
        if (Math.abs(u - goal) < 0.08) break
        P.cam = facing + (returning ? -1 : 1) * Math.atan2(-0.94 - v, 5)
        P.look = 0
        const h = pos.y
        if (u >= 0 && u < 29) verticalError = Math.max(verticalError, Math.abs(h - stairHeight(u)))
        for (const k of [-4, 0, 4, 8, 14, 18, 22, 27])
          if (Math.abs(u - k) < 0.05 && !seen.has(k)) {
            seen.add(k)
            samples.push([u, v, h].map((x) => +x.toFixed(2)))
          }
        frame(1 / 60, true)
        jump = Math.max(jump, Math.abs(h - pos.y))
      }
      keys.w = false
      return {
        samples,
        jump,
        verticalError,
        end: courtLocal(pos.x, pos.z),
        ok: globalThis.testAudioMuted && !renderer.getContext().isContextLost(),
      }
    }, returning)
  for (const returning of [false, true]) {
    const result = await walk(returning)
    console.log(returning ? 'Ascent' : 'Descent', JSON.stringify(result))
    assert.equal(result.samples.length, 8)
    assert(result.ok && result.jump < 0.18 && result.verticalError < 0.072)
    assert(Math.abs(result.end[0] - (returning ? -10 : 28.2)) < 0.11)
    await p.waitForFunction(() => playa.state.door?.[4] === 'SEA LIFE Brighton', null, { timeout: 3000 })
    if (!returning) {
      await shot('tickets')
      await key('e')
      await p.waitForFunction(() => playa.state.shop?.stamp, null, { timeout: 4000 })
      await key('f')
      await p.waitForFunction(() => !playa.state.shop)
    }
  }
  assert.deepEqual(errors, [])
  assert.equal(total, 3)
} finally {
  await browser.close()
}
