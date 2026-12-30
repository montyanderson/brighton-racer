import assert from 'node:assert/strict'
import {
  trolley,
  roll,
  span,
  finish,
  cable,
  cableY,
  approach,
  landing,
  deck,
  point,
  local,
  zipAt,
  zipGate,
  esplanadeHeight,
} from '../src/esplanadePlan.js'
function run(fps, bend, brake = false) {
  const me = trolley()
  while (!me.stopped) {
    const d = me.distance
    roll(me, 1 / fps, bend, 0, brake)
    assert(me.distance >= d && me.distance < span)
    assert(me.time < 170)
    assert.equal(me.distance >= finish, Boolean(me.finish))
  }
  assert.equal(me.speed, 0)
  assert(me.time > me.finish)
  return me.finish
}
const fastest = run(120, 1),
  normal = run(120, 0),
  rival = run(60, 0.58)
assert(fastest + 0.5 < rival && rival + 0.5 < normal)
for (const fps of [9, 15, 30, 48, 60, 90, 144]) {
  assert(Math.abs(run(fps, 1) - fastest) < 0.018)
  assert(Math.abs(run(fps, 0) - normal) < 0.018)
}
assert(run(30, 0, true) > normal + 20)
assert.deepEqual(cable(0, 0), [approach.x, approach.z])
assert.deepEqual(cable(1, 0), [landing.x, landing.z])
for (let i = 1; i <= 300; i++) assert(cableY(i / 300) < cableY((i - 1) / 300))
for (const [u, d] of [
  [-12, 0],
  [12, 19],
  [0, 8],
  [0, -3],
  [15, 6],
]) {
  const [x, z] = point(deck, u, d)
  const [a, b] = local(deck, x, z)
  assert(Math.hypot(u - a, d - b) < 1e-7)
  assert.equal(esplanadeHeight(x, z) != null, d >= 0 && u <= 13)
}
assert.equal(zipAt({ x: zipGate[2], z: zipGate[3] }), zipGate)
assert.equal(zipAt({ x: 75, z: 770 }), undefined)
console.log(
  'Brighton Zip',
  span.toFixed(2),
  'm, tucked',
  fastest.toFixed(2),
  's, rival',
  rival.toFixed(2),
  's, upright',
  normal.toFixed(2),
  's',
)
