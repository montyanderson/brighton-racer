import assert from 'node:assert/strict'
import { holes, ballFor, aimAtCup, putt, roll, radius, coursePar } from '../src/putting.js'
assert.equal(holes.length, 12)
assert.ok(coursePar >= 30)
function legal(b) {
  let edges = 0
  for (const { x, z, dx, dz, len } of b.hole.sides) {
    if (b.z >= z !== b.z >= z + dz * len && x + (dx * (b.z - z)) / dz > b.x) edges++
  }
  assert.equal(edges % 2, 1, 'Outside hole ' + (b.hole.i + 1))
  for (const q of b.hole.props) assert.ok(Math.hypot(q.x - b.x, q.z - b.z) > radius + q.r - 0.018)
}
let hits = 0,
  shots = 0
for (const hole of holes) {
  const tee = ballFor(hole)
  let nearest = Infinity
  for (let i = 0; i < 123; i++) {
    const b = { ...tee }
    const angle = aimAtCup(b) + ((i % 41) - 20) * 0.038
    const power = 0.54 + 0.145 * Math.floor(i / 41)
    putt(b, angle, power)
    const single = { ...b }
    while (b.rolling) {
      roll(b, [1 / 100, 1 / 28, 1 / 57, 1 / 30][b.tick % 4])
      legal(b)
    }
    hits += b.hits
    shots++
    roll(single, 10)
    for (const key of ['x', 'z', 'sunk', 'hits', 'tick']) assert.equal(b[key], single[key])
    const gap = Math.hypot(b.x - hole.cup[0], b.z - hole.cup[1])
    nearest = Math.min(nearest, gap)
  }
  assert.ok(nearest < 1.13, hole.name + ' unreachable ' + nearest)
  const tap = { ...tee, x: hole.cup[0], z: hole.cup[1] - 0.36 }
  putt(tap, 0, 0.146)
  roll(tap, 9.1)
  assert.ok(tap.sunk)
}
console.log(
  shots,
  'putts over',
  holes.length,
  'holes,',
  hits,
  'rail and obstacle rebounds at fixed and uneven frame rates',
)
