import assert from 'node:assert/strict'
import { muteTestPage } from './quiet.mjs'
const { chromium, webkit, devices } = await import(process.env.PLAYWRIGHT_PATH || 'playwright')
const [base = 'http://127.0.0.1:8787/', kind = 'desktop', mode = 'full'] = process.argv.slice(2)
const phone = ['portrait', 'wide'].includes(kind)
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: [
        '--use-angle=metal',
        '--enable-unsafe-swiftshader',
        '--disable-background-timer-throttling',
        '--disable-renderer-backgrounding',
      ],
    })
const problems = []
try {
  const viewport =
    kind === 'portrait'
      ? { width: 390, height: 844 }
      : kind === 'wide'
        ? { width: 844, height: 390 }
        : { width: 1340, height: 800 }
  const p = await browser.newPage({ ...(phone ? devices['iPhone 13'] : {}), viewport, deviceScaleFactor: 1 })
  await p.addInitScript(muteTestPage)
  p.setDefaultTimeout(38000)
  async function visit(page) {
    page.on('pageerror', (e) => {
      problems.push(e.message)
      console.log(e.stack?.slice(0, 370))
    })
    page.on('console', (m) => {
      if (m.type() === 'error') {
        console.log(m.text().slice(0, 300))
        problems.push(m.text().slice(0, 60))
      }
    })
    page.on('response', (r) => {
      if (r.status() >= 400) console.log(r.status(), r.url().slice(0, 128))
    })
    await page.goto(base)
    await page.waitForSelector('#startup', { state: 'hidden' })
    await page.waitForSelector('#vehicle:not(:empty)')
  }
  const click = async (sel) => (phone ? p.locator(sel).first().tap() : p.locator(sel).first().click())
  const pick = (field, name) => click('#garage [data-field=' + field + '] [aria-label="' + name + '"]')
  const shot = async (n, page = p) => {
    await page.waitForTimeout(620)
    await page.screenshot({ path: 'checks/garage-' + kind + '-' + n + '.jpg', quality: 94 })
    console.log(n)
    assert.deepEqual(problems, [])
  }
  const open = async () => {
    await click('#openGarage')
    await p.waitForSelector('#garage[open]')
    assert.equal(await p.textContent('.modelname h2'), 'Kestrel S6')
    assert(await p.locator('#applyLook').isVisible())
    // The workbench slides in from outside the viewport.
    await p.locator('#garage .workbench').evaluate((el) =>
      Promise.all(el.getAnimations().map((animation) => animation.finished)),
    )
    assert(await p.evaluate(() => document.querySelector('#garage').scrollWidth <= innerWidth + 2))
  }
  const saved = () => p.evaluate(() => localStorage.getItem('brighton.garage.v1.gt'))
  await visit(p)
  await shot('hud')
  await open()
  await shot('stock')
  await pick('paint', 'Cobalt')
  await pick('finish', 'Metallic')
  await pick('stripe', 'White')
  await pick('rim', 'Gold')
  await pick('tint', 'Ice')
  await shot('blue')
  if (mode === 'quick') process.exitCode = 0
  else {
    await click('button:text("Side")')
    await shot('side')
    await click('button:text("Rear")')
    await shot('rear')
    const box = await p.locator('#showcar').boundingBox()
    await p.mouse.move(box.x + box.width * 0.31, box.y + box.height * 0.42)
    await p.mouse.down()
    await p.mouse.move(box.x + box.width * 0.75, box.y + box.height * 0.65, { steps: 8 })
    await p.mouse.up()
    await shot('rotate')
    await click('#applyLook')
    await p.waitForSelector('#garage', { state: 'hidden' })
    const code = await saved()
    assert(Number(code) > 0)
    await shot('drive')
    await open()
    await click('#shuffle')
    await click('#factory')
    await click('#dismiss')
    assert.equal(await saved(), code)
    await p.reload()
    await p.waitForSelector('#startup', { state: 'hidden' })
    await p.keyboard.press('g')
    await p.waitForSelector('#garage[open]')
    await shot('restored')
    for (const [field, name] of Object.entries({
      paint: 'Cobalt',
      finish: 'Metallic',
      stripe: 'White',
      rim: 'Gold',
      tint: 'Ice',
    }))
      assert.equal(
        await p.getAttribute(
          '#garage [data-field=' + field + '] button[aria-label=' + name + ']',
          'aria-pressed',
        ),
        'true',
        field,
      )
    await p.locator('input[type=color]').fill('#33c448')
    assert.equal(await p.textContent('.colourpick span'), '#33C448')
    await p.keyboard.press('Escape')
    await p.waitForSelector('#garage', { state: 'hidden' })
    await p.keyboard.press('m')
    assert(await p.locator('#pause').isVisible())
    await click('#modes button:text("Cars")')
    await click('#directory button:has-text("Kestrel S6")')
    await p.waitForSelector('#garage[open]')
    await click('#dismiss')
    await p.waitForSelector('#pause')
    await click('#directory button:has-text("Kestrel S6")')
    await click('#factory')
    await click('#applyLook')
    assert.equal(await saved(), '0')
    assert(await p.isHidden('#pause'))
    await p.keyboard.down('w')
    await p.waitForFunction(() => Number(document.querySelector('#speed').textContent) > 5)
    await p.keyboard.up('w')
    console.log('Cancel, reload, map, factory reset, driving OK')
    assert.deepEqual(problems, [])
  }
} finally {
  await browser.close()
}
