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
  const tapF = () => (phone ? p.locator('i[data-key=KeyF]').tap({ timeout: 4100 }) : p.keyboard.press('f'))
  const launches = await p.evaluate(async () => {
    const { stuntRamps: jumps } = await import('/src/roofRuns.js')
    const { launchPads } = await import('/src/trials.js')
    return jumps.flatMap((j, i) => (j.roof ? [[j.roof, i, launchPads[i]]] : []))
  })
  assert.deepEqual(
    launches.map(([name]) => name),
    ['roofs', 'lewes', 'fonthill', 'freshfield', 'basin', 'vault'],
  )
  for (const [name, i, start] of launches) {
    if (only.length && !only.includes(name)) continue
    for (const boost of [false, true]) {
      await p.evaluate((start) => playa.state.coast(start), start)
      await frames(14)
      if (!boost) await shot(name + '-run')
      const result = await p.evaluate(
        async ([i, boost]) => {
          const { P, keys } = playa.state
          const { frame, state, roofscape } = playa
          const { stuntRamps: jumps } = await import('/src/roofRuns.js')
          const { roofHeight } = await import('/src/roofDrive.js')
          const j = jumps[i]
          const distance = () => (P.x - j.x) * j.s - (P.z - j.z) * j.c
          const start = distance()
          keys.w = true
          keys.boost = boost
          let peak = 0,
            landing,
            braking = 0,
            top
          const dt = 0.01
          for (let k = 0; k < 970; k++) {
            frame(dt)
            peak = Math.max(peak, P.air)
            if (!landing && !P.air && peak > 0.21) {
              landing = distance()
              top = P.roof?.id
              keys.w = keys.boost = false
            }
            if (landing) {
              if (!P.roof || P.roof.id !== top) break
              braking += dt
              if (braking > 0.17) keys.s = true
              if (P.speed < 0.65) break
            }
          }
          keys.s = keys.w = keys.boost = false
          const active = roofscape.at(P.x, P.z, P.y + 0.26)
          return {
            start,
            landing,
            peak,
            braking,
            stop: distance(),
            top,
            roof: P.roof?.id,
            above: active ? P.y - roofHeight(active, P.x, P.z) : null,
            scored: state.airShow.result?.rooftop,
            speed: P.speed,
            damage: P.damage,
            heat: P.heat,
            lost: playa.renderer.getContext().isContextLost(),
          }
        },
        [i, boost],
      )
      console.log(
        name,
        boost ? 'boost' : 'gas',
        JSON.stringify(result, (_, v) => (typeof v === 'number' ? +v.toFixed(2) : v)),
      )
      assert(result.landing > 14 && result.peak > 0.58 && result.speed < 0.66 && result.braking > 1.18)
      assert(result.roof != null && result.roof === result.top && result.scored)
      assert(Math.abs(result.above) < 0.055 && !result.damage && !result.heat && !result.lost)
      await frames(10)
      await shot(name + (boost ? '-fast' : '-parked'))
      assert.deepEqual(errors, [])
    }
    if (name === 'roofs' || name === 'basin' || name === 'vault') {
      await tapF()
      await frames(7)
      assert(
        await p.evaluate(async () => {
          const { state, driver, roofscape } = playa
          const { x, y, z } = driver.g.position
          const { roofHeight } = await import('/src/roofDrive.js')
          const patch = roofscape.at(x, z, y + 0.06)
          return (
            state.P.walk &&
            !state.door &&
            !state.railHelp &&
            patch &&
            Math.abs(y - roofHeight(patch, x, z)) < 0.06
          )
        }),
        'stepping out dropped below the roof',
      )
      await shot(name + '-foot')
      await tapF()
      await frames(9)
      assert(await p.evaluate(() => !playa.state.P.walk && !!playa.state.P.roof))
      const exit = await p.evaluate(() => {
        const { state, frame } = playa
        const { keys, P } = state
        const start = P.y,
          origin = P.angle
        keys.w = keys.a = true
        let off = false,
          land = false,
          air = 0,
          moved = 0
        for (let i = 0; i < 720; i++) {
          if (Math.abs(P.angle - origin) > 1.25) keys.a = false
          const y = P.y
          frame(0.01)
          if (!P.roof && P.air && !off) off = { speed: P.speed, y: P.y, jump: y - P.y, vy: P.vy }
          if (!off) moved += P.speed * 0.01
          if (off) {
            air = Math.max(P.air, air)
            if (!P.air) {
              land = true
              break
            }
          }
        }
        keys.w = keys.a = false
        return { start, off, moved, land, air, end: P.y, v: P.speed, damage: P.damage }
      })
      console.log('edge', name, exit)
      assert(
        exit.off &&
          exit.off.speed > 3 &&
          Math.abs(exit.off.jump + (exit.off.vy + 0.075) * 0.01) < 1e-6 &&
          exit.moved > 3,
      )
      assert(exit.land && exit.air > 0.26 && exit.end < exit.start - 1.3)
      await frames(4)
      await shot(name + '-down')
    }
  }
  const count = await p.evaluate(() => playa.roadLevel != null && playa.roofscape.size)
  assert(count > 4)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
