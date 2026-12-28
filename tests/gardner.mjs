import assert from 'node:assert/strict'
const { chromium, webkit, devices } = await import(process.env.PLAYWRIGHT_PATH || 'playwright')
const [base, kind] = process.argv.slice(2)
const phone = kind === 'phone'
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
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 }
      : { viewport: { width: 1240, height: 730 } },
  )
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  p.on('pageerror', (e) => {
    console.log(e.stack?.slice(0, 300))
    errors.push(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text().slice(0, 120))
      console.log(errors.at(-1))
    }
  })
  await p.goto(base + '?start=pearls')
  await p.waitForFunction(() => document.getElementById('help').textContent.includes('Enter Pearls'))
  async function snap(label) {
    await p.waitForTimeout(650)
    console.log(label, await p.locator('#help').textContent())
    await p.screenshot({ path: 'checks/' + kind + '-' + label + '.jpg' })
    assert.deepEqual(errors, [])
  }
  await snap('pearls')
  await p.keyboard.press('e')
  await p.waitForSelector('body.shopping', { state: 'attached', timeout: 5000 })
  await snap('inside')
  if (kind !== 'draft') {
    await p.keyboard.down('w')

    await p.waitForFunction(
      () => document.getElementById('help').textContent.includes('Order bubble'),
      null,
      { timeout: 3600 },
    )
    await p.keyboard.up('w')
    if (phone) await p.locator('i[data-key=KeyE]').tap()
    else await p.keyboard.press('e')
    assert.match(await p.locator('#announce strong').textContent(), /Mango/)
    await snap('counter')
    await p.keyboard.press('e')
    assert.match(await p.locator('#announce strong').textContent(), /Taro/)
  }
  await p.keyboard.press('Escape')
  for (const [name, id] of [
    ['Gardner Street', 'gardner'],
    ['Komedia', 'komedia'],
  ]) {
    await p.keyboard.press('m')
    await p.locator('#directory strong').getByText(name, { exact: true }).click()
    await snap(id)
  }
} finally {
  await browser.close()
}
