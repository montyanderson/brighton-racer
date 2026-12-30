import assert from 'node:assert/strict'
import { chromium, devices } from 'playwright'
const [url = 'http://127.0.0.1:4179/', orientation = 'landscape'] = process.argv.slice(2)
assert.equal(new URL(url).hostname, '127.0.0.1')
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({
    ...devices['iPhone 13'],
    viewport: orientation === 'portrait' ? { width: 390, height: 844 } : { width: 844, height: 390 },
    deviceScaleFactor: 2,
  })
  const client = await p.context().newCDPSession(p)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto(url + '?start=drift&safe=1')
  await p.waitForSelector('#slide', { timeout: 35000 })
  const btn = async (key) => {
    const { x, y, width, height } = await p.locator('#touch [data-key=' + key + ']').boundingBox()
    return { x: x + width * 0.5, y: y + height * 0.5 }
  }
  const gas = { id: 1, ...(await btn('KeyW')) },
    drift = { id: 2, ...(await btn('Space')) },
    steer = { id: 3, ...(await btn('KeyD')) }
  const tap = (type, ...touchPoints) => client.send('Input.dispatchTouchEvent', { type, touchPoints })
  const latch = () =>
    p.evaluate(() => [
      !!playa.state.keys.brake,
      !!document.querySelector('#touch .latched'),
      !!playa.state.keys.w,
    ])
  await tap('touchStart', gas)
  await tap('touchStart', gas, drift)
  await tap('touchEnd', drift)
  await p.waitForTimeout(310)
  assert.deepEqual(await latch(), [true, true, true])
  await tap('touchStart', gas, steer)
  await p.waitForFunction(() => playa.state.combo.points > 32, null, { timeout: 8000 })
  const panel = await p.locator('#slide').boundingBox(),
    hint = await p.locator('#help').boundingBox()
  assert.ok(panel.y + panel.height < hint.y || hint.y + hint.height < panel.y, [panel.y, hint.y])
  await p.screenshot({ path: 'checks/gameplay/drift-' + orientation + '.jpg', quality: 92 })
  await tap('touchEnd')
  await p.waitForTimeout(218)
  assert.deepEqual(await latch(), [false, false, false])
  assert.deepEqual(errors, [])
  console.log('Two touches, scoring and throttle release passed', orientation)
} finally {
  await browser.close()
}
