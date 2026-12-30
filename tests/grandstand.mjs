import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { inStand, upper } from '../src/turfPlan.js'
const [base = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
await mkdir('checks/gameplay', { recursive: true })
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
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 } }
      : { viewport: { width: 1280, height: 720 } },
  )
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 420))
  })
  await page.goto(base + '?start=grandstand' + (mode === 'safe' ? '&safe=1' : ''))
  await page.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 55000,
  })
  await page.waitForTimeout(920)
  await page.screenshot({ path: 'checks/gameplay/' + mode + '-grandstand.jpg', quality: 93 })
  const result = await page.evaluate(async () => {
    const { state, frame, renderer, driver, scene, roadLevel } = playa
    const { P, keys } = state
    const { runIn, inStand, turfAt, raceHill } = await import('/src/turfPlan.js')
    const position = () => driver.g.position.toArray()
    const start = position()
    let h = start[1],
      max = 0,
      steps = 0,
      min = h
    for (const key of ['w', 's']) {
      keys[key] = true
      for (let i = 0; i < 551; i++) {
        frame(0.01)
        const y = position()[1]
        if (h - y > 0.141) steps++
        max = Math.max(max, Math.abs(h - y))
        min = Math.min(min, y)
        h = y
      }
      keys[key] = false
    }
    const end = position()
    state.coast(raceHill)
    keys.w = true
    for (let i = 0; i < 391; i++) frame(0.01)
    keys.w = false
    const loose = P.loose
    const stillOnGrass = turfAt(P.x, P.z)
    let worst = 0,
      low = Infinity,
      high = -Infinity
    for (let s = -2412; s < 340; s += 0.33) {
      const [x, z] = runIn(s)
      const height = roadLevel(x, z)
      if (turfAt(x, z)) worst = Math.max(worst, Math.abs(height - playa.crossings.terrain(x, z) - 0.153))
      low = Math.min(low, height)
      high = Math.max(high, height)
    }
    let panels = 0,
      bad = 0
    for (const tile of scene.children)
      if (tile.name === 'Landmark · runningRail')
        for (const part of tile.children)
          if (!part.isInstancedMesh && part.geometry) {
            const attr = part.geometry.attributes
            for (let i = 0; i < attr.position.count; i++) {
              if (
                !Number.isFinite(attr.position.getY(i) + attr.uv.getX(i) + attr.uv.getY(i)) ||
                attr.normal.getY(i) < 0
              )
                bad++
              panels++
            }
          }
    return {
      start,
      steps,
      end,
      max,
      min,
      loose,
      stillOnGrass,
      worst,
      panels,
      bad,
      low,
      high,
      loss: renderer.getContext().isContextLost(),
      driving: !P.walk,
      top: inStand(start[0], start[2]),
    }
  })
  console.log(mode, result, errors)
  assert.ok(Math.abs(result.start[1] - upper) < 0.02 && Math.abs(result.top[0]) < 0.1)
  assert.ok(result.steps >= 34 && upper - result.min > 6 && result.max < 0.71)
  assert.ok(Math.abs(result.end[1] - upper) < 0.02 && inStand(result.end[0], result.end[2])[1] < -10)
  assert.ok(result.driving && result.loose > 0.4 && result.stillOnGrass)
  assert.ok(result.worst < 0.001 && result.high - result.low > 26)
  assert.ok(result.panels > 2500 && !result.bad && !result.loss)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
