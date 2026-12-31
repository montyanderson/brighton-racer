import { chromium, devices, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'

const [base = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
await mkdir('checks/gameplay', { recursive: true })
const phone = mode !== 'desktop'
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
      ? { ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }
      : { viewport: { width: 1376, height: 774 } },
  )
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') console.log('error', m.text().slice(0, 141))
  })
  const pic = async (name) =>
    p.screenshot({ path: 'checks/gameplay/' + mode + '-trick-' + name + '.jpg', quality: 91 })
  for (const [id, moves] of [
    ['jump', 'ZX'],
    ['pier-jump', 'B'],
    ['marina-jump', 'ZZZ'],
  ]) {
    await p.goto(base + '?start=' + id + (phone ? '&safe=1' : ''))
    await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
      timeout: 25000,
    })
    await p.waitForTimeout(605)
    await pic(id)
    for (const k of moves) {
      if (phone) await p.locator('[data-air=Key' + k + ']').tap()
      else await p.keyboard.press(k.toLowerCase())
    }
    await p.waitForTimeout(122)
    await pic(id + '-loaded')
    await p.keyboard.down('Shift')
    await p.keyboard.down('w')
    await p.waitForFunction(() => playa.state.P.air > 0.19, null, { timeout: 12100 })
    console.log(
      id,
      await p.evaluate(() => [playa.state.P.speed, playa.state.flight.plan.map((t) => t.move.name)]),
    )
    await p.waitForFunction(
      () => {
        const { roll, flip, spinTurn } = playa.state.P
        return Math.max(roll, flip, spinTurn) > 2.67
      },
      null,
      { timeout: 3620 },
    )
    await pic(id + '-roll')
    if (moves.length > 1) {
      await p.waitForFunction(
        () =>
          playa.state.flight?.finished.length === 1 &&
          Math.max(playa.state.P.flip, playa.state.P.roll) > 1.71,
        null,
        { timeout: 2900 },
      )
      await pic(id + '-flip')
    }
    await p.waitForFunction(() => playa.state.airShow.result, null, { timeout: 4700 })
    await p.keyboard.up('w')
    await p.keyboard.up('Shift')
    const result = await p.evaluate(() => playa.state.airShow.result)
    console.log(result)
    assert.equal(result.earned, 7)
    assert.equal(result.combo, moves.length)
    assert.equal(result.clean, true)
    assert.equal(await p.locator('#airPanel .won').count(), 3)
    await p.waitForTimeout(215)
    await pic(id + '-finished')
    if (phone) await p.locator('[data-air=Enter]').tap()
    else await p.keyboard.press('Enter')
    await p.waitForTimeout(473)
    const next = await p.locator('#airPanel .aRibbon b').textContent()
    assert.equal(
      next,
      id === 'jump' ? 'Marine Parade' : id === 'pier-jump' ? 'Stroudley Road' : 'Palace Pier',
    )
    assert.ok(await p.evaluate(() => playa.state.P.speed < 1))
    if (phone && id === 'jump') await p.setViewportSize({ width: 844, height: 390 })
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
