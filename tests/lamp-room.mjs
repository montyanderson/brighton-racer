import { chromium, devices } from 'playwright'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { muteTestPage } from './quiet.mjs'

// Local room only. Start it with node tests/runtime.mjs --dev.
const base = process.argv[2] || 'http://127.0.0.1:8787/'
assert.equal(new URL(base).hostname, '127.0.0.1')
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
  await mkdir('checks/damage', { recursive: true })
  const errors = []
  async function join(start) {
    const p = await browser.newPage({
      ...devices['iPhone 13'],
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: 1,
    })
    await p.addInitScript(muteTestPage)

    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto(base + '?start=' + start + '&safe=1&light=night')
    await p.waitForFunction(
      () => window.playa?.state.connected && document.querySelector('#startup').hidden,
      null,
      { timeout: 50000 },
    )
    assert(await p.evaluate(() => window.testAudioMuted))
    return p
  }
  const a = await join('last-legs')
  const b = await join('sea&car=gt')
  const wait = async (out, flags = 0, roof = false) => {
    await b.waitForFunction(
      ([out, flags, roof]) => {
        const peer = Array.from(playa.state.peers.values())[0]
        return peer && peer.failedLamps === out && (peer.lights & 7) === flags && peer.raised === roof
      },
      [out, flags, roof],
      { timeout: 12000 },
    )
  }
  // First sight comes from a snapshot. Subsequent updates exercise changes
  // while the car is stationary, with its finish and moving roof intact.
  await wait(1)
  const finish = () => b.evaluate(() => Array.from(playa.state.peers.values())[0].styleCode)
  const original = await finish()
  await a.keyboard.press('i')
  await a.keyboard.press('u')
  await a.keyboard.press('o')
  await wait(1, 7, true)
  await a.evaluate(() => {
    const {
      car,
      state: { P },
    } = playa
    car.deform(0.64, car.spec.halfLength, 25)
    P.damage = car.wear.total
  })
  await wait(9, 7, true)
  assert.equal(await finish(), original)
  await a.evaluate(() => {
    const {
      car,
      state: { P },
    } = playa
    car.deform(0, 0, 0)
    P.damage = 0
  })
  await wait(0, 7, true)
  await a.keyboard.press('o')
  await a.keyboard.press('u')
  await a.keyboard.press('i')
  await wait(0, 0)
  assert.equal(await finish(), original)
  assert.deepEqual(errors, [])
  console.log('Broken lamps, main beam, hazards, finish, hood, late join and repair passed')
} finally {
  await browser.close()
}
