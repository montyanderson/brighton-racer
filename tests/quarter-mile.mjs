// Run two independent gearboxes through the road integrator, including
// the stopping distance after the timing beam. A race is never a countdown.
import assert from 'node:assert/strict'
import { entries, strip, needle } from '../src/clutch.js'
import {
  heats,
  score,
  along,
  lateral,
  mark,
  grid,
  newMeeting,
  trigger,
  accelerate,
  lamp,
} from '../src/strip.js'
import { onStrip } from '../src/rivals.js'
import { bounds, models } from '../worker/vehicles.mjs'

const body = (lane) => {
  const [x, z, angle] = mark(0, lane)
  return { x, z, angle, vx: 0, vz: 0, dive: 0, rpm: 0, spinDist: 0 }
}
function heat(plan, dt, pattern) {
  const driver = body(grid),
    foe = body(-grid)
  const book = newMeeting(plan)
  const { me, other } = book
  const run = { book, cars: [foe] }
  const course = heats[plan.i]
  assert.equal(lamp(book), 0)
  accelerate(run, driver, dt)
  assert(Math.abs(along(driver)) < 0.000001)
  trigger(book, 0)
  assert.equal(lamp(book), 1)
  if (pattern === 'early') trigger(book, 0)
  let last = 0,
    result
  for (let i = 0; i < Math.ceil(40 / dt); i++) {
    const v = Math.hypot(driver.vx, driver.vz)
    if (pattern !== 'idle' && book.time >= 0.19 && (me.launch === null || needle(me, v) >= 0.89))
      trigger(book, v)
    accelerate(run, driver, dt)
    const n = lamp(book)
    assert(n >= last && n <= last + 1)
    last = n
    for (const car of [driver, foe]) {
      car.x += car.vx * dt
      car.z += car.vz * dt
      assert(Number.isFinite(car.x + car.z))
      assert(onStrip(course, car, course.r))
      assert(Math.abs(lateral(car) - (car === driver ? grid : -grid)) < 0.0001)
    }
    if (book.time < 0) assert(Math.abs(along(driver)) < 0.001 && Math.abs(along(foe)) < 0.001)
    const outcome = score(run, driver, dt)
    if (outcome) {
      assert(!result)
      result = outcome
    }
    if (other.finish && me.finish && v < 0.0001 && Math.hypot(foe.vx, foe.vz) < 0.0001) break
  }
  assert(me.finish && other.finish)
  assert.equal(book.stage, 'result')
  for (const driver of [me, other]) {
    assert.equal(driver.splits.length, 5)
    for (let i = 1; i < 5; i++) assert(driver.splits[i] > driver.splits[i - 1])
    assert(driver.speed > 0 && driver.speed <= plan.gears.at(-1) + 0.001)
  }
  assert(along(driver) > strip && along(driver) < strip + 290)
  assert.equal(result.place, me.finish < other.finish ? 1 : 2)
  if (pattern === 'manual') {
    assert.equal(me.perfect, plan.gears.length - 1)
    assert.equal(result.place, 1)
    assert(book.board[plan.i].clean)
  } else if (pattern === 'idle') assert.equal(result.place, 2)
  else assert(me.launch < 0 && !book.board[plan.i].clean)
  return result.time
}

assert.equal(new Set(entries.map((p) => p.id)).size, 10)
for (const plan of entries) {
  const { w: a } = bounds(models[plan.model]),
    { w: b } = bounds(models[plan.rival])
  assert(a + b < 2 * grid)
  const h = heats[plan.i]
  assert.equal(h.plan, plan)
  assert(Number.isFinite(h.r) && h.r > 6)
  assert(
    Math.abs(Math.hypot(h.points[0][0] - h.points[1][0], h.points[0][1] - h.points[1][1]) - strip) < 1e-8,
  )
  const best = heat(plan, 1 / 120, 'manual')
  for (const dt of [1 / 80, 1 / 96, 1 / 161]) {
    const manual = heat(plan, dt, 'manual')
    assert(Math.abs(best - manual) < 0.11)
    assert(heat(plan, dt, 'idle') > manual + 0.57)
    assert(heat(plan, dt, 'early') > manual + 0.37)
  }
}
console.log(
  'All ten quarter-mile heats passed at four update rates, with clean starts, penalties and missed shifts',
)
