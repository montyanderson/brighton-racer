import { aircraft, deck, hover, bearingTo, distanceTo } from './rotor.js'
import { floatplane, fly, mooring, launchBearing } from './floatplane.js'
import { homePort, arrive } from './seaports.js'
import { advanceMail, airMail } from './airMail.js'
// Both aircraft run in the main Brighton scene.
// Rescue buoys and timing gates are game objectives, not real incidents.
const flights = [
  {
    id: 'helicopter',
    name: 'Helipad free flight',
    info: 'Explore Brighton from the Royal Sussex',
    mode: 'free',
    route: [],
  },
]
for (const [id, name, title, x, z] of [
  ['air-rescue', 'Pier rescue', 'Palace Pier', 124, 1298],
  ['marina-rescue', 'Breakwater rescue', 'Brighton Marina', 2122, 2182],
  ['west-rescue', 'West Pier rescue', 'West Pier', -1213, 1114],
  ['hove-rescue', 'Hove rescue', 'Hove Lagoon', -4386, 618],
  ['cliff-rescue', 'Cliff rescue', 'Ovingdean', 5011, 2741],
  ['salt-rescue', 'Saltdean rescue', 'Saltdean', 6873, 3418],
])
  flights.push({
    id,
    name,
    info: 'Winch · ' + title + ' to Royal Sussex',
    mode: 'rescue',
    route: [{ x, z, y: -9.16, title }],
  })
