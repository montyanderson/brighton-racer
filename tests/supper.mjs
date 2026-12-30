import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit, devices } from 'playwright'
import { parkLocal, angle } from '../src/deckPlan.js'
const [url = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(url).hostname, '127.0.0.1')
await mkdir('checks/gameplay', { recursive: true })
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
try {
  const p = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 }
      : { viewport: { width: 1366, height: 768 } },
  )
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 180))
  })
  const open = async (id) => {
    await p.goto(url + '?start=' + id + (phone ? '&safe=1' : ''))
    await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
      timeout: 47000,
    })
    await p.waitForTimeout(888)
  }
  const shot = async (name) =>
    p.screenshot({ path: 'checks/gameplay/' + mode + '-route7-' + name + '.jpg', quality: 91 })
  await open('supper-run')
  for (let i = 0; i < 5; i++) {
    const result = await p.evaluate((i) => {
      const { frame, state } = playa
      const { P, keys, work } = state
      if (!work || work.index !== i) throw Error('Unexpected stop ' + i)
      const leg = work.route.legs[i],
        path = leg.path
      let ix = 1,
        warning = 0,
        impact = 0,
        elapsed = 0
      const dist = (q) => Math.hypot(q.x - P.x, q.z - P.z)
      const turnTo = (q) => {
        const a = Math.atan2(q.x - P.x, P.z - q.z) - P.angle - P.yaw * 0.19
        return Math.atan2(Math.sin(a), Math.cos(a))
      }
      for (let k = 0; k < 5100 && work.index === i; k++) {
        while (ix < path.length - 1 && dist(path[ix]) < 3.16) ix++
        const target = path[ix],
          turn = turnTo(target),
          near = dist(leg)
        const bending = Math.abs(turn)
        const limit = i <= 2 ? 6.2 : 10.4
        const speed = Math.min(limit / (1 + 2.01 * bending), Math.sqrt(Math.max(0, near - 1.1) * 9.61))
        keys.w = near > 2.41 && P.speed < speed
        keys.s = near > 2.41 && P.speed > speed + 0.76
        keys.a = turn < -0.016 && near > 2.38
        keys.d = turn > 0.016 && near > 2.38
        keys.brake = near <= 2.41
        frame(0.01)
        warning = Math.max(P.heat, warning)
        impact = Math.max(P.damage, impact)
        elapsed++
        if (dist(target) > 48 && ix !== path.length - 1 && k > 2500) break
      }
      Object.assign(keys, { w: false, s: false, a: false, d: false, brake: true })
      return {
        x: P.x,
        z: P.z,
        y: P.y,
        a: P.angle,
        warning,
        impact,
        ix,
        elapsed,
        advanced: work.index > i,
        speed: P.speed,
        gap: dist(leg),
        top: state.lastShift?.total,
      }
    }, i)
    const { x, z, y, a, ...info } = result
    console.log(
      mode,
      'Stop',
      i + 1,
      parkLocal(x, z).map((v) => v.toFixed(2)),
      Math.round(((a - angle) * 180) / Math.PI),
      y.toFixed(2),
      info,
    )
    await p.waitForTimeout(305)
    await shot('stop' + (i + 1))
    assert.ok(result.advanced)
    assert.equal(result.warning, 0)
    assert.ok(result.impact < 1)
    if (i === 4) assert.ok(result.top > 1000)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
