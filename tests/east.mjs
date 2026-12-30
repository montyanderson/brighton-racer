import { chromium, devices, webkit } from 'playwright'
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
      ? {
          ...devices['iPhone 13'],
          viewport: mode === 'portrait' ? { width: 390, height: 844 } : { width: 844, height: 390 },
          deviceScaleFactor: 1,
        }
      : { viewport: { width: 1376, height: 774 } },
  )
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') console.log('error', m.text().slice(0, 141))
  })
  const pic = async (name) =>
    p.screenshot({ path: 'checks/gameplay/' + mode + '-east-' + name + '.jpg', quality: 91 })
  await p.goto(base + '?start=roedean&car=breaker' + (phone ? '&safe=1' : ''))
  await p.waitForFunction(
    () => window.playa?.state.P.walk && document.querySelector('#startup').hidden,
    null,
    { timeout: 38000 },
  )
  await p.waitForTimeout(705)
  await pic('court')
  const walk = await p.evaluate(() => {
    const { state, frame } = playa
    const x = 3565.2 + 1.31 * Math.cos(0.474) - 14 * Math.sin(0.474)
    const z = 1535.35 + 1.31 * Math.sin(0.474) + 14 * Math.cos(0.474)
    state.visitGarden(['Roedean', x, z, 0.474])
    state.P.eye = true
    state.P.tilt = -0.147
    const v = state.focus
    const start = v.y
    state.keys.w = true
    let max = 0
    for (let i = 0; i < 4 * 120; i++) {
      const y = v.y
      frame(1 / 120)
      max = Math.max(max, Math.abs(v.y - y))
    }
    state.keys.w = false
    return [start, v.y, max]
  })
  console.log('Entrance steps', walk)
  assert(walk[1] - walk[0] > 2.42 && walk[2] < 0.215)
  await pic('steps')
  const type = await p.evaluate(() => playa.state.P.spec.name)
  await p.evaluate(() => playa.state.coast(['carball']))
  await p.waitForSelector('#carball')
  assert.equal(await p.evaluate(() => playa.state.P.spec.name), 'Kestrel S6')
  await p.keyboard.press('e')
  await p.waitForFunction(() => !playa.state.ride)
  assert.equal(await p.evaluate(() => playa.state.P.spec.name), type)
  await p.waitForTimeout(550)
  await pic('monster')
  console.log(type, 'restored')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
