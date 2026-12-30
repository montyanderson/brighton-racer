import { muteTestPage } from './quiet.mjs'
import assert from 'node:assert/strict'
const { chromium, webkit, devices } = await import(process.env.PLAYWRIGHT_PATH || 'playwright')
const [base, kind = 'desktop', mode = 'ride'] = process.argv.slice(2)
const portrait = kind === 'portrait'
const phone = portrait || kind === 'phone'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
const errors = []
try {
  const p = await browser.newPage(
    phone
      ? {
          ...devices['iPhone 13'],
          viewport: portrait ? { width: 390, height: 844 } : { width: 844, height: 390 },
          deviceScaleFactor: 1,
        }
      : { viewport: { width: 1240, height: 710 } },
  )
  await p.addInitScript(muteTestPage)
  p.on('pageerror', (e) => {
    console.log(e.stack?.slice(0, 280))
    errors.push(e.message)
  })
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  const go = async (start) => {
    await p.goto(base + '?start=' + start)
    await p.waitForSelector('#startup', { state: 'hidden' })
  }
  const key = async (k) =>
    phone ? await p.locator('i[data-key=Key' + k + ']').tap() : await p.keyboard.press(k.toLowerCase())
  const shot = async (name, re) => {
    await p.waitForTimeout(680)
    const help = await p.locator('#help').textContent()
    console.log(name, help)
    await p.screenshot({ path: 'checks/' + kind + '-' + name + '.jpg' })
    if (re) assert.match(help, re)
    assert.deepEqual(errors, [])
  }
  p.setDefaultTimeout(35000)
  await go('')
  await shot('theme')
  assert.match(await p.textContent('#vehicle'), /Kestrel/)
  const click = async (sel) => (phone ? p.locator(sel).first().tap() : p.locator(sel).first().click())
  await click('#mini')
  await p.waitForSelector('#map')
  await shot('atlas')
  const map = await p.locator('#map').boundingBox()
  assert(map.width > 240 && map.height > 130)
  await click('[aria-label="Zoom in"]')
  await click('[aria-label="Zoom in"]')
  await click('[aria-label="Zoom in"]')
  const x = map.x + map.width * 0.44,
    y = map.y + map.height * 0.42
  await p.mouse.move(x, y)
  await p.mouse.down()
  await p.mouse.move(x - 64, y + 50, { steps: 6 })
  await p.mouse.up()
  assert.match(await p.textContent('#caption'), /Drag/)
  await shot('close')
  if (phone) await p.touchscreen.tap(x, y)
  else await p.mouse.click(x, y)
  console.log('marked', await p.textContent('#caption'))
  assert.match(await p.textContent('#caption'), / m$/)
  await click('[aria-label="Clear waypoint"]')
  await click('#modes button:text("Places")')
  await p.fill('#findPlace', 'Trading Post')
  await click('#directory button')
  await shot('places')
  assert.match(await p.textContent('#caption'), /Trading Post/i)
  await click('#modes button:text("Cars")')
  await shot('cars')
  await click('.resume')
  await p.waitForSelector('#pause', { state: 'hidden' })
  await shot('routing', /Trading Post/i)
  assert.match(await p.textContent('#turn'), /Turn around/)
  const mini = await p.locator('#mini').boundingBox(),
    turn = await p.locator('#turn').boundingBox()
  assert(turn.y + turn.height <= mini.y, 'Directions must stay clear of the minimap')
  if (portrait) {
    await p.setViewportSize({ width: 844, height: 390 })
    await p.waitForFunction(
      () => document.querySelector('body>canvas').width > document.querySelector('body>canvas').height,
    )
    await shot('rotated')
    await click('#mini')
    await shot('widemap')
    await click('.resume')
  }
  const mph = async () => Number(await p.textContent('#speed'))
  await p.keyboard.down('w')
  await p.waitForFunction(() => Number(document.querySelector('#speed').textContent) > 15)
  await p.keyboard.up('w')
  const top = await mph()
  await p.keyboard.down('s')
  await p.waitForFunction(() => Number(document.querySelector('#speed').textContent) < 3)
  console.log('Braked from', top, 'to', await mph())
  await p.waitForFunction(() => document.querySelector('#gear').textContent === 'R')
  await p.keyboard.up('s')
  await p.keyboard.press('r')
  await shot('reset')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
