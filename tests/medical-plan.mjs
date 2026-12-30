import assert from 'node:assert/strict'
import { shifts, advanceWork, newWork, patientRide } from '../src/workPlan.js'
import { inBay, bayCeiling } from '../src/hospitalPlan.js'
import { giveWay } from '../src/passing.js'

const routes = shifts.filter((r) => r.medic)
assert.equal(routes.length, 7)
let metres = 0
for (const r of routes) {
  const [a, b] = r.legs
  assert.equal(r.legs.length, 2)
  assert.ok(a.pick && !b.pick && inBay(b.x, b.z))
  assert.equal(bayCeiling(b.x, b.z, 40.5), 44.834)
  assert.equal(bayCeiling(b.x, b.z, 48), null)
  assert.ok(Math.hypot(a.x - b.path[0].x, a.z - b.path[0].z) < 1.2)
  metres += a.metres + b.metres
  function shift(quick) {
    const p = { x: a.x, z: a.z, speed: -4, damage: 0 },
      run = newWork(r)
    advanceWork(run, p, 2)
    assert.equal(run.progress, 0)
    p.speed = 0
    advanceWork(run, p, 1.2)
    assert.ok(run.progress > 0)
    p.speed = 2
    advanceWork(run, p, 0.02)
    assert.equal(run.progress, 0)
    p.speed = 0
    assert.equal(advanceWork(run, p, 4).done, false)
    p.speed = 15
    for (let i = 0; i < 90; i++) {
      p.yaw = quick ? 0.954 : 0.15
      if (i === 61) p.speed = quick ? 1 : 15
      if (!quick && i > 14) p.speed -= 0.2
      advanceWork(run, p, 0.025)
    }
    if (quick) assert.ok(run.warning > 0)
    Object.assign(p, { x: b.x, z: b.z, damage: quick ? 4 : 0, speed: 0 })
    assert.equal(advanceWork(run, p, 4).done, true)
    return run
  }
  const good = shift(false),
    rough = shift(true)
  assert.equal(good.comfort, 1)
  assert.ok(rough.comfort < 0.87 && rough.total < good.total)
  const airborne = newWork(r)
  patientRide(airborne, { speed: 5, air: 1 }, 1)
  assert.ok(airborne.comfort < 0.8 && airborne.warning > 0)
  patientRide(airborne, { speed: 0, damage: 90 }, 1)
  assert.equal(airborne.comfort, 0)
}
console.log(routes.length, 'ambulance runs,', Math.round(metres), 'm, loading and comfort passed')

// Northbound response, traffic in both directions. Ensure it yields to
// the left and keeps clear of parked cars, bridges and off-duty players.
const p = { x: 0, z: 0, y: 11, angle: 0, speed: 21 }
for (const dz of [-1, 1]) {
  const t = { x: 0, y: p.y, z: -17 }
  const target = () => ({ x: 0, z: -17 + dz * 4, dx: 0, dz })
  const move = (vehicle, block, wall) => {
    const q = target()
    const limit = giveWay(t, vehicle, q, 0.1, [t, p, ...(block ? [block] : [])], () => false, wall)
    return [q.x, limit]
  }
  for (let i = 0; i < 14; i++) move(p)
  const [x, limit] = move(p)
  assert.ok(x * dz > 1 && limit < 6)
  for (let i = 0; i < 20; i++) move(null)
  assert.deepEqual(move(null), [0, Infinity])
  assert.deepEqual(move({ ...p, y: 26 }), [0, Infinity])
  assert.deepEqual(move({ ...p, speed: 0 }), [0, Infinity])
  assert.equal(move(p, { ...target(), x: dz * 2, y: p.y, vx: 0, vz: 0 })[0], 0)
  assert.equal(move(p, null, () => [{ x: dz * 2, z: -26, c: 0, s: 1, length: 20, h: 3, min: 0 }])[0], 0)
}
console.log('Blue light traffic and clearances passed')
