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
await mkdir('checks/freight', { recursive: true })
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
    page.screenshot({ path: 'checks/freight/' + mode + '-' + name + '.jpg', quality: 91, type: 'jpeg' })
  const until = (fn) => page.waitForFunction(fn, null, { timeout: 42000 })
  const open = async (query) => {
    await page.goto(base + '?start=' + query + (mode === 'safe' ? '&safe=1' : ''), {
      waitUntil: 'domcontentloaded',
    })
    await until(() => window.playa && document.getElementById('startup').hidden)
    assert(await page.evaluate(() => window.testAudioMuted))
  }

  // Follow a curved line through both bays with keyboard controls. Never
  // snap the truck to a marker or bypass steering, brakes or collisions.
  for (const route of ['forklift', 'high-stack']) {
    await open(route + '&light=day')
    if (phone) {
      for (const [width, height] of [
        [844, 390],
        [822, 375],
        [740, 375],
        [667, 375],
        [360, 640],
        [390, 844],
      ]) {
        await page.setViewportSize({ width, height })
        await page.waitForTimeout(110)
        const clashes = await page.evaluate(() => {
          const bounds = (el) => el.getBoundingClientRect()
          const buttons = document.querySelectorAll('#touch [data-key],#help,#mini,#gauges')
          const a = bounds(document.querySelector('#loading'))
          return Array.from(buttons)
            .filter((el) => {
              const b = bounds(el)
              return (
                b.width > 0 && a.right > b.left && b.right > a.left && a.bottom > b.top && a.top < b.bottom
              )
            })
            .map((el) => el.id || el.dataset.key)
        })
        if (clashes.length) await shot('clash-' + width)
        assert.deepEqual(clashes, [], route + ' ' + width + ' overlaps ' + clashes)
      }
    }
    await page.evaluate(async () => {
      const [{ storage }, { bay, exit }, { gauge, point }] = await Promise.all([
        import('/src/centre/plan.js'),
        import('/src/freshfield/plan.js'),
        import('/src/freight/plan.js'),
      ])
      const { state, car, frame } = playa,
        { P, keys } = state,
        { spec } = car
      const drive = (index, put, stopShort = false) => {
        const h = state.freight.status
        const spot = put ? h.destination : h.load
        const end = storage.local(spot.x, spot.z)
        const phase = 2 * index + Number(put)
        const arc = phase === 3 || phase === 4
        const r = 5.01
        const y = storage.local(state.work.route.tasks[1].put.x, state.work.route.tasks[1].put.z)[1]
        const axis = phase === 3 ? bay - r : exit + r
        const coords = () => {
          const f = point(P, spec.axle)
          return storage.local(f.x, f.z)
        }
        const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a))
        const path = [coords()]
        if (arc && !stopShort) {
          for (let i = 0; i <= 34; i++) {
            const a = (phase === 3 ? 0 : Math.PI / 2) + ((Math.PI / 2) * i) / 34
            path.push([axis + r * Math.cos(a), y + r - r * Math.sin(a)])
          }
        }
        path.push(end)
        const rows = []
        for (let j = 1; j < path.length; j++) {
          const [u, v] = path[j - 1],
            [x, z] = path[j]
          const n = Math.ceil(Math.hypot(x - u, z - v) / 0.12)
          for (let k = 0; k < n; k++) rows.push([u + ((x - u) * k) / n, v + ((z - v) * k) / n])
        }
        rows.push(end)
        let near = 0,
          aim,
          stopped = 0
        const dist = (u, v, i) => Math.hypot(rows[i][0] - u, rows[i][1] - v)
        const log = []
        const DT = 1 / 75
        for (let tick = 0; tick < 1300; tick++) {
          const [u, v] = coords()
          aim = gauge(h, P, spec)
          if (!aim) break
          while (near + 1 < rows.length && dist(u, v, near + 1) < dist(u, v, near)) near++
          const [a, b] = rows[Math.min(near + 19, rows.length - 1)]
          const error = turn(Math.atan2(a - u, v - b) + storage.a - P.angle - 0.23 * P.yaw)
          const limit = Math.min(3.11, Math.max(0.41, aim.distance * 1.96))
          keys.w = limit > P.speed + 0.02 && aim.distance > 0.079
          keys.brake = limit < P.speed - 0.2 || aim.distance < 0.078
          keys.a = error < -0.023
          keys.d = error > 0.023
          frame(DT, true)
          if (tick % 100 === 0)
            log.push(
              [u, v, P.angle - storage.a, P.speed, error, aim.side, aim.ahead].map((x) => +x.toFixed(2)),
            )
          stopped = P.speed < 0.032 ? stopped + 1 : 0
          if (stopped > 24) break
        }
        keys.w = keys.a = keys.d = keys.brake = false
        const trace = [
          aim?.ready,
          aim?.distance,
          aim?.side,
          aim?.turn,
          h.height,
          P.speed,
          P.damage,
          h.carrying,
        ].map((x) => (typeof x === 'number' ? +x.toFixed(3) : x))
        return { trace, log }
      }
      window.forkRoute = drive
    })
    const run = (i, drop, resume = false) =>
      page.evaluate(([i, drop, resume]) => forkRoute(i, drop, resume), [i, drop, resume])
    const operate = async () => {
      if (phone) await page.tap('#loading button')
      else await page.keyboard.press('o')
      await page.evaluate(() => {
        for (let j = 0; j < 185; j++) playa.frame(1 / 60, true)
      })
      await page.waitForTimeout(177)
    }
    const requireReady = (job, r) => {
      console.log(route, job, r.trace)
      assert(r.trace[0] && r.trace[5] < 0.26, JSON.stringify(r.log))
    }
    const status = () =>
      page.evaluate(() => {
        const { state: s, car } = playa,
          h = s.freight.status
        return {
          index: s.work?.index,
          done: s.lastShift,
          carrying: h?.carrying,
          kind: car.root.carriage.kind,
          height: h?.height,
          paid: s.work?.total,
          slips: h?.slips,
        }
      })
    for (let i = 0; i < 3; i++) {
      const pickup = await run(i, false)
      requireReady('pick' + i, pickup)
      await operate()
      const state = await status()
      assert(state.carrying && state.kind > 0 && state.height > 0.45, JSON.stringify(state))
      let put = await run(i, true)
      if (i === 1 || route === 'high-stack') {
        assert(put.trace[1] < 1.9, JSON.stringify(put.log))
        await operate()
        assert((await status()).height > 0.69)
        await shot(route + '-' + i + '-high')
        if (i === 1) {
          const rigState = () =>
            page.evaluate(() => {
              const { guide, cargo } = playa.car.root.carriage
              return [!!guide?.visible, cargo?.visible]
            })
          await page.keyboard.press('c')
          await until(() => playa.car.root.carriage.guide?.visible)
          assert.deepEqual(await rigState(), [true, false])
          await shot(route + '-line-up')
          await page.keyboard.press('c')
          await page.keyboard.press('c')
          await until(() => playa.car.root.carriage.cargo?.visible)
          assert.deepEqual(await rigState(), [false, true])
        }
        put = await run(i, true, true)
      }
      requireReady('put' + i, put)
      await operate()
      const paid = await status()
      if (i < 2) assert(!paid.carrying && paid.index === i + 1 && paid.paid > 0, JSON.stringify(paid))
      else assert(paid.done?.id === route && paid.done.total > 3000, JSON.stringify(paid))
    }
    await shot(route + '-done')
    console.log(route, await status())
  }
  assert.equal(await page.evaluate(() => window.lostContext), false)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
