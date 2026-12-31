import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { muteTestPage } from './quiet.mjs'

const [base = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
const dir = 'checks/roofs/' + mode
await mkdir(dir, { recursive: true })
try {
  const p = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 }
      : { viewport: { width: 1240, height: 734 } },
  )
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message.slice(0, 180)))
  p.on('console', (m) => {
    if (m.type() === 'error' || m.text().includes('GL_INVALID')) errors.push(m.text().slice(0, 176))
  })
  await p.addInitScript(muteTestPage)
  await p.goto(base + '?start=concourse&power=low' + (phone ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 65000,
  })
  assert(await p.evaluate(() => window.testAudioMuted))
  const shot = async (name) => {
    await p.waitForTimeout(560)
    await p.screenshot({ path: dir + '/station-' + name + '.jpg', quality: 90 })
  }
  await shot('concourse')
  const result = await p.evaluate(async () => {
    const { point, angle, local, footpaths, level } = await import('/src/stationPlan.js')
    const { stationAction } = await import('/src/railway.js')
    const { state, driver, frame, roofscape } = playa
    const { P, keys } = state
    const p = driver.g.position
    const position = () => [...local(p.x, p.z), p.y - level].map((v) => +v.toFixed(2))
    // Use the production walking solver. Detect spectators routed through
    // a wall, a ticket gate, a kiosk or a platform edge.
    const errors = []
    const paths = [
      ...footpaths,
      ...[
        [
          [-9, 22],
          [-9, 5],
          [-8, -15],
          [-8, -37],
          [-28, -38],
          [-28.3, -53],
        ],
        [
          [-28, -52],
          [-28, -38],
          [-8, -37],
          [-8, -19],
          [-9, 5],
          [-9, 21],
        ],
      ].map((route) => route.map(([x, z]) => point(x, z))),
    ]
    let travelled = 0
    for (const [index, path] of paths.entries()) {
      state.visitGarden(['Concourse', ...path[0], angle, -414, -238])
      P.eye = true
      keys.w = keys.boost = true
      for (const [X, Z] of path.slice(1)) {
        const before = Math.hypot(X - p.x, Z - p.z)
        for (let i = 0; i < Math.ceil((before / 7 + 1) * 100); i++) {
          if (Math.hypot(X - p.x, Z - p.z) < 0.047) break
          P.look = Math.atan2(X - p.x, p.z - Z) - P.cam
          frame(0.01)
        }
        if (Math.hypot(X - p.x, Z - p.z) > 0.065 || Math.abs(p.y - level) > 1.28 || P.roof || P.air) {
          errors.push({ index, end: position(), target: local(X, Z) })
          break
        }
        travelled += before
      }
      keys.w = keys.boost = false
      if (index === paths.length - 2 && stationAction(p, true)?.[0] !== 'board')
        errors.push({ expected: 'board', end: position() })
    }
    return { travelled, errors, count: paths.length, roofs: roofscape.size }
  })
  console.log(mode, JSON.stringify(result))
  assert.deepEqual(result.errors, [])
  assert(result.travelled > 430)
  await shot('walk')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
