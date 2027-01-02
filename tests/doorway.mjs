import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { acrossWall, findExit, noRoom, occupiedBy } from '../src/doorway.js'

const p = { x: 0, y: -4, z: 0, angle: 0 }
const right = { x: 1.42, y: -4, z: 0 }
const pos = new Vector3()
const fixed = { x: 0.971, z: -1, c: 0, s: 1, length: 2, min: -11, h: -3.54, fixed: true }
const relative = { ...fixed, fixed: false, min: 0, h: 0.45 }
let walls = [],
  traffic = []
const state = { patrol: [], peers: new Map() }
const world = {
  resolve() {},
  floor() {
    return -4
  },
  blocked(a, b) {
    return acrossWall(a, b, walls, -4)
  },
  occupied(p) {
    return noRoom(p, traffic, state)
  },
}
const step = (env = {}) => findExit(p, {}, pos, { ...world, ...env })
for (const wall of [fixed, relative]) {
  assert.ok(acrossWall(p, right, [wall], -4))
  assert.ok(acrossWall(right, p, [wall], -4))
  for (const exception of [
    { cameraOnly: true },
    { vehicleOnly: true },
    { z: 1 },
    { x: 2 },
    { min: 3 },
    { h: -5 },
  ])
    assert.ok(!acrossWall(p, right, [{ ...wall, ...exception }], -4))
}
assert.ok(step())
assert.ok(pos.x < 0 && pos.y === p.y)
walls = [{ ...fixed, x: -fixed.x }]
assert.ok(step())
assert.ok(pos.x > 0)
walls.push(fixed)
assert.ok(!step())
walls = [{ ...fixed, x: -0.86, z: -0.11, length: 0.21 }, fixed]
assert.ok(step())
assert.ok(pos.x < 0 && Math.abs(pos.z) > 0.218)
walls = []
assert.ok(
  !step({
    floor() {
      return -9.21
    },
  }),
)
assert.ok(
  !step({
    floor() {
      return undefined
    },
  }),
)
assert.ok(
  !step({
    resolve(p) {
      p.x *= 0.47
    },
  }),
)
assert.ok(
  !step({
    resolve(p) {
      p.x *= 1.67
    },
  }),
)
const car = { x: 3.44, y: -4, z: 0, angle: Math.PI * 0.5 }
assert.ok(occupiedBy(right, car))
assert.ok(!occupiedBy(right, { ...car, angle: 0 }))
traffic = [{ ...car, x: -car.x }]
state.patrol = [{ ...car, active: true }]
assert.ok(!step())
state.patrol[0].active = false
assert.ok(step() && pos.x > 0)
state.peers.set(1, { kind: 40, x: 3.44, y: -4, z: 0, a: Math.PI * 0.5 })
assert.ok(!step())
state.peers.get(1).z = 30
assert.ok(step() && pos.x > 0)
p.roof = {}
p.y = 21
const roof = { roofHeight: () => 21, support: (x) => (x > 0 ? {} : null) }
assert.ok(step(roof) && pos.x > 0)
assert.ok(!step({ ...roof, support: () => null }))
assert.ok(!step({ ...roof, roofHeight: () => 4 }))
console.log('Door clearance across walls, posts, traffic, peers, sea and roofs passed')
