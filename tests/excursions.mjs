import { chromium, webkit, devices } from 'playwright'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { excursions } from '../src/excursionPlan.js'
const [base = 'http://127.0.0.1:4179/', mode = 'desktop', ...which] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
const b = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
try {
  const errors = []
  const p = await b.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 } }
      : { viewport: { width: 1360, height: 774 } },
  )
  const dir = 'checks/gameplay/excursion/'
  await mkdir(dir, { recursive: true })
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.stack.slice(0, 315))
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      console.error(m.text().slice(0, 180))
      errors.push(m.text().slice(0, 180))
    }
  })
  const shot = async (id) => {
    await p.waitForTimeout(282)
    await p.screenshot({ path: dir + mode + '-' + id + '.jpg', quality: 92 })
    return p.evaluate(() => {
      const { camera, state, renderer } = playa
      return [
        state.railHelp || state.rideHint,
        ...camera.position.toArray().map((x) => +x.toFixed(1)),
        camera.far,
        renderer.info.render.triangles,
        renderer.info.memory.geometries,
        renderer.info.memory.textures,
        renderer.getContext().isContextLost(),
      ]
    })
  }
  await p.goto(base + '?start=jubilee' + (mode === 'safe' ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 35000,
  })
  const ordinary = await shot('clock')
  const step = async (seconds) =>
    p.evaluate((s) => {
      const { ride, P } = playa.state
      if (!ride) throw Error('No active trip')
      for (let i = 0; i < s * 50 && !ride.done; i++) ride.step({}, 0.02, P)
    }, seconds)
  for (const [id, name] of excursions) {
    if (which.length && !which.includes(id)) continue
    const pod = id === 'i360'
    await p.evaluate(
      async (id) => playa.state.coast((await import('/src/coast.js')).stops.find((s) => s[0] === id)),
      id,
    )
    const entry = await shot(id + '-entry')
    console.log(id, 'entry', JSON.stringify(entry))
    assert.ok(entry[0].includes(name))
    await p.keyboard.press('e')
    await p.waitForTimeout(318)
    await step(pod ? 17 : 5)
    const moving = await shot(id + '-view')
    console.log(id, 'seat', JSON.stringify(moving))
    assert.ok(moving[0].includes('Leave') && !moving.at(-1))
    if (pod) assert.ok(moving[2] > 134 && moving[4] > ordinary[4])
    await p.keyboard.press('c')
    const chase = await shot(id + '-chase')
    assert.ok(Math.hypot(...[1, 2, 3].map((k) => moving[k] - chase[k])) > 4)
    if (pod) {
      await step(12)
      await p.keyboard.press('c')
      await shot(id + '-east')
      await p.evaluate(() => playa.state.ride.look(334, 0))
      await shot(id + '-sea')
      await p.keyboard.press('e')
    } else {
      await p.keyboard.press('c')
      await step(id === 'volks' ? 26 : 14)
      await shot(id + '-side')
      await step(117)
    }
    await p.waitForFunction(() => !playa.state.ride)
    const left = await shot(id + '-left')
    const dest = pod ? name : id === 'black-rock' ? 'Volk’s Electric Railway' : 'Black Rock Station'
    assert.ok(left[0].includes(dest), JSON.stringify(left))
    assert.equal(left[4], ordinary[4])
    assert.ok(!left.at(-1))
    assert.deepEqual(errors, [])
  }
} finally {
  await b.close()
}
