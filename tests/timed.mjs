import assert from 'node:assert/strict'
import { muteTestPage } from './quiet.mjs'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit, devices } from 'playwright'
const [base = 'http://127.0.0.1:4179/', ...which] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
await mkdir('checks/gameplay', { recursive: true })
const errors = []
const mode = ['desktop', 'safe', 'mobile'].includes(which[0]) ? which.shift() : 'desktop'
const phone = mode !== 'desktop'
const gold = which[0] === '--gold'
if (gold) which.shift()
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
try {
  const p = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 }
      : { viewport: { width: 1280, height: 720 } },
  )
  await p.addInitScript(muteTestPage)
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto(base + '?start=cliff-run' + (mode === 'safe' ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 24000,
  })
  const ids = await p.evaluate(async () => (await import('/src/trials.js')).courses.map((q) => q.id))
  assert.equal(ids.length, 16)
  for (const id of ids) {
    if (which.length && !which.includes(id)) continue
    await p.evaluate(
      async (id) => playa.state.startTrial((await import('/src/trials.js')).courses.find((q) => q.id === id)),
      id,
    )
    await p.waitForTimeout(620)
    if (id === 'pier-run') {
      const clearance = await p.evaluate(async () => {
        const { locatePier, tail } = await import('/src/palacePlan.js')
        const { x, z } = playa.camera.position
        return locatePier(x, z)[1] - tail
      })
      assert.ok(clearance > 0.4, 'Pier launch camera is inside the arcade')
    }
    const out = await p.evaluate(
      async ([id, gold]) => {
        const { frame, state } = playa
        const { P, trial, keys } = state,
          course = trial.course
        const { record } = await import('/src/trials.js')
        // Control the actual car through its inputs. Slow it down in proportion
        // to the steering error and allow for the yaw it carries into each bend.
        // Gold requires a faster line and boost on the straights. Some
        // courses are quicker with a restrained throttle through the bends.
        const pace =
          (gold &&
            {
              'pier-run': 2.15,
              'beacon-run': 1.45,
              'channel-run': 1,
              'deck-dash': 1.45,
              'turf-dash': 1,
              'viaduct-run': 2.15,
              slalom: 2.15,
              'surf-run': 2.15,
              'chalk-run': 2.15,
            }[id]) ||
          (gold ? 3.35 : 1)
        const cap =
          {
            'deck-dash': 10.92,
            'viaduct-run': 14,
            'pier-run': 9,
            breakwater: 14,
            slalom: 24,
            'surf-run': 15.5,
            'chalk-run': 35,
            'james-run': 12,
            'coast-run': 22,
            'hove-run': 21,
            'cliff-run': 24,
            'beacon-run': 20,
            'promenade-run': 16,
            racehill: 14,
            'turf-dash': 21.71,
            'channel-run': 15,
          }[id] * pace
        let offence = ''
        let last = 0,
          since = 0,
          top = 0
        for (let i = 0; i < 28500 && state.trial; i++) {
          const goal = course.points[trial.index]
          const angle = Math.atan2(goal[0] - P.x, P.z - goal[1]) - P.angle - P.yaw * 0.215
          const turn = Math.atan2(Math.sin(angle), Math.cos(angle))
          keys.w = P.speed < cap / (1 + 1.69 * Math.abs(turn))
          keys.boost =
            (pace > 1.9 && P.speed < cap && Math.abs(turn) < 0.13) ||
            id === 'channel-run' ||
            (id === 'cliff-run' && P.speed < 18)
          keys.a = turn < -0.014
          keys.d = turn > 0.014
          frame(gold ? 1 / 70 : 0.01)
          top = Math.max(top, P.heat)
          if (P.heat) offence = P.charge
          if (trial.index !== last) {
            last = trial.index
            since = 0
          }
          if (++since > 2950) break
          if (i % 143 === 0) await new Promise(requestAnimationFrame)
        }
        keys.a = keys.d = keys.w = keys.boost = false
        return [
          id,
          trial.index,
          course.points.length,
          +trial.time.toFixed(2),
          +record(course).toFixed(2),
          +P.x.toFixed(2),
          +P.z.toFixed(2),
          +P.y.toFixed(2),
          Math.round(P.damage),
          top,
          offence,
        ]
      },
      [id, gold],
    )
    console.log(JSON.stringify(out))
    await p.waitForTimeout(344)
    await p.screenshot({
      path: 'checks/gameplay/test-' + (phone ? mode + '-' : '') + id + '.jpg',
      quality: 87,
    })
    assert.ok(
      await p.evaluate(async (id) => {
        const { loadTrack } = await import('/src/ghostTrack.js')
        const { courses } = await import('/src/trials.js')
        const c = courses.find((c) => c.id === id)
        const track = loadTrack(c)
        return !!(track?.time && track.splits.length === c.points.length - 1)
      }, id),
      id + ' ghost not recorded',
    )
    const medal = await p.locator('#trialFinish').getAttribute('data-medal')
    assert.ok(medal, id + ' missed bronze')
    if (gold) assert.equal(medal, 'Gold', id)
    assert.deepEqual(errors, [])
    assert.equal(out[1], out[2], id + ' missed a gate')
    assert.ok(out[4] > 0 && out[3] === out[4], id + ' missing best time')
    assert.equal(out[9], 0, id + ' unexpected police response')
  }
} finally {
  await browser.close()
}
