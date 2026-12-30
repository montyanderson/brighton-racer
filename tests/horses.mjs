import assert from 'node:assert/strict'
import { lineUp, advanceRide, changeSilks } from '../src/horseRacing.js'
import { meetings, margin, watch } from '../src/horsePlan.js'
import { tempo, leg, skeleton, period } from '../src/stride.js'
import { thoroughbred } from '../src/thoroughbred.js'
const flat = () => 0
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
assert.equal(watch(60.015), '1:00.01')
assert.ok(Math.abs(period(17, true) - 0.077) < 1e-8)
assert.ok(Math.abs(period(17, false) - 0.094) < 1e-8)
// Check lengths through the stance, the free swing and all stages of a
// jump. Verify the hoof stays anchored as the rest of the body advances.
let poses = 0
for (const speed of [0, 0.8, 1.61, 2.4, 3.2, 4.87, 6.35, 7.5, 8, 9, 10.8, 13, 15, 17, 18.4, 20.5]) {
  for (const fore of [true, false])
    for (const lead of [true, false]) {
      const lengths = fore ? [0.354, 0.491, 0.412, 0.16] : [0.477, 0.498, 0.457, 0.16]
      for (const jump of [0, 0.2, 0.65, 0.85, 1]) {
        let prior
        for (let i = 0; i <= 240; i++) {
          const pose = skeleton(i / 240, speed)
          pose.jump = jump
          const l = leg(pose, fore, lead)
          const pts = [l.root, l.elbow, l.knee, l.ankle, l.toe]
          if (prior && l.support && prior.support && !jump) {
            assert.ok(Math.abs(l.toe[0] - prior.toe[0] + (speed * tempo(speed)) / 240) < 1e-8)
            assert.equal(l.toe[1], 0.073)
          }
          for (const [j, d] of lengths.entries()) assert.ok(Math.abs(distance(pts[j], pts[j + 1]) - d) < 1e-7)
          if (prior) assert.ok(distance(l.knee, prior.knee) < 0.139)
          prior = l
          poses++
        }
      }
    }
}
const one = thoroughbred(0),
  two = thoroughbred(1)
assert.equal(one.geometry, two.geometry)
assert.notEqual(one.skeleton, two.skeleton)
assert.equal(one.skeleton.bones.length, 36)
for (const h of [one, two, thoroughbred(5, true, true), thoroughbred(5, false, false)]) {
  h.stride(0.824, 18, 2, 0.5, 0.2, 0.773)
  h.updateMatrixWorld()
  h.skeleton.update()
  assert.ok(h.skeleton.boneMatrices.every(Number.isFinite))
  assert.ok(h.geometry.index.array.every((i) => i < h.geometry.attributes.position.count))
  h.release()
}
const ride = lineUp(meetings[0], 0, flat)
assert.equal(changeSilks(ride, -1), 7)
advanceRide(ride, { w: true, d: true }, 1, flat)
assert.ok(ride.p.s > 2 && ride.p.s < 4)
ride.newJump = true
advanceRide(ride, { boost: true }, 0.44, flat)
assert.ok(ride.p.lift > 0.71)
advanceRide(ride, { boost: true }, 1, flat)
assert.equal(ride.p.lift, 0)
const x = ride.p.x,
  z = ride.p.z
advanceRide(ride, { boost: true }, 1, flat, (p) => {
  p.x = x
  p.z = z
})
assert.ok(ride.p.speed < 0.11)
const time = (plan, strategy, hz) => {
  const run = lineUp(plan, 0, flat),
    p = run.p
  assert.equal(run.stage, 'ready')
  changeSilks(run, 1)
  assert.equal(new Set(run.field.map((q) => q.style)).size, 8)
  let minimum = 2
  while (!p.finish && run.time < 190) {
    const t = run.time
    const cue = plan.hurdles[p.next] - p.s
    if (cue > 0 && cue < 7 && strategy !== 'miss') run.newJump = true
    const kick =
      strategy === 'all' ||
      ((strategy === 'pace' || strategy === 'miss') &&
        ((t > 4 && t < 10) || p.s > -(182 + plan.length * 0.056)))
    const side = strategy === 'weave' ? Math.sin(t * 1.296) : 0
    advanceRide(run, { w: true, boost: kick, a: side < -0.4, d: side > 0.4 }, 1 / hz, flat)
    for (const [j, q] of run.field.entries()) {
      assert.ok(Math.abs(q.rail) < margin(q.s) - 0.683)
      assert.ok(Number.isFinite(q.y + q.angle + q.speed + q.bank + q.pitch))
      for (let k = 0; k < j; k++) {
        const other = run.field[k]
        minimum = Math.min(minimum, Math.hypot((q.s - other.s) / 2.81, (q.rail - other.rail) / 1.031))
      }
    }
  }
  assert.equal(run.stage, 'finished')
  assert.ok(minimum > 0.989, 'closest pair ' + minimum)
  const place = run.rank
  advanceRide(run, {}, 5, flat)
  assert.equal(run.rank, place)
  return { place, time: p.finish, clear: p.cleared }
}
for (const plan of meetings.slice(1)) {
  const race = time(plan, 'pace', 30)
  const light = time(plan, 'pace', 60)
  assert.equal(race.place, 1)
  assert.ok(Math.abs(race.time - light.time) < 0.08)
  assert.equal(race.clear, plan.hurdles.length)
  assert.ok(time(plan, 'all', 24).place > 1)
  if (plan.hurdles.length) assert.ok(time(plan, 'miss', 30).place > 1)
  console.log(plan.id, watch(race.time), race.place, race.clear)
}
time(meetings[1], 'weave', 22)
console.log(poses, 'leg poses, contact intervals, jumps, pace, stamina and pack separation passed')
