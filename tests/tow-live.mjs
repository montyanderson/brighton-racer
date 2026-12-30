import { chromium, devices } from 'playwright'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const base = 'http://127.0.0.1:8787/'
// Run against node tests/runtime.mjs --dev for local driver controls.
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: [
    '--use-angle=metal',
    '--enable-unsafe-swiftshader',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
  ],
})
const errors = []
await mkdir('checks/gameplay', { recursive: true })
try {
  async function join(phone) {
    const page = await browser.newPage(
      phone ? { ...devices['iPhone 13'], deviceScaleFactor: 1 } : { viewport: { width: 1366, height: 768 } },
    )
    page.on('pageerror', (e) => {
      errors.push(e.message)
      console.error(e.message)
    })
    await page.goto(base + '?start=tow' + (phone ? '&safe=1' : ''))
    await page.waitForFunction(
      () => window.playa?.state.connected && playa.state.work && document.querySelector('#startup').hidden,
      null,
      { timeout: 39000 },
    )
    return page
  }
  const b = await join(true),
    a = await join(false)
  const pic = (p, n) => p.screenshot({ path: 'checks/gameplay/tow16-' + n + '.jpg', quality: 92 })
  async function place(p, d) {
    await p.evaluate((d) => {
      const { state, roadLevel } = playa
      const { P, work } = state
      state.traffic.length = 0
      state.epoch++
      const l = work.route.legs[0]
      const x = l.x - d * Math.sin(l.angle),
        z = l.z + d * Math.cos(l.angle)
      Object.assign(P, {
        x,
        z,
        angle: l.angle,
        cam: l.angle,
        y: roadLevel(x, z),
        vx: 0,
        vz: 0,
        speed: 0,
        yaw: 0,
        vy: 0,
        air: 0,
      })
      state.keys.brake = true
    }, d)
  }
  await place(b, 23)
  await b.keyboard.press('e')
  await place(a, 16)
  await a.waitForTimeout(630)
  await pic(a, 'approach')
  await place(a, 1.55)
  await a.waitForFunction(() => playa.state.tow?.winch > 0.43)
  await pic(a, 'winch')
  await a.waitForFunction(() => playa.state.tow?.hooked)
  await b.waitForFunction(() => [...playa.state.peers.values()].some((q) => q.load?.g.visible), null, {
    timeout: 10800,
  })
  const before = await a.evaluate(() => [playa.state.P.x, playa.state.P.z])
  await a.waitForTimeout(510)
  await pic(a, 'attached')
  await pic(b, 'remote')
  const check = await b.evaluate(() => {
    const q = [...playa.state.peers.values()].find((q) => q.load)
    return [q.kind, q.load.slot, Math.hypot(q.x - q.load.x, q.z - q.load.z), q.load.lift.root.visible]
  })
  console.log('Remote rescue truck, load, separation, lift', check)
  assert.equal(check[0], 16)
  assert.equal(check[1], 43)
  assert.ok(check[2] > 5.8 && check[2] < 6.4 && check[3])
  await b.evaluate(() => {
    playa.state.keys.brake = false
  })
  await b.keyboard.down('w')
  await a.waitForFunction(() => Math.hypot(playa.state.P.vx, playa.state.P.vz) > 0.58, null, {
    timeout: 7500,
  })
  await b.keyboard.up('w')
  await a.waitForTimeout(170)
  const shift = await a.evaluate(([x, z]) => Math.hypot(x - playa.state.P.x, z - playa.state.P.z), before)
  console.log('Truck moved after remote hit', shift)
  assert.ok(shift > 0.08)
  await a.keyboard.press('e')
  await b.waitForFunction(() => [...playa.state.peers.values()].some((q) => q.root && !q.load), null, {
    timeout: 7800,
  })
  assert.ok(await a.evaluate(() => !playa.state.work && !playa.state.tow))
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
