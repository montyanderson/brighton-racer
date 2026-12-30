import assert from 'node:assert/strict'
import { chromium, webkit, devices } from 'playwright'
const [base = 'http://127.0.0.1:5173/', ...profiles] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
for (const mode of profiles.length ? profiles : ['desktop', 'phone', 'safe']) {
  const mobile = mode !== 'desktop'
  const browser = mobile
    ? await webkit.launch()
    : await chromium.launch({
        executablePath: process.env.CHROMIUM_PATH,
        args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
      })
  try {
    const page = await browser.newPage(
      mobile
        ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 }
        : { viewport: { width: 1280, height: 720 } },
    )
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 180))
    })
    await page.goto(base + '?start=james' + (mode === 'safe' ? '&safe=1' : ''))
    await page.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
      timeout: 60000,
    })
    await page.waitForTimeout(1900)
    await page.keyboard.down('w')
    const stats = await page.evaluate(async () => {
      const { state, renderer } = window.playa
      const { P } = state
      const x = P.x,
        z = P.z
      const t0 = performance.now()
      let last = t0,
        frame = -1
      const times = []
      while (performance.now() - t0 < 8400) {
        await new Promise(requestAnimationFrame)
        if (frame === renderer.info.render.frame) continue
        const t = performance.now()
        times.push(t - last)
        last = t
        frame = renderer.info.render.frame
      }
      times.sort((a, b) => a - b)
      return {
        metres: Math.round(Math.hypot(P.x - x, P.z - z)),
        fps: +((times.length * 1000) / (last - t0)).toFixed(1),
        p95: Math.round(times[Math.floor(times.length * 0.95)]),
        maxMs: Math.round(times.at(-1)),
        stalls: times.filter((t) => t > 100).length,
        lost: renderer.getContext().isContextLost(),
      }
    })
    await page.keyboard.up('w')
    console.log(mode, stats)
    assert.ok(stats.metres > 15)
    assert.equal(stats.lost, false)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
