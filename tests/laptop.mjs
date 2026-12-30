// Short, muted local Vite check. Keep this separate from CPU-only timing
// tests because slow software renderers cannot guarantee a real frame rate.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { muteTestPage } from './quiet.mjs'

const base = new URL(process.argv[2] ?? 'http://127.0.0.1:5173/')
assert.ok(['127.0.0.1', 'localhost'].includes(base.hostname))
base.searchParams.set('power', 'low')
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' || m.text().includes('GL_INVALID')) errors.push(m.text().slice(0, 170))
  })
  await page.addInitScript(muteTestPage)
  await page.goto(base.href)
  await page.waitForFunction(() => window.playa && document.querySelector('#startup').hidden)
  assert.ok(await page.evaluate(() => window.testAudioMuted))
  assert.equal(await page.locator('select[aria-label="Rendering quality"]').inputValue(), 'eco')
  const info = await page.evaluate(async () => {
    const { state, renderer } = window.playa
    const { P } = state
    const frame = () => new Promise(requestAnimationFrame)
    const sample = async (ms) => {
      const start = await frame()
      let last = start,
        sim = state.time
      const initial = sim
      let draws = 0,
        worst = 0
      while (last - start < ms) {
        const t = await frame()
        if (t - start > ms + 3000) throw Error('No simulation frames while measuring the drive')
        if (state.time === sim) continue
        draws++
        worst = Math.max(worst, t - last)
        last = t
        sim = state.time
      }
      return {
        fps: +((draws * 1000) / (last - start)).toFixed(1),
        worst: Math.round(worst),
        drift: Math.round(last - start - (sim - initial) * 1000),
      }
    }
    const running = await sample(8200)
    const parked = await sample(1500)
    const x = P.x,
      z = P.z,
      before = state.time
    state.action('KeyW', true)
    await frame()
    const wakeMs = Math.round(1000 * (state.time - before))
    const driving = await sample(1100)
    state.action('KeyW', false)
    const gl = renderer.getContext()
    return {
      running,
      parked,
      wakeMs,
      driving,
      metres: Math.round(Math.hypot(P.x - x, P.z - z)),
      gl: gl.getError(),
      lost: gl.isContextLost(),
    }
  })
  console.log(info)
  assert.deepEqual(errors, [])
  assert.equal(info.gl, 0)
  assert.equal(info.lost, false)
  assert.ok(info.parked.fps <= 16 && Math.abs(info.parked.drift) < 150)
  assert.ok(info.wakeMs > 0 && info.wakeMs <= 34)
  assert.ok(info.driving.fps <= 32 && info.metres > 2)
} finally {
  await browser.close()
}
