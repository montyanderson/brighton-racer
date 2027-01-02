import assert from 'node:assert/strict'
import { circulate, circuit } from '../src/trafficPlan.js'
import { trafficInfo } from '../worker/vehicles.mjs'
import { motorPool, prepareRun } from '../src/motoring.js'
import map from '../src/brighton.json' with { type: 'json' }

const fleet = []
function car(i, x, z, angle, speed) {
  return {
    x,
    y: 0,
    z,
    angle,
    bus: i === -1,
    speed,
    spin: 0,
    vx: 0,
    vz: 0,
    hit: 0,
    occupied: speed > 0,
    g: { userData: trafficInfo(i), position: { set() {} }, rotation: { set() {} } },
  }
}
circulate(
  (...args) => {
    const t = car(...args)
    fleet.push(t)
    return t
  },
  map.starts,
  map.parking,
)
const lanes = new Set(fleet.map((t) => t.lane))
const onRoad = new Set(fleet.map((t) => t.g.userData.i))
for (const slot of [
  43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 60, 61, 62, 68, 69, 70, 71, 72, 73, 74, 75, 77,
  78, 79, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 101, 103, 104, 105, 106, 107, 108,
  109, 110, 111, 112, 114, 117, 118, 119, 120, 122, 123, 124, 125, 128,
])
  assert.ok(onRoad.has(slot), 'Traffic model ' + slot)
for (const slot of [58, 59, 63, 64, 76, 80, 81, 98, 99, 100, 102, 113, 115, 116, 121, 126, 127])
  assert.ok(!onRoad.has(slot))
assert.ok(fleet.length >= 3400)
assert.equal(lanes.size, 52)
let distance = 0
for (const lane of lanes) {
  assert.ok(lane.loop)
  distance += lane.length
  const start = lane.at(0, {})
  assert.deepEqual(lane.at(lane.length, {}), start)
  const end = lane.at(-0.001, {})
  assert.ok(Math.hypot(start.x - end.x, start.z - end.z) < 0.002)
  for (let d = 0; d < lane.length; d += 0.25) {
    const p = lane.at(d, {})
    assert.ok(Number.isFinite(p.x + p.z + p.dx + p.dz))
    assert.equal(p.heading, Math.atan2(p.dx, -p.dz))
    assert.ok(p.limit >= 2.4 && p.limit <= (lane.name === 'Bypass' ? 23.1 : 14.1))
    assert.ok(Math.abs(Math.hypot(p.dx, p.dz) - 1) < 1e-5)
  }
}
for (let j = 0; j < fleet.length; j++) {
  const a = fleet[j]
  assert.ok(Number.isFinite(a.x + a.z + a.angle + a.vx + a.vz))
  for (let k = 0; k < j; k++) {
    const b = fleet[k]
    assert.ok((a.x - b.x) ** 2 + (a.z - b.z) ** 2 > 8.4 ** 2)
  }
}
console.log(lanes.size, 'traffic circuits,', Math.round(distance), 'lane metres,', fleet.length, 'vehicles')

// Leave the controlled car still in a single lane. A passing car may
// go around, but must yield when both sides of the lane are blocked.
const loop = circuit('Test', [
  [0, 38],
  [0, -104],
  [80, -104],
  [80, 38],
])
for (const blocked of [false, true]) {
  const P = car(0, 0, 0, 0, 0),
    other = car(0, 0, 26, 0, 6)
  other.lane = loop
  other.progress = 12
  other.vz = -6
  const state = { P, traffic: [other], patrol: [], time: 0 }
  let hits = 0,
    gap = Infinity
  const barriers = [-2.75, 2.75].map((x) => ({ x, z: -6, c: 0, s: 1, length: 12, h: 3, min: 0 }))
  const tick = motorPool(
    state,
    90,
    (t) => t.bus,
    () => 0,
    () => {},
    () => hits++,
    (t, visible) => {
      t.g.visible = visible
    },
    () => (blocked ? barriers : []),
  )
  for (let j = 0; j < 1200; j++) {
    state.time += 0.01
    tick(0.01, P)
    gap = Math.min(gap, Math.hypot(other.x, other.z))
  }
  assert.equal(hits, 0)
  assert.ok(gap > 2.15)
  if (blocked) assert.ok(other.z > 5 && other.z < 7)
  else assert.ok(other.z < -15)
}
console.log('Stationary car, legal clearance and blocked verge checks passed')

