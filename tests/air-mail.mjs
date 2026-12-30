import assert from 'node:assert/strict'
import { flightTest } from './flight-harness.mjs'
await flightTest('air-mail', 'mail', async ({ p, phone, mode, press, shot, validate, errors }) => {
  const course = () =>
    p.evaluate(async () => {
      const { mailCommand } = await import('/tests/piloting.mjs')
      const { state } = playa,
        ride = state.ride,
        run = ride.flight
      for (let i = 0; i < 4800 && run.window !== 'ready' && !run.won; i++) {
        const input = mailCommand(run)
        state.time += 1 / 30
        ride.step(input, 1 / 30)
      }
      return {
        index: run.index,
        stage: run.stage,
        cue: run.window,
        precision: run.precision,
        landed: run.p.landed,
        time: run.time,
        won: run.won,
        best: Number(localStorage.getItem('brighton.air.v1.air-mail')),
        x: Math.round(run.p.x),
        z: Math.round(run.p.z),
        h: Math.round(run.p.radar),
      }
    })
  assert.deepEqual(await validate(), [])
  await press('f')
  assert.ok(await p.evaluate(() => !playa.state.ride.flight.drop))
  await press('r')
  const action = p.locator('#touch [data-key="KeyF"]')
  for (let n = 0; n < 3; n++) {
    const progress = await course()
    console.log('approach', progress)
    assert.equal(progress.index, n)
    assert.equal(progress.cue, 'ready')
    await shot('cue' + n)
    assert.deepEqual(await validate(), [])
    if (phone) {
      assert.equal(await action.evaluate((n) => getComputedStyle(n).backgroundColor), 'rgb(116, 247, 217)')
      await action.hover()
      await p.mouse.down()
    } else await p.keyboard.down('f')
    await p.waitForFunction(() => playa.state.ride.flight.tracking, null, { timeout: 4000 })
    await p.waitForTimeout(530)
    await shot('chute' + n)
    if (phone) await p.mouse.up()
    else await p.keyboard.up('f')
    await p.waitForFunction(() => !playa.state.ride.flight.tracking)
    if (n === 0) await p.keyboard.press('t')
    if (n === 1) await press('c')
    if (n === 2) {
      await press('c')
      await press('c')
    }
  }
  const finish = await course()
  console.log('splashdown', finish)
  await shot('landing')
  assert.ok(finish.won && finish.landed && finish.best === finish.time)
  assert.equal(finish.precision.length, 3)
  await press('r')
  assert.ok(await p.evaluate(() => !playa.state.ride.flight.precision.length && !playa.state.ride.flight.won))
  await press('e')
  assert.equal(await p.locator('#flight').count(), 0)
  assert.equal(await action.getAttribute('aria-label'), 'Enter or exit vehicle')
  assert.deepEqual(errors, [])
  console.log(mode, 'all drops, tracking, weather, landing, best, restart and exit passed')
})
