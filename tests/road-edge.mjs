import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { roadEdgeIndex } from '../src/roadEdge.js'
const read = (name) => JSON.parse(readFileSync(new URL('../src/' + name + '.json', import.meta.url)))
const grid = new Map()
const all = []
for (const name of ['brighton', 'districts', 'links']) {
  for (const [, width, path] of read(name).roads) {
    for (let k = 1; k < path.length; k++) {
      const [x, z] = path[k - 1],
        [X, Z] = path[k]
      const length = Math.hypot(X - x, Z - z) || 0.001
      const road = { x, z, length, c: (X - x) / length, s: (Z - z) / length, width }
      all.push(road)
      for (let i = Math.floor((Math.min(x, X) - 45) / 32); i <= Math.floor((Math.max(x, X) + 45) / 32); i++)
        for (
          let j = Math.floor((Math.min(z, Z) - 45) / 32);
          j <= Math.floor((Math.max(z, Z) + 45) / 32);
          j++
        ) {
          const key = i * 10000 + j
          if (!grid.has(key)) grid.set(key, [])
          grid.get(key).push(road)
        }
    }
  }
}
const local = (x, z) => grid.get(Math.floor(x / 32) * 10000 + Math.floor(z / 32)) || []
const index = roadEdgeIndex(local)
let full = 0,
  reduced = 0,
  points = 0
function check(x, z) {
  const set = local(x, z),
    short = index.nearby(x, z)
  full += set.length
  reduced += short.length
  points++
  let best = Infinity,
    section
  for (const r of set) {
    const u = Math.min(r.length, Math.max(0, (x - r.x) * r.c + (z - r.z) * r.s))
    const a = r.x + u * r.c,
      b = r.z + u * r.s
    const d = (a - x) ** 2 + (b - z) ** 2
    if (d < best) {
      best = d
      section = r
    }
  }
  if (section) assert.ok(short.includes(section))
  assert.equal(index.margin(x, z), Math.sqrt(best) - (section?.width || 0) * 0.5)
}
for (const [i, r] of all.entries()) {
  const { x, z, c, s, width = 0 } = r
  check(x, z)
  if (i % 4 === 0) {
    const u = x + r.length * c * 0.524,
      v = z + r.length * s * 0.524
    for (const edge of [width * 0.5 - 0.0001, width * 0.5, width * 0.5 + 0.01, -width * 0.5 - 1.749])
      check(u - s * edge, v + c * edge)
    const a = Math.floor(x / 8) * 8,
      b = Math.floor(z / 8) * 8
    check(a, b)
    check(a + 7.999999, b + 7.999999)
  }
}
for (const x of [-80, -64, -16, -8, -0.00001, 0, 7.99999, 8, 32])
  for (const z of [-0.1, 0, 160, 519, 12967]) check(x, z)
assert.ok(reduced < full * 0.54)
console.log(points, 'road margin checks,', reduced, 'of', full, 'segments evaluated')
