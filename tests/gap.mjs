import { gapPath } from '../src/gapPlan.js'
import { chromium, devices, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'

const [base = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
await mkdir('checks/gameplay', { recursive: true })
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
const errors = []
try {
  const p = await browser.newPage(
    phone
      ? {
          ...devices['iPhone 13'],
          viewport: mode === 'portrait' ? { width: 390, height: 844 } : { width: 844, height: 390 },
          deviceScaleFactor: 1,
        }
      : { viewport: { width: 1376, height: 774 } },
  )
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') console.log('error', m.text().slice(0, 141))
  })
  const pic = async (name) =>
    p.screenshot({ path: 'checks/gameplay/' + mode + '-gap-' + name + '.jpg', quality: 91 })
  await p.goto(base + '?start=gap' + (phone ? '&safe=1' : ''))
  await p.waitForFunction(
    () => window.playa?.state.P.walk && document.querySelector('#startup').hidden,
    null,
    { timeout: 38000 },
  )
  await p.waitForTimeout(580)
  await pic('from-walk')
  const points = gapPath.map((k) => [k.x, k.z, k.y])
  points.push([4551.8, 2226.1, -3.49])
  for (const up of [false, true]) {
    const walk = await p.evaluate(
      ({ points, up }) => {
        const { state, frame } = playa,
          { P, keys } = state
        const [u, w] = points[0]
        state.visitGarden(['Ovingdean', u, w, 0])
        const start = state.focus.y,
          v = state.focus
        let max = 0,
          off = 0,
          steps = 0
        keys.w = true
        keys.boost = up
        P.eye = true
        P.tilt = up ? -0.42 : 0.61
        for (const [x, z, target] of points.slice(1)) {
          for (let i = 0; i < 420; i++) {
            const d = Math.hypot(x - v.x, z - v.z)
            if (d < 0.048) break
            P.look = Math.atan2(x - v.x, v.z - z) - P.cam
            const y = v.y
            frame(1 / 120)
            max = Math.max(max, Math.abs(v.y - y))
            if (Math.abs(v.y - y) > 0.15) steps++
            if (i === 419) throw Error('Blocked near ' + JSON.stringify([v.x, v.z, v.y, target, x, z]))
          }
          off = Math.max(off, Math.abs(target - v.y))
        }
        keys.w = keys.boost = false
        return [start, v.y, max, steps, off]
      },
      { points: up ? points.slice().reverse() : points, up },
    )
    console.log(up ? 'Sprint up' : 'Walk down', walk)
    assert.ok(Math.abs(walk[0] - walk[1]) > 16.52 && walk[2] < 0.201 && walk[3] >= 92 && walk[4] < 0.23)
    await pic(up ? 'summit' : 'foreshore')
  }
  await p.evaluate(() => playa.state.coast(['coffee', 'The Undercliff Café', 4519.25, 2210.21, 0.771]))
  await p.waitForFunction(() => playa.state.railHelp?.includes('iced coffee'))
  await p.waitForTimeout(355)
  await pic('cafe')
  await p.keyboard.press('e')
  await p.waitForFunction(() => playa.state.coffeeUntil > playa.state.time + 42)
  const boosted = await p.evaluate(() => {
    const { frame, state } = playa
    const v = state.focus,
      P = state.P
    const x = v.x,
      z = v.z
    P.look = 2.077 - P.cam
    state.keys.boost = state.keys.w = true
    for (let i = 0; i < 120; i++) frame(1 / 120)
    state.keys.boost = state.keys.w = false
    return Math.hypot(v.x - x, v.z - z)
  })
  console.log('One second after coffee', boosted)
  assert.ok(Math.abs(boosted - 9.65) < 0.04)
  for (const direction of [-1, 1]) {
    const [x, z, a] = direction === 1 ? [4480, 2188.5, 2.06] : [4600, 2254.2, -1.089]
    await p.evaluate(([x, z, a]) => playa.state.coast(['undercliff-drive', 'Café', x, z, a]), [x, z, a])
    await p.waitForTimeout(380)
    const result = await p.evaluate(async (direction) => {
      const { state, frame } = playa,
        { P, keys } = state
      const { start, step, rows } = await import('/src/cliffPlan.js')
      function axis(x) {
        const t = (x - start) / step,
          i = Math.floor(t)
        return rows[i][0] + (t - i) * (rows[i + 1][0] - rows[i][0])
      }
      let tilt = 0
      for (let j = 0; j < 2800; j++) {
        if (direction === 1 ? P.x > 4600 : P.x < 4480) break
        const x = P.x + direction * 14
        const angle = Math.atan2(x - P.x, P.z - axis(x) - 0.96) - P.angle - P.yaw * 0.157
        const turn = Math.atan2(Math.sin(angle), Math.cos(angle))
        keys.w = P.speed < 18
        keys.d = turn > 0.03
        keys.a = turn < -0.03
        frame(0.01)
        tilt = Math.max(tilt, Math.abs(P.y + 3.5))
      }
      keys.d = keys.a = keys.w = false
      return [P.x, P.z, P.damage, tilt]
    }, direction)
    console.log('Drive past the café', result)
    assert.ok(direction === 1 ? result[0] >= 4600 : result[0] <= 4480)
    assert.ok(result[2] < 0.01 && result[3] < 0.45)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
