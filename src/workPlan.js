import { arrival, hospitalCalls } from './hospitalPlan.js'
import { loadSlots } from '../worker/vehicles.mjs'
import { watches, incident, exitPath } from './watchPlan.js'
import { cool, fireField, startPump } from './fireControl.js'
import { supperRun } from './leisurePlan.js'
import streets from './workRoutes.json' with { type: 'json' }

// Service stops are game objectives. They use the same directed lane survey
// as the traffic, while remaining optional and independent of the races.
const channel = [
  [220, 857],
  [271, 961],
  [392, 1053],
  [579, 1087],
  [701, 1162],
  [810, 1061],
]
const water = channel.slice(1).map((p, i) => [channel[i], p])
const paths = { ...streets, 'supper-run': supperRun, 'beach-patrol': water }
const specs = [
  ...hospitalCalls.map(([id, name, from, call]) => [
    id,
    name,
    'medic',
    from + ' · Collect at ' + call,
    [call, 'Royal Sussex A&E'],
  ]),
  ...Object.entries(watches).map(([id, watch]) => [
    id,
    watch.name,
    'tender',
    watch.info,
    watch.calls.map((c) => c[0]),
  ]),
  [
    'recovery',
    'City recovery',
    'hauler',
    'Winch up a Pebble 500 and tow it up Ditchling Road',
    ['Victoria Gardens', 'Marine Garage'],
  ],
  [
    'tow',
    'Kemp Town recovery',
    'hauler',
    'Recover an Osprey X1 on Madeira Drive and climb to May Road',
    ['Madeira Drive', 'Madeira Garage'],
  ],
  [
    'hove-tow',
    'Hove recovery',
    'hauler',
    'Lift a stranded Downs Explorer by Hove Lagoon and tow to Portslade',
    ['Hove Lagoon', 'Kwik Fit · Station Road'],
  ],
  [
    'cab',
    'Brighton Cabs',
    'rank',
    'Three fares from the station to West Pier',
    ['Queen’s Road', 'North Street', 'The Black Dove', 'Palace Pier', 'King’s Road', 'West Pier'],
  ],
  [
    'delivery',
    'Kemp Town deliveries',
    'spice',
    'Pick up a takeaway and make four drops',
    ['Souvlaki Greekery', 'The Black Dove', 'Upper St James’s Street', 'St George’s Road', 'Sussex Square'],
  ],
  [
    'bus',
    'Seafront shuttle',
    'bus',
    'Double-decker from Hove to Palace Pier',
    [
      'Norfolk Square',
      'Churchill Square',
      'Clock Tower',
      'Old Steine',
      'St James’s Street',
      'Lower Rock Gardens',
      'Marine Parade',
      'Palace Pier',
    ],
  ],
  [
    'sightseeing',
    'Brighton open-top tour',
    'voyager',
    'Follow the CSS loop from Palace Pier. C twice for the top deck.',
    [
      'West Pier',
      'Grand Avenue',
      'Palmeira Square',
      'Seven Dials',
      'Brighton Station',
      'Clock Tower',
      'Royal Pavilion',
      'Pepper Pot',
      'Race Hill',
      'The Waterfront',
      'Paston Place',
      'Palace Pier',
    ],
  ],
  [
    'beach-patrol',
    'Beach Patrol',
    'trail',
    'Collect four swimmers and return to the beach',
    ['Aquarium', 'Madeira Drive', 'Royal Crescent', 'Kemp Town', 'Back to shore'],
  ],
  [
    'hove-cab',
    'Hove Cabs',
    'taxi',
    'Two fares from Hove Station to the seafront',
    ['Goldstone Villas', 'Wilbury Road', 'Church Road', 'Hove seafront'],
  ],
  [
    'market-run',
    'Market deliveries',
    'parcel',
    'Collect supplies for London Road',
    ['Gloucester Place', 'London Road', 'Open Market', 'Rose Hill Terrace'],
  ],
  [
    'supper-run',
    'Marina supper run',
    'hatch',
    'Order, collect and deliver around the Marina',
    ['Drive-through', 'Collection window', 'Cineworld', 'David Lloyd', 'The West Quay'],
  ],
]
const point = ([x, z]) => ({ x, z })
const angle = (a, b) => Math.atan2(b.x - a.x, a.z - b.z)
export const shifts = specs.map(([id, name, vehicle, info, titles]) => {
  const watch = watches[id]
  const fire = !!watch
  const medic = vehicle === 'medic'
  const tow = vehicle === 'hauler'
  const load = tow ? loadSlots[['recovery', 'tow', 'hove-tow'].indexOf(id)] : undefined
  const supper = id === 'supper-run'
  const delivery = vehicle === 'van' || vehicle === 'spice' || vehicle === 'parcel'
  const bus = vehicle === 'bus' || vehicle === 'voyager',
    sea = vehicle === 'trail'
  const legs = paths[id].map((p, i) => {
    const path = (
      medic && i ? [...p.slice(0, -1), ...arrival] : fire && !i ? [...exitPath(watch), ...p] : p
    ).map(point)
    const end = path.at(-1)
    const metres = path.reduce(
      (sum, q, k) => (k ? sum + Math.hypot(q.x - path[k - 1].x, q.z - path[k - 1].z) : 0),
      0,
    )
    const pick = supper
      ? i <= 1
      : vehicle === 'taxi' || vehicle === 'rank' || tow
        ? i % 2 === 0
        : bus
          ? i < titles.length - 1
          : sea
            ? i < titles.length - 1
            : i === 0
    const action = medic
      ? pick
        ? 'Respond'
        : 'Handover'
      : tow
        ? pick
          ? 'Hook up'
          : 'Tow to'
        : fire
          ? 'Respond'
          : supper
            ? i === 0
              ? 'Order'
              : i === 1
                ? 'Collect'
                : 'Deliver'
            : sea
              ? pick
                ? 'Rescue'
                : 'Land'
              : bus
                ? 'Bus stop'
                : delivery
                  ? pick
                    ? 'Collect'
                    : 'Deliver'
                  : pick
                    ? 'Pick up'
                    : 'Drop off'
    return {
      ...end,
      load,
      offset: tow ? 3.53 : 0,
      fire: fire ? incident(watch, i, end) : null,
      path,
      angle: angle(path.at(-2), end),
      metres,
      pick,
      action,
      title: titles[i],
      target: metres / (tow ? 9 : supper ? 6.1 : sea ? 7.8 : bus ? 8.3 : 11.5) + 9 + path.length * 0.24,
    }
  })
  const initial = legs[0].path
  const start = [initial[0].x, initial[0].z, angle(initial[0], initial[1])]
  const length = Math.round(legs.reduce((a, b) => a + b.metres, 0))
  return {
    id,
    name,
    vehicle,
    info,
    bus,
    sea,
    legs,
    start,
    length,
    supper,
    delivery,
    fire,
    tow,
    medic,
    radius: medic ? 4.84 : tow ? 4.5 : fire ? 6.8 : supper ? 3.27 : sea ? 10 : bus ? 9 : 7.3,
    dwell: medic ? 3.64 : tow ? 2.25 : fire ? 0.48 : bus ? 1.46 : 1.08,
  }
})
// Keep a steady ride after pickup. Normal turns and routine braking are
// free. Sustained cornering, hard stops and impacts cost the comfort bonus.
export function patientRide(run, p, dt) {
  const speed = Math.abs(p.speed)
  const longitudinal = Math.max(0, ((run.previous ?? speed) - speed) / Math.max(0.001, dt) - 11)
  const cornering = Math.max(0, Math.abs(p.yaw || 0) * speed - 7.95)
  const impact = Math.max(0, (p.damage || 0) - run.damage)
  const force = Math.min(0.076, longitudinal * 0.0074 + cornering * 0.0067)
  run.previous = speed
  run.rough += dt * (force + (p.air > 0.11 ? 0.22 : 0))
  run.comfort = Math.max(0, 1 - run.rough - impact * 0.026)
  run.warning = Math.max(0, force > 0.028 || p.air > 0.11 ? 0.72 : run.warning - dt)
}
export function advanceWork(run, p, dt, keys = {}) {
  const { route, index } = run
  const leg = route.legs[index]
  if (route.medic && index > 0) patientRide(run, p, dt)
  const gap = Math.hypot(p.x - leg.x, p.z - leg.z)
  run.near = gap <= route.radius
  run.misaligned = route.tow && leg.pick && run.near && Math.cos(p.angle - leg.angle) < 0.78
  const stopped = !run.misaligned && run.near && !p.air && Math.abs(p.speed) < (route.sea ? 2.2 : 1.23)
  if (!run.spray) run.progress = stopped ? Math.min(1, run.progress + dt / route.dwell) : 0
  if (run.rolling || p.speed > 0.76 || run.near) {
    run.rolling = true
    run.seconds += dt
    run.elapsed += dt
  }
  if (route.fire) {
    if (run.spray) {
      if (!cool(run, keys, dt)) return
    } else if (run.progress === 1) {
      run.field ??= fireField(leg.fire)
      run.spray = startPump(run.field)
      run.progress = 0
      return
    } else return
  } else if (run.progress < 1) return
  // A late or dented arrival still advances the run. A clean, prompt
  // arrival pays more. Earnings are a local score, never real currency.
  const tip = Math.max(0, Math.min(1, (leg.target * 1.46 - run.seconds) / (0.6 * leg.target)))
  const clean = 1 - Math.max(0, Math.min(1, ((p.damage || 0) - run.damage + (run.cargoDamage || 0)) / 12))
  const base = route.medic
    ? leg.pick
      ? 750
      : 1300 + 1700 * run.comfort
    : route.tow
      ? leg.pick
        ? 930
        : 1720
      : route.fire
        ? 820 + 336 * Math.min(1, run.spray.hit / Math.max(0.01, run.spray.spent))
        : route.sea
          ? 640
          : route.bus
            ? 290
            : 235
  const pay = Math.round((base + leg.metres * 0.507) * (0.72 + 0.39 * tip + 0.37 * clean))
  run.field = null
  run.spray = null
  run.total += pay
  run.index++
  run.seconds = run.progress = 0
  run.damage = p.damage || 0
  run.near = false
  return { pay, done: run.index === route.legs.length }
}
export function newWork(route) {
  return {
    ...(route.medic ? { comfort: 1, rough: 0, warning: 0 } : {}),
    route,
    index: 0,
    progress: 0,
    total: 0,
    seconds: 0,
    elapsed: 0,
    damage: 0,
    near: false,
    rolling: false,
  }
}
export const pounds = (p) => '£' + (p / 100).toFixed(2)
export const bestKey = (route) => 'brighton.shift.v1.' + route.id
export function priorShift(route) {
  try {
    return Math.max(0, parseInt(localStorage.getItem(bestKey(route)), 10) || 0)
  } catch {
    return 0
  }
}
