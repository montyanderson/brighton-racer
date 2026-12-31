import { chromium, devices } from 'playwright'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { muteTestPage } from './quiet.mjs'

// Local room only. Start it with node tests/runtime.mjs --dev.
const base = process.argv[2] || 'http://127.0.0.1:8787/'
assert.equal(new URL(base).hostname, '127.0.0.1')
const station = process.argv[3] === 'vault'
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
    await p.goto(base + '?start=jump-' + (station ? 'vault' : 'roofs') + '&safe=1')
    await p.waitForFunction(
      () => window.playa?.state.connected && document.querySelector('#startup').hidden,
      null,
      { timeout: 45000 },
    )
    return p
  }
  const spectator = await join()
  const y = await spectator.evaluate((station) => {
    const { state, roofscape } = playa
    const { P } = state
    const s = Math.sin(P.angle),
      c = Math.cos(P.angle)
    const distance = station ? 115 : 123
    const x = P.x + s * distance + c * 4.1
    const z = P.z - c * distance + s * 4.1
    const roof = roofscape.at(x, z)
    const angle = P.angle + Math.PI + 0.224
    const height = roof.contour?.(x, z) ?? roof.y
    Object.assign(P, { x, z, y: height, ground: height, roof, angle, cam: angle, eye: true })
    state.epoch++
    return P.y
  }, station)
  const jumper = await join()
  await spectator.waitForFunction(() => [...playa.state.peers.values()].some((v) => v.root?.visible))
  await jumper.keyboard.down('w')
  await jumper.waitForFunction(() => playa.state.P.air > 0.35, null, { timeout: 14700 })
  await jumper.keyboard.up('w')
  await jumper.keyboard.down('s')
  await spectator.waitForFunction(
    (y) => [...playa.state.peers.values()].some((v) => v.root?.visible && v.root.position.y > y + 0.76),
    y,
    { timeout: 3800 },
  )
  await jumper.waitForFunction(() => playa.state.P.roof && playa.state.P.speed < 0.65, null, {
    timeout: 8600,
  })
  await jumper.keyboard.up('s')
  const stopped = await jumper.evaluate(() => {
    const { P, airShow } = playa.state
    return {
      x: P.x,
      y: P.y,
      z: P.z,
      bank: P.bank,
      deck: P.roof?.contour?.(P.x, P.z) ?? P.roof?.y,
      score: airShow.result?.rooftop,
      damage: P.damage,
    }
  })
  console.log('roof', y, 'car', stopped)
  assert(stopped.score && Math.abs(stopped.y - stopped.deck) < 0.055 && !stopped.damage)
  if (station) assert(Math.abs(stopped.bank) > 0.27)
  await spectator.waitForFunction(
    (p) =>
      [...playa.state.peers.values()].some(
        (v) =>
          v.root?.visible &&
          Math.abs(v.root.position.y - p.y) < 0.035 &&
          Math.abs(v.root.rotation.z - p.bank) < 0.035 &&
          Math.hypot(v.x - p.x, v.z - p.z) < 0.32,
      ),
    stopped,
    { timeout: 5400 },
  )
  for (const p of [spectator, jumper]) {
    assert.equal(await p.locator('#startup').count(), 1)
    assert.equal(await p.locator('#startup').isVisible(), false)
    assert(await p.evaluate(() => !playa.renderer.getContext().isContextLost()))
  }
  assert.equal(await spectator.locator('#airPanel').isVisible(), false)
  await spectator.screenshot({
    path: 'checks/gameplay/' + (station ? 'vault' : 'roof') + '-observer.jpg',
    quality: 90,
  })
  await jumper.keyboard.press('f')
  const feet = await jumper.evaluate(() => playa.driver.g.position.y)
  await spectator.waitForFunction(
    (y) =>
      [...playa.state.peers.values()].some(
        (v) => v.kind === -2 && v.root?.visible && Math.abs(v.y - y) < 0.18,
      ),
    feet,
    { timeout: 5200 },
  )
  await jumper.keyboard.press('f')
  await spectator.waitForFunction(
    (y) =>
      [...playa.state.peers.values()].some((v) => v.kind >= 0 && v.root?.visible && Math.abs(v.y - y) < 0.06),
    stopped.y,
    { timeout: 5200 },
  )
  assert(
    await jumper.evaluate(
      () => playa.state.connected && playa.state.peers.size === 1 && !!playa.state.P.roof,
    ),
  )
  assert.deepEqual(errors, [])
  console.log('Two clients saw the jump, touchdown, car, pedestrian and re-entry at rooftop height')
} finally {
  await browser.close()
}
