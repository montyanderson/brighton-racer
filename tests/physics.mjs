import { specials, forkReach } from '../worker/vehicles.mjs'
import { onStrip, races } from '../src/rivals.js'
import { rink } from '../src/dodgems.js'
import assert from 'node:assert/strict'
import { followSurface, resetChassis } from '../src/chassis.js'
import { solveTraffic } from '../src/contacts.js'
import { jumpHeight, jumps, runUp } from '../src/jumps.js'
import { skateParks, skateHeight } from '../src/skatePlan.js'
import { police } from '../src/pursuit.js'

const car = (x, z, a = 0, v = 0) => ({
  x,
  z,
  angle: a,
  y: 0,
  vx: v * Math.sin(a),
  vz: -v * Math.cos(a),
  spin: 0,
  hit: 0,
})
const isBus = (t) => !!t.bus
const near = (x, y, tol = 0.002) => assert.ok(Math.abs(x - y) < tol, x + ' != ' + y)

// The northern carriageway at Brunswick had live cross traffic less
// than 13 m from a gate on a two-lap route.
const brunswick = races.find((r) => r.id === 'west-circuit')
assert(onStrip(brunswick, { x: -1498.18, z: 369.62 }))
assert(!onStrip(brunswick, { x: -1498.18, z: 317.9 }))
assert.equal(Object.keys(specials).length, 110)
assert.equal(new Set(Object.values(specials).map((s) => s.slot)).size, Object.keys(specials).length)
for (const spec of Object.values(specials)) {
  const me = { ...car(0, 0, 0, 17), spec }
  const wheels = []
  followSurface(
    me,
    false,
    (x, z) => {
      wheels.push([x, z])
      return 0
    },
    0.01,
  )
  assert(wheels.length >= 4)
  for (const x of [-spec.track, spec.track])
    for (const z of [-spec.axle, spec.axle])
      assert(
        wheels.some(([u, v]) => u === x && v === z),
        spec.name,
      )
  const limit = spec.halfLength * 2 + (spec.forks ? 2 * forkReach : 0)
  const other = { ...car(0, -limit - 0.035), spec }
  solveTraffic([me, other], isBus)
  near(me.vz, -17)
  near(other.vz, 0)
  other.z = -limit + 0.031
  solveTraffic([me, other], isBus)
  assert(other.vz < me.vz && me.z - other.z >= limit - 0.003, spec.name)
  near(me.vz + other.vz, -17)
  if (spec.bumper) near(me.vz - other.vz, 17 * 0.82)
  for (let j = 0; j < jumps.length; j++) {
    const [x, z, angle] = runUp(jumps[j], 17)
    const racer = { ...car(x, z, angle, 24), spec }
    let peak = 0,
      landings = 0
    for (let i = 0; i < 308; i++) {
      racer.x += racer.vx / 80
      racer.z += racer.vz / 80
      followSurface(racer, false, jumpHeight, 1 / 80, () => landings++)
      peak = Math.max(peak, racer.y - racer.ground)
    }
    assert(landings === 1 && peak > 1.12, spec.name + ' on ' + jumps[j].name)
  }
}
for (const bus of [false, true])
  for (const angle of [0, 1.32, 3.14, -2.54]) {
    const c = car(1, 4, angle)
    followSurface(c, bus, (x, z) => 4 + x * 0.12 - z * 0.19, 0.01)
    near(c.y, 3.36)
    near(Math.tan(c.pitch), 0.19 * Math.cos(angle) + 0.12 * Math.sin(angle))
    near(Math.tan(c.bank), 0.12 * Math.cos(angle) - 0.19 * Math.sin(angle))
    near(c.twist, 0)
    resetChassis(c)
    assert.equal(c.ground, undefined)
  }
{
  const c = car(0, 3, 0, 21)
  let peak = 0,
    landings = 0
  for (let i = 0; i < 280; i++) {
    c.z += c.vz / 100
    followSurface(
      c,
      false,
      (_, z) => (z < 0 ? -9 : 22),
      0.01,
      () => landings++,
    )
    peak = Math.max(peak, c.y - c.ground)
  }
  assert.ok(peak > 29 && c.y === -9 && landings === 1, 'launch off a sheer edge')
}
let paths = 0
for (const j of jumps)
  for (const direction of [-1, 1])
    for (const mps of [5, 21, 34])
      for (const dt of [1 / 80, 1 / 120]) {
        const [x, z, a] = runUp(j, 17 * direction)
        const c = car(x, z, a, direction * mps)
        let peak = 0,
          landings = []
        for (let n = 0; n < 6 / dt; n++) {
          c.x += c.vx * dt
          c.z += c.vz * dt
          followSurface(c, false, jumpHeight, dt, (...args) => landings.push(args))
          assert.ok(c.y >= c.ground - 1e-6)
          peak = Math.max(peak, c.y - c.ground)
        }
        if (mps === 5) near(peak, 0)
        else {
          assert.ok(peak > 1.12, j.name + ' peak ' + peak)
          assert.equal(landings.length, 1)
          assert.ok(landings[0][1] > 10)
        }
        paths++
      }
{
  const a = car(0, 0, 0, 22),
    b = car(0, -4.38)
  const hits = []
  solveTraffic([a, b], isBus, (...args) => hits.push(args))
  near(a.vz + b.vz, -22)
  assert.ok(b.vz < a.vz && b.hit > 0 && a.z - b.z >= 4.62)
  assert.equal(hits.length, 1)
}
{
  const a = car(0, 0, 0, 19),
    b = car(1.09, -6.8)
  b.bus = true
  solveTraffic([a, b], isBus)
  near(a.vz + 3.6 * b.vz, -19)
  assert.ok(Math.abs(a.spin) > 0.1)
}
{
  const a = { ...car(0, 0, 0, 22), spec: { mass: 0.8 } },
    b = { ...car(0, -4.38), spec: { mass: 1.83 } }
  solveTraffic([a, b], isBus)
  near(a.vz * 0.8 + b.vz * 1.83, -22 * 0.8)
  assert.ok(b.vz < a.vz && Math.abs(b.vz) < 10)
}
{
  assert.equal(skateParks.length, 9)
  for (const q of skateParks) {
    let min = Infinity,
      max = -Infinity
    for (let x = q.box[0]; x < q.box[2]; x += 0.5)
      for (let z = q.box[1]; z < q.box[3]; z += 0.5) {
        const h = skateHeight(x, z)
        if (h != null) {
          min = Math.min(h, min)
          max = Math.max(h, max)
        }
      }
    assert.ok(max > 1.52 && max < 2)
    assert.ok(q.level ? min < -1.6 : min > 0)
  }
}
{
  const a = car(0, 0, 0, 33),
    b = car(0, -2)
  a.y = 2.01
  solveTraffic([a, b], isBus)
  near(a.vz, -33)
  near(b.vz, 0)
}
{
  // A jump over a rival on Albion Street shares XZ but not the height.
  const a = car(-7122.6, -581.7, 1.48, 29),
    b = car(-7122.7, -582, 1.48, 20)
  a.y = -2.4
  b.y = 1
  solveTraffic([a, b], isBus, () => assert.fail('Airborne pair collided'))
  near(a.x, -7122.6)
  near(b.x, -7122.7)
}
{
  const tram = { ...car(0, 0, 0, 10), train: true },
    c = car(0, -5.94)
  solveTraffic([tram, c], isBus)
  near(tram.z, 0)
  near(tram.vz, -10)
  assert.ok(c.z <= -6.39 && c.vz < -10)
}
{
  const bodies = Array.from({ length: 7 }, (_, i) => ({ ...car(0, 0), police: i < 3 }))
  for (let tick = 0; tick < 9; tick++) solveTraffic(bodies, isBus)
  for (const a of bodies)
    for (const b of bodies) if (a !== b) assert.ok(Math.abs(a.x - b.x) > 2.065 || Math.abs(a.z - b.z) > 4.6)
}
{
  let busts = 0
  const s = { P: { ...car(0, 0), speed: 0 }, traffic: [], patrol: [{ g: { flash: [] } }], time: 0 }
  const law = police(
    s,
    (x, z) => ({ x, z, width: 9 }),
    () => false,
    () => {},
    () => busts++,
  )
  for (let i = 0; i < 210; i++) law.update(s.P, 0.01)
  assert.equal(s.P.heat, 0)
  law.offence('Vehicle theft')
  law.update(s.P, 0.01)
  assert.equal(s.P.heat, 1)
  const t = s.patrol[0]
  assert.ok(t.active)
  Object.assign(t, { x: 0, z: 5.1, y: 0 })
  for (let i = 0; i < 190; i++) law.update(s.P, 0.01)
  assert.equal(busts, 0)
  s.P.speed = 4
  for (let i = 0; i < 102; i++) law.update(s.P, 0.01)
  near(s.P.custody, 0)
  s.P.speed = 0
  for (let i = 0; i < 303; i++) law.update(s.P, 0.01)
  assert.equal(busts, 1)
  law.offence('Pedestrian hit')
  law.update(s.P, 0.01)
  s.P.x = 200
  for (let i = 0; i < 1010; i++) law.update(s.P, 0.01)
  assert.equal(s.P.heat, 0)
  assert.equal(busts, 1)
  assert.ok(!t.active)
}
console.log('Suspension, ' + paths + ' ramp runs, impulses, pileups, arrest and escape passed')

