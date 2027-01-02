import { parkPoint, angle } from './deckPlan.js'
// Metres in the street grid. Both faces launch, so a missed jump can be
// retried from the other direction. Use the same locations in every room.
export const jumps = [
  ['Marine Drive', 3770.25, 1840.2, 1.9902, 2.72],
  ['Marine Parade', 1707.8, 1223.4, 1.9116, 2.1],
  ['Kingsway', -1780.25, 316.3, 1.7945, 2.2],
  ['Grand Parade', 39.25, 7.5, -2.7793, 1.92],
  ['Old Shoreham Road', -744.7, -780.35, -1.4212, 2.35],
  ['Portland Road', -3078.5, -710.15, 1.7382, 1.87],
  ['Dyke Road', -1524.8, -1583.45, 2.5445, 2.34],
  ['Bear Road', 1577.45, -1180.05, -1.4041, 2.2],
  ['Upper Lewes Road', 391.15, -927.7, 0.9132, 1.98],
  ['Nevill Road', -2960.8, -1854.85, -2.8635, 2.2],
  ['Hangleton Link Road', -5272.8, -2747.85, 2.9453, 2.5],
  ['Ditchling Road', 990.75, -6044.6, -0.0882, 2.75],
  ['Falmer Road', 4252.5, -891.2, 3.0988, 2.06],
  ['South Coast Road', 8069.45, 3415, 2.0077, 2.52],
  ['Albion Street', -7132.05, -577.9, 1.4159, 2.2],
  ['Surrenden Road', -109.15, -3032.5, 1.6859, 2.08],
  ['New Church Road', -4177.9, -556.1, -1.3445, 2.1],
  ['Devil’s Dyke Road', -3200.5, -3920.6, -0.8218, 2.5],
  ['West Breakwater', ...parkPoint(73.48, 257.5), Math.PI + angle, 2.82],
  [
    'Palace Pier',
    -68 - 236.4 * Math.sin(0.092) + 3.025 * Math.cos(0.092),
    787.5 + 236.4 * Math.cos(0.092) + 3.025 * Math.sin(0.092),
    Math.PI + 0.092,
    1.74,
  ],
  // These run-ups face long roofs. The opposite direction remains open.
  ['Stroudley Road', -434.03, -682.564, 2.70098, 3.23, 'roofs'],
  ['Lewes Road', 883.359, -1333.8, 0.36373, 3.88, 'lewes'],
  ['Fonthill Road', -2634.765, -1014.703, -1.45355, 4.062, 'fonthill', 38],
  ['Freshfield Road', 790.71, 424.597, 0.66684, 2.55, 'freshfield'],
  ['Basin Road South', -5395.103, -143.121, -1.26303, 4.48, 'basin', 58],
].map(([name, x, z, angle, height, roof, runup = 47]) => ({
  name,
  roof,
  runup,
  x,
  z,
  angle,
  height,
  s: Math.sin(angle),
  c: Math.cos(angle),
}))
export const pierRamp = jumps.find((j) => j.name === 'Palace Pier')
// Reserve the approach and some braking distance for a chosen jump or
// speed run. An oncoming driver can cover 60 m during a five-second run.
export const runway = 232
export function inRun(launch, point, extra = 0) {
  if (!launch) return false
  const x = point.x - launch.x,
    z = point.z - launch.z
  const along = x * launch.s - z * launch.c
  return (
    along > -12 - extra &&
    along < (launch.end ?? runway) + extra &&
    Math.abs(x * launch.c + z * launch.s) < 5.6 + extra
  )
}
export const run = 10
export const width = 2.5
export function profile(j, u, v) {
  if (Math.abs(u) >= width || Math.abs(v) >= run) return 0
  const f = 1 - Math.abs(v) / run
  return j.height * f * (0.61 + 0.39 * f) * Math.min(1, (width - Math.abs(u)) / 0.85)
}
const cells = new Map()
const key = (x, z) => Math.floor(x / 32) * 1000 + Math.floor(z / 32)
for (const j of jumps)
  for (const dx of [-12, 12]) for (const dz of [-12, 12]) cells.set(key(j.x + dx, j.z + dz), j)
export function jumpHeight(x, z) {
  const j = cells.get(key(x, z))
  if (!j) return 0
  x -= j.x
  z -= j.z
  return profile(j, x * j.c + z * j.s, x * j.s - z * j.c)
}
export function runUp(j, d = j.runup) {
  return [j.x - j.s * d, j.z + j.c * d, j.angle]
}
