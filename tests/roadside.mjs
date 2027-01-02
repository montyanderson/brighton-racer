import assert from 'node:assert/strict'
import { breakaway } from '../src/breakaway.js'
import { cyclePosts, seaCycleways, oldSeaCycle, crossings } from '../src/seaCyclePlan.js'
import { bounds } from '../worker/vehicles.mjs'

let previous,
  count = 0
const total = seaCycleways((row) => {
  const { left, right, c, s, cross, len } = row
  if (previous) assert.deepEqual(left, previous)
  assert(len <= 44 && len > 0.1)
  assert(Math.abs((right.x - left.x) * c + (right.z - left.z) * s - len) < 1e-6)
  for (const p of [left, right]) assert(Math.abs(-p.nx * s + p.nz * c - 1) < 0.0001)
  previous = right
  if (cross) count++
})
assert.equal(count, crossings.size)
assert(Math.abs(total - 1222.65) < 0.1)
assert(oldSeaCycle(170.5, 784, 189.7, 787.1))
assert(!oldSeaCycle(-66, 757.7, -65.7, 751))
assert(cyclePosts.every(([x], i) => !i || x >= cyclePosts[i - 1][0]))

const slope = (x, z) => 0.012 * x + 0.023 * z
const body = bounds()
const far = { x: 150, z: 300 }
function trial(speed, dt, a = 0, bodySize = body, side = 0.531) {
  const c = Math.cos(a),
    s = Math.sin(a)
  let kick = 0,
    n = 0
  const b = breakaway(
    [
      [0, 0],
      [10, 20],
    ],
    slope,
    () => {},
  )
  const [p, other] = b.posts
  const car = {
    x: -(bodySize.l + 0.04) * s - side * c,
    z: (bodySize.l + 0.04) * c - side * s,
    y: 0.02,
    vx: s * speed,
    vz: -c * speed,
    yaw: 0,
    angle: a,
  }
  const recoil = (hit, v, change) => {
    kick = change
    n++
    assert.equal(p, hit)
    assert(Math.abs(v - speed) < 1e-6)
  }
  b.strike(car, bodySize, recoil)
  b.strike(car, bodySize, recoil)
  assert.equal(n, 1)
  assert(!other.hit)
  assert(kick > 0 && Math.abs(car.yaw) < 0.54)
  assert(Math.hypot(car.vx, car.vz) < speed)
  let high = 0,
    flex = 0
  for (let i = 0; i < 5 / dt; i++) {
    b.tick(dt, car)
    const l = p.lower,
      h = p.upper
    high = Math.max(high, l.y, h.y)
    flex = Math.max(flex, Math.hypot(h.x, h.z))
    assert(l.y >= slope(l.x, l.z) + 0.19)
    assert(h.y >= slope(h.x, h.z) + 0.185)
    assert(Math.abs(Math.hypot(l.x - h.x, l.z - h.z, l.y - h.y) - 0.911) < 0.021)
  }
  const travel = Math.hypot(p.lower.x, p.lower.z)
  if (speed > 6) {
    assert(p.free && p.rest > 0.24 && high > 1.2 && travel > 1 && travel < 23)
    assert(p.upper.x * s - p.upper.z * c > 0)
    for (let i = 0; i < 25 / dt; i++) b.tick(dt, car)
    assert(p.free)
    b.tick(dt, far)
  } else assert(flex > 0.063)
  assert(!p.hit && !b.awake.size && p.lower.x === 0 && p.lower.z === 0)
  return { kick, travel, yaw: car.yaw }
}
for (const a of [0, 1.197, -3.101, 5.177]) {
  trial(1, 1 / 30, a)
  for (const v of [11, 29, 78]) {
    const r = trial(v, 1 / 30, a)
    for (const hz of [60, 120, 144]) {
      const t = trial(v, 1 / hz, a)
      assert(Math.abs(t.travel - r.travel) < 0.00001)
    }
  }
}
assert(trial(15, 1 / 60).kick > trial(15, 1 / 60, 0, bounds({ bus: true })).kick)
assert(trial(12, 1 / 60).yaw * trial(12, 1 / 60, 0, body, -0.531).yaw < 0)
const b = breakaway([[0, 0]], slope, () => {})
const v = { x: 0.3, z: 2.39, y: 2, vx: 0, vz: -21, yaw: 0, angle: 0 }
b.strike(v, body, () => assert.fail('airborne'))
v.y = 0.02
v.vz = 3
b.strike(v, body, () => assert.fail('separating'))
assert.equal(b.awake.size, 0)
v.vz = -17
const copy = { ...v }
b.strike(v, body)
assert.deepEqual(v, copy)
assert(b.posts[0].free)
console.log(
  'Madeira Drive • continuous lane, impacts, flex, airborne clearance, local debris, rest and recovery passed',
)
