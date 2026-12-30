import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { models, boats } from '../worker/vehicles.mjs'
import { contactWalls } from '../src/contactWalls.js'

const shapes = [
  [0.83, [0]],
  [1.23, [-3.42, -1.71, 0, 1.71, 3.42]],
  ...[...Object.values(models), ...Object.values(boats)].map((s) => [
    s.halfWidth || 1,
    s.segments || [-1.28, 0, 1.28],
  ]),
]
for (const [r, axis] of shapes) {
  assert.deepEqual(
    axis,
    [...axis].sort((a, b) => a - b),
  )
  assert.ok(r + Math.max(...axis.map(Math.abs)) <= 5)
}
function edge([x, z], [X, Z]) {
  const length = Math.hypot(X - x, Z - z) || 0.001
  return { x, z, X, Z, length, c: (X - x) / length, s: (Z - z) / length }
}
function gap(w, x, z) {
  const t = Math.max(0, Math.min(w.length, (x - w.x) * w.c + (z - w.z) * w.s))
  return Math.hypot(x - w.x - w.c * t, z - w.z - w.s * t)
}

const areas = [
  [7, 581],
  [-296, 179],
  [-410, -234],
  [-80, 530],
  [690, 410],
  [260, -450],
  [-760, 362],
  [230, 650],
]
const tiles = areas.map(([x, z]) => ({ x: 32 * Math.floor(x / 32), z: 32 * Math.floor(z / 32), walls: [] }))
for (const [, , points] of JSON.parse(readFileSync('src/brighton.json', 'utf8')).buildings) {
  let start = points.at(-1)
  for (const end of points) {
    for (const t of tiles) {
      if (
        Math.max(start[0], end[0]) < t.x - 14 ||
        Math.min(start[0], end[0]) > t.x + 46 ||
        Math.max(start[1], end[1]) < t.z - 14 ||
        Math.min(start[1], end[1]) > t.z + 46
      )
        continue
      t.walls.push(edge(start, end))
    }
    start = end
  }
}

let scanned = 0,
  selected = 0,
  hits = 0
for (const t of tiles) {
  const { walls } = t
  const samples = []
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      for (const dx of [0, 4, 7.999999])
        for (const dz of [0, 4, 7.999999]) samples.push([t.x + 8 * i + dx, t.z + 8 * j + dz])
    }
  assert.equal(contactWalls(walls, t.x, t.z, 5.2), walls)
  // Reuse warm bins, then append a long diagonal, a zero-length edge and
  // a parallel wall right at the outer boundary. A replacement array
  // models the removal of a district on a phone.
  for (const [x, z] of samples) contactWalls(walls, x, z, 1)
  const near = edge([t.x - 5, t.z - 1], [t.x - 5, t.z + 40])
  walls.push(near, edge([t.x - 465, t.z - 444], [t.x + 465, t.z + 444]), edge([t.x, t.z], [t.x, t.z]))
  assert.ok(contactWalls(walls, t.x, t.z, 5).includes(near))
  assert.ok(!contactWalls(walls.slice(0, -3), t.x, t.z, 5).includes(near))
  for (const [x, z] of samples) {
    const candidates = contactWalls(walls, x, z, 5)
    const expected = walls.filter((w) => gap(w, x, z) <= 5)
    const actual = candidates.filter((w) => gap(w, x, z) <= 5)
    assert.deepEqual(actual, expected, 'Missing or reordered wall at ' + x + ',' + z)
    scanned += walls.length
    selected += candidates.length
    hits += expected.length
  }
}
assert.ok(scanned > 50000 && selected < scanned / 2)
console.log(
  shapes.length,
  'collision shapes,',
  scanned,
  'wall checks reduced to',
  selected,
  'with all',
  hits,
  'nearby edges in order',
)
