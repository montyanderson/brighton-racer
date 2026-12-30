import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  valleyPlace,
  churchPlot,
  churchWalls,
  squareWalls,
  onSite,
  squareHeight,
  roofs,
  portal,
  towerHalf,
  towerLength,
} from '../src/valley/plan.js'
const city = JSON.parse(readFileSync(new URL('../src/brighton.json', import.meta.url)))
const hits = city.buildings.filter(([, , pts]) => churchPlot(pts[0]))
assert.equal(hits.length, 1)
const pts = hits[0][2],
  walls = []
const register = (a, b, h) => {
  assert([...a, ...b, h].every(Number.isFinite))
  assert(Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.04)
  walls.push([a, b, h])
}
churchWalls(pts, register)
assert.equal(walls.length, pts.length + 12)
const clearance = (x, z) => {
  const [X, Z] = onSite(x, z)
  let d = Infinity
  for (const [[a, b], [u, v]] of walls) {
    const dx = u - a,
      dz = v - b
    const t = Math.min(1, Math.max(0, ((X - a) * dx + (Z - b) * dz) / (dx * dx + dz * dz)))
    d = Math.min(d, Math.hypot(a + dx * t - X, b + dz * t - Z))
  }
  return d
}
for (const side of [-1, 0, 1]) {
  const local = (d) => (side ? [side * (towerHalf - d), -towerLength / 2] : [0, -d])
  assert(clearance(...local(0)) > 1.4, 'The entrance has a recess')
  assert(clearance(...local(portal.depth)) < 0.01, 'The door stops the player')
  assert(squareHeight(...onSite(...local(0.45))) > 0.1)
}
squareWalls(register)
for (let d = 8; d < 50; d++) {
  assert(clearance(0, d) > 5, 'Keep the centre of the square open')
  assert.equal(squareHeight(...onSite(0, d)), 0.159)
}
assert.equal(valleyPlace(35.91, -164), 'St Peter’s Square')
assert.equal(valleyPlace(37, -205), 'St Peter’s Church')
assert.equal(valleyPlace(67, -232), undefined)
assert.equal(squareHeight(33, -141), 0)
assert.equal(squareHeight(33, -290), 0)
assert(roofs.hall < roofs.aisle && roofs.nave < roofs.chancel && roofs.parapet < roofs.finial)
console.log('St Peter’s survey, three porches and the open square passed')
