import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { kerbIndex, bays, kerbPoint } from '../src/kerbPlan.js'
import { throughLane } from '../src/trafficPlan.js'
import { driveProfile } from '../src/drives.js'
import { trafficInfo } from '../worker/vehicles.mjs'

const roads = ['brighton', 'districts', 'links'].flatMap(
  (file) => JSON.parse(readFileSync(new URL('../src/' + file + '.json', import.meta.url))).roads,
)
const kerbs = kerbIndex(roads)
const metres = new Float64Array(17),
  colours = new Set(),
  streets = new Set(),
  models = new Set()
let places = 0,
  accessible = 0,
  runs = 0
const main = new Set()
kerbs.each((i, j, p) => {
  const f = kerbs.frame(i, j, p)
  assert.ok(kerbs.has(i))
  assert.ok(Number.isFinite(f.x + f.z + f.c + f.s + f.len + f.edge))
  assert.ok(f.kind > 0 && f.kind < 17 && f.len > 0 && f.edge > 0)
  assert.ok(Math.abs(Math.hypot(f.c, f.s) - 1) < 1e-6)
  const [x, z] = kerbPoint(f, 0, 0)
  const [a, b] = kerbPoint(f, 1, 0)
  assert.ok(Math.abs(Math.hypot(x - f.x, z - f.z) - f.edge) < 1e-6)
  assert.ok((a - x) * (f.z - z) - (b - z) * (f.x - x) > 0, 'The centre must be on the right')
  if (roads[i][0] === "St James's Street") main.add(f.kind)
  metres[f.kind] += f.len
  runs++
  bays(f, p, (q) => {
    places++
    assert.ok([6, 7, 9, 12, 13].includes(f.kind))
    assert.ok(Number.isFinite(q.x + q.z + q.dx + q.dz + q.model))
    const car = trafficInfo(q.model)
    assert.ok(car.spec)
    if (f.kind === 9) assert.equal(car.type, 'rank')
    if (f.kind === 13) assert.equal(driveProfile(car.spec).electric, true, car.type)
    if ([-2, 0, 2].some((d) => throughLane(q.x + d * q.dx, q.z + d * q.dz, 3.16))) return
    accessible++
    models.add(car.type)
    if (q.tint) colours.add(q.tint)
    streets.add(roads[i][0])
  })
})
assert.ok(runs > 40000)
for (const k of [1, 6, 8, 10]) assert.ok(main.has(k))
assert.ok(Math.min(...metres.slice(1)) > 100)
assert.ok(colours.size > 12 && models.size > 20)
assert.ok(accessible > 12000 && streets.size > 850)
console.log(
  runs,
  'markings over',
  Math.round(metres.reduce((a, b) => a + b) / 1000),
  'km,',
  places,
  'candidate spaces,',
  accessible,
  'off the traffic and job routes on',
  streets.size,
  'streets',
)
