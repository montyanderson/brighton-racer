import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { muteTestPage } from './quiet.mjs'
import { streetPlan } from '../src/centre/storePlan.js'
import raw from '../src/brighton.json' with { type: 'json' }
import { placeEntrances } from '../src/entrances.js'

const [base = 'http://127.0.0.1:4179/', mode = 'desktop', ...only] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
const dir = 'checks/stores/' + mode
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
  await p.goto(base + '?start=poundland&power=low' + (phone ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 65000,
  })
  const frames = (n = 20) =>
    p.evaluate(async (n) => {
      for (let i = 0; i < n; i++) await new Promise(requestAnimationFrame)
    }, n)
  const shops = placeEntrances(raw.shops).slice(0, 6)
  const check = (i) => !only.length || only.includes(String(i))
  const getIn = () => (phone ? p.locator('i[data-key=KeyE]').tap({ timeout: 3500 }) : p.keyboard.press('e'))
  const go = async (fn, arg, timeout = 5600) => {
    await p.keyboard.down('w')
    try {
      await p.waitForFunction(fn, arg, { timeout })
    } catch (e) {
      console.log(
        await p.evaluate(() => {
          const { P, shop, entrance } = playa.state
          return [
            P.x,
            P.z,
            P.angle,
            P.air,
            P.walk,
            P.speed,
            entrance?.[4],
            shop?.p,
            document.querySelector('#help').textContent,
          ]
        }),
      )
      throw e
    } finally {
      await p.keyboard.up('w')
    }
  }
  for (const i of [5, 4]) {
    if (!check(i)) continue
    const plan = streetPlan(shops[i])
    if (i !== 5) await p.evaluate(() => playa.state.travel(6))
    await frames()
    assert.equal(await p.evaluate(() => playa.state.entrance?.[4]), plan.name)
    await p.screenshot({ path: dir + '/' + i + '-car.jpg', quality: 88 })
    await go((name) => playa.state.shop?.name === name && playa.state.shop.p.walk === false, plan.name, 8600)
    const z = await p.evaluate(() => playa.state.shop.p.z)
    await go((goal) => playa.state.shop.p.z < goal, z - 1.13)
    await p.keyboard.down('s')
    await p.waitForFunction(() => playa.state.shop.p.v < 0.33)
    await p.keyboard.up('s')
    await frames(8)
    await p.screenshot({ path: dir + '/' + i + '-aisle.jpg', quality: 88 })
    for (const walk of [true, false]) {
      if (phone) await p.locator('i[data-key=KeyF]').tap({ timeout: 3500 })
      else await p.keyboard.press('f')
      await frames(5)
      assert.equal(await p.evaluate(() => playa.state.shop?.p.walk), walk, plan.name + ' interior vehicle')
    }
    if (phone) await p.locator('header button[data-key=Escape]').tap({ timeout: 3000 })
    else await p.keyboard.press('Escape')
    await frames(12)
    const [name, x, Z, a, walk] = await p.evaluate(() => {
      const { P, shop } = playa.state
      return [shop?.name, P.x, P.z, P.angle, P.walk]
    })
    assert(!name && !walk)
    const [u, v] = plan.local(x, Z)
    assert(
      Math.abs(u - plan.door) < 0.62 && v > 5.3 && v < 7.94 && Math.cos(a - plan.a) < -0.94,
      plan.name + ' wrong car return ' + [u, v, a],
    )
    console.log(plan.name, 'drove in, moved, got out and back in, returned to road')
  }
  for (const [i, shop] of shops.entries()) {
    if (!check(i)) continue
    const plan = streetPlan(shop)
    async function onFoot(v, tilt) {
      await p.evaluate(
        ([place, tilt]) => {
          const s = playa.state
          s.visitGarden(place)
          s.P.eye = true
          s.P.tilt = tilt
          document.querySelector('#announce').style.opacity = 0
        },
        [[plan.name, ...plan.point(plan.door, v), plan.a], tilt],
      )
      await frames()
    }
    if (i === 5) {
      await onFoot(3.326, 0.59)
      await p.screenshot({ path: dir + '/threshold.jpg', quality: 90 })
    }
    await onFoot(1.86, 0.01)
    const [door, help] = await p.evaluate(() => [
      playa.state.door?.[4],
      document.querySelector('#help').textContent,
    ])
    assert.equal(door, plan.name, 'Wrong prompt ' + help)
    await getIn()
    await frames()
    assert.equal(await p.evaluate(() => playa.state.shop?.name), plan.name, 'entry ' + plan.name)
    assert(await p.evaluate(() => playa.state.shop.p.walk))
    await p.screenshot({ path: dir + '/' + i + '-walk.jpg', quality: 88 })
    if (phone) await p.locator('header button[data-key=Escape]').tap({ timeout: 3000 })
    else await p.keyboard.press('Escape')
    await frames(8)
    assert(await p.evaluate(() => !playa.state.shop && playa.state.P.walk && !playa.state.paused))
    console.log(plan.name, 'walked in and out')
  }
  assert(!(await p.evaluate(() => playa.renderer.getContext().isContextLost())))
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
