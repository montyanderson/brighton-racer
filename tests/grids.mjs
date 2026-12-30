import assert from 'node:assert/strict'
import { serialize } from 'node:v8'
import { Grids } from '../worker/grids.mjs'
import { races, seats, startBox } from '../worker/courses.mjs'
import { collection, networkBody } from '../worker/vehicles.mjs'

let max = 0
function test(c = 0, n = seats(races[c])) {
  const course = races[c]
  let now = 1827317123456
  const peers = new Map(),
    ws = []
  for (let k = 0; k < 5; k++) {
    const w = {
      serializeAttachment(p) {
        w.saved = structuredClone(p)
        max = Math.max(max, serialize(p).length)
      },
    }
    ws.push(w)
    const p = { id: '0123abc' + k, epoch: 981723, last: now, updated: now, far: now, vx: 16.877, vz: -9.178 }
    peers.set(w, p)
    w.serializeAttachment(p)
  }
  const send = (w, m) => (w.msg = JSON.parse(m))
  let grids = new Grids(peers, send)
  const data = (i) => peers.get(ws[i])
  const g = (i = 0) => data(i).grid
  function cmd(i, ...args) {
    grids.command(ws[i], data(i), ['race', ...args], now)
    return ws[i].msg
  }
  function move(i, x, z, car = course.boat || 12) {
    const p = data(i)
    p.pos = [x, 9.123, z, course.line[2], -0.007, 0.11, car, 1193211192]
    grids.move(ws[i], p, now)
    ws[i].serializeAttachment(p)
  }
  function wake() {
    for (const w of ws) peers.set(w, structuredClone(w.saved))
    grids = new Grids(peers, send)
  }
  const wait = (d) => (now += d)
  assert.equal(cmd(0, 'create', c)[0], 'grid')
  const code = g().code
  assert.deepEqual(cmd(3, 'list')[2], [[code, c, 1]])
  for (let i = 1; i < n; i++) assert.equal(cmd(i, 'join', code)[0], 'grid')
  assert.equal(cmd(0, 'start')[2], 'wait')
  for (let i = 0; i < n; i++) {
    const [x, z] = startBox(course, i)
    move(i, x, z)
  }
  assert.ok(g().rows.every((r) => r.ready))
  return { cmd, move, wake, g, code, course, wait, ws, grids }
}
// The monster truck is wider than a double-decker. Verify both dimensions
// at every grid and keep the original watercraft slots reserved.
for (const { slot } of Object.values(collection)) {
  const { move, g, course } = test(0)
  const [x, z] = startBox(course, 0)
  move(0, x, z, slot)
  assert.equal(g().rows[0].car, slot)
  assert.ok(g().rows[0].ready)
  for (const stage of races) if (!stage.boat) assert.ok(stage.grid > networkBody(slot).w)
  move(0, x, z, 41)
  assert.ok(!g().rows[0].ready)
}
let steps = 0
for (const [i, course] of races.entries()) {
  const { cmd, move, wake, g, code, wait, ws } = test(i)
  assert.equal(cmd(4, 'join', code)[2], 'full')
  assert.equal(cmd(1, 'start')[2], 'wait')
  cmd(0, 'start')
  assert.ok(g().go)
  assert.equal(cmd(4, 'join', code)[2], 'gone')
  assert.deepEqual(cmd(4, 'list')[2], [])
  wait(4200)
  for (let j = 0; j < seats(course); j++) {
    for (let k = j + 1; k < seats(course); k++) {
      const [x, z] = startBox(course, j),
        [X, Z] = startBox(course, k)
      const shape = networkBody(course.boat || -1)
      assert.ok(Math.hypot(x - X, z - Z) > 2 * (Math.floor(j / 2) === Math.floor(k / 2) ? shape.w : shape.l))
    }
  }
  // Sweep a real course at 28 m/s and ~9 updates a second. Interrupt it
  // twice with a simulated Durable Object eviction and restore.
  let [x, z] = startBox(course, 0)
  for (const [j, [X, Z]] of course.points.slice(1).entries()) {
    const m = Math.max(1, Math.ceil(Math.hypot(X - x, Z - z) / 3.08))
    for (let k = 1; k <= m; k++) {
      wait(110)
      move(0, x + ((X - x) * k) / m, z + ((Z - z) * k) / m)
      steps++
      if ((j === 1 || j === 4) && k === 1) wake()
    }
    x = X
    z = Z
    assert.ok(g().rows[0].index > j + 1, course.id + ' gate ' + (j + 1))
  }
  const r = g().rows[0]
  assert.ok(r.finish > 0)
  assert.equal(r.index, course.points.length)
  const end = r.finish
  assert.equal(ws[1].msg[2].rows[0].finish, end)
  cmd(0, 'leave')
  wake()
  assert.equal(g(1).rows[0].finish, end)
}
{
  const { cmd, g, wake, move, wait, code } = test(4, 3)
  cmd(0, 'leave')
  assert.equal(g(1).rows[0].slot, 1)
  assert.equal(cmd(3, 'join', code)[2].rows.at(-1).slot, 0)
  const [x, z] = startBox(races[4], 0)
  move(3, x, z)
  cmd(1, 'start')
  wake()
  move(2, 0, 0)
  assert.equal(g(2), undefined)
  assert.ok(g(3).rows[1].retired)
  wait(4200)
  move(1, x, z, 41)
  assert.equal(g(1), undefined)
  assert.equal(cmd(4, 'join', 'fake')[2], 'gone')
  assert.equal(cmd(4, 'create', -1)[2], 'unknown')
  assert.equal(cmd(4, 'create', 1.7)[2], 'unknown')
  assert.equal(cmd(4, 'sync', 555)[2], 555)
  assert.equal(cmd(4, 'create', 'map')[2], 'unknown')
}
{
  const { cmd, g, move, wait, course } = test()
  cmd(0, 'start')
  wait(4400)
  move(0, ...course.points.at(-1))
  assert.equal(g(), undefined)
  assert.equal(g(1).rows[0].finish, 0)
  assert.equal(g(1).rows[0].retired, true)
}
{
  const { cmd, g, wait } = test(0, 1)
  wait(605000)
  assert.deepEqual(cmd(2, 'list')[2], [])
  assert.equal(g(), undefined)
}
{
  const { cmd, g, wait, move, course, wake } = test()
  assert.equal(cmd(0, 'again')[2], 'wait')
  cmd(0, 'start')
  wait(4200)
  for (const [x, z] of course.points.slice(1)) {
    wait(1100)
    move(0, x, z)
    move(1, x, z)
  }
  const previous = g().code
  cmd(1, 'again')
  assert.notEqual(g(1).code, previous)
  assert.equal(g(0).code, previous)
  wake()
  cmd(0, 'again')
  assert.equal(g(0), g(1))
  assert.equal(g().rows[0].slot, 0)
  assert.ok(g().rows.every((r) => !r.ready && !r.finish && r.index === 1))
}
assert.ok(max < 1800)
console.log(
  races.length,
  'shared courses,',
  steps,
  'movement checks. Largest socket attachment',
  max,
  'bytes.',
)
