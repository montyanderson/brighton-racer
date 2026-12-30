import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit, devices } from 'playwright'
import { driftCourses } from '../src/drift.js'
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
    p.screenshot({ path: 'checks/gameplay/' + mode + '-drift-' + name + '.jpg', quality: 91 })
  await open('drift')
  await p.waitForSelector('#slide')
  const key = (name) =>
    phone ? p.locator('#touch [data-key=Key' + name.toUpperCase() + ']').tap() : p.keyboard.press(name)
  for (const [i, course] of driftCourses.entries()) {
    if (i) {
      await p.evaluate(async (id) => {
        const { driftCourses } = await import('/src/drift.js')
        playa.state.startDrift(driftCourses.find((c) => c.id === id))
      }, course.id)
    }
    await p.waitForTimeout(480)
    const result = await p.evaluate((id) => {
      const { state, frame } = playa
      const { P, keys, drift: r } = state
      const { x, z, r: radius, flags } = r.course
      if (r.course.id !== id) throw Error('Wrong drift location')
      const grounded = flags.every(([u, v, a]) =>
        [-5.35, 0, 5.35].every((d) =>
          Number.isFinite(playa.roadLevel(u + d * Math.sin(a), v - d * Math.cos(a))),
        ),
      )
      const clock = r.time
      keys.w = keys.brake = true
      for (let k = 0; k < 47; k++) frame(0.01)
      const burnout = r.score === 0 && state.combo.points === 0 && r.time === clock && P.wheelspin > 10
      let closest = 9999
      for (const t of state.nearbyCars ?? []) closest = Math.min(closest, Math.hypot(t.x - x, t.z - z))
      keys.d = true
      for (let k = 0; k < 386; k++) frame(0.01)
      const first = state.combo.points
      const score = r.score
      const gates = r.gates
      const start = P.damage
      keys.d = keys.w = keys.brake = false
      return {
        grounded,
        burnout,
        closest: Math.round(closest - radius),
        first: Math.round(first),
        score,
        gates,
        start,
        heat: P.heat,
      }
    }, course.id)
    console.log(mode, course.id, result)
    await p.waitForTimeout(103)
    await shot(course.id)
    assert.ok(result.burnout && result.grounded)
    assert.ok(result.first > 90 && result.closest > 0)
    assert.ok(!result.start && !result.heat)
    if (i === 0) {
      assert.ok(result.gates > 0)
      const complete = await p.evaluate(() => {
        const { state, frame } = playa
        state.keys.brake = true
        for (let n = 0; n < 4501 && state.drift; n++) frame(0.01)
        state.keys.brake = false
        return [state.lastDrift, localStorage.getItem('brighton.drift.v1.drift')]
      })
      assert.equal(complete[0].score, Number(complete[1]))
      assert.ok(complete[0].gates > 0 && complete[0].score > 400 && complete[0].record)
      console.log('Banked', complete[0])
      await p.evaluate(async () => {
        const { driftCourses } = await import('/src/drift.js')
        playa.state.startDrift(driftCourses[0])
      })
      await p.waitForTimeout(211)
      assert.equal(await p.evaluate(() => playa.state.drift.best), complete[0].score)
      await key('r')
      await p.waitForTimeout(141)
      assert.equal(await p.evaluate(() => playa.state.drift.time), 45)
    }
  }
  await key('e')
  await p.waitForSelector('#slide', { state: 'hidden' })
  await p.evaluate(() => {
    const { P } = playa.state
    if (playa.state.drift || P.walk) throw Error('Expected freeplay')
  })
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
