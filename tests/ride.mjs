import assert from 'node:assert/strict'
const { chromium, webkit, devices } = await import(process.env.PLAYWRIGHT_PATH || 'playwright')
const [base, kind = 'desktop', mode = 'ride'] = process.argv.slice(2)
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
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 }
      : { viewport: { width: 1240, height: 710 } },
  )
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
  if (mode === 'ride' || mode === 'full') {
    await go('station')
    await shot('approach', /Enter Brighton/)
    await key('E')
    await shot('insidehall', /Platform 2/)
    await key('E')
    await shot('platform', /Board train to Hove/)
    await key('E')
    await shot('aisle', /Ride to Hove/)
    await key('E')
    await p.waitForTimeout(4100)
    await shot('moving', /Skip/)
    if (mode === 'full') {
      for (let i = 0; i < 5; i++) {
        await p.waitForTimeout(8000)
        await shot('route' + i)
      }
      await p.waitForFunction(
        () => document.querySelector('#help').textContent.includes('Ride to Brighton'),
        null,
        { timeout: 50000 },
      )
    } else await key('F')
    await shot('arrive', /Ride to Brighton/)
    await key('F')
    await shot('hove', /Board train to Brighton/)
    await key('E')
    await key('E')
    await key('F')
    await key('F')
    await shot('home', /Board train to Hove/)
  } else {
    for (const k of mode.split(',')) {
      await go(k)
      await shot(
        k + 'front',
        k === 'mall' ? /Upper ground/ : k === 'churchill' ? /Enter Churchill/ : /Enter Trading/,
      )
      if (k === 'churchill' && kind === 'desktop') {
        await p.keyboard.down('w')
        await p.waitForSelector('body.shopping', { state: 'attached', timeout: 3000 })
        await p.keyboard.up('w')
      } else if (k !== 'mall') await key('E')
      await shot(k + 'in', k === 'trading-post' ? /counter/ : /Upper ground/)
      if (k === 'trading-post') {
        await p.keyboard.down('w')
        await p.waitForFunction(() => document.getElementById('help').textContent.includes('Order coffee'))
        await p.keyboard.up('w')
        await key('E')
        await shot('espresso', /Order coffee/)
        assert.match(await p.locator('#announce strong').textContent(), /Flat white/)
      } else if (k === 'mall') {
        await p.keyboard.down('w')
        await p.keyboard.down('Shift')
        await p.waitForFunction(
          () =>
            document.querySelector('#help').textContent.includes('Lower ground') &&
            !document.querySelector('#help').textContent.includes('Escalator'),
          null,
          { timeout: 22000 },
        )
        await p.keyboard.up('w')
        await p.keyboard.up('Shift')
        await shot('lower', /Lower ground/)
      }
      await key('F')
      await shot(k + 'out', /Enter/)
    }
  }
} finally {
  await browser.close()
}
