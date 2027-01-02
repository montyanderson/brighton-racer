import assert from 'node:assert/strict'
import { spots, roundOfHoops, stepShots, startShot, chooseShot, hold, advanceBall } from '../src/hoops.js'
import { rimY, rimZ, courtPoint, atHoops, shootStart, court } from '../src/beachCourt.js'
import { piazzaFloor } from '../src/piazzaPlan.js'
const max = spots.reduce((n, [x, z]) => n + (Math.hypot(x, z + rimZ) > 6.75 ? 3 : 2), 0)
assert.equal(max, 26)
for (let x = -8.25; x < 8.28; x += 0.23)
  for (let z = -15; z < 15.04; z += 0.45) {
    const [X, Z] = courtPoint(x, z)
    assert.ok(Math.abs(piazzaFloor(X, Z) - court.y) < 0.0001, [x, z, piazzaFloor(X, Z)])
  }
assert.ok(atHoops({ x: shootStart[2], z: shootStart[3], y: court.y }))

let shots = 0
function run(bank, aim, power, hz) {
  const m = roundOfHoops()
  for (let i = 0; i < spots.length; i++) {
    assert.equal(m.index, i)
    assert.equal(m.phase, 'ready')
    chooseShot(m, bank)
    const time = (m.target + power) * 1.36
    for (let j = 0; j < Math.floor(time * hz); j++) hold(m, 1 / hz)
    hold(m, time - Math.floor(time * hz) / hz)
    m.aim = aim - m.windShift
    const b = startShot(m)
    assert.ok(b && m.phase === 'air')
    assert.equal(startShot(m), undefined)
    for (let j = 0; j < hz * 6 && !['ready', 'over'].includes(m.phase); j++) stepShots(m, 1 / hz)
    assert.ok([b.x, b.y, b.z, b.vx, b.vy, b.vz].every(Number.isFinite))
    shots++
  }
  assert.equal(m.phase, 'over')
  assert.equal(m.record.length, 10)
  return [m.score, m.swishes, m.banks, m.made, m.bestRun, ...m.record]
}
for (const bank of [false, true]) {
  const reference = run(bank, 0, 0, 120)
  assert.deepEqual(reference.slice(0, 5), [26, bank ? 0 : 10, bank ? 10 : 0, 10, 10])
  for (const [x, p] of [
    [0, 0],
    [0, -0.105],
    [0, 0.13],
    [0.112, 0.025],
    [-0.097, -0.021],
    [0.04, 0.019],
    [0.43, 0],
  ]) {
    const a = run(bank, x, p, 60)
    for (const hz of [23, 30, 75, 144]) assert.deepEqual(run(bank, x, p, hz), a)
  }
}
const m = roundOfHoops()
const b = startShot(m)
Object.assign(b, { x: 0, y: rimY + 0.39, z: -rimZ + 0.232, vx: 0, vy: -6, vz: 0 })
for (let i = 0; i < 28; i++) advanceBall(b)
assert.ok(b.rim === 1 && b.vy > 0 && !b.scored)
Object.assign(b, { x: 0, y: rimY - 0.27, z: -rimZ, vx: 0, vy: 4, vz: 0, bounces: 1 })
for (let i = 0; i < 335; i++) advanceBall(b)
assert.ok(!b.scored)
console.log(
  shots +
    ' direct, bank and off-target shots across six frame rates. Court flat. No rebound or upward scores.',
)
