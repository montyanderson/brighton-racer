import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit, devices } from 'playwright'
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
await mkdir('checks/damage', { recursive: true })
const errors = []
try {
  const page = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }
      : { viewport: { width: 1376, height: 810 } },
  )
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 160))
  })
  await page.addInitScript(muteTestPage)
  await page.addInitScript(() => {
    window.lostContext = false
    document.addEventListener('webglcontextlost', () => (window.lostContext = true), true)
  })
  const shot = (name) =>
    page.screenshot({ path: 'checks/damage/' + mode + '-' + name + '.jpg', quality: 91, type: 'jpeg' })
  const until = (fn) => page.waitForFunction(fn, null, { timeout: 42000 })
  const open = async (query) => {
    await page.goto(base + '?start=' + query + (mode === 'safe' ? '&safe=1' : ''), {
      waitUntil: 'domcontentloaded',
    })
    await until(() => window.playa && document.getElementById('startup').hidden)
    assert(await page.evaluate(() => window.testAudioMuted))
  }

  const { garageRuns } = await import('../src/garageRuns.js')
  for (const run of garageRuns) {
    await open(run.id)
    await page.waitForTimeout(390)
    await shot(run.id + '-start')
    // Follow the route under power, including the final turn and parking.
    // Look further ahead at speed. Brake before each bend and coast to
    // lower the temperature without directly editing the vehicle state.
    const r = await page.evaluate(async () => {
      const { frame, car, state } = playa
      const { P, keys, work: r } = state
      if (!r) throw Error('No active shift')
      const { route } = r
      const path = route.legs[0].path
      const distance = [0]
      const n = path.length
      const clamp = (x, l, h) => Math.max(l, Math.min(h, x))
      const norm = (k) => Math.atan2(Math.sin(k), Math.cos(k))
      const caps = [{ s: 0, v: 50 }]
      for (let i = 1; i < n; i++) {
        const a = path[i - 1],
          b = path[i]
        distance.push(distance[i - 1] + Math.hypot(b.x - a.x, b.z - a.z))
        if (i + 1 < n) {
          const c = path[i + 1],
            theta = Math.abs(norm(Math.atan2(b.x - a.x, a.z - b.z) - Math.atan2(c.x - b.x, b.z - c.z)))
          caps.push({ s: distance[i], v: Math.min(31, 3.32 / Math.pow(Math.max(0.04, theta), 0.841) + 2.13) })
        }
      }
      const total = distance.at(-1)
      function target(s) {
        let i = 1
        while (i < n - 1 && distance[i] < s) i++
        const a = path[i - 1],
          b = path[i]
        const p = clamp((s - distance[i - 1]) / (distance[i] - distance[i - 1]), 0, 1)
        return [a.x + (b.x - a.x) * p, a.z + (b.z - a.z) * p]
      }
      const base = P.damage
      let maxDamage = base
      let index = 0,
        stall = 0
      for (let i = 0; i < 12000 && state.work; i++) {
        let best = Infinity,
          progress = 0
        for (let j = index; j < Math.min(n - 1, index + 5); j++) {
          const a = path[j],
            b = path[j + 1],
            dx = b.x - a.x,
            dz = b.z - a.z
          const t = clamp(((P.x - a.x) * dx + (P.z - a.z) * dz) / (dx * dx + dz * dz), 0, 1)
          const gap = Math.hypot(a.x + t * dx - P.x, a.z + t * dz - P.z)
          if (gap < best) {
            best = gap
            progress = distance[j] + t * (distance[j + 1] - distance[j])
            index = j
          }
        }
        const left = total - progress
        const [x, z] = target(progress + Math.max(4.12, P.speed * 0.61))
        const turn = norm(Math.atan2(x - P.x, P.z - z) - P.angle - P.yaw * 0.212 - (P.slip || 0) * 0.235)
        let v = 19
        for (const q of caps) {
          const d = q.s - progress
          if (d < -5 || d > 60) continue
          v = Math.min(v, Math.sqrt(q.v * q.v + 13 * Math.max(0, d - 5.8)))
        }
        v = Math.min(
          v,
          Math.sqrt(Math.max(0, left - 0.31) * 8.43),
          Math.max(3.5, 13 / (Math.abs(turn) * 5 + 0.39)),
        )
        if (left < 18) v = Math.min(v, 4.25)
        const stop = left < 0.85
        keys.w = !stop && P.speed < v - 0.08 && (car.wear.faults.heat < 0.813 || P.speed < 9)
        keys.s = !stop && P.speed > v + 2.46
        keys.a = !stop && turn < -0.02
        keys.d = !stop && turn > 0.02

        keys.brake = stop
        frame(1 / 70, i % 106 === 0)
        maxDamage = Math.max(maxDamage, P.damage)
        stall = P.speed < 0.6 ? stall + 1 : 0
        if (best > 19 || stall > 334 || !state.work) break
        if (i % 133 === 0) await new Promise(requestAnimationFrame)
      }
      for (const k of ['s', 'a', 'w', 'd', 'boost', 'brake']) keys[k] = false
      const { atBay } = await import('/src/workshopPlan.js')
      const bay = atBay(P.x, P.z)
      return {
        base,
        maxDamage,
        result: state.lastShift,
        finished: !state.work,
        garage: bay?.site.name,
        v: bay?.v,
        wear: car.wear.total,
        broken: car.wear.faults,
        route: route.id,
        car: car.root.userData.type,
      }
    })
    console.log(r)
    assert.ok(r.finished && r.result?.id === run.id)
    assert.equal(r.car, run.vehicle)
    assert.equal(r.garage, run.site.name)
    assert.ok(r.v < -2.3)
    assert.equal(r.wear, 0)
    assert.equal(r.broken, null)
    assert(r.base > 35 && r.base < 50)
    assert(r.result.total > 4000)
    assert(r.maxDamage < r.base + 4)
    assert(r.result.overheat < 2)
    await page.waitForTimeout(570)
    await shot(run.id + '-finish')
    assert.equal(await page.locator('#damage').textContent(), '')
    assert.equal(await page.evaluate(() => window.lostContext), false)
  }
  assert.equal(await page.evaluate(() => window.lostContext), false)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
