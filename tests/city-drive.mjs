import assert from 'node:assert/strict'
import { chromium, webkit, devices } from 'playwright'
import { muteTestPage } from './quiet.mjs'
const [base = 'http://127.0.0.1:5173/', ...profiles] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
for (const mode of profiles.length ? profiles : ['desktop', 'phone', 'safe']) {
  const laptop = mode === 'laptop' || mode === 'eco'
  const mobile = mode !== 'desktop' && !laptop
  const browser = mobile
    ? await webkit.launch()
    : await chromium.launch({
        executablePath: process.env.CHROMIUM_PATH,
        args: ['--use-angle=metal', '--enable-unsafe-swiftshader', '--mute-audio'],
      })
  try {
    const page = await browser.newPage(
      mobile
        ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 }
        : laptop
          ? { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }
          : { viewport: { width: 1280, height: 720 } },
    )
    await page.addInitScript(muteTestPage)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 180))
    })
    const route = process.env.DRIVE || 'james'
    const profile = mode === 'safe' ? '&safe=1' : mode === 'eco' ? '&power=low' : ''
    await page.goto(base + '?start=' + encodeURIComponent(route) + profile)
    await page.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
      timeout: 60000,
    })
    await page.waitForTimeout(1900)
    const stats = await page.evaluate(
      async (duration) => {
        const { state, renderer } = window.playa
        const { P, keys } = state
        // Use the same controls for a free drive or a checkpoint run.
        function drive() {
          const target = state.trial?.course.points?.[state.trial.index]
          if (!target) {
            keys.w = true
            return
          }
          const angle = Math.atan2(target[0] - P.x, P.z - target[1]) - P.angle - P.yaw * 0.215
          const turn = Math.atan2(Math.sin(angle), Math.cos(angle))
          const id = state.trial.course.id
          const cap = id === 'coast-run' ? 26 : id === 'pier-run' ? 10 : 15
          keys.w = P.speed < cap / (1 + 1.69 * Math.abs(turn))
          keys.a = turn < -0.014
          keys.d = turn > 0.014
        }
        drive()
        let faces = 0,
          maxFaces = 0
        const render = renderer.render
        renderer.render = function (...args) {
          if (this.getRenderTarget()?.isWebGLCubeRenderTarget) faces++
          return render.apply(this, args)
        }
        const x = P.x,
          z = P.z
        await new Promise(requestAnimationFrame)
        const t0 = performance.now()
        faces = 0
        let last = t0,
          frame = renderer.info.render.frame
        const times = []
        while (performance.now() - t0 < duration) {
          await new Promise(requestAnimationFrame)
          if (frame === renderer.info.render.frame) continue
          const t = performance.now()
          drive()
          maxFaces = Math.max(maxFaces, faces)
          faces = 0
          times.push(t - last)
          last = t
          frame = renderer.info.render.frame
        }
        renderer.render = render
        keys.a = keys.d = keys.w = false
        times.sort((a, b) => a - b)
        return {
          metres: Math.round(Math.hypot(P.x - x, P.z - z)),
          fps: +((times.length * 1000) / (last - t0)).toFixed(1),
          p95: Math.round(times[Math.floor(times.length * 0.95)]),
          p99: Math.round(times[Math.floor(times.length * 0.99)]),
          over50: times.filter((t) => t > 50).length,
          maxFaces,
          pixels: [renderer.domElement.width, renderer.domElement.height],
          maxMs: Math.round(times.at(-1)),
          stalls: times.filter((t) => t > 100).length,
          lost: renderer.getContext().isContextLost(),
        }
      },
      Number(process.env.DRIVE_MS || 8400),
    )
    console.log(mode, route, stats)
    assert.ok(stats.maxFaces <= (mobile ? 0 : 1), 'Reflection burst while driving')
    assert.ok(stats.metres > 15)
    assert.equal(stats.lost, false)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
