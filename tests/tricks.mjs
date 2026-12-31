import assert from 'node:assert/strict'
import {
  aerobatics,
  moves,
  rotation,
  rampAt,
  readBadges,
  planTricks,
  recordResult,
  trickResult,
  badgeCount,
  totalBadges,
  targets,
} from '../src/tricks.js'
import { stuntRamps } from '../src/roofRuns.js'
import { jumpHeight, jumps, runUp } from '../src/jumps.js'
import { airBody, bounds, models } from '../worker/vehicles.mjs'
import { solveTraffic } from '../src/contacts.js'
import { followSurface } from '../src/chassis.js'

const station = jumps.find((j) => j.roof === 'roofs')
const lookingBack = {
  x: station.x + station.s * 44,
  z: station.z - station.c * 44,
  angle: station.angle + Math.PI,
}
assert.equal(rampAt(lookingBack, true), jumps.indexOf(station))
assert.equal(rampAt({ ...lookingBack, roof: {} }, true), -1, 'no street ramp prompts above the street')
const half = Math.PI / 2
const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, a + ' ≠ ' + b)
for (let i = 0; i <= 100; i++) near(rotation(i / 100) + rotation(1 - i / 100), 2 * Math.PI)
near(rotation(0), 0)
near(rotation(0.5), Math.PI)
const original = bounds(models.gt)
assert.equal(airBody(original, 0, 0), original)
const flipped = airBody(original, half, 0)
near(flipped.l, original.h / 2)
near(flipped.base + flipped.h / 2, original.h / 2)
near(flipped.h, original.l * 2)
const rolled = airBody(original, 0, -half)
near(rolled.w, original.h / 2)
near(rolled.h, original.w * 2)
function impact(x, y, flip, roll) {
  const car = { x: 0, y: 0, z: 2.934, angle: 0, vx: x ? 12 : 0, vz: -16, spin: 0 }
  const roof = { x, y, z: 0, angle: 0, flip, roll, vx: 0, vz: 0, spin: 0 }
  let count = 0
  solveTraffic(
    [car, roof],
    () => false,
    () => count++,
  )
  return count
}
assert.ok(impact(0, 2.4, half, 0))
assert.equal(impact(0, 2.4, 0, 0), 0)
assert.equal(impact(1.92, 0, 0, half), 0)
assert.ok(impact(1.92, 0, 0, 0))
const p = { spec: models.gt, air: 0.02, x: 0, y: 2.42, z: -0.26, vx: 0, vz: -39.2, vy: 11.8, ground: 2.31 }
assert.equal(planTricks(p, moves, () => 0).length, 2)
assert.equal(planTricks({ ...p, vy: 13.3 }, Array(3).fill(moves[0]), () => -9.12).length, 3)
assert.equal(planTricks(p, moves, () => 7).length, 0)
assert.equal(planTricks({ ...p, vy: -11 }, moves, () => 0).length, 0)
const queue = { time: 0, P: { ...p, air: 0 } }
const control = aerobatics(queue, () => 0)
control.key('KeyX')
control.key('KeyB')
control.key('Backspace')
assert.deepEqual(queue.airShow.queue, [moves[1]])
control.clear()
queue.P.walk = true
assert.equal(control.key('KeyZ'), false)
queue.P.walk = false
queue.trial = {}
assert.equal(control.key('KeyZ'), false)
queue.trial = null
control.key('KeyB')
queue.P.air = 0.11
control.update(0.01)
assert.equal(queue.flight.plan.length, 1)
control.hit()
control.land(43)
assert.equal(queue.airShow.result.earned, 0)
assert.equal(queue.airShow.result.clean, false)

const book = readBadges()
assert.equal(totalBadges(book), 0)
assert.equal(targets.length, stuntRamps.length)
for (let i = 0; i < stuntRamps.length; i++) {
  const a = { index: i, finished: [moves[0]] }
  assert.equal(recordResult(book, trickResult(a, 100, false)), 0)
  assert.equal(recordResult(book, trickResult(a, 9, true)), 5)
  assert.equal(recordResult(book, trickResult(a, 9, true)), 0)
  assert.equal(badgeCount(book[i].badges), 2)
  assert.equal(recordResult(book, trickResult({ ...a, finished: [] }, targets[i], true)), 2)
  assert.equal(book[i].best, targets[i])
}
assert.equal(totalBadges(book), stuntRamps.length * 3)

let checks = 0
for (let i = 0; i < jumps.length; i++) {
  const j = jumps[i]
  for (const fps of [60, 80, 120]) {
    for (const direction of [1, -1]) {
      const [x, z, a] = runUp(j, direction * 17)
      const speed = direction * 39.3,
        dt = 1 / fps
      const P = {
        spec: models.gt,
        x,
        z,
        angle: a + (direction > 0 ? 0 : Math.PI),
        vx: speed * j.s,
        vz: -speed * j.c,
        air: 0,
      }
      const state = { P, time: 0 }
      const controller = aerobatics(state, jumpHeight)
      assert.equal(rampAt(P, true), i)
      controller.key('KeyZ')
      let max = 0
      for (let k = 0; k < fps * 4 && !state.airShow.result; k++) {
        P.x += P.vx * dt
        P.z += P.vz * dt
        state.time += dt
        followSurface(P, false, jumpHeight, dt, (_, m) => controller.land(m))
        controller.update(dt)
        max = Math.max(max, P.roll)
        const box = airBody(original, P.flip, P.roll)
        if (P.roll > 0) assert.ok(P.y + (box.base || 0) > -0.05)
      }
      assert.ok(max > 6, 'no roll on ' + j.name + ' ' + fps)
      assert.equal(P.roll, 0)
      assert.equal(state.airShow.result.index, i)
      assert.equal(state.airShow.result.combo, 1)
      assert.ok(state.airShow.result.earned & 4)
      checks++
    }
  }
}
console.log(checks, 'stunt runs, rotated collisions, clearance, medals and retry state passed')
