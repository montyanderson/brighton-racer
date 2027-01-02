import assert from 'node:assert/strict'
import { drivetrain, suspension, damageModel } from '../src/dynamics.js'
import { roofField, roofHeight, clearOverhang } from '../src/roofDrive.js'
import { followSurface, resetChassis } from '../src/chassis.js'
import {
  stationRoofs,
  stationDeck,
  westArcade,
  sheds,
  elevation,
  section,
  aboveStation,
  vaultJump as j,
  isTakeoff,
} from '../src/trainShedPlan.js'
import { point, level } from '../src/stationPlan.js'
import { runUp, jumpHeight } from '../src/jumps.js'
import { aerobatics, rampAt, targets } from '../src/tricks.js'
import { stuntRamps } from '../src/roofRuns.js'
import { models } from '../worker/vehicles.mjs'
import raw from '../src/brighton.json' with { type: 'json' }
import routes from '../src/workRoutes.json' with { type: 'json' }

// A constant-width west wing once crossed the southbound lane. Check
// every metre of both service routes against all nine masonry bays.
const westEdge = westArcade.map((u, i) => point(...section(i, u)))
for (const name of ['sightseeing', 'station-medic']) {
  let clearance = Infinity
  for (const path of routes[name])
    for (let j = 1; j < path.length; j++) {
      const [x, z] = path[j - 1],
        [X, Z] = path[j]
      if (Math.max(x, X) < -505 || Math.min(x, X) > -405 || Math.max(z, Z) < -405 || Math.min(z, Z) > -285)
        continue
      const n = Math.ceil(Math.hypot(X - x, Z - z))
      if (!n) continue
      for (let step = 0; step <= n; step++) {
        const u = x + ((X - x) * step) / n,
          v = z + ((Z - z) * step) / n
        for (let i = 1; i < westEdge.length; i++) {
          const [a, b] = westEdge[i - 1]
          const dx = westEdge[i][0] - a,
            dz = westEdge[i][1] - b
          const t = Math.min(1, Math.max(0, ((u - a) * dx + (v - b) * dz) / (dx * dx + dz * dz)))
          clearance = Math.min(clearance, Math.hypot(u - a - t * dx, v - b - t * dz))
        }
      }
    }
  assert(clearance > 1.87 && Number.isFinite(clearance), name + ' Terminus Road clearance ' + clearance)
}

const field = roofField()
const tile = field.district(),
  deck = stationRoofs(tile)
const launch = raw.buildings.filter(([, , pts]) => isTakeoff(pts[0]))
assert.equal(launch.length, 1)
const take = tile.add(1, launch[0][2], 50.76125)
take.ramp = j
const index = stuntRamps.indexOf(j)
assert(index > 0 && targets[index] === 80)
const [x, z, angle] = runUp(j)
assert.equal(field.at(x, z), take)
assert.equal(rampAt({ x, z, angle, roof: take }, true), index)
assert.equal(rampAt({ x, z, angle }, true), -1)
assert.equal(rampAt(j), -1)
assert.equal(jumpHeight(j.x, j.z), 0)
assert.equal(field.support({ ...j, y: level, air: 0 }), null)
assert.equal(field.at(...point(7, -26), level + 0.05), null)
// Match each bay, including the seam down the centre and the east aisle.
// Check the middle of actual mesh triangles as well as the theoretical pitch.
let probes = 0,
  worst = 0
for (const [i, s] of sheds.entries()) {
  const id = stationDeck - (i === 2 ? 1 : 0)
  const centre = (s.left + s.right) * 0.5
  const edge = i === 2 ? 1.2 : 2.98,
    plate = i === 2 ? 1.89 : 4.18
  const seams = [
    s.left,
    s.left + edge,
    centre - plate,
    centre - 0.53,
    centre + 0.53,
    centre + plate,
    s.right - edge,
    s.right,
  ]
  for (let q = s.from; q < s.to; q++)
    for (let k = 0; k < 7; k++)
      for (let r = 0; r < 3; r++) {
        const v = q + r / 3
        const sample = (q, u) => [...point(...section(q, u)), elevation(s, u) + level]
        const a = sample(v, seams[k]),
          b = sample(v, seams[k + 1])
        const c = sample(v + 1 / 3, seams[k + 1]),
          d = sample(v + 1 / 3, seams[k])
        for (const t of [b, d]) {
          const [x, z, y] = a.map((value, i) => (value + c[i] + t[i]) / 3)
          const patch = field.at(x, z)
          assert.equal(patch?.id, id)
          assert(aboveStation(x, z) > y)
          const error = Math.abs(roofHeight(patch, x, z) - y)
          worst = Math.max(worst, error)
          probes++
        }
      }
}
assert(worst < 0.032, 'bad station contact ' + worst)
assert.equal(field.at(...point(-22, -4)).id, stationDeck - 3)
assert.equal(field.at(...point(-7, -4)).id, stationDeck - 2)
assert.equal(field.at(...point(-7, 8)).id, stationDeck - 6)
assert.equal(field.at(...point(-7, 16)), null)

let count = 0
function launchTest(boost, dt, phase, rain) {
  const p = { x, z, angle, vx: 0, vz: 0, steer: 0, yaw: 0, bag: 0, y: take.y, spec: models.gt }
  suspension(p)
  resetChassis(p)
  p.roof = take
  const wear = damageModel().wear
  let landed = false,
    stopped = false
  for (let i = 0; i < Math.ceil(9 / dt); i++) {
    const t = i === 0 ? dt * phase : dt
    if (!p.air) drivetrain(p, { boost, w: !landed, s: landed }, p.spec, wear, t, 0, false, false, rain)
    p.x += p.vx * t
    p.z += p.vz * t
    if (p.departed) clearOverhang(p, t)
    followSurface(
      p,
      false,
      () => level,
      t,
      (sec, m, imp, patch) => {
        assert.equal(patch, deck)
        assert.equal(m >= targets[index], boost)
        assert(sec > 2.2 && m >= 52)
        landed = true
      },
      field,
    )
    if (landed && Math.hypot(p.vx, p.vz) < 0.45) {
      stopped = true
      break
    }
  }
  assert(landed && stopped && p.roof === deck)
  assert(Math.abs(roofHeight(deck, p.x, p.z) - p.y) < 0.058)
  count++
}
for (const boost of [false, true])
  for (const rain of [false, true]) {
    for (const fps of [40, 50, 60, 72, 75, 80, 90, 100, 120, 144, 165])
      for (let ph = 1; ph <= 6; ph++) launchTest(boost, 1 / fps, ph / 6, rain)
  }
// Only the actual trainshed counts, not a clear jump onto the low porch.
for (const patch of [null, field.plot(stationDeck - 2), deck]) {
  const state = { time: 1, P: { ...j, spec: models.gt, departed: take, air: 0.1, vy: 8 } }
  const flight = aerobatics(state, () => level)
  flight.update(0.01)
  flight.land(90, patch)
  assert.equal(state.jumpBook[index].badges, patch === deck ? 3 : 0)
}
tile.release()
assert.equal(field.size, 0)
assert.equal(field.cells, 0)
console.log({ probes, worstMillimetres: Math.round(worst * 1000), launches: count })
