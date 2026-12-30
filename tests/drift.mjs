import assert from 'node:assert/strict'
import { driftCourses, chain, driftStep, sessionStep, makeRun, clock, medal } from '../src/drift.js'
import { drivetrain, damageModel, suspension } from '../src/dynamics.js'
import { models } from '../worker/vehicles.mjs'
import { parkingArea } from '../src/lotPlan.js'
const wear = damageModel().wear
function spawn(course) {
  const p = {
    x: course.start[0],
    z: course.start[1],
    angle: course.a,
    vx: 0,
    vz: 0,
    pitch: 0,
    steer: 0,
    yaw: 0,
    speed: 0,
    bag: 0,
    loose: 0,
  }
  suspension(p)
  return p
}
function move(p, keys, dt, spec = models.gt) {
  drivetrain(p, keys, spec, wear, dt, 0, false, false, false)
  p.x += p.vx * dt
  p.z += p.vz * dt
  p.speed = Math.hypot(p.vx, p.vz)
}
const pilot = { w: true, d: true, brake: true }
for (const course of driftCourses) {
  const { x, z, site } = course
  assert.equal(parkingArea(x, z).id, site)
  for (const [u, v] of course.flags) assert.equal(parkingArea(u, v)?.id, site)
  for (const hz of [30, 60, 100]) {
    const p = spawn(course)
    const r = makeRun(course),
      c = chain()
    let end = false
    for (let i = 0; i < 46 * hz; i++) {
      move(p, pilot, 1 / hz)
      if (sessionStep(r, c, p, 1 / hz)?.complete) {
        end = true
        break
      }
    }
    assert.ok(end && r.score > 400 && r.score < course.target)
    if (course.id === 'drift') assert.ok(r.gates > 2)
    assert.equal(r.time, 0)
    assert.equal(medal(course.target, course.target), 'Gold')
  }
}
for (const h of [30, 60, 100, 144]) {
  const p = spawn(driftCourses[0]),
    dt = 1 / h
  const c = chain(),
    run = makeRun(driftCourses[0])
  for (let i = 0; i < h * 2; i++) {
    move(p, { w: true, brake: true }, dt)
    sessionStep(run, c, p, dt)
  }
  assert.ok(p.wheelspin > 14 && p.speed < 0.1)
  assert.equal(c.points, 0)
  assert.equal(run.time, clock)
  for (let i = 0; i < h * 2; i++) {
    move(p, pilot, dt)
    driftStep(c, p, dt)
  }
  assert.ok(c.points > 80 && c.multiple === 1)
  for (let i = 0; i < h * 2; i++) {
    move(p, { a: true, w: true, brake: true }, dt)
    driftStep(c, p, dt)
  }
  assert.ok(c.multiple === 2 && c.points > 260)
  const lost = driftStep(c, p, dt, true, true)
  assert.ok(lost.hit && lost.points > 260 && !c.points && c.multiple === 1)
  for (let i = 0; i < h * 2; i++) {
    move(p, pilot, dt)
    driftStep(c, p, dt)
  }
  let banked
  for (let i = 0; i < h * 3; i++) {
    move(p, {}, dt)
    banked = driftStep(c, p, dt) ?? banked
  }
  assert.ok(!banked.hit && banked.points > 20 && c.points === 0)
  assert.ok(Math.abs(p.slip) < 0.01 && Math.abs(p.yaw) < 0.01)
}
const q = spawn(driftCourses[0])
const empty = chain()
for (const invalid of [
  { air: 0.93 },
  { walk: true },
  { loose: 0.5 },
  { afloat: true },
  { bag: 1.2 },
  { vx: -16, vz: 20 },
]) {
  const p = { ...q, angle: 0, vx: -10, vz: -22, skid: 7, yaw: 1.41, ...invalid }
  for (let i = 0; i < 110; i++) driftStep(empty, p, 0.01)
  assert.equal(empty.points, 0)
}
console.log('Nine sites, gate bonuses, course clocks, chains, loss and release at 30–144 Hz passed')