for (const dt of [0.01, 1 / 120, 1 / 144]) {
  const game = rink()
  for (let i = 0; i < 60 / dt; i++) {
    game.step({ w: true, a: i % 263 < 52, d: i % 317 > 289 }, dt)
    for (const t of game.bodies) {
      assert.ok(Math.abs(t.x) < 5 && Math.abs(t.z) < 9.74)
      for (const u of game.bodies) if (u !== t) assert.ok(Math.hypot(t.x - u.x, t.z - u.z) > 1.85)
    }
  }
  assert.ok(game.score > 200)
  game.reset()
  assert.equal(game.score, 0)
}
console.log('Bumper car scoring, separation, rink limits and reset passed')

import { enterBody, followCamera } from '../src/chaseView.js'
{
  const bus = { bus: true, height: 4.31 }
  const view = { x: 0, y: 1, z: 0 }
  const other = { g: { visible: true, userData: { spec: bus } }, x: 0, y: 1, z: 8, angle: 0 }
  const arm = followCamera({ P: view, traffic: [other], patrol: [] })
  const lift = (cut = false) => arm(view, 0, 7, 2.48, 1.08, 1, 1 / 60, cut)
  assert.ok(enterBody(0, 8, 0, 7, 0, true) < 0.5)
  assert.ok(enterBody(0, 8, 0, 7, Math.PI * 0.5, true) > 0.8)
  assert.ok(enterBody(0, -8, 0, 7, 0, true) > 1)
  const raised = lift(true)
  assert.ok(raised > 2.3 && raised < 5)
  other.x = 3.3
  assert.ok(lift() < raised && lift() > 1.3)
  assert.equal(lift(true), 0)
  other.x = 0
  other.y = 9
  assert.equal(lift(true), 0)
  other.y = -4
  assert.equal(lift(true), 0)
}
console.log('Chase camera clears a bus and eases back down')

