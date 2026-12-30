// Run against Vite dev. Capture identical player positions and count only actual renders.
import { chromium, webkit, devices } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const [url = 'http://127.0.0.1:5173/', label = 'current', ...profiles] = process.argv.slice(2)
assert.equal(new URL(url).hostname, '127.0.0.1')
const dir = 'checks/gardner/' + label
await mkdir(dir, { recursive: true })
for (const profile of profiles.length ? profiles : ['desktop', 'phone', 'safe']) {
  const mobile = profile !== 'desktop'
  const browser = mobile
    ? await webkit.launch()
    : await chromium.launch({
        executablePath: process.env.CHROMIUM_PATH,
        args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
      })
  try {
    const p = await browser.newPage(
      mobile
        ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 }
        : { viewport: { width: 1280, height: 720 } },
    )
    const errors = []
    p.setDefaultTimeout(45000)
    p.on('pageerror', (e) => {
      if (errors.length) return
      errors.push(e.message)
      console.log(e.stack?.slice(0, 300))
    })
    p.on('console', (m) => {
      if (m.type() === 'error') {
        errors.push(m.text().slice(0, 250))
        console.log(errors.at(-1))
      }
    })
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    await p.goto(url + '?start=pearls' + (profile === 'safe' ? '&safe=1' : ''))
    await p.waitForFunction(
      () => window.playa && document.querySelector('#help').textContent.includes('Enter Pearls'),
    )
    await p.addStyleTag({ content: '#hud, #touch, #announce, #help { visibility:hidden!important }' })
    // Hold focal length constant in the comparison even if the two builds
    // have different gameplay cameras. Never alter the shipping camera.
    await p.evaluate(() => {
      const camera = window.playa.scene.children.find((obj) => obj.isPerspectiveCamera)
      Object.defineProperty(camera, 'fov', { get: () => 74, set: () => {}, configurable: true })
      camera.updateProjectionMatrix()
    })
    // A shop elevation, a three-quarter view from the other pavement and both approaches.
    const views = [
      ['pearls', 0, 3.41, 4.9845, -0.144],
      ['row', -5.4, 7.7, 5.59, -0.181],
      ['street', -13.4, 5.45, 0.165, -0.07],
      ['north', 10.5, 5.7, 3.64, -0.093],
    ]
    const results = {}
    for (const [name, u, v, angle, tilt] of views) {
      await p.evaluate(
        ([u, v, angle, tilt]) => {
          const { state } = window.playa,
            a = 4.9845
          state.visitGarden([
            'Gardner Street',
            -302.45 + u * Math.cos(a) - v * Math.sin(a),
            182.02 + u * Math.sin(a) + v * Math.cos(a),
            angle,
            -305.4,
            208.1,
          ])
          state.P.eye = true
          state.P.tilt = tilt
        },
        [u, v, angle, tilt],
      )
      await p.waitForTimeout(name === 'pearls' ? 6100 : 950)
      const sample = await p.evaluate(async () => {
        const { renderer, state } = window.playa
        const { info, domElement: screen } = renderer
        const times = []
        let frame = -1
        while (times.length < 25) {
          const t = await new Promise(requestAnimationFrame)
          if (frame !== info.render.frame) {
            frame = info.render.frame
            times.push(t)
          }
          if (t - times[0] > 8000) throw Error('Render stalled')
        }
        const elapsed = times
          .slice(1)
          .map((t, i) => t - times[i])
          .sort((a, b) => a - b)
        return {
          fps: Number((24000 / (times.at(-1) - times[0])).toFixed(1)),
          p90: Math.round(elapsed[21]),
          calls: info.render.calls,
          triangles: info.render.triangles,
          textures: info.memory.textures,
          geometries: info.memory.geometries,
          buffer: [screen.width, screen.height],
          pos: [state.focus.x, state.focus.z].map((n) => n.toFixed(2)),
        }
      })
      results[name] = sample
      console.log(profile, name, JSON.stringify(sample))
      await p.screenshot({ path: dir + '/' + profile + '-' + name + '.jpg', quality: 94 })
      assert.deepEqual(errors, [])
    }
    await writeFile(dir + '/' + profile + '.json', JSON.stringify(results, null, 2))
  } finally {
    await browser.close()
  }
}
