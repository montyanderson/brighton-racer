import assert from 'node:assert/strict'
import raw from '../src/brighton.json' with { type: 'json' }
import extra from '../src/districts.json' with { type: 'json' }
import { models } from '../worker/vehicles.mjs'
import { followSurface, resetChassis } from '../src/chassis.js'
import { roofField, clearOverhang } from '../src/roofDrive.js'
import { landings, landingAt } from '../src/roofRuns.js'
import { readBadges, recordResult } from '../src/tricks.js'

// Recorded in-game roof levels. The browser tests separately check the
// actual mounted districts, including mobile visibility and eviction.
const levels = {
  basin: [4.86, 8.64],
  lewes: [23.6, 37.75, 34.69],
  freshfield: [42.1, 38],
}
const speeds = { basin: [45.83, 55.48], lewes: [43.83, 52.29], freshfield: [42.6, 52.5] }
const field = roofField(),
  tile = field.district()
let count = 0
const routes = []
const hit = new Map()
for (const [id, [, , pts]] of raw.buildings.concat(extra.buildings).entries()) {
  const row = landingAt(pts[0])
  if (!row) continue
  const { j, start, end, plant, ramp } = row
  const series = j.roof
  const roof = tile.add(id, pts, levels[series]?.[row.finish ? (pts[0][0] === 988.9 ? 2 : 1) : 0] ?? 0)
  assert(!hit.has(row), 'ambiguous anchor')
  hit.set(row, roof)
  const inside = (u, v) => {
    const support = field.at(j.x + j.c * u + j.s * v, j.z + j.s * u - j.c * v)
    assert.equal(support, roof, series + ' · off the roof at ' + [u, v])
  }
  for (const side of [-1, 1]) {
    for (let v = start; v <= end; v += 0.25) inside(3.3 * side, v)
    for (const [u, v] of plant) for (const t of [-1, 1]) inside(u + 1.061 * side, v + 1.87 * t)
  }
  if (ramp) {
    for (let v = ramp.distance - 10; v <= ramp.distance + 10; v += 0.25)
      for (const k of [-2.5, 2.5]) inside(k, v)
    roof.ramp = ramp
    routes.push({ j, roof, ramp })
  }
  if (row.finish) roof.finish = series
}
assert.equal(hit.size, landings.size)
assert.equal(routes.length, 3)
for (const { j, roof, ramp } of routes) {
  for (const speed of speeds[j.roof]) {
    const results = []
    for (const hz of [77, 80, 90, 100, 110, 120, 144, 165, 200, 240]) {
      for (let phase = 0; phase < 8; phase++) {
        const dt = 1 / hz,
          distance = 14 + (phase * speed * dt) / 8
        const car = {
          spec: models.gt,
          angle: j.angle,
          x: ramp.x - j.s * distance,
          z: ramp.z + j.c * distance,
          y: roof.y,
          vx: j.s * speed,
          vz: -j.c * speed,
        }
        resetChassis(car)
        car.roof = roof
        car.ground = roof.y
        let touched = false
        for (let k = 0; k < 5 * hz && !touched; k++) {
          car.x += car.vx * dt
          car.z += car.vz * dt
          if (car.departed) clearOverhang(car, dt)
          followSurface(
            car,
            false,
            () => -1,
            dt,
            () => {
              touched = true
            },
            field,
          )
        }
        results.push({
          link: car.roof?.finish === j.roof,
          y: car.y,
          at: (car.x - j.x) * j.s - (car.z - j.z) * j.c,
          hz,
          phase,
        })
      }
    }
    const misses = results.filter((t) => !t.link)
    assert.deepEqual(misses, [], j.name + ' at ' + speed + ' m/s')
    count += results.length
  }
}
tile.release()
assert.equal(field.size, 0)

// An old save predates the extra gap record. The street jump keeps its
// original score and badge mask even when the bonus distance improves.
const key = 'brighton.ramps.v1'
const cache = new Map([[key, JSON.stringify({ 'Lewes Road': { best: 74, score: 1500, badges: 5 } })]])
globalThis.window = { localStorage: { getItem: (k) => cache.get(k), setItem: (k, v) => cache.set(k, v) } }
try {
  const transfer = routes.find((r) => r.j.roof === 'lewes').ramp.index
  const row = () => readBadges()[transfer]
  const result = { index: -1, transfer, score: 3809, metres: 131, clean: true, linked: true }
  assert.equal(row().gap, 0)
  recordResult(readBadges(), result)
  assert(result.record)
  for (const patch of [{ metres: 15 }, { linked: false }, { clean: false }]) {
    const run = { ...result, record: false, metres: 205, ...patch }
    recordResult(readBadges(), run)
    assert(!run.record)
  }
  assert.deepEqual(row(), { best: 74, score: 1500, badges: 5, gap: 131 })
} finally {
  delete globalThis.window
}
console.log(count, 'passes across three roof pairs, alternative landing, ramp bounds and saved gaps passed')
