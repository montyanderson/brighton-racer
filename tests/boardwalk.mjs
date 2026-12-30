import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit, devices } from 'playwright'
import { parkLocal, parkPoint, angle } from '../src/deckPlan.js'
const [url = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(url).hostname, '127.0.0.1')
await mkdir('checks/gameplay', { recursive: true })
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
try {
  const p = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 }
      : { viewport: { width: 1366, height: 768 } },
  )
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 180))
  })
  const open = async (id) => {
    await p.goto(url + '?start=' + id + (phone ? '&safe=1' : ''))
    await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
      timeout: 47000,
    })
    await p.waitForTimeout(888)
  }
  const shot = async (name) =>
    p.screenshot({ path: 'checks/gameplay/' + mode + '-route7-' + name + '.jpg', quality: 91 })
  await open('drive-thru')
  const hint = () => p.locator('#help').innerText()
  assert.match(await hint(), /Order meal/)
  await p.keyboard.press('e')
  await p.waitForTimeout(177)
  assert.match(await hint(), /collection window/)
  await shot('order')
  const check = async (u, v, end, slope) => {
    await p.evaluate(
      ([x, z, a]) => playa.state.coast(['trial', 'Marina', x, z, a]),
      [...parkPoint(u, v), angle + Math.PI],
    )
    await p.waitForTimeout(380)
    const result = await p.evaluate(
      ([x, z]) => {
        const {
          frame,
          state: { P, keys },
        } = playa
        let maxPitch = 0,
          ground = 0,
          change = 0,
          air = 0,
          up = false,
          prior = P.y,
          min = P.y
        for (let i = 0; i < 2160; i++) {
          const d = Math.hypot(x - P.x, z - P.z)
          if (d < 1.92) {
            up = true
            break
          }
          keys.w = P.speed < 7
          frame(0.01)
          maxPitch = Math.max(maxPitch, Math.abs(P.pitch))
          ground = Math.max(ground, P.damage)
          change = Math.max(change, Math.abs(P.y - prior))
          min = Math.min(min, P.y)
          if (P.air) air++
          prior = P.y
        }
        keys.w = false
        keys.brake = true
        return {
          x: P.x,
          z: P.z,
          achieved: up,
          damage: ground,
          heat: P.heat,
          air,
          y: P.y,
          min,
          maxPitch,
          change,
        }
      },
      parkPoint(u, end),
    )
    console.log(
      mode,
      u,
      v,
      parkLocal(result.x, result.z).map((t) => t.toFixed(1)),
      result,
    )
    await shot('climb' + u)
    assert.ok(result.achieved)
    assert.ok(result.damage < 1)
    assert.equal(result.air, 0)
    assert.equal(result.heat, 0)
    assert.ok(result.maxPitch > slope)
    assert.ok(Math.abs(result.y + 2.86) < 0.1)
    assert.ok(result.change < 0.15)
    await p.evaluate(() => (playa.state.keys.brake = false))
  }
  await check(254, 118, 203, 0.031)
  await check(294, 71, 124, 0.067)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