function course(id, name, info, points) {
  const route = points.map(([x, z, y, r = 44]) => ({ x, z, y, r }))
  flights.push({ id, name, info, mode: 'gates', route })
}
course('skyline', 'Skyline dash', 'The Pier, i360 and Pavilion', [
  [1104, 804, 115],
  [846, 895, 103],
  [593, 982, 84],
  [322, 1072, 73],
  [73, 1154, 69],
  [-183, 1182, 65],
  [-415, 1067, 74],
  [-716, 886, 86],
  [-983, 683, 110],
  [-1170, 423, 137],
  [-1158, 215, 123],
  [-971, 109, 103],
  [-615, 152, 81],
  [-343, 294, 72],
  [-153, 423, 69],
  [181, 493, 88],
  [521, 536, 116],
  [866, 610, 124],
  [1220, 692, 134],
])
course('wing-walk', 'Cliff slalom', 'Marine Drive to the chalk cliffs', [
  [1590, 903, 114],
  [1862, 1140, 90],
  [2122, 1382, 72],
  [2452, 1628, 46],
  [2826, 1856, 42],
  [3185, 1864, 56],
  [3568, 2000, 44],
  [3905, 2008, 43],
  [4155, 2181, 42],
  [4522, 2268, 43],
  [4971, 2309, 55],
  [5262, 2434, 40],
  [5526, 2657, 36],
  [5785, 2598, 47],
  [6174, 2738, 52],
  [6551, 2744, 59],
  [6937, 2942, 42],
  [7243, 3068, 43],
])
course('falmer-flight', 'Over the Downs', 'Queen’s Park to the Amex and back', [
  [1094, 528, 126],
  [830, 289, 136],
  [609, 53, 144],
  [512, -279, 151],
  [604, -595, 152],
  [882, -972, 162],
  [1248, -1292, 174],
  [1612, -1583, 181],
  [1965, -1912, 191],
  [2311, -2303, 198],
  [2601, -2661, 207],
  [2895, -3117, 203],
  [3208, -3558, 183],
  [3574, -3924, 144],
  [3892, -4083, 128],
  [4181, -3980, 139],
  [4213, -3629, 159],
  [3916, -3160, 179],
  [3637, -2752, 179],
  [3376, -2299, 181],
  [3050, -1883, 186],
  [2723, -1462, 181],
  [2423, -1010, 184],
  [2188, -480, 170],
  [1855, 57, 157],
  [1451, 608, 141],
])
course('coast-flight', 'Channel sprint', 'Palace Pier to Shoreham Harbour', [
  [1023, 946, 108],
  [653, 1186, 77],
  [322, 1334, 57],
  [14, 1400, 39],
  [-312, 1312, 61],
  [-615, 1052, 50],
  [-969, 941, 36],
  [-1336, 811, 67],
  [-1690, 696, 45],
  [-2038, 631, 45],
  [-2466, 522, 35],
  [-2754, 384, 65],
  [-3084, 268, 53],
  [-3488, 364, 37],
  [-3834, 291, 39],
  [-4152, 142, 60],
  [-4518, 55, 44],
  [-4877, 196, 48],
  [-5264, 205, 64],
  [-5651, 148, 68],
  [-6033, 73, 56],
  [-6454, -17, 67],
  [-6873, -205, 73],
  [-7302, -357, 49],
])
// Leave a wide, straight final approach on the open water east of the pier.
export const seaplane = {
  id: 'seaplane',
  name: 'Seaplane free flight',
  info: 'Take off from Brighton Beach',
  mode: 'free',
  plane: true,
  route: [],
}
export const splashdown = {
  id: 'two-piers',
  name: 'Two Piers Run',
  info: 'Seaplane · Fly the gates and land at sea',
  mode: 'gates',
  plane: true,
  landing: { x: 667, z: 1397, y: mooring.y, r: 130 },
  route: [
    [-524, 849, 27, 33],
    [-868, 856, 41, 38],
    [-1185, 836, 54, 45],
    [-1551, 706, 65, 49],
    [-1750, 479, 91, 52],
    [-1614, 298, 101, 50],
    [-1283, 288, 104, 50],
    [-991, 367, 91, 48],
    [-654, 536, 73, 44],
    [-418, 810, 63, 46],
    [-279, 1112, 68, 49],
    [-69, 1336, 56, 42],
    [184, 1383, 35, 38],
    [392, 1395, 14, 26],
  ].map(([x, z, y, r]) => ({ x, z, y, r })),
}
flights.splice(1, 0, seaplane, splashdown, airMail)
for (const plan of flights) {
  const base = plan.plane ? mooring : deck
  const path = [
    base,
    ...plan.route,
    ...(plan.mode === 'rescue' ? [deck] : plan.landing ? [plan.landing] : []),
  ]
  plan.points = path.map(({ x, z }) => [x, z])
  plan.start = plan.plane ? launchBearing : plan.route.length ? bearingTo(deck, plan.route[0]) : -1.85
  plan.distance = path.slice(1).reduce((sum, q, i) => sum + distanceTo(q, path[i]), 0)
}
export { flights }
export const seaFlight = [seaplane.id, seaplane.name, mooring.x, mooring.z, launchBearing, seaplane.info]
export const hangar = ['helicopter', flights[0].name, deck.x, deck.z, flights[0].start, flights[0].info]
export const flightKey = (plan) => 'brighton.air.v1.' + plan.id
export function flightRecord(plan) {
  if (typeof window === 'undefined') return 0
  try {
    const t = Number(localStorage.getItem(flightKey(plan)))
    return Number.isFinite(t) && t > 0 ? t : 0
  } catch {
    return 0
  }
}
export function clock(t) {
  return (
    Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0') + '.' + Math.floor((t * 10) % 10)
  )
}
export function startFlight(plan, origin = homePort) {
  const p = plan.plane ? floatplane(origin.angle) : aircraft(deck, plan.start)
  if (plan.plane) {
    p.x = origin.x
    p.z = origin.z
  }
  const run = {
    plan,
    origin,
    p,
    index: 0,
    elapsed: 0,
    current: plan.route[0],
    stage: plan.mode,
    assisted: false,
    progress: 0,
    precision: [],
    reach: plan.route.length ? distanceTo(plan.plane ? mooring : deck, plan.route[0]) : 0,
    flash: 0,
    view: 0,
    won: false,
  }
  if (plan === seaplane) arrive(run)
  return run
}
function finish(run) {
  run.assisted = false
  run.won = true
  run.stage = 'free'
  run.current = undefined
  run.time = run.elapsed
  const last = flightRecord(run.plan)
  run.record = !last || last > run.time
  if (run.record && typeof window !== 'undefined')
    try {
      localStorage.setItem(flightKey(run.plan), String(run.time))
    } catch {}
}
export function assist(run) {
  if (run.assisted) {
    run.assisted = false
    return
  }
  if (run.stage !== 'rescue' && run.stage !== 'return') return
  if (distanceTo(run.current, run.p) > 115) {
    run.flash = 1.63
    return
  }
  run.flash = 0
  run.assisted = true
}
export function advanceFlight(run, keys, dt, h, swell) {
  const { p, plan } = run
  run.flash = Math.max(0, run.flash - dt)
  const mark = run.current
  // Capture is local. Fly the route and brake into the approach cone,
  // then the winch operator can trim the hover for the final few metres.
  let lock = null
  if (run.assisted && mark) lock = run.stage === 'return' ? { ...deck, land: true } : { ...mark, y: 16.5 }
  if (plan.plane) fly(p, keys, dt, h, swell)
  else hover(p, keys, dt, h, lock)
  if (run.stage === 'free') {
    if (plan === seaplane) {
      if (!p.landed) run.choices = null
      arrive(run)
    }
    return
  }
  if (p.plane ? p.started : p.rolling) run.elapsed += dt
  if (!mark) return
  const gap = distanceTo(p, mark)
  run.reach = gap
  if (run.stage === 'gates') {
    const err = Math.hypot(gap, mark.y - p.y)
    if (err <= mark.r) {
      run.index++
      run.flash = 0.764
      run.current = plan.route[run.index]
      if (!run.current && plan.landing) {
        run.stage = 'landing'
        run.current = plan.landing
      } else if (!run.current) finish(run)
    }
  } else if (run.stage === 'mail') {
    advanceMail(run, dt)
  } else if (run.stage === 'landing') {
    if (p.landed && gap <= mark.r) finish(run)
  } else if (run.stage === 'rescue') {
    const steady = gap < 8.8 && p.speed < 3.176 && Math.abs(p.vy) < 2.43 && p.y >= 5 && p.y <= 26
    run.progress = Math.max(0, Math.min(1, run.progress + dt * (steady ? 1 / 5.43 : -0.53)))
    if (run.progress === 1) {
      run.stage = 'return'
      run.current = deck
      run.assisted = false
      run.flash = 2.63
    }
  } else if (run.stage === 'return' && gap < 10.93 && p.landed) finish(run)
}
