import assert from 'node:assert/strict'
import { trafficInfo, hingeStop, loadPosition, recoveryTruck, towReach } from '../worker/vehicles.mjs'
import { shifts, advanceWork, newWork } from '../src/workPlan.js'
import { followTruck, recoveryCar, constrainTow, haul } from '../src/towing.js'
import { solveTraffic } from '../src/contacts.js'
import { serviceYard, workshops } from '../src/workshopPlan.js'
const flat = () => 0,
  grade = (x, z) => -z * 0.17 + x * 0.058
const approx = (v, goal, tolerance = 1e-5) => assert.ok(Math.abs(v - goal) < tolerance, [v, goal].join(' / '))
const truck = () => ({
  spec: trafficInfo(recoveryTruck).spec,
  angle: 0,
  pitch: 0,
  x: 0,
  z: 0,
  y: 0,
  vx: 0,
  vz: 0,
  yaw: 0,
})
const routes = shifts.filter((s) => s.tow)
assert.equal(routes.length, 3)
for (const route of routes) {
  const l = route.legs[0],
    run = newWork(route)
  assert.equal(route.vehicle, 'hauler')
  assert.equal(l.pick, true)
  const test = { ...truck(), x: l.x, z: l.z, angle: l.angle + Math.PI, speed: 0 }
  advanceWork(run, test, 3.2)
  assert.ok(run.misaligned && !run.index && !run.progress)
  for (const step of [1 / 30, 1 / 60, 1 / 120]) {
    const p = truck(),
      t = recoveryCar(l)
    t.snap = t.hooked = true
    t.tractor = p
    followTruck(p, t, flat, step)
    const wheel = t.spec.axle
    approx(t.z, towReach + wheel * Math.cos(t.pitch))
    approx(t.y - wheel * Math.sin(t.pitch), 0)
    approx(t.y + wheel * Math.sin(t.pitch), 0.5)
    p.vz = -11
    for (let f = 0; f < Math.round(13 / step); f++) {
      p.angle += step * (f * step < 9 ? 0.63 : -0.93)
      const s = Math.sin(p.angle),
        c = Math.cos(p.angle)
      p.vx = 11 * s
      p.vz = -11 * c
      p.x += p.vx * step
      p.z += p.vz * step
      const oldX = t.x - wheel * Math.cos(t.pitch) * Math.sin(t.angle)
      const oldZ = t.z + wheel * Math.cos(t.pitch) * Math.cos(t.angle)
      followTruck(p, t, flat, step)
      const pos = loadPosition(p.x, p.z, p.angle, 0, t.slot, t.hinge, t.pitch)
      approx(t.x, pos.x)
      approx(t.z, pos.z)
      assert.ok(Math.abs(t.hinge) < 0.9)
      // The old rear contact is on the new axle's rolling line.
      approx((oldX - t.x) * Math.cos(t.angle) + (oldZ - t.z) * Math.sin(t.angle), 0)
    }
    assert.ok(t.dist > 123)
    for (let f = 0; f < Math.round(5 / step); f++) {
      p.x -= 3 * step * Math.sin(p.angle)
      p.z += 3 * step * Math.cos(p.angle)
      followTruck(p, t, flat, step)
      assert.ok(Math.abs(t.hinge) <= hingeStop)
    }
    approx(Math.abs(t.hinge), hingeStop)
    p.vx = -7 * Math.sin(p.angle)
    p.vz = 7 * Math.cos(p.angle)
    haul(p, t, step)
    assert.ok(Math.hypot(p.vx, p.vz) < 2.1)
    Object.assign(p, truck(), { pitch: Math.atan(0.17) })
    t.snap = true
    followTruck(p, t, grade, step)
    approx(t.bank, Math.atan(0.058))
    assert.ok(t.pitch > p.pitch)
    p.air = 0.24
    p.y = 4
    followTruck(p, t, grade, step)
    assert.ok(t.y > 3)
    Object.assign(p, truck())
    t.snap = true
    followTruck(p, t, flat, step)
    const other = { ...truck(), z: t.z + t.spec.halfLength + 2.985, vz: -10 }
    const body = () => false
    const pos = p.z
    let hit = false
    solveTraffic(
      [p, t, other],
      body,
      () => {
        hit = true
      },
      undefined,
      () => constrainTow(p, t),
    )
    assert.ok(hit && p.z < pos && p.vz < 0)
    approx(t.z, p.z + towReach + t.spec.axle * Math.cos(t.pitch))
    assert.ok(other.z - t.z >= t.spec.halfLength + other.spec.halfLength)
  }
}
for (const site of workshops) {
  assert.ok(serviceYard(site.x, site.z))
  assert.ok(serviceYard(...site.bay.toWorld(0, -site.bay.depth * 0.92)))
  assert.ok(!serviceYard(...site.bay.toWorld(0, -site.bay.depth - 0.5)))
}
console.log('Recovery routes, axle constraints, grade, reversing, impacts and workshop apertures passed')
