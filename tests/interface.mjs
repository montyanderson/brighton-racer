// Run against Vite. The production build deliberately has no inspection API.
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { muteTestPage } from './quiet.mjs'
import { chromium, webkit, devices } from 'playwright'

const [base = 'http://127.0.0.1:5173/', kind = 'desktop'] = process.argv.slice(2)
const phone = kind === 'phone'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
try {
  const page = await browser.newPage(
    phone
      ? {
          ...devices['iPhone 13'],
          viewport: { width: 390, height: 844 },
          deviceScaleFactor: 1,
        }
      : { viewport: { width: 1280, height: 720 } },
  )
  const errors = []
  page.setDefaultTimeout(8000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' || m.text().includes('GL_INVALID')) errors.push(m.text().slice(0, 230))
  })
  await page.addInitScript(muteTestPage)
  const tick = (n) =>
    page.evaluate(async (n) => {
      while (n--) await new Promise(requestAnimationFrame)
    }, n)
  const hit = async (sel) => (phone ? page.locator(sel).first().tap() : page.locator(sel).first().click())
  const mode = (name) => hit('#modes button:text-is("' + name + '")')
  const key = (k) => page.keyboard.press(k)
  const shot = async (label) => {
    if (!process.env.CAPTURE_UI) return
    mkdirSync('checks', { recursive: true })
    await page.screenshot({
      path: 'checks/interface-' + kind + '-' + label + '.jpg',
      quality: 91,
      animations: 'disabled',
    })
  }
  await page.goto(base + '?power=low' + (phone ? '&safe=1' : ''), { timeout: 40000 })
  await page.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 30000,
  })
  assert.ok(await page.evaluate(() => window.testAudioMuted))
  await tick(3)
  assert.equal(await page.textContent('#speed'), '0')
  assert.equal(await page.textContent('#heading'), 'E')
  assert.equal(await page.locator('#heat').isVisible(), false)
  assert(await page.locator('#brand svg[aria-label="Brighton Racer"]').isVisible())
  await shot('drive')
  if (!phone) {
    await page.keyboard.down('Shift')
    await page.keyboard.down('w')
    await page.waitForFunction(() => Number(document.querySelector('#speed').textContent) > 10)
    assert.equal(await page.textContent('#driveMode'), 'Boost')
    await page.keyboard.up('Shift')
    await page.keyboard.up('w')
    await page.keyboard.down('s')
    await page.waitForFunction(() => document.querySelector('#driveMode').textContent === 'Brake')
    await page.keyboard.up('s')
    await key('m')
    await page.waitForSelector('#map')
    await page.waitForTimeout(110)
    const dt = await page.evaluate(async () => {
      const { state } = playa,
        prev = state.time
      state.action('KeyM', true)
      for (let i = 0; i < 10 && state.time === prev; i++) await new Promise(requestAnimationFrame)
      return state.time - prev
    })
    assert(dt > 0 && dt <= 0.04, 'resume step ' + dt)
    await key('r')
  }
  await hit('#mini')
  assert(await page.locator('#hud').evaluate((node) => node.inert))
  assert.equal(await page.textContent('#modes .hot'), 'Streets')
  await shot('streets')
  const rect = await page.locator('#map').boundingBox()
  const x = rect.x + rect.width * 0.46,
    y = rect.y + rect.height * 0.43
  await hit('button[aria-label="Zoom in"]')
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x - 54, y + 32, { steps: 7 })
  await page.mouse.up()
  await tick(3)
  assert.equal(await page.evaluate(() => !!playa.state.wp), false)
  await page.mouse.click(x, y)
  await tick(2)
  assert.match(await page.textContent('#caption'), / m$/)
  await hit('button[aria-label="Clear waypoint"]')
  await hit('button[aria-label="Centre on me"]')
  if (!phone) {
    await key('ArrowRight')
    assert.equal(await page.textContent('#modes .hot'), 'Play')
    await key('ArrowDown')
    assert(await page.locator('.eventRow.peek button:focus').count())
    await key('/')
  } else await mode('Places')
  await hit('#directory .more')
  assert.equal(await page.locator('#directory strong').count(), 120)
  await page.fill('#findPlace', 'Gardener Street')
  assert.match(await page.textContent('#directory'), /Pearls/)
  await page.fill('#findPlace', 'Old Stine')
  assert.match(await page.textContent('#directory'), /Old Steine/i)
  await page.fill('#findPlace', 'Trading Post')
  await hit('#directory button')
  assert.match(await page.textContent('#caption'), /Trading Post/)
  await mode('Play')
  await hit('#activityTypes button:text-is("Races")')
  assert.equal(await page.locator('.eventRow:visible').count(), 12)
  await shot('races')
  if (phone) {
    for (const [width, height] of [
      [320, 568],
      [568, 320],
      [844, 390],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height })
      await tick(3)
      const fit = await page.evaluate(() => {
        const node = (s) => document.querySelector(s)
        const rect = (s) => node(s).getBoundingClientRect()
        return (
          ['#activityTypes', '#directory', '#modes', '#pause section'].every(
            (s) => node(s).scrollWidth - node(s).clientWidth < 3,
          ) &&
          rect('.maptools').bottom <= rect('#map').bottom &&
          rect('#directory').height > 86
        )
      })
      assert(fit, 'Menu must fit ' + width + ' x ' + height)
    }
  }
  await mode('Cars')
  await page.waitForSelector('#directory canvas.portrait')
  await tick(8)
  const portraits = await page.locator('canvas.portrait').count()
  const fleet = await page.locator('#directory button.auto').count()
  assert(0 < portraits && portraits < 12 && fleet >= 100)
  assert.match(await page.locator('#directory strong').first().innerText(), /Kestrel/)
  await shot('cars')
  await hit('#directory button.auto')
  await page.waitForSelector('#garage[open]')
  if (!phone) {
    await hit('#browseModels')
    const model = () => page.locator('#showCards [data-model]:focus').getAttribute('data-model')
    await key('ArrowDown')
    const first = await model()
    await key('ArrowDown')
    assert.notEqual(await model(), first)
    await key('ArrowUp')
    assert.equal(await model(), first)
    await key('End')
    assert.notEqual(await model(), first)
    await key('/')
    await page.keyboard.type('Kestrel')
    await key('Enter')
    assert.equal(await model(), first)
    await key('Escape')
    assert(await page.locator('#motorShow').isHidden())
  }
  const paint = () => page.evaluate(() => playa.car.paint.color.getHex())
  const stock = await paint()
  assert(await page.locator('#compare').isDisabled())
  await hit('button[aria-label="Obsidian"]')
  await tick(4)
  const draft = await paint()
  assert.notEqual(stock, draft)
  await shot('dark')
  await hit('#compare')
  assert.equal(await paint(), stock)
  await hit('#compare')
  assert.equal(await paint(), draft)
  await hit('#dismiss')
  assert.equal(await paint(), stock)
  assert(await page.locator('#map').isVisible())
  await hit('#directory button.auto')
  await hit('button[aria-label="Obsidian"]')
  if (phone) {
    await page.setViewportSize({ width: 844, height: 390 })
    await tick(4)
    assert(
      await page.evaluate(() => {
        const { width, height } = playa.renderer.domElement
        return width > height && Math.abs(width / height - innerWidth / innerHeight) < 0.01
      }),
      'Garage buffer must turn with the screen',
    )
    await shot('wide')
  }
  await hit('#compare')
  await hit('#applyLook')
  assert.equal(await paint(), draft)
  assert(await page.locator('#pause').isHidden())
  assert(!(await page.locator('#hud').evaluate((n) => n.inert)))
  await hit('#mini')
  await mode('Controls')
  assert.equal(
    await page.locator('select[aria-label="Rendering quality"]').inputValue(),
    phone ? 'safe' : 'eco',
  )
  assert(!(await page.locator('canvas.portrait').count()))
  const keep = page.locator('#keepPower')
  if (phone) assert.equal(await keep.count(), 0)
  else {
    assert.equal(await page.evaluate(() => localStorage.getItem('brighton.quality')), null)
    await shot('controls')
    await hit('#keepPower')
    assert.equal(await page.evaluate(() => localStorage.getItem('brighton.quality')), 'eco')
    assert(!new URL(page.url()).searchParams.has('power'))
    assert(await keep.isDisabled())
    await page.locator('select[aria-label="Rendering quality"]').selectOption('balanced')
    assert.equal(await keep.count(), 0)
    assert.equal(await page.evaluate(() => localStorage.getItem('brighton.quality')), 'balanced')
    await page.locator('select[aria-label="Rendering quality"]').selectOption('eco')
  }
  await hit('.resume')
  if (phone) assert.equal(await page.locator('#map').evaluate((c) => c.width * c.height), 1)
  await page.evaluate(() => playa.law.offence('Vehicle theft'))
  await page.waitForSelector('#wanted svg.active')
  assert.equal(await page.locator('#wanted svg.active').count(), 1)
  assert.equal(await page.locator('#wanted svg').count(), 3)
  assert(await page.locator('#escape').isVisible())
  assert(['evading', 'pursuit'].includes(await page.getAttribute('#heat', 'data-status')))
  const remaining = Number(await page.getAttribute('#escape', 'data-ratio'))
  assert(remaining > 0 && remaining <= 1)
  await page.evaluate(() => playa.law.clear())
  await page.waitForSelector('#heat', { state: 'hidden' })
  assert.deepEqual(errors, [])
  console.log(
    kind,
    'radar, routing, menu navigation, garage comparison and save passed.',
    portraits,
    'visible previews for',
    fleet,
    'vehicles.',
  )
} finally {
  await browser.close()
}
