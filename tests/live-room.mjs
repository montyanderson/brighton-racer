import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { fika, bison } from '../src/lanesPlan.js'
const [base = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
try {
  const p = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 }
      : { viewport: { width: 1392, height: 788 } },
  )
  const errors = [],
    requests = []
  p.on('pageerror', (e) => {
    console.error(e.stack?.slice(0, 243))
    errors.push(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text().slice(0, 312))
      console.error(errors.at(-1))
    }
  })
  p.on('request', (r) => {
    if (r.resourceType() !== 'script' && r.url().includes('.mp3')) requests.push(r.url())
  })
  await mkdir('checks/gameplay', { recursive: true })
  await p.goto(base + '?start=concorde' + (mode === 'safe' ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.getElementById('startup').hidden, null, {
    timeout: 49000,
  })
  const shot = async (name) => {
    await p.waitForTimeout(298)
    await p.screenshot({ path: 'checks/gameplay/' + mode + '-room-' + name + '.jpg', quality: 94 })
    const details = await p.evaluate(() => {
      const { renderer, state } = playa
      return {
        label: document.getElementById('help').innerText,
        door: state.door?.[4],
        shop: state.shop?.entrance[4],
        playing: state.shop?.track?.playing,
        time: state.shop?.track?.time,
        tri: renderer.info.render.triangles,
        calls: renderer.info.render.calls,
        ...renderer.info.memory,
      }
    })
    console.log(name, JSON.stringify(details))
    return details
  }
  const outside = await shot('street')
  assert.equal(outside.door, 'Concorde 2')
  assert.equal(requests.length, 0)
  const key = (k) => p.keyboard.press(k)
  await key('e')
  await p.waitForTimeout(921)
  const floor = await shot('floor')
  assert.equal(floor.shop, 'Concorde 2')
  assert.ok(requests.length > 0 || floor.playing)
  await key('v')
  assert.equal(await p.locator('#sound.off').count(), 1)
  await key('v')
  await key('p')
  assert.equal(await p.evaluate(() => playa.state.shop.track.playing), false)
  await key('p')
  for (const view of ['Desk', 'Booth', 'Bar', 'Stage']) {
    await key('c')
    const state = await shot(view)
    assert.ok(state.label.includes(view))
    await key('r')
  }
  const final = await shot('end')
  assert.ok(final.time > 0 && final.playing)
  await key('e')
  await p.waitForFunction(() => !playa.state.shop)
  for (let j = 0; j < 3; j++) {
    await key('e')
    await p.waitForTimeout(373)
    assert.equal(await p.evaluate(() => playa.state.shop.entrance[4]), 'Concorde 2')
    await key('e')
    await p.waitForTimeout(385)
    console.log('Textures on exit', await p.evaluate(() => playa.renderer.info.memory.textures))
  }
  for (const [s, name] of [
    [fika, 'FIKA'],
    [bison, 'Bison Beer Bar @ Sea Lanes'],
  ]) {
    await p.evaluate((s) => playa.state.coast(s), s)
    const stop = await shot(s[0])
    assert.equal(stop.door, name)
    await key('e')
    assert.equal((await shot(s[0] + '-room')).shop, name)
    await key('e')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
