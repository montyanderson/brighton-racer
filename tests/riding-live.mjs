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
    await page.goto(base + '?start=ride' + (phone ? '&safe=1' : ''))
    await page.waitForFunction(
      () =>
        window.playa?.state.connected &&
        playa.state.ride?.riding &&
        document.querySelector('#startup').hidden,
      null,
      { timeout: 39000 },
    )
    return page
  }
  const b = await join(true),
    a = await join(false)
  const pic = (p, n) => p.screenshot({ path: 'checks/gameplay/riding-' + n + '.jpg', quality: 92 })
  const track = (p, kind) =>
    p.waitForFunction(
      (kind) => [...playa.state.peers.values()].some((v) => v.kind === kind && v.root),
      kind,
      { timeout: 16000 },
    )
  for (const p of [a, b]) await track(p, -5)
  await a.keyboard.press('f')
  await track(b, -6)
  await a.keyboard.down('w')
  await b.waitForFunction(() =>
    [...playa.state.peers.values()].some((v) => v.kind === -6 && v.root?.visible && v.pace > 5),
  )
  await a.keyboard.up('w')
  await b.keyboard.press('c')
  await b.waitForTimeout(600)
  const observer = async () =>
    b.evaluate(() => {
      const p = [...playa.state.peers.values()].find((p) => p.kind === -6)
      return { moving: p.pace, phase: p.phase, bones: p.root.skeleton.bones.length, visible: p.root.visible }
    })
  console.log(await observer())
  await pic(b, 'field')
  assert.ok((await observer()).bones >= 35)
  await a.keyboard.press('r')
  await b.waitForFunction(() =>
    [...playa.state.peers.values()].some((v) => v.kind === -6 && !v.root?.visible),
  )
  await a.keyboard.press('e')
  await track(b, -2)
  assert.equal(await b.evaluate(() => [...playa.state.peers.values()].some((v) => v.root?.stride)), false)
  await a.keyboard.press('e')
  await track(b, -6)
  await b.keyboard.press('e')
  await track(a, -2)
  assert.deepEqual(errors, [])
  console.log('Remote horse riding, silks, animation, dismount, reset and re-entry passed')
} finally {
  await browser.close()
}
