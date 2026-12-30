import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import {
  terraceStops,
  staircase,
  stepPoint,
  cliffEdge,
  parade,
  liftFloors,
  lowerRoad,
  madeiray,
} from '../src/terracePlan.js'
const [base = 'http://127.0.0.1:4179/', mode = 'desktop', test = 'all'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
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
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 } }
      : { viewport: { width: 1360, height: 774 } },
  )
  const errors = []
  p.on('pageerror', (e) => {
    console.error(e.message.slice(0, 154))
    errors.push(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text().slice(0, 125))
      console.error(errors.at(-1))
    }
  })
  await mkdir('checks/gameplay', { recursive: true })
  await p.goto(base + '?start=lift' + (mode === 'safe' ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.getElementById('startup').hidden, null, {
    timeout: 49000,
  })
  async function shot(n) {
    await p.waitForTimeout(306)
    await p.screenshot({ path: 'checks/gameplay/' + mode + '-terrace-' + n + '.jpg', quality: 91 })
    const r = await p.evaluate(() => {
      const { state, camera, renderer } = playa
      return {
        label: state.railHelp,
        p: state.focus.toArray().map((v) => +v.toFixed(3)),
        layer: camera.layers.mask,
        tri: renderer.info.render.triangles,
      }
    })
    console.log(n, r.label, ...r.p, r.layer, r.tri)
    return r
  }
  const step = (seconds, down = false) =>
    p.evaluate(
      ([s, down]) => {
        const { ride } = playa.state
        if (!ride?.lift) throw Error('No active lift')
        for (let i = 0; i < s * 50 && !ride.done; i++) ride.step({ s: down }, 0.02)
      },
      [seconds, down],
    )
  const enter = async (i) => {
    await p.evaluate((s) => playa.state.coast(s), terraceStops[i])
    const entry = await shot(terraceStops[i][0])
    assert.match(entry.label, /Ride Madeira Lift/)
    assert.ok(Math.abs(entry.p[1] - liftFloors[i]) < 0.39)
    await p.keyboard.press('e')
  }
  const floor = async (i) => {
    await p.waitForFunction(() => !playa.state.ride)
    const s = await shot('arrive-' + i)
    assert.ok(Math.abs(s.p[1] - liftFloors[i]) < 0.35)
    assert.equal(s.layer, 1)
    assert.match(s.label, /Ride Madeira Lift/)
  }
  if (test !== 'walk') {
    const street = await shot('street')
    assert.match(street.label, /Ride Madeira Lift/)
    await p.keyboard.press('e')
    await step(2.12)
    const inside = await shot('cabin')
    assert.equal(inside.layer, 256)
    await p.keyboard.press('c')
    assert.equal((await shot('tower')).layer, 1)
    await p.keyboard.press('c')
    await shot('sea')
    await p.keyboard.press('c')
    await step(3.19)
    await shot('gates')
    await p.keyboard.press('e')
    await floor(1)
    await enter(1)
    await step(12.3)
    await floor(2)
    await enter(2)
    await step(20)
    await floor(0)
    await enter(1)
    await step(11.5, true)
    await floor(0)
  }
  if (test !== 'lift') {
    for (const [number, s] of staircase.entries()) {
      const start = stepPoint(s, 0),
        end = stepPoint(s, s.treads)
      for (const [a, b, up] of [
        [start, end, true],
        [end, start, false],
      ]) {
        const heading = Math.atan2(b[0] - a[0], a[1] - b[1])
        await p.evaluate(
          ([x, z, y, angle]) => {
            const { state, driver } = playa
            state.visitGarden(['Walk', x, z, angle, 793, 971])
            Object.assign(state.P, { eye: true, tilt: -0.2 })
            driver.g.position.set(x, y, z)
            document.querySelector('#announce').style.visibility = 'hidden'
          },
          [...a, heading],
        )
        await shot('stairs' + number + (up ? 'up' : 'down'))
        const trace = await p.evaluate(
          ([a, b, up]) => {
            const { driver } = playa
            const p = driver.g.position
            const n = Math.round(40 * Math.hypot(a[0] - b[0], a[1] - b[1]))
            const trace = []
            let step = 0,
              dev = 0,
              backtrack = 0
            window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }))
            for (let i = 1; i <= n; i++) {
              const y = p.y
              playa.frame(1 / 120)
              dev = Math.max(
                dev,
                Math.hypot(p.x - a[0] - ((b[0] - a[0]) * i) / n, p.z - a[1] - ((b[1] - a[1]) * i) / n),
              )
              step = Math.max(step, Math.abs(p.y - y))
              backtrack = Math.max(backtrack, (p.y - y) * (up ? -1 : 1))
              if (i % 100 === 0) trace.push([p.x, p.y, p.z].map((v) => +v.toFixed(2)))
            }
            window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' }))
            return { trace, step, dev, backtrack, end: p.y }
          },
          [a, b, up],
        )
        console.log(number, up, JSON.stringify(trace))
        assert.ok(trace.dev < 0.135 && trace.step < 0.37 && trace.backtrack < 0.27)
        assert.ok(Math.abs(trace.end - b[2]) < 0.17)
      }
    }
    const probes = []
    for (let x = 294; x < 1097; x += 0.87) {
      probes.push([x, lowerRoad(x), madeiray(x)], [x, cliffEdge(x) - 2.52, parade(x) + 0.073])
    }
    const worst = await p.evaluate(
      (probes) =>
        probes.reduce(
          (worst, [x, z, h]) => {
            const diff = Math.abs(playa.roadLevel(x, z) - h)
            return diff > worst[0] ? [diff, x, z] : worst
          },
          [0],
        ),
      probes,
    )
    console.log('Largest deviation from road heights', worst)
    assert.ok(worst[0] < 0.36)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
