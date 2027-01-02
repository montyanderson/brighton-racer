import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium, devices, webkit } from 'playwright'
import { muteTestPage } from './quiet.mjs'
const [url = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(url).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
try {
  const p = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 }
      : { viewport: { width: 1280, height: 720 } },
  )
  await p.addInitScript(muteTestPage)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 401))
  })
  await p.goto(url + '?start=coast-run' + (mode === 'safe' ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.getElementById('startup').hidden, null, {
    timeout: 60000,
  })
  await p.waitForFunction(() => playa.scene.getObjectByName('Madeira Drive · breakaway posts'))
  await p.waitForTimeout(250)
  const result = await p.evaluate(() => {
    const { state, scene, frame, renderer } = playa
    const { P } = state
    const posts = scene.getObjectByName('Madeira Drive · breakaway posts')
    const matrices = posts.instanceMatrix
    const sample = (i) => Array.from(matrices.array.slice(i * 16, i * 16 + 16))
    const index = Array.from({ length: posts.count }, (_, i) => i).find(
      (i) => Math.abs(sample(i)[12] - 47.9) < 0.01,
    )
    if (index === undefined) throw Error('Mapped post missing')
    const before = sample(index)
    const x = before[12] - 0.34,
      z = before[14] - 4
    Object.assign(P, {
      x,
      z,
      angle: Math.PI,
      cam: Math.PI,
      y: before[13] - 0.193,
      speed: 21,
      vz: 21,
      vx: 0,
      vy: 0,
      air: 0,
      look: 0,
      yaw: 0,
    })
    state.epoch++
    let rotation = 0,
      hop = 0,
      drift = 0
    for (let i = 0; i < 68; i++) {
      frame(1 / 120, true)
      const matrix = sample(index)
      rotation = Math.max(rotation, 1 - matrix[5])
      hop = Math.max(hop, matrix[13] - before[13])
      drift = Math.max(drift, matrix[14] - before[14])
    }
    return {
      index,
      rotation,
      hop,
      drift,
      lost: renderer.getContext().isContextLost(),
      muted: globalThis.testAudioMuted,
      airbags: P.bag,
      speed: P.speed,
      yaw: P.yaw,
    }
  })
  console.log(mode, result)
  assert(!result.lost && result.muted)
  assert(result.rotation > 0.3 && result.hop > 0.1 && result.drift > 1.4)
  assert(result.airbags === 0 && result.speed > 8)
  await mkdir('checks/gameplay', { recursive: true })
  await p.screenshot({ path: 'checks/gameplay/roadside-' + mode + '.jpg', quality: 90 })
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
