import { chromium, devices } from 'playwright'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { seaplaneKind } from '../worker/vehicles.mjs'
import { muteTestPage } from './quiet.mjs'

// Local room only. Start it with node tests/runtime.mjs --dev.
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: [
    '--mute-audio',
    '--use-angle=metal',
    '--enable-unsafe-swiftshader',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
  ],
})
try {
  await mkdir('checks/gameplay', { recursive: true })
  const errors = []
  async function join() {
    const p = await browser.newPage({
      ...devices['iPhone 13'],
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: 1,
    })
    await p.addInitScript(muteTestPage)
    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto('http://127.0.0.1:8787/?start=seaplane&safe=1')
    await p.waitForFunction(
      () =>
        window.playa?.state.connected &&
        playa.state.ride?.flight?.p.plane &&
        document.querySelector('#startup').hidden,
      null,
      { timeout: 45000 },
    )
    return p
  }
  const watcher = await join()
  const pilot = await join()
  const wait = (test, kind = seaplaneKind) => watcher.waitForFunction(test, kind, { timeout: 17500 })
  await wait((k) =>
    [...playa.state.peers.values()].some(
      (v) => v.kind === k && v.root?.name === 'Kestrel 07' && !v.root.visible,
    ),
  )
  await watcher.keyboard.press('e')
  await wait((k) => [...playa.state.peers.values()].some((v) => v.kind === k && v.root?.visible))
  await pilot.keyboard.down('w')
  await wait((k) =>
    [...playa.state.peers.values()].some(
      (v) => v.kind === k && v.y > 16 && v.root?.visible && v.thrust > 0.45,
    ),
  )
  await pilot.keyboard.up('w')
  await pilot.keyboard.press('f')
  await wait((k) => [...playa.state.peers.values()].some((v) => v.kind === k && Math.abs(v.bank) > 1.9))
  await watcher.screenshot({ path: 'checks/gameplay/seaplane-observer.jpg', quality: 90 })
  await pilot.keyboard.press('r')
  await wait((k) => [...playa.state.peers.values()].some((v) => v.kind === k && v.y < -8 && v.x > -218))
  await pilot.keyboard.press('e')
  await wait((k) => [...playa.state.peers.values()].some((v) => v.kind === k && !v.root?.fly), -2)
  await pilot.keyboard.press('e')
  await wait((k) => [...playa.state.peers.values()].some((v) => v.kind === k && v.root?.visible))
  assert.ok(await pilot.evaluate(() => playa.state.connected && playa.state.peers.size === 1))
  assert.deepEqual(errors, [])
  console.log(
    'Two-player seaplane visibility, propeller, takeoff, roll, reset, disembark and reboarding passed',
  )
} finally {
  await browser.close()
}
