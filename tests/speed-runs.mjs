// Run against a local development server, which exposes the real physics step.
// node tests/speed-runs.mjs http://127.0.0.1:4179/ [desktop|phone|safe] [model]
import assert from 'node:assert/strict'
import { chromium, webkit, devices } from 'playwright'
import { muteTestPage } from './quiet.mjs'
import { gates } from '../src/speedPlan.js'

const [base = 'http://127.0.0.1:4179/', mode = 'desktop', type = 'gt'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
const errors = []
try {
  const page = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 }
      : { viewport: { width: 1280, height: 720 } },
  )
  await page.addInitScript(muteTestPage)
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(
    base + '?start=speed-james&car=' + encodeURIComponent(type) + (mode === 'safe' ? '&safe=1' : ''),
  )
  const ready = async () =>
    page.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
      timeout: 30000,
    })
  await ready()
  const hud = page.locator('#speedCheck')
  const start = async (index) => {
    await page.waitForFunction(({ x, z }) => Math.hypot(playa.state.P.x - x, playa.state.P.z - z) < 1, {
      x: gates[index].start[2],
      z: gates[index].start[3],
    })
    await page.waitForTimeout(phone ? 420 : 290)
    assert.equal(await hud.locator('strong').textContent(), gates[index].name)
  }
  await start(0)
  for (let i = 0; i < gates.length; i++) {
    const gate = gates[i]
    const row = await page.evaluate(async (i) => {
      const { frame, state, car } = playa,
        { keys, P } = state
      const { gates, speedRecord } = await import('/src/speedPlan.js')
      const g = gates[i]
      keys.w = keys.boost = true
      for (let n = 0; n < 780; n++) {
        if ((P.x - g.x) * g.s - (P.z - g.z) * g.c > 10) break
        frame(1 / 90)
        if (n % 143 === 142) await new Promise(requestAnimationFrame)
      }
      keys.w = keys.boost = false
      const model = car.root.userData.type
      return {
        name: g.name,
        model,
        score: speedRecord(g),
        car: speedRecord(g, model),
        damage: P.damage,
        heat: P.heat,
      }
    }, i)
    console.log(JSON.stringify(row))
    assert.equal(row.model, type)
    assert.equal(row.car, row.score)
    assert.ok(row.score > 10, gate.id)
    if (['gt', 'meridian'].includes(type)) assert.ok(row.score >= gate.goal, gate.id + ' missed gold')
    assert.equal(row.damage, 0)
    assert.equal(row.heat, 0)
    await hud.locator('.speedRepeat').waitFor()
    assert.equal(await hud.locator('b').textContent(), row.score.toFixed(1))
    if (i === 0) {
      // The first result must be retryable both via keyboard and touch.
      if (phone) await hud.getByText('Retry', { exact: false }).tap()
      else await page.keyboard.press('r')
      await start(0)
      await page.evaluate(async () => playa.state.startSpeed((await import('/src/speedPlan.js')).gates[1]))
    } else if (phone) await hud.locator('.speedRepeat button').last().tap()
    else await page.keyboard.press('Enter')
    await start((i + 1) % gates.length)
  }
  // A roaming driver can cross in the other direction without choosing
  // the challenge. Check a real shoulder impact on a fresh approach too.
  for (const side of [0, 1]) {
    await page.evaluate(async (side) => {
      const { state } = playa
      const g = (await import('/src/speedPlan.js')).gates[1]
      const offset = side * (g.width * 0.5 + 0.628)
      state.coast([
        'pier-drive',
        'Freeplay test',
        g.x + g.s * 32 + g.c * offset,
        g.z - g.c * 32 + g.s * offset,
        g.a + Math.PI,
      ])
      // Keep ambient traffic out of this isolated check. No speed activity is selected.
      const { prepareRun } = await import('/src/motoring.js')
      prepareRun(state, true)
    }, side)
    await page.waitForTimeout(480)
    const hits = await page.evaluate(() => {
      const { scene, state, frame } = playa
      const boards = scene.getObjectByName('Speed timing boards')
      const initial = boards.children.map((p) => p.position.clone())
      state.keys.w = true
      for (let i = 0; i < 203; i++) frame(1 / 60)
      state.keys.w = false
      return boards.children.filter((p, i) => p.position.distanceTo(initial[i]) > 0.12).length
    })
    if (!side) {
      assert.equal(hits, 0)
      await hud.locator('.speedReading b').waitFor({ timeout: 3000 })
      assert.ok(Number(await hud.locator('b').textContent()) > 30)
      assert.ok(await hud.locator('.speedRepeat').isHidden())
    } else assert.ok(hits, 'Shoulder impact must displace at least one board')
  }
  await page.evaluate(async () =>
    playa.state.startTrial((await import('/src/trials.js')).courses.find((g) => g.id === 'james-run')),
  )
  await page.waitForTimeout(360)
  assert(await hud.isHidden())
  assert(await page.evaluate(() => !playa.scene.getObjectByName('Speed timing boards').visible))
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
