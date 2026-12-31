import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { muteTestPage } from './quiet.mjs'

const [base = 'http://127.0.0.1:4179/', mode = 'desktop', ...only] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
const dir = 'checks/roofs/' + mode
await mkdir(dir, { recursive: true })
try {
  const p = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 }
      : { viewport: { width: 1160, height: 696 } },
  )
  await p.addInitScript(muteTestPage)
  const errors = []
  p.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text().slice(0, 138))
  })
  p.on('pageerror', (e) => errors.push(e.message.slice(0, 170)))
  await p.goto(base + '?start=jump-roofs&power=low' + (phone ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 65000,
  })
  const frames = (n = 20) =>
    p.evaluate(async (n) => {
      for (let i = 0; i < n; i++) await new Promise(requestAnimationFrame)
    }, n)
  assert(await p.evaluate(() => window.testAudioMuted))
  const shot = async (name) => p.screenshot({ path: dir + '/' + name + '.jpg', quality: 92 })
  // Use real render frames between take-offs. In safe mode the far
  // landing can be outside the loaded districts at the starting line.
  for (const name of only.length ? only : ['lewes', 'freshfield', 'basin']) {
    let previous = 0
    for (const boost of [false, true]) {
      const index = await p.evaluate(async (name) => {
        const { launchPads } = await import('/src/trials.js')
        const i = launchPads.findIndex((r) => r[0] === 'jump-' + name)
        playa.state.coast(launchPads[i])
        return i
      }, name)
      await frames(12)
      if (boost) await p.keyboard.down('Shift')
      await p.keyboard.down('w')
      await p.waitForFunction(() => playa.state.P.roof?.ramp, null, { timeout: 17200 })
      await shot(name + '-next')
      await p.waitForFunction(() => playa.state.flight?.transfer != null, null, { timeout: 8900 })
      await p.keyboard.up('w')
      if (boost) await p.keyboard.up('Shift')
      await p.keyboard.down('s')
      await shot(name + '-sky' + (boost ? '-fast' : ''))
      await p.waitForFunction(() => playa.state.airShow.result?.transfer != null, null, { timeout: 8500 })
      const result = await p.evaluate(async (i) => {
        const { state, renderer } = playa
        const { readBadges } = await import('/src/tricks.js')
        const r = state.airShow.result
        return {
          link: r.linked,
          record: r.record,
          id: r.transfer,
          length: r.metres,
          best: readBadges()[i].gap,
          damage: state.P.damage,
          heat: state.P.heat,
          top: state.P.roof?.finish ?? null,
          lost: renderer.getContext().isContextLost(),
        }
      }, index)
      console.log(name, boost, JSON.stringify(result))
      await shot(name + '-result' + (boost ? '-fast' : ''))
      await p.keyboard.up('s')
      assert.equal(result.link, true)
      assert.equal(result.id, index)
      assert.ok(!result.damage && !result.heat && !result.lost)
      assert(result.record && result.best === result.length && result.length > previous + 5)
      previous = result.best
      assert.match(await p.locator('#airPanel .aNow strong').innerText(), /roof to roof/i)
      if (phone) await p.locator('[data-air=KeyR]').tap()
      else await p.keyboard.press('r')
      await frames(6)
      assert(
        await p.evaluate(
          (i) =>
            !playa.state.P.roof &&
            !playa.state.P.air &&
            playa.state.P.speed < 1 &&
            playa.state.airShow.ramp === i,
          index,
        ),
      )
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
