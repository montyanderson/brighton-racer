import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const { chromium } = await import(process.env.PLAYWRIGHT_PATH || 'playwright')
const dir = process.argv[3] || 'checks'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
})
const errors = [],
  rows = []
try {
  const p = await browser.newPage({
    viewport: process.env.PARKS ? { width: 760, height: 448 } : { width: 1280, height: 740 },
  })
  p.on('pageerror', (e) => {
    console.error(e.stack.slice(0, 320))
    errors.push(e.message)
  })
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 180))
  })
  await p.goto(process.argv[2], { timeout: 70000, waitUntil: 'domcontentloaded' })
  await p.waitForSelector('#vehicle:not(:empty)', { timeout: 40000 })
  assert.equal(await p.title(), 'Brighton Racer')
  assert.equal(await p.locator('#hud a,#pause a').count(), 0)
  const key = (k) => p.keyboard.press(k)
  const tick = () =>
    p.evaluate(
      () =>
        new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
        ),
    )
  async function menu() {
    if (!(await p.isVisible('#pause'))) await key('m')
    await p.waitForSelector('#directory button')
  }
  async function capture(name) {
    await p.waitForSelector('#pause', { state: 'hidden', timeout: 6000 })
    await tick()
    const id = String(rows.length).padStart(3, '0')
    const state = await p.evaluate(() => [
      document.querySelector('#location').textContent,
      document.querySelector('body>canvas').width,
      document.querySelector('#help').textContent.slice(0, 48),
    ])
    await p.screenshot({ path: dir + '/' + id + '.jpg', quality: 90, timeout: 15000 })
    if (!process.env.PARKS || rows.length % 25 === 0) console.log(id, name, state[0])
    rows.push({ id, name, state })
    await writeFile(dir + '/check.json', JSON.stringify({ errors, rows }, null, 2))
    assert.deepEqual(errors, [])
  }
  await menu()
  const names = await p.locator('#directory strong').allTextContents()
  for (let i = 0; i < names.length; i++) {
    if (process.env.PARKS) break
    if (process.env.SAMPLE && ![0, 8, 11, 12, 13, 17, 22, 23, 25, 26, 30, 31, 32, 33, 42].includes(i))
      continue
    if (process.env.SEA && (i < 9 || i >= names.length - 4)) continue
    await menu()
    await p
      .locator('#directory button')
      .nth(i)
      .evaluate((b) => b.click())
    await capture(names[i])
    if ([5, 6, 8].includes(i) || i >= names.length - 4) {
      await key('e')
      await tick()
      await p.waitForSelector('body.shopping', { state: 'attached', timeout: 4000 })
      await p.waitForTimeout(600)
      await capture(names[i] + ' interior')
      await key('Escape')
    }
  }
  await menu()
  await p.locator('#modes button').getByText('Parks').click()
  const parks = await p.locator('#directory strong').allTextContents()
  for (let i = 0; i < parks.length; i++) {
    if (process.env.SEA) break
    if (
      process.env.SAMPLE &&
      ![0, 2, 6, 10, 11, 21, 23, 32, 50, 65, 82, 128, 142, 164, 221, 238, 276].includes(i)
    )
      continue
    if (
      !process.env.PARKS &&
      !/Preston Park$|Queen.s Park|Pavilion Gardens|Hove Park$|Hangleton Park|Stanmer Park$|Patcham Peace|Westdene Green|Wild Park|Woodingdean Central|Hollingbury Park$|Vale Park$|Dyke Road Park|Saltdean|Rottingdean|The Green$|Hove Lawns|Old Steine Gardens|St Ann.s Well/.test(
        parks[i],
      )
    )
      continue
    await menu()
    await p
      .locator('#directory button')
      .nth(i)
      .evaluate((b) => b.click())
    await capture(parks[i])
  }
  console.log('Visited', rows.length, 'views. Errors', errors.length)
} finally {
  await browser.close()
}
