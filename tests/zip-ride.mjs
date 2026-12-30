import { chromium, webkit, devices } from 'playwright'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const [url = 'http://127.0.0.1:4179/', mode = 'desktop', label = 'zip'] = process.argv.slice(2)
assert.equal(new URL(url).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
const errors = []
try {
  await mkdir('checks/gameplay', { recursive: true })
  const p = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 }
      : { viewport: { width: 1440, height: 810 } },
  )
  p.on('pageerror', (e) => {
    console.log('ERROR', e.message.slice(0, 146))
    errors.push(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error' || m.text().includes('NaN')) errors.push(m.text().slice(0, 145))
  })
  const shot = async (n) => {
    await p.waitForTimeout(259)
    await p.screenshot({ path: 'checks/gameplay/' + mode + '-' + label + '-' + n + '.jpg', quality: 92 })
    const info = await p.evaluate(() => {
      const {
        state: { P, focus: f, ride, railHelp },
        renderer,
      } = playa
      return [
        railHelp,
        P.walk,
        f.x.toFixed(1),
        f.y.toFixed(1),
        f.z.toFixed(1),
        ride?.zip?.distance.toFixed(1),
        renderer.info.render.triangles,
        renderer.getContext().isContextLost(),
      ]
    })
    console.log(n, ...info)
    assert(!info.at(-1))
    return info
  }
  const advance = (s) =>
    p.evaluate((seconds) => {
      const { ride } = playa.state
      for (let i = 0; i < seconds * 60 && !ride.done; i++) ride.step({ w: true }, 1 / 60)
    }, s)
  await p.goto(url + '?start=zip' + (phone ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 49000,
  })
  await p.waitForTimeout(600)
  const entry = await shot('intro')
  assert.match(entry[0], /Brighton Zip/)
  await p.keyboard.press('e')
  await shot('go')
  await p.keyboard.press('e')
  assert.equal(await p.evaluate(() => playa.state.ride), null)
  await p.keyboard.press('e')
  await p.keyboard.down('w')
  await advance(3)
  await shot('leave')
  await advance(6)
  await shot('air')
  await p.keyboard.press('c')
  await shot('face')
  await p.keyboard.press('c')
  await shot('eye')
  await p.keyboard.press('c')
  await advance(4)
  await shot('sea')
  await advance(4)
  await shot('catch')
  await p.keyboard.up('w')
  if (await p.evaluate(() => !!playa.state.ride)) await advance(6)
  await p.waitForFunction(() => !playa.state.ride)
  const out = await shot('beach')
  assert(out[1] && Math.abs(Number(out[2]) - 360.25) < 1 && Math.abs(Number(out[4]) - 858.31) < 1)
  const best = await p.evaluate(() => Number(localStorage.getItem('brighton.zip.best')))
  assert(best > 20 && best < 21.4)
  assert.deepEqual(errors, [])
  console.log('Two starts and return', best)
} finally {
  await browser.close()
}
