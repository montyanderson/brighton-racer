import { workshops, atBay, repair } from './workshopPlan.js'

// Keep the approach on the public road, then use the very same origin
// and direction as the visible workshop. Each route ends behind the sill.
const runs = [
  [
    'last-legs',
    'Last Legs',
    'duke',
    'Ditchling Road',
    -0.48,
    [
      [65.21, -418.6],
      [69.5, -449.7],
      [83.5, -527],
      [82.7, -536.9],
      [85.4, -568.7],
      [90.6, -604.1],
      [92.1, -637.5],
      [89.9, -662.8],
      [91.1, -692],
      [97.9, -739.4],
      [108.3, -822.7],
      [117, -897],
      [130.7, -1057.7],
      [138, -1147.4],
      [139.5, -1187.9],
      [137.7, -1273.5],
      [137.3, -1305.3],
      [138.2, -1311.9],
      [141.41, -1314.19],
    ],
  ],
  [
    'running-hot',
    'Running Hot',
    'gt',
    'Elm Grove & May Road',
    0.51,
    [
      [482, -640.33],
      [559.3, -630.2],
      [693.1, -610.4],
      [778.3, -598.7],
      [853.4, -588.6],
      [938.3, -580.4],
      [983.9, -577.8],
      [1024.1, -576.9],
      [1156.2, -580.8],
      [1179.8, -581.7],
      [1252.1, -585.4],
      [1319.7, -588.3],
      [1326.8, -590.2],
      [1329, -593.6],
      [1329.7, -602.7],
      [1334, -609.3],
      [1419.9, -666.6],
      [1426.8, -656.9],
      [1430.3, -654.6],
      [1434, -654.2],
      [1444.3, -656.7],
      [1463, -663.7],
      [1506.2, -672.8],
      [1532.3, -673.7],
      [1572.7, -681.1],
      [1628.1, -692.43],
      [1635.4, -694.25],
      [1638.9, -696.29],
    ],
  ],
  [
    'one-headlight',
    'One Headlight',
    'sakura',
    'Portland Road & Station Road',
    -0.56,
    [
      [-4027.5, -889.2],
      [-4179.6, -918.7],
      [-4256.3, -931.5],
      [-4384.1, -950.8],
      [-4427.4, -956.3],
      [-4508.9, -968.2],
      [-4545.9, -974],
      [-4621.1, -984],
      [-4704.8, -996.9],
      [-4808.6, -1010.7],
      [-4890.7, -1022.5],
      [-4907.3, -1022.6],
      [-4938.7, -1017],
      [-4953.1, -1015.2],
      [-4963.4, -1014.6],
      [-4967.2, -1011.9],
      [-4986.4, -957.9],
      [-5030.7, -835.7],
      [-5058.5, -764.9],
      [-5081.7, -688.6],
      [-5103.3, -613.2],
      [-5112.7, -582.4],
      [-5115.6, -572.7],
      [-5118.85, -565.11],
      [-5122.34, -562.96],
    ],
  ],
]
export const garageRuns = runs.map(([id, name, vehicle, street, corner, via], i) => {
  const site = workshops[i]
  const path = [...via, ...[4.94, 0, -4.65].map((v) => site.bay.toWorld(0, v))].map(([x, z]) => ({ x, z }))
  const length = Math.round(
    path.reduce((sum, q, k) => (k ? sum + Math.hypot(q.x - path[k - 1].x, q.z - path[k - 1].z) : 0), 0),
  )
  const start = [path[0].x, path[0].z, Math.atan2(path[1].x - path[0].x, path[0].z - path[1].z)]
  const leg = { ...path.at(-1), path, angle: site.a, title: site.name, metres: length }
  return {
    id,
    name,
    vehicle,
    site,
    clearance: { points: path.map((q) => [q.x, q.z]) },
    corner,
    start,
    info: street + ' · ' + site.name,
    legs: [leg],
    length,
    radius: 1.61,
    target: Math.round(length / (i === 1 ? 14 : 16) + 11),
    dwell: 1.76,
  }
})

export function beginRescue(run, p, rig) {
  const { route } = run
  const { spec } = rig
  rig.deform(0, 0, 0)
  rig.deform(route.corner * (spec.halfWidth ?? 1), -(spec.halfLength ?? 2.24), 23.75)
  run.damage = p.damage = rig.wear.total
  run.overheat = 0
  run.estimate = value(run, 0)
}

function value(run, damage) {
  const target = run.route.target
  const brisk = Math.max(0, Math.min(1, (target * 1.65 - run.elapsed) / (0.69 * target)))
  const smooth = Math.max(0, 1 - damage * 0.0625)
  const cool = Math.max(0, 1 - run.overheat * 0.084)
  return Math.round(950 + run.route.length * 0.54 + brisk * 1290 + smooth * 1440 + cool * 1800)
}

export function bringHome(run, p, dt, rig) {
  const { route } = run,
    leg = route.legs[0]
  const gap = Math.hypot(p.x - leg.x, p.z - leg.z)
  run.near = gap < 24
  if (!run.rolling && p.speed < 0.76 && !run.near) return
  run.rolling = true
  run.elapsed += dt
  if (rig.wear.faults?.hot) run.overheat += dt
  run.estimate = value(run, Math.max(0, p.damage - run.damage))
  const yard = run.near && !p.air && atBay(p.x, p.z)
  run.parked = !!(
    yard &&
    yard.site === route.site &&
    yard.v < -2.31 &&
    Math.abs(yard.u) < route.site.bay.width * 0.5 - 0.414
  )
  run.progress = run.parked && p.speed < 0.75 ? Math.min(1, run.progress + dt / route.dwell) : 0
  if (run.progress < 1) return
  run.total = run.estimate
  repair(p, rig)
  return { done: true, pay: run.total }
}

export function rescueHint(run, metres, hot) {
  if (run.parked)
    return run.progress ? 'Repairing · ' + Math.floor(run.progress * 100) + '%' : 'Brake to a stop'
  if (run.near) return 'Drive inside ' + run.route.site.name
  if (hot) return 'Lift off to cool down · ' + metres + ' m'
  return run.route.site.name + ' · ' + metres + ' m'
}
