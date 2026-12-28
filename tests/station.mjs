const { chromium, devices } = await import(process.env.PLAYWRIGHT_PATH || 'playwright')
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
})
const errors = []
try {
  for (const k of ['station', 'concourse']) {
    const p = await browser.newPage({ viewport: { width: 1220, height: 710 } })
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text().slice(0, 200))
    })
    await p.goto(process.argv[2] + '?start=' + k)
    await p.waitForFunction(
      () => document.querySelector('#location').textContent === 'Brighton Station',
      null,
      { timeout: 15000 },
    )
    await p.waitForTimeout(1500)
    await p.screenshot({ path: 'checks/' + k + '.jpg' })
    await p.keyboard.down('w')
    await p.keyboard.down('Shift')
    await p.waitForTimeout(k === 'station' ? 9700 : 5100)
    await p.keyboard.up('w')
    await p.screenshot({ path: 'checks/' + k + '2.jpg' })
    assert.deepEqual(errors, [])
    await p.close()
  }
} finally {
  await browser.close()
}
