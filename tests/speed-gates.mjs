import assert from 'node:assert/strict'
import { breakaway } from '../src/breakaway.js'
import {
  beamPost,
  timingBoard,
  gates,
  beamGap,
  speedClock,
  gateMedal,
  speedResult,
  speedRecord,
} from '../src/speedPlan.js'

assert.equal(gates.length, 13)
assert.equal(new Set(gates.map((g) => g.id)).size, gates.length)
const at = (g, d, v = 0) => ({ x: g.x + d * g.s + v * g.c, z: g.z - d * g.c + v * g.s })
let passes = 0
// A physical clock, independent of the speedometer, gear, model and boost.
// Include beam crossings between simulation ticks and mixed frame lengths.
for (const g of gates) {
  assert.equal(g.start[0], g.id)
  assert.ok(g.width > 5 && g.run > 60 && g.run + beamGap / 2 < 196)
  assert.ok(Math.abs(Math.hypot(g.x - g.start[2], g.z - g.start[3]) - g.run) < 1e-5)
  assert.ok(gates.every((o) => o === g || Math.hypot(g.x - o.x, g.z - o.z) > 460))
  for (const direction of [-1, 1])
    for (const hz of [30, 60, 90, 120, 144, 165, 0]) {
      for (const mph of [11, 45.3, 88.4, 103.8, 188.1, 210, g.goal]) {
        const clock = speedClock()
        const read = []
        let d = -11.57
        for (let i = 0; d < 11; i++) {
          const dt = hz ? 1 / hz : i % 2 ? 1 / 73 : 1 / 32
          d += dt * mph * 0.44704
          const val = clock.tick(g, at(g, d * direction, g.width * 0.35), dt, 0)
          if (val) read.push(val)
        }
        assert.deepEqual(read, [mph], g.id + ' at ' + hz)
        passes++
      }
    }
}

const gate = gates[0]
for (const issue of ['teleport', 'walk', 'pause', 'off road', 'reverse', 'reset', 'NaN', 'too slow']) {
  const clock = speedClock()
  const dt = issue === 'too slow' ? 0.1 : 0.04
  for (let d = -9; d <= 10; d += issue === 'too slow' ? 0.25 : 1) {
    if (d === 0 && issue === 'reset') clock.clear()
    const problem = d === 0
    const val = clock.tick(
      problem && issue === 'walk' ? null : gate,
      at(
        gate,
        problem && issue === 'teleport'
          ? 10
          : problem && issue === 'reverse'
            ? -2
            : problem && issue === 'NaN'
              ? NaN
              : d,
        problem && issue === 'off road' ? gate.width : 0,
      ),
      problem && issue === 'pause' ? 1 : dt,
      0,
    )
    assert.equal(val, 0, issue)
  }
}
const moved = speedClock()
for (let d = -8; d < 9; d++) assert.equal(moved.tick(gate, at(gate, d), 1 / 60, Number(d > 0)), 0)
assert.equal(gateMedal(34, 100), '')
assert.equal(gateMedal(63, 100), 'Bronze')
assert.equal(gateMedal(84, 100), 'Silver')
assert.equal(gateMedal(100, 100), 'Gold')

const book = new Map()
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem(k) {
      return book.get(k) ?? 'invalid'
    },
    setItem(k, v) {
      book.set(k, v)
    },
  },
})
assert.equal(speedRecord(gate), 0)
for (const v of [NaN, -11, 246, Infinity, '123']) assert.equal(speedResult(gate, 'gt', v), null)
assert.equal(book.size, 0)
const score = speedResult(gate, 'gt', 125.2)
assert.deepEqual(score, {
  mph: 125.2,
  medal: 'Gold',
  best: 125.2,
  carBest: 125.2,
  newBest: true,
  newCarBest: true,
})
const slower = speedResult(gate, 'bus', 46.5)
assert.equal(slower.newCarBest, true)
assert.equal(slower.newBest, false)
assert.equal(speedResult(gate, 'gt', 125.2).newBest, false)
assert.equal(speedRecord(gate, 'bus'), 46.5)
assert.equal(speedRecord(gate), 125.2)
assert.equal(speedRecord(gates[1]), 0)
assert.equal(book.size, 3)
Object.defineProperty(globalThis, 'localStorage', {
  get() {
    throw Error('private browsing')
  },
})
speedResult(gates[3], 'gt', 87.6)
assert.equal(speedRecord(gates[3]), 87.6)
console.log(passes + ' speed readings from 13 two-way gates, interrupted passes and personal bests verified')

function topple(shape, hz) {
  const h = (x, z) => 0.027 * x - 0.021 * z
  const sim = breakaway([[0, 0, shape]], h, () => {})
  const [p] = sim.posts
  const car = { x: 0.433, y: 0, z: 2.35, vx: 0, vz: -23, yaw: 0, angle: 0 }
  let kick = 0
  sim.strike(car, { w: 1, l: 2.3, h: 1.42, mass: 1 }, (_, v, k) => {
    kick = k
  })
  assert.ok(p.free && kick > 0)
  for (let i = 0; i < hz * 4; i++) sim.tick(1 / hz, car)
  const { lower: a, upper: b } = p
  assert.ok(a.y >= h(a.x, a.z) + shape.base - 0.01)
  assert.ok(b.y >= h(b.x, b.z) + shape.head - 0.01)
  assert.ok(Math.abs(a.y - b.y) < 0.8)
  assert.ok(Math.abs(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) - shape.length) < 0.01)
  const travel = Math.hypot(a.x, a.z)
  sim.reset()
  assert.equal(p.free, false)
  assert.equal(p.lower.z, 0)
  assert.equal(p.upper.y, shape.length + shape.anchor)
  return { travel, kick }
}
for (const shape of [beamPost, timingBoard]) {
  const a = topple(shape, 30)
  for (const hz of [60, 90, 120, 144]) {
    const b = topple(shape, hz)
    assert.ok(Math.abs(a.travel - b.travel) < 1e-6)
  }
}
assert.ok(topple(timingBoard, 120).kick > topple(beamPost, 120).kick)
console.log('Board and receiver mass, contact, fall, frame pacing and reset verified')