import { advanceWork, shifts, newWork } from '../src/workPlan.js'
import { plaza } from '../src/leisurePlan.js'
import { throughLane } from '../src/trafficPlan.js'
import { aim } from '../src/fireControl.js'
import { inHall } from '../src/firePlan.js'
import { watches, exitPath } from '../src/watchPlan.js'
function finishLeg(run, p, dt) {
  const leg = run.route.legs[run.index]
  const result = advanceWork(run, p, dt)
  if (!run.route.fire) return result
  assert.equal(result, undefined)
  assert.ok(run.spray)
  assert.ok(Math.hypot(leg.x - leg.fire.x, leg.z - leg.fire.z) > 2 * run.route.radius - 0.81)
  aim(run.spray, 6, 4)
  advanceWork(run, p, 0.36, { brake: true })
  assert.equal(run.progress, 0)
  const remaining = run.spray.pressure
  advanceWork(run, p, 0.3)
  assert.ok(run.spray.pressure > remaining)
  for (const spot of run.field.spots) {
    aim(run.spray, spot.u, spot.v)
    for (let j = 0; j < 145 && spot.heat > 0; j++) advanceWork(run, p, 1 / 60, { brake: true })
    assert.equal(spot.heat, 0)
  }
  assert.equal(run.progress, 1)
  const paid = advanceWork(run, p, 0.92)
  assert.ok(!run.spray && !run.field)
  return paid
}
let total = 0
for (const route of shifts) {
  const run = newWork(route),
    late = newWork(route)
  const k = route.vehicle === 'trail' ? 2.2 : 1.23
  const p = { speed: 0, x: route.start[0], z: route.start[1], damage: 0 }
  if (route.fire) {
    assert.ok(inHall(p.x, p.z))
    assert.equal(route.vehicle, 'tender')
    const { station } = watches[route.id]
    assert.deepEqual(
      route.legs[0].path.slice(0, 2).map((q) => [q.x, q.z]),
      exitPath(watches[route.id]).slice(0, 2),
    )
    assert.ok(station.bay.width > 3.4)
  }
  advanceWork(run, p, 10)
  assert.equal(run.elapsed, 0)
  for (const [idx, leg] of route.legs.entries()) {
    total++
    assert.ok(leg.metres > 30)
    assert.ok(leg.path.length >= 2)
    if (route.supper) for (const q of leg.path) assert.ok(plaza(q.x, q.z))
    else if (!route.sea) for (const q of leg.path) assert.ok(throughLane(q.x, q.z, 0.8))
    if (idx) assert.deepEqual(leg.path[0], route.legs[idx - 1].path.at(-1))
    Object.assign(p, { x: leg.x, z: leg.z, angle: leg.angle, speed: k + 0.1 })
    advanceWork(run, p, 0.18)
    assert.equal(run.progress, 0)
    p.speed = 0
    p.air = 0.112
    advanceWork(run, p, 0.41)
    assert.equal(run.progress, 0)
    p.air = 0
    advanceWork(run, p, route.dwell * 0.77)
    assert.ok(Math.abs(run.progress - 0.77) < 0.00001)
    p.x += route.radius + 1
    advanceWork(run, p, 0.04)
    assert.equal(run.progress, 0)
    p.x = leg.x
    const { pay, done } = finishLeg(run, p, route.dwell + 0.02)
    const slow = finishLeg(late, { ...p, damage: (idx + 1) * 12 }, leg.target * 2)
    assert.ok(slow.pay > 0 && slow.pay < pay)
    assert.equal(done, idx === route.legs.length - 1)
    assert.equal(run.index, idx + 1)
  }
  assert.ok(run.total > late.total)
}
assert.equal(total, 78)
const tour = shifts.find((r) => r.id === 'sightseeing')
assert.ok(tour.bus && tour.vehicle === 'voyager')
assert.ok(tour.legs[9].path.some((p) => p.x > 1440 && p.x < 1560 && p.z < -215 && p.z > -471))
assert.ok(tour.legs[10].path.some((p) => p.x > 2436 && p.z < 1540 && p.z > 1522))
assert.ok(tour.length > 14800 && tour.length < 15000)
assert.ok(Math.hypot(tour.start[0] - tour.legs.at(-1).x, tour.start[1] - tour.legs.at(-1).z) < 0.5)
console.log(
  shifts.length,
  'shifts,',
  total,
  'stops, braking, hold, restart and clean driving bonus checks passed',
)

