import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { muteTestPage } from './quiet.mjs'
import {
  storage,
  chocolate,
  engraving,
  centreStops,
  halls,
  northTenants,
  west,
  bookDoor,
} from '../src/centre/plan.js'

const [base = 'http://127.0.0.1:4179/', mode = 'desktop', ...only] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
const dir = 'checks/centre/' + mode
await mkdir(dir, { recursive: true })
try {
  const p = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 }
      : { viewport: { width: 1160, height: 696 } },
  )
  await p.addInitScript(muteTestPage)
  const errors = []
  p.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text().slice(0, 138))
  })
  p.on('pageerror', (e) => errors.push(e.message.slice(0, 170)))
  await p.goto(base + '?start=library&power=low' + (phone ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 65000,
  })
  const frames = (n = 20) =>
    p.evaluate(async (n) => {
      for (let i = 0; i < n; i++) await new Promise(requestAnimationFrame)
    }, n)
  const at = async (name, x, z, a) => {
    await p.evaluate(
      (args) => {
        const { state } = playa
        state.visitGarden(args)
        state.P.eye = true
        state.P.tilt = -0.215
        document.querySelector('#announce').style.opacity = 0
        document.body.classList.add('cinematic')
      },
      [name, x, z, a],
    )
    await frames()
    const [X, Z] = await p.evaluate(() => [playa.driver.g.position.x, playa.driver.g.position.z])
    return Math.hypot(X - x, Z - z)
  }
  for (const [id, name, x, z, a] of centreStops) {
    if (only.length && !only.includes(id)) continue
    const moved = await at(name, x, z, a)
    console.log(id, 'spawn displacement', moved.toFixed(2))
    await p.screenshot({ path: dir + '/' + id + '.jpg', quality: 88 })
    if (id === 'presuming')
      assert.equal(await p.evaluate(() => playa.state.door?.[4]), undefined, 'shop behind spawn')
    assert(moved < 0.48, id + ' starts inside a hazard')
  }
  const entrances = [
    halls.presuming,
    storage,
    halls['market-inn'],
    engraving,
    chocolate,
    halls.library,
    halls.pizzeria,
    halls.books,
    { ...west, name: 'West Street', door: bookDoor, id: 'west', gap: 2.09 },
    ...northTenants.map(({ unit }, i) => ({ ...unit, id: ['moss', 'size', 'maxx'][i] })),
  ]
  for (const door of entrances) {
    const { id, point, local, a, door: u, name } = door
    if (only.length && !only.includes(id)) continue
    const [x, z] = point(u)
    const shift = await at(name, ...point(u, 1.44), a)
    const flags = await p.evaluate(
      ([x, z]) =>
        playa
          .localWalls({ x, z })
          .filter(
            (w) =>
              Math.abs((x - w.x) * w.s - (z - w.z) * w.c) < 0.12 &&
              Math.hypot(x - (w.x + w.X) / 2, z - (w.z + w.Z) / 2) < 0.19,
          )
          .map((w) => [w.vehicleOnly, w.min, w.h]),
      [x, z],
    )
    assert(
      flags.some(([car]) => car),
      id + ' missing vehicle barrier',
    )
    assert(!flags.some(([car, min]) => !car && min < 1.96), id + ' entrance accidentally sealed')
    assert(shift < 0.26, id + ' blocks the approach')
    const pass = async (key, dir) => {
      await p.keyboard.down(key)
      try {
        await p.waitForFunction(
          ([x, z, a, d]) => {
            const q = playa.driver.g.position
            return ((q.z - z) * Math.cos(a) - (q.x - x) * Math.sin(a)) * d > 1.24
          },
          [x, z, a, dir],
          { timeout: 3900 },
        )
      } finally {
        await p.keyboard.up(key)
      }
      const r = await p.evaluate(() => {
        const { x, z } = playa.driver.g.position
        return [x, z]
      })
      const [t, v] = local(...r)
      assert(Math.abs(t - u) < door.gap / 2 - 0.18 && dir * v > 1, id + ' did not pass between the jambs')
    }
    await pass('w', -1)
    await p.screenshot({ path: dir + '/' + id + '-inside.jpg', quality: 86 })
    await pass('s', 1)
    const interact = async (sense) => {
      await at(name, ...point(u, sense * 1.44), a + (sense > 0 ? 0 : Math.PI))
      await p.evaluate(() => document.body.classList.remove('cinematic'))
      await frames(10)
      const message = await p.evaluate(() => [
        playa.state.door?.[4],
        document.querySelector('#help').textContent,
      ])
      assert.equal(message[0], id === 'west' ? 'Waterstones' : name, id + ' wrong door ' + message)
      assert.match(message[1], sense > 0 ? /Enter / : /Leave /)
      if (phone) await p.locator('i[data-key=KeyE]').tap({ timeout: 4500 })
      else await p.keyboard.press('e')
      await frames(5)
      const [x, z, room] = await p.evaluate(() => [
        playa.driver.g.position.x,
        playa.driver.g.position.z,
        !!playa.state.shop,
      ])
      assert.equal(room, false, id + ' loaded second interior')
      const [U, V] = local(x, z)
      assert(Math.abs(U - u) < 0.2 && -sense * V > 1.08, id + ' landed in a wall ' + [U, V])
    }
    await interact(1)
    await interact(-1)
    console.log(id, 'walked in and out, used both prompts, car blocked')
  }
  assert(!(await p.evaluate(() => playa.renderer.getContext().isContextLost())))
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
