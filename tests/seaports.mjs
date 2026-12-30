import assert from 'node:assert/strict'
import { ports } from '../src/seaports.js'
import { flightTest } from './flight-harness.mjs'

await flightTest(ports[0].id, 'coast', async ({ p, mode, press, shot, validate, errors }) => {
  const origin = () => p.evaluate(() => playa.state.ride.flight.origin.id)
  assert.equal(await origin(), ports[0].id)
  const travel = (q) =>
    p.evaluate(async (id) => {
      const { state } = playa,
        ride = state.ride,
        run = ride.flight
      const { coastCommand } = await import('/tests/piloting.mjs')
      let airborne = false
      for (let i = 0; i < 6900 && run.ashore?.id !== id; i++) {
        if (!run.current) break
        const input = coastCommand(run)
        state.time += 1 / 30
        ride.step(input, 1 / 30)
        airborne ||= !run.p.landed
      }
      return {
        id: run.ashore?.id,
        x: Math.round(run.p.x),
        z: Math.round(run.p.z),
        airborne,
        guard: run.p.guard,
      }
    }, q.id)
  for (const [i, q] of [...ports.slice(1), ports[0]].entries()) {
    for (let j = 0; j <= ports.length; j++) {
      await press('f')
      if ((await p.evaluate(() => playa.state.ride.flight.current?.id)) === q.id) break
    }
    assert.equal(await p.evaluate(() => playa.state.ride.flight.current?.id), q.id)
    await p.waitForFunction(
      (title) => document.querySelector('#flight .fPlate b').textContent === title,
      q.title,
    )
    assert.deepEqual(await validate(), [])
    if (i === 0) await shot('choose')
    const result = await travel(q)
    console.log(q.id, result)
    assert.equal(result.id, q.id)
    assert.ok(result.airborne)
    await shot(q.id + '-land')
    await press('e')
    const at = await p.evaluate(() => {
      const { x, y, z } = playa.state.focus
      return { x, y, z, walk: playa.state.P.walk && !playa.state.ride }
    })
    assert.ok(
      at.walk && at.y > -8.8 && Math.hypot(at.x - q.boarding[0], at.z - q.boarding[1]) < 2,
      JSON.stringify(at),
    )
    await shot(q.id + '-exit')
    await press('e')
    assert.equal(await origin(), q.id)
    assert.deepEqual(errors, [])
    if (i === 3) await p.keyboard.press('t')
  }
  console.log(mode, '8 coastal stops, landings and shore transfers passed')
})
