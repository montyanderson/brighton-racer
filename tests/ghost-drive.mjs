import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium, devices, webkit } from 'playwright'
import { muteTestPage } from './quiet.mjs'
const [base = 'http://127.0.0.1:4179/', mode = 'desktop', id = 'james-run'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
await mkdir('checks/gameplay', { recursive: true })
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
try {
  const p = await browser.newPage(
    phone
      ? {
          ...devices['iPhone 13'],
          viewport: { width: 390, height: 844 },
          deviceScaleFactor: 1,
        }
      : { viewport: { width: 1280, height: 720 } },
  )
  await p.addInitScript(muteTestPage)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(-220))
  })
  const start = async () => {
    await p.goto(base + '?start=' + id + (phone ? '&safe=1' : '&power=low'))
    await p.waitForFunction(
      () => window.playa?.state.trial?.pace && document.querySelector('#startup').hidden,
      null,
      { timeout: 40000 },
    )
  }
  const shot = async (tag) => {
    await p.waitForTimeout(245)
    assert.deepEqual(errors, [])
    await p.screenshot({ path: 'checks/gameplay/' + mode + '-' + id + '-ghost-' + tag + '.jpg', quality: 91 })
  }
  // Race only through throttle and steering, including the second run.
  const drive = (cap, target = Infinity) =>
    p.evaluate(
      ({ cap, target }) => {
        const { frame, state } = playa
        const { trial, keys, P } = state
        while (state.trial && trial.time < target && trial.time < 240) {
          const [x, z] = trial.course.points[trial.index]
          const heading = Math.atan2(x - P.x, P.z - z) - P.angle - P.yaw * 0.215
          const bend = Math.atan2(Math.sin(heading), Math.cos(heading))
          keys.w = P.speed < cap / (1 + 1.69 * Math.abs(bend))
          keys.a = bend < -0.014
          keys.d = bend > 0.014
          frame(0.01)
        }
        keys.w = keys.a = keys.d = false
        return {
          finished: !state.trial,
          time: trial.time,
          old: trial.pace.best?.time,
          delta: trial.pace.delta,
          index: trial.index,
        }
      },
      { cap, target },
    )
  const visible = () => p.evaluate(() => !!playa.state.trial?.pace.car?.root.visible)
  const layout = async (which) => {
    const clashes = await p.evaluate((which) => {
      const rect = (n) => document.querySelector(n)?.getBoundingClientRect()
      const r = rect(which),
        issues = []
      if (!r || r.width === 0 || r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight)
        issues.push('offscreen')
      for (const other of ['#brand', '#online', '.top', '#mini', '#gauges']) {
        const a = rect(other)
        if (
          a?.width &&
          Math.min(a.bottom, r.bottom) > Math.max(a.top, r.top) &&
          Math.min(a.right, r.right) > Math.max(a.left, r.left)
        )
          issues.push(other)
      }
      const btn = document.querySelector(which + ' button')
      if (btn && (btn.scrollWidth > btn.clientWidth + 2 || btn.scrollHeight > btn.clientHeight + 2))
        issues.push('button overflow')
      return issues
    }, which)
    assert.deepEqual(clashes, [])
  }
  await start()
  assert.ok(await p.locator('#ghostSwitch').isHidden())
  assert.equal(await p.locator('#trialTarget i').textContent(), 'Bronze')
  await layout('#race')
  const pace = id === 'slalom' ? 22 : 12
  const first = await drive(pace)
  assert.ok(first.finished)
  await shot('finish')
  await layout('#trialFinish')
  assert.ok(await p.locator('#trialFinish').getAttribute('data-medal'))
  assert.equal(await p.locator('#trialFinish button span').textContent(), 'Race ghost')
  if (phone) await p.locator('#trialFinish button').tap()
  else await p.keyboard.press('Enter')
  await p.waitForFunction(() => playa.state.trial?.pace?.best)
  assert.equal(await visible(), false)
  await shot('start')
  await layout('#race')
  const gap = await drive(pace * 0.65, id === 'slalom' ? 4.8 : 3)
  await shot('chase')
  assert.equal(gap.old, first.time)
  assert.equal(await visible(), true)
  const toggle = async () => (phone ? p.locator('#ghostSwitch').tap() : p.keyboard.press('y'))
  await toggle()
  await p.waitForFunction(() => !playa.state.trial.ghost)
  assert.equal(await visible(), false)
  await toggle()
  await p.waitForFunction(() => !!playa.state.trial.ghost)
  const split = await drive(pace * 0.71, id === 'slalom' ? 15 : 10)
  await shot('split')
  console.log('record, first split', first, split)
  assert.ok(split.index > 1 && split.delta > 0)
  assert.ok((await p.locator('#ghostSwitch strong').textContent()).startsWith('+'))
  await layout('#race')
  if (phone) {
    for (const [width, height] of [
      [320, 568],
      [568, 320],
      [844, 390],
      [390, 844],
    ]) {
      await p.setViewportSize({ width, height })
      await shot(width)
      await layout('#race')
    }
  }
  const slower = await drive(pace)
  assert.ok(slower.finished && slower.time > first.time)
  await shot('second')
  await layout('#trialFinish')
  await start()
  assert.equal(await p.evaluate(() => playa.state.trial.pace.best.time), first.time)
  const fast = await drive(pace * 1.18)
  console.log('improvement', fast)
  assert.ok(fast.finished && fast.time < first.time)
  await shot('best')
  await p.keyboard.press('Enter')
  await p.waitForFunction(() => playa.state.trial?.pace?.best)
  assert.equal(await p.evaluate(() => playa.state.trial.pace.best.time), fast.time)
  for (let i = 0; i < 3; i++) await p.keyboard.press('r')
  assert.equal(
    await p.evaluate(() => playa.scene.children.filter((o) => o.name === 'Personal best').length),
    1,
  )
  await p.keyboard.press('e')
  assert.equal(
    await p.evaluate(() => playa.scene.children.filter((o) => o.name === 'Personal best').length),
    0,
  )
  assert.equal(await visible(), false)
  assert.ok(await p.locator('#race').isHidden())
  assert.deepEqual(errors, [])
  console.log(mode, id, 'ghost, splits, toggle, slower time, restart, reload, new record and cleanup passed')
} finally {
  await browser.close()
}
