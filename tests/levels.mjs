import assert from 'node:assert/strict'
import {
  parkLocal,
  parkPoint,
  parkingHeight,
  parkingFloor,
  parkingCeiling,
  walkLink,
  climbPoints,
} from '../src/deckPlan.js'
import levels from '../src/elevated.json' with { type: 'json' }
const near = (a, b, t = 0.001) => assert.ok(Math.abs(a - b) < t, JSON.stringify({ a, b, t }))
for (const u of [8, 17, 34, 98, 193, 232]) {
  for (const v of [7, 16, 30, 42]) {
    const [x, z] = parkPoint(u, v)
    const [a, b] = parkLocal(x, z)
    near(u, a)
    near(v, b)
  }
}
for (let n = 1; n <= 9; n++) {
  const h = parkingHeight(n)
  const [x, z] = parkPoint(88, n % 2 ? 10 : 37)
  near(parkingFloor(x, z, h), h)
  const cover = parkingCeiling(x, z, h)
  if (n > 7) assert.equal(cover, undefined)
  else near(cover, h + 2.8)
}
let distance = 0
function follow(route) {
  let [x, z, y] = route[0]
  for (const [X, Z, Y] of route.slice(1)) {
    const d = Math.hypot(x - X, z - Z)
    const steps = Math.ceil(d / 0.1)
    for (let i = 1; i <= steps; i++) {
      const p = x + ((X - x) * i) / steps,
        q = z + ((Z - z) * i) / steps
      const floor = parkingFloor(p, q, y)
      near(floor, y, 0.041)
      const roof = parkingCeiling(p, q, floor)
      if (roof != null)
        assert.ok(roof - floor > 2.71, JSON.stringify({ floor, roof, p, q, l: parkLocal(p, q) }))
      y = floor
    }
    near(y, Y, 0.066)
    distance += d
    x = X
    z = Z
  }
}
const climb = climbPoints()
assert.equal(climb.length, 60)
const steps = [...walkLink.slice(0, -1), [284.3, 48.3], [284.3, 29]].map(([u, v]) => [
  ...parkPoint(u, v),
  v === 29 ? -7.42 : parkingHeight(6) - Math.max(0, (u - 242) / 44) * 0.41,
])
for (const r of [climb, steps]) {
  follow(r)
  follow([...r].reverse())
}
assert.ok(levels.decks.length >= 31)
assert.ok(levels.tunnels.length >= 5)
for (const [id, , w, , pts] of levels.decks) {
  assert.ok(w > 4.7 && pts.length >= 2)
  for (let i = 1; i < pts.length; i++) {
    const [x, z, y] = pts[i - 1],
      [X, Z, Y] = pts[i]
    const grade = Math.abs(y - Y) / Math.hypot(x - X, z - Z)
    assert.ok(grade < 0.38, id + ' grade ' + grade)
  }
}
console.log(
  'Nine levels, roof clearance, both sides of every ramp and the footbridge passed over',
  Math.round(distance),
  'm',
)
