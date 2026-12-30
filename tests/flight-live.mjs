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
      phone
        ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 }
        : { viewport: { width: 1366, height: 768 } },
    )
    page.on('pageerror', (e) => {
      errors.push(e.message)
      console.error(e.message)
    })
    await page.goto(base + '?start=helicopter' + (phone ? '&safe=1' : ''))
    await page.waitForFunction(
      () =>
        window.playa?.state.connected &&
        playa.state.ride?.flight &&
        document.querySelector('#startup').hidden,
      null,
      { timeout: 39000 },
    )
    return page
  }
  const b = await join(true),
    a = await join(false)
  const pic = (p, n) => p.screenshot({ path: 'checks/gameplay/helicopter-' + n + '.jpg', quality: 92 })
  const track = (p, kind) =>
    p.waitForFunction(
      (kind) => [...playa.state.peers.values()].some((v) => v.kind === kind && v.root),
      kind,
      { timeout: 16000 },
    )
  for (const p of [b, a]) await track(p, -4)
  await b.keyboard.press('c')
  await a.keyboard.down('w')
  await b.waitForFunction(
    () => [...playa.state.peers.values()].some((v) => v.kind === -4 && v.y > 114 && v.root?.visible),
    null,
    { timeout: 14200 },
  )
  await a.keyboard.up('w')
  await pic(b, 'chase')
  const peer = () =>
    b.evaluate(() => {
      const v = [...playa.state.peers.values()][0]
      return {
        delta: Math.hypot(v.x - 1343.69, v.z - 718.9),
        y: v.y,
        rendered: v.root.visible && typeof v.root.fly === 'function',
        rolling: v.root.rotation.y,
        gear: v.gear,
      }
    })
  const before = await peer()
  await a.keyboard.down('d')
  await a.keyboard.down('Shift')
  await b.waitForFunction(
    () => [...playa.state.peers.values()].some((v) => v.kind === -4 && v.gear < 0.1 && v.y > 128),
    null,
    { timeout: 16200 },
  )
  await a.keyboard.up('Shift')
  await a.keyboard.up('d')
  const after = await peer()
  console.log(before, after)
  assert.ok(before.rendered && after.rendered && after.y > before.y && after.rolling !== before.rolling)
  await a.keyboard.press('r')
  await b.waitForFunction(() =>
    [...playa.state.peers.values()].some(
      (v) => v.kind === -4 && v.y < 109 && v.gear > 0.85 && !v.root.visible,
    ),
  )
  await a.keyboard.press('e')
  await track(b, -2)
  assert.equal(await b.evaluate(() => [...playa.state.peers.values()].some((v) => v.root?.fly)), false)
  await a.keyboard.press('e')
  await track(b, -4)
  await b.keyboard.press('e')
  await track(a, -2)
  assert.deepEqual(errors, [])
  console.log('Flight, landing gear, observer, reset and re-entry passed')
} finally {
  await browser.close()
}