import { boats } from '../worker/vehicles.mjs'
import { pilot, floatHull } from '../src/planing.js'
for (const spec of Object.values(boats)) {
  const p = { ...car(0, 0), spec, steer: 0, yaw: 0, lean: 0, dive: 0, rpm: 0 }
  const water = (x, z) => -9.16 + 0.08 * x - 0.09 * z
  floatHull(p, spec, water, 0)
  const initial = p.y
  assert.ok(p.afloat && p.pitch > 0.06 && p.bank > 0.05)
  const drive = (keys, t, rough = false) => {
    for (let i = 0; i < t * 120; i++) {
      pilot(p, keys, 1 / 120, rough)
      floatHull(p, spec, water, 1 / 120)
      for (const x of [p.vx, p.vz, p.y, p.yaw, p.lean, p.dive, p.rpm, p.pitch, p.bank])
        assert.ok(Number.isFinite(x))
    }
    return -p.vz
  }
  const speed = drive({ w: true }, 9)
  const fast = drive({ w: true, boost: true }, 8)
  assert.ok(fast > speed + 4 && speed > (spec.jet ? 26 : 33) && fast < 57)
  assert.ok(p.y > initial + 0.06)
  const rough = drive({ w: true, boost: true }, 8, true)
  assert.ok(rough < fast)
  drive({ w: true, d: true }, 0.51)
  assert.ok(p.yaw > 0.38 && p.lean < -0.03 && p.vx > 1)
  drive({ brake: true }, 5)
  assert.ok(Math.hypot(p.vx, p.vz) < 0.01)
  drive({ s: true }, 4)
  assert.equal(p.gear, 'R')
  assert.ok(Math.abs(Math.hypot(p.vx, p.vz) - 8.5) < 0.15)
}
console.log('Both hulls track the wave slope, plane, steer, slow in swell, stop and reverse')
