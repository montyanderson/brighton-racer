import { chromium, devices, webkit } from 'playwright'
import { garageStops } from '../src/workshopPlan.js'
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
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 }
      : { viewport: { width: 1376, height: 774 } },
  )
  p.on('pageerror', (e) => {
    console.error(e.message)
    errors.push(e.message)
  })
  const pic = async (id) => {
    await p.waitForTimeout(421)
    await p.screenshot({ path: 'checks/gameplay/' + mode + '-repair-' + id + '.jpg', quality: 90 })
  }
  for (const [id] of garageStops) {
    await p.goto(base + '?start=' + id + (phone ? '&safe=1' : ''))
    await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
      timeout: 41000,
    })
    await pic(id)
    const status = await p.evaluate(() => {
      const { state, car, frame } = playa
      const { P, keys } = state
      const x = P.x,
        z = P.z,
        c = Math.cos(P.angle),
        s = Math.sin(P.angle)
      state.traffic.length = 0
      state.epoch++
      car.deform(0, -1.95, 18)
      const damage = (P.damage = car.wear.total)
      let hit = 0
      for (let i = 0; i < 384; i++) {
        keys.w = !state.serviceHelp && P.speed < 4
        keys.brake = !!state.serviceHelp
        frame(1 / 40)
        hit = Math.max(hit, P.damage - damage)
        if (!P.damage) break
      }
      keys.w = false
      keys.brake = true
      return {
        damage,
        repaired: P.damage === 0 && !car.wear.total,
        hit,
        travelled: (P.x - x) * s - (P.z - z) * c,
        offset: (P.x - x) * c + (P.z - z) * s,
        x: P.x,
        z: P.z,
        y: P.y,
      }
    })
    console.log(id, status)
    await pic(id + '-in')
    assert.ok(status.damage > 0)
    assert.ok(status.repaired && status.travelled > 9 && status.hit === 0, id)
    const gap = await p.evaluate(() => {
      const { state, frame } = playa
      const { P, keys } = state
      const x = P.x,
        z = P.z
      keys.brake = false
      for (let i = 0; i < 160; i++) {
        keys.s = P.speed < 4
        frame(1 / 40)
      }
      return Math.hypot(P.x - x, P.z - z)
    })
    assert.ok(gap > 7, id + ' exit')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
