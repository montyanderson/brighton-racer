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

  await open('&car=gt')
  await page.evaluate(() => {
    const { P } = playa.state
    P.cam = P.angle += Math.PI / 2
  })
  await page.waitForTimeout(680)
  // Approach a solid frontage at St James's Street. Drive the physics
  // loop until the real contact, including the airbag and camera kick.
  const contact = await page.evaluate(async () => {
    const { state, car, frame, scene } = playa
    const { P } = state
    P.vx = 28 * Math.sin(P.angle)
    P.vz = -28 * Math.cos(P.angle)
    for (let i = 0; i < 80 && !P.damage; i++) frame(0.01)
    await new Promise(requestAnimationFrame)
    const chips = scene.getObjectByName('Impact fragments')
    const sparks = scene.getObjectByName('Rim sparks')
    return {
      bag: P.bag,
      lamps: car.wear.faults?.out,
      damage: P.damage,
      fragments: chips?.count,
      streaks: sparks?.geometry.instanceCount,
      shattered: car.body.getObjectByName('Fractured glass')?.visible,
    }
  })
  console.log('Impact', contact)
  assert(contact.bag > 0 && contact.damage > 32 && contact.shattered && contact.lamps)
  assert(contact.fragments >= 7 && contact.fragments <= 144 && contact.streaks >= 4)
  await page.waitForTimeout(320)
  await until(() => playa.scene.getObjectByName('Tyre smoke and steam').visible)
  await shot('collision')
  await page.keyboard.press('r')
  await until(() => !playa.car.wear.faults && !playa.scene.getObjectByName('Impact fragments').visible)
  await until(() => !playa.scene.getObjectByName('Tyre smoke and steam').visible)
  await open('james&car=duke&light=night&rain=1')
  await page.waitForTimeout(1200)
  await page.keyboard.down('q')
  await shot('both-lamps')
  const lamp = await page.evaluate(() => {
    const {
      car,
      state: { P },
    } = playa
    car.deform(-0.69, -car.spec.halfLength, 26)
    P.damage = car.wear.total
    const lights = car.body.children.filter((c) => c.geometry?.attributes.color)
    return [car.wear.faults.out, lights.some((c) => c.geometry.attributes.color.array.includes(4))]
  })
  assert.deepEqual(lamp, [1, true])
  await page.waitForTimeout(1460)
  await shot('single-lamp')
  await page.keyboard.up('q')
  await page.evaluate(() => {
    playa.state.P.mode = 2
  })
  await until(() => playa.car.root.getObjectByName('Inside windscreen')?.visible)
  await page.waitForTimeout(340)
  for (const [width, height] of phone
    ? [
        [390, 844],
        [320, 568],
        [844, 390],
      ]
    : [[1376, 810]]) {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(425)
    const good = await page.evaluate(() => {
      const pane = document.querySelector('#damage').getBoundingClientRect()
      if (!(pane.width > 0 && pane.left >= 0 && pane.top > 0)) return false
      return ['#lampMenu', '#mini'].every((key) => {
        const b = document.querySelector(key).getBoundingClientRect()
        return b.left >= pane.right || b.top >= pane.bottom || b.right <= pane.left || b.bottom <= pane.top
      })
    })
    assert(good, 'Damage label overlap at ' + width)
    await shot('inside-' + width)
  }
  await page.evaluate(() => {
    const {
      car,
      state: { P },
    } = playa
    car.deform(0, 0, 0)
    P.damage = car.wear.total
  })
  await until(() => playa.car.root.getObjectByName('Inside windscreen')?.visible === false)
  assert(
    await page.evaluate(() =>
      playa.car.body.children.every((c) => !c.geometry?.attributes.color?.array.includes(4)),
    ),
  )
  assert.equal(await page.locator('#damage').textContent(), '')
  console.log('Fractured glazing, steam, light housings, dashboard and repair passed')
  assert.equal(await page.evaluate(() => window.lostContext), false)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