// On Ditchling Road and at The Level these two approaches share a
// narrow exit. Vary both arrival time and which direction carries the bus.
function come(lane, progress, speed, isBus = false) {
  const { x, z, dx, dz } = lane.at(progress, {})
  return Object.assign(car(isBus ? -1 : 0, x, z, 0, speed), {
    vx: speed * dx,
    vz: speed * dz,
    angle: Math.atan2(dx, -dz),
    occupied: true,
    lane,
    progress,
    speed,
  })
}
import paths from '../src/traffic.json' with { type: 'json' }
const crossing = [-39, -509]
const lines = ['Level', 'Ditchling'].map((n) => {
  const lane = circuit(n, paths[n])
  let best = 1e8,
    p = 0
  for (let i = 0; i < lane.length; i += 0.1) {
    const q = lane.at(i, {}),
      d = Math.hypot(q.x - crossing[0], q.z - crossing[1])
    if (d < best) {
      best = d
      p = i
    }
  }
  return { lane, p }
})
let fails = 0,
  crashes = 0,
  log = []
for (const bus of [0, 1, 2])
  for (let offset = -22; offset <= 22; offset += 0.25) {
    const P = car(0, -64, -562, 0, 0),
      a = come(lines[0].lane, lines[0].p - 38, 8, bus === 1),
      b = come(lines[1].lane, lines[1].p - 38 + offset, 8, bus === 2)
    const state = { P, traffic: [a, b], patrol: [], time: 0 }
    let hits = 0,
      max = 0,
      stopped = 0
    const tick = motorPool(
      state,
      180,
      (t) => t.bus,
      () => 0,
      () => {},
      (a, b, j) => {
        if (j > 0.71) hits++
        max = Math.max(max, j)
      },
      (t, visible) => {
        t.g.visible = visible
      },
    )
    for (let j = 0; j < 1250; j++) {
      state.time += 0.015
      tick(0.015, P)
      if (j > 600 && Math.hypot(a.vx, a.vz, b.vx, b.vz) < 0.38) stopped++
      if (a.progress > lines[0].p + 9 && b.progress > lines[1].p + 9) break
    }
    if (hits) crashes++
    if (stopped > 80 || a.progress <= lines[0].p + 9 || b.progress <= lines[1].p + 9) fails++
    if (hits || stopped > 80) log.push([bus, offset, stopped, Math.round(max * 10) / 10])
  }
console.log({ fails, crashes, cases: 531, examples: log.slice(0, 10) })

assert.equal(fails, 0)
assert.equal(crashes, 0)

// A Rottingdean driver used to meet the player in the landing zone.
// The 105 m phone draw distance must not change the closure. A stationary
// vehicle knocked into the area remains solid, as in free driving.
for (const draw of [105, 144, 225]) {
  const P = car(2, 0, 0, 0, 0)
  const other = car(20, 2, -153, Math.PI, 10)
  const stopped = car(6, -2, -18, 0, 0)
  const state = { P, traffic: [other, stopped], patrol: [], time: 0, epoch: 0 }
  prepareRun(state, true)
  other.lane = circuit('Approach', [
    [2, -153],
    [2, 125],
    [150, 125],
    [150, -153],
  ])
  other.progress = 0
  const tick = motorPool(
    state,
    draw,
    (t) => t.bus,
    () => 0,
    () => {},
    () => assert.fail('Jump obstructed'),
    (t, v) => {
      t.g.visible = v
    },
  )
  for (let i = 0; i < 500; i++) {
    state.time += 0.01
    P.z = -i * 0.32
    tick(0.01, P)
    assert(!other.g.visible)
    if (i < 90) assert(stopped.g.visible)
  }
  assert(other.detour)
  P.z = -225
  state.time += 0.4
  tick(0.01, P)
  assert.equal(state.launch, null)
  state.time += 0.4
  tick(0.01, P)
  assert.equal(other.detour, false)
}
console.log('Jump approach, rolling traffic, braking clearance and release passed')

// A stream boundary across a dual carriageway can admit two vehicles
// only nine metres apart, with their nominal speeds twelve m/s apart.
for (const reverse of [false, true]) {
  const P = car(0, -55, 0, 0, 0)
  const fast = come(loop, 10, 21)
  const slow = come(loop, 19, 9)
  const state = { P, traffic: reverse ? [fast, slow] : [slow, fast], patrol: [], time: 0 }
  const tick = motorPool(
    state,
    105,
    (t) => t.bus,
    () => 0,
    () => {},
    () => assert.fail('New traffic rear-ended the queue'),
    (t, visible) => {
      t.g.visible = visible
    },
  )
  for (let k = 0; k < 240; k++) {
    state.time += 1 / 60
    tick(1 / 60, P)
    assert.ok(fast.g.visible && slow.g.visible && fast.z > slow.z + 4.7)
  }
  assert.ok(slow.z < 0 && fast.z < 4)
}
console.log('Slip road arrival and closing speed checks passed')
