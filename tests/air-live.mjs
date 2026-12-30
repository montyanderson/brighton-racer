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
    await page.goto(base + '?start=jump' + (phone ? '&safe=1' : ''))
    await page.waitForFunction(
      () => window.playa?.state.connected && playa.state.airShow && document.querySelector('#startup').hidden,
      null,
      { timeout: 39000 },
    )
    return page
  }
  const b = await join(true),
    a = await join(false)
  const pic = (p, n) => p.screenshot({ path: 'checks/gameplay/air-' + n + '.jpg', quality: 92 })
  await b.evaluate(() => {
    const { state, roadLevel } = playa
    const { P } = state
    const s = Math.sin(P.angle),
      c = Math.cos(P.angle)
    P.x += 78 * s - 26.68 * c
    P.z += -78 * c - 26.68 * s
    P.angle = P.cam = P.angle + Math.PI / 2
    P.y = roadLevel(P.x, P.z)
    P.ground = undefined
    state.epoch++
    state.keys.brake = true
    window.watch = { roll: 0, flip: 0, inView: 0, height: 0, frames: 0, top: 0 }
    function observe() {
      const peer = [...state.peers.values()][0]
      if (peer?.root?.visible) {
        watch.frames++
        for (const k of ['roll', 'flip']) watch[k] = Math.max(watch[k], Math.abs(peer[k]))
        const e = peer.root.matrixWorld.elements
        const screen = peer.root.position.clone().project(playa.camera)
        if (Math.abs(screen.x) < 1 && Math.abs(screen.y) < 1 && Math.abs(screen.z) < 1)
          watch.inView = Math.max(watch.inView, -e[5])
        watch.top = Math.min(watch.top, e[5])
        watch.height = Math.max(watch.height, peer.y - P.y)
      }
      requestAnimationFrame(observe)
    }
    observe()
  })
  await b.waitForFunction(() => window.watch.frames >= 3)
  await a.waitForFunction(() => [...playa.state.peers.values()].some((p) => p.root?.visible))
  await a.keyboard.press('z')
  await a.keyboard.press('x')
  await a.keyboard.down('Shift')
  await a.keyboard.down('w')
  await b.waitForFunction(() => watch.roll > 1.9, null, { timeout: 13700 })
  await pic(b, 'remote-roll')
  await b.waitForFunction(() => watch.flip > 1.9, null, { timeout: 6700 })
  await pic(b, 'remote-flip')
  await a.waitForFunction(() => playa.state.airShow.result)
  await a.keyboard.up('w')
  await a.keyboard.up('Shift')
  const score = await a.evaluate(() => playa.state.airShow.result)
  assert.equal(score.combo, 2)
  assert.equal(score.earned, 7)
  await b.waitForFunction(() => {
    const q = [...playa.state.peers.values()][0]
    return q?.root && Math.abs(q.roll) + Math.abs(q.flip) < 0.05
  })
  const metrics = await b.evaluate(() => window.watch)
  console.log({ metrics, metres: score.metres, score: score.score })
  assert.ok(metrics.top < -0.39)
  assert.ok(metrics.inView > 0.39)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
