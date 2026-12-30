import assert from 'node:assert/strict'
import raw from '../src/terrain.json' with { type: 'json' }
import { terrainDetail, refinedHeight, triHeight, footing } from '../src/terrainDetail.js'
import { trimCoast, cliffHeight, rows, start, step } from '../src/cliffPlan.js'
import {
  eastAxis,
  roadLevel,
  crestWidth,
  courtBanks,
  school,
  campusFloor,
  entranceSteps,
  coordinates,
  flint,
} from '../src/marinePlan.js'
import { gapFloor, gapPath, railPath, mill, atHatch } from '../src/gapPlan.js'
import { point } from '../src/esplanadePlan.js'
const { xs, zs, values: h } = raw
trimCoast(xs, zs, h)
const patches = terrainDetail(xs, zs, h)
function interval(a, t) {
  let l = 0,
    r = a.length - 1
  while (r > l + 1) {
    const m = (l + r) >> 1
    if (t < a[m]) r = m
    else l = m
  }
  return l
}
function relief(x, z) {
  const i = interval(xs, x),
    j = interval(zs, z),
    k = i + j * xs.length,
    u = (x - xs[i]) / (xs[i + 1] - xs[i]),
    v = (z - zs[j]) / (zs[j + 1] - zs[j]),
    p = patches.get(k)
  return p ? refinedHeight(p, u, v) : triHeight(h, xs.length, k, u, v)
}
const close = (a, b, t = 0.0001) => assert(Math.abs(a - b) < t, a + ' != ' + b)
let worst = 0,
  roll = 0
for (let x = 3110; x <= 6952; x++) {
  close(relief(x, eastAxis(x)), roadLevel(x), 0.033)
  const slope = (eastAxis(x + 1) - eastAxis(x - 1)) / 2
  for (const d of [-5, -3, 0, 3, 5]) {
    const z = eastAxis(x) + d
    assert.equal(cliffHeight(x, z, relief), undefined, 'no clifftop overlay on the road')
    const cross = Math.abs(relief(x - slope, z + 1) - relief(x + slope, z - 1)) / (2 * Math.hypot(1, slope))
    roll = Math.max(roll, cross)
    const bump = Math.abs(
      relief(x - 0.9, z - 0.9 * slope) + relief(x + 0.9, z + 0.9 * slope) - 2 * relief(x, z),
    )
    worst = Math.max(worst, bump)
  }
}
assert(roll < 0.016)
assert(worst < 0.03)
for (const [i, [z, , d]] of rows.entries()) assert(crestWidth(start + step * i, z) > d + 4.75)
for (const pts of flint) for (const [x, z] of pts) assert(eastAxis(x) - z > 9.2)
assert.equal(
  courtBanks.reduce((n, f) => n + (f.courts?.length || 0), 0),
  12,
)
for (const f of courtBanks) {
  for (let u = 3 - f.w / 2; u < f.w / 2 - 3; u += 0.81)
    for (let v = 3 - f.d / 2; v < f.d / 2 - 3; v += 0.78) {
      const [x, z] = point(f, u, v)
      close(relief(x, z), f.y + f.dx * u + f.dz * v, 0.012)
      close(campusFloor(x, z, relief), relief(x, z) + 0.123)
    }
  for (const p of f.courts || []) {
    const [u, v] = coordinates(f, ...p)
    assert(Math.abs(u) + 5.452 < f.w / 2 && Math.abs(v) + 11.74 < f.d / 2)
  }
}
for (const t of entranceSteps) {
  const [x, z] = point(school, 1.31, t.z)
  close(campusFloor(x, z, relief), t.top, 0.051)
}
close(relief(mill.x, mill.z), 38.57, 0.015)
assert(atHatch({ x: 4519.25, z: 2210.21, y: -3.46 }))
assert(!atHatch({ x: 4519.25, z: 2210.21, y: 10.2 }))
let steps = 0
for (const [i, f] of gapPath.entries()) {
  const end = railPath[i + 1]
  close(f.height(f.length), end.y)
  let prior = f.y
  for (let u = 0; u < f.length; u += 0.041) {
    const x = f.x + f.c * u,
      z = f.z + f.s * u
    if (z > 2224.75) continue
    const h = gapFloor(x, z, prior)
    assert(Number.isFinite(h), 'continuous stair support')
    if (prior - h > 0.16) steps++
    assert(Math.abs(h - prior) < 0.201, 'one step at a time')
    prior = h
  }
}
assert.equal(steps, 92)
assert.equal(
  footing(0, 0, 20, 0, 0, () => 0),
  4,
)
assert(footing(0, 0, 20, 0, 2, (x) => (x === 8 ? -6 : 1)) > 8)
console.log(
  'Marine Drive at 19,215 contacts, maximum cross slope',
  roll.toFixed(4),
  'maximum bump',
  worst.toFixed(4),
  'm, 14 pitches and the clock steps passed',
)
