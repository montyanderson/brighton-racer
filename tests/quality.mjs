import assert from 'node:assert/strict'
const { chromium } = await import(process.env.PLAYWRIGHT_PATH || 'playwright')
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: 1 })
  const errors = []
  p.on('pageerror', (e) => {
    console.error(e.stack.slice(0, 420))
    errors.push(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 180))
  })
  await p.goto(process.argv[2] + '?start=pier', { timeout: 65000, waitUntil: 'domcontentloaded' })
  await p.waitForFunction(() => document.querySelector('#location').textContent.includes('Pier'), null, {
    timeout: 24000,
  })
  const key = (k) => p.keyboard.press(k)
  const tick = () =>
    p.evaluate(
      () =>
        new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
        ),
    )
  await key('m')
  await p.locator('#modes button').getByText('Controls').click()
  for (const level of ['eco', 'balanced', 'high', 'ultra']) {
    await p.selectOption('select', level)
    const size = await p.locator('body>canvas').evaluate((c) => [c.width, c.height])
    console.log(level, size)
    assert.equal(size[0], { eco: 1440, balanced: 1440, high: 1800, ultra: 2304 }[level])
  }
  await key('m')
  await tick()
  await p.waitForTimeout(1300)
  await p.screenshot({ path: (process.argv[3] ?? 'checks/gameplay/quality') + '-pier.jpg', quality: 94 })
  await key('m')
  await p.locator('#modes button').getByText('Streets').click()
  await p.locator('#directory strong').getByText('Portslade', { exact: true }).click()
  await tick()
  await p.screenshot({ path: (process.argv[3] ?? 'checks/gameplay/quality') + '-portslade.jpg', quality: 94 })
  await key('1')
  await p.keyboard.down('w')
  for (let i = 0; i < 6; i++) await tick()
  await p.keyboard.up('w')
  const speed = Number(await p.locator('#speed').textContent())
  console.log('Driving', speed, 'mph')
  assert(speed > 0)
  await key('t')
  await tick()
  await key('c')
  await tick()
  await key('r')
  await tick()
  await key('f')
  await tick()
  assert(await p.locator('#gauges').isHidden())
  await key('f')
  await tick()
  assert(await p.locator('#gauges').isVisible())
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
