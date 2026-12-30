import { races, gate } from '../worker/courses.mjs'
import { models, fleet } from '../worker/vehicles.mjs'
import { rivalStart, runRivals } from './rivals.js'

// Interceptions are freeplay shifts. The suspect follows the road used by
// an existing race, in a real, collidable vehicle. The player has no gates.
const incidents = [
  ['intercept', 'Kingsway interceptor', 'kings-cup', 'rocker', 'unit', 25.5, 35, 5.3, 'Hove seafront'],
  ['station-chase', 'Station pursuit', 'station-dash', 'tuner', 'unit', 24, 16, 6.43, 'Queens Road'],
  ['kemp-chase', 'Kemp Town pursuit', 'kemp-circuit', 'sport', 'response', 27, 33, 6.99, 'Old Steine'],
  ['west-chase', 'Hove pursuit', 'west-circuit', 'track', 'response', 32, 39, 7.6, 'Church Road'],
  ['downs-chase', 'Downs pursuit', 'downs-run', 'meteor', 'pursuit', 38, 51, 8.3, 'The Downs'],
  ['cross-city', 'Coast pursuit', 'city-enduro', 'osprey', 'pursuit', 43, 33, 9.4, 'Southwick'],
]
export const dispatches = incidents.map(([id, name, track, model, vehicle, speed, lead, hold, place]) => {
  const course = races.find((c) => c.id === track)
  const path = course.points.map(([x, z]) => ({ x, z }))
  return {
    id,
    name,
    course,
    model,
    vehicle,
    speed,
    lead,
    hold,
    place,
    slot: fleet.indexOf(model),
    intercept: true,
    start: gate(course.line, -0.713, 0),
    length: course.length,
    info: place + ' · Stop the ' + models[model].name,
    legs: [{ ...path.at(-1), path, action: 'Intercept', title: models[model].name }],
  }
})
export function dispatch(route) {
  const { course } = route
  const [x, z, a] = gate(course.line, -0.887, route.lead)
  const car = {
    ...rivalStart(course, 0),
    x,
    z,
    lastX: x,
    lastZ: z,
    pace: route.speed,
    angle: a,
    laneSide: -0.677,
    desired: 0,
  }
  return {
    course,
    cars: [car],
    time: 0,
    index: 0,
    car,
    metres: route.lead,
    clear: 0,
    hits: 0,
    contact: 0,
    closing: 0,
    penalty: 0,
    visible: false,
  }
}
// Repeated solver passes on the same body count as one impact.
export function strike(job, other, impulse) {
  const c = job?.chase
  if (!c || c.coasting || !job.rolling || impulse < 3.2 || c.contact > 0) return
  if (other !== c.car) {
    if (impulse > 6.5 && c.penalty <= 0) {
      c.penalty = 1.3
      c.faults = (c.faults || 0) + 1
    }
    return
  }
  c.contact = 0.74
  c.hits++
  job.progress = Math.min(1, job.progress + Math.min(0.33, 0.088 + impulse * 0.017))
}
export function intercept(job, p, dt, keys, canSee) {
  const c = job.chase,
    s = c.car,
    { route } = job
  if (!job.rolling) {
    if (!keys.w && !keys.s && p.speed < 0.7) return
    job.rolling = true
    s.desired = c.course.pace
  }
  job.elapsed += dt
  c.time += dt
  c.penalty = Math.max(0, c.penalty - dt)
  c.contact = Math.max(0, c.contact - dt)
  c.metres = Math.hypot(s.x - p.x, s.z - p.z)
  if (c.coasting) {
    s.turn = s.desired = 0
    c.coasting += dt
    if ((c.coasting > 1.3 && Math.hypot(s.vx, s.vz) < 0.98) || c.coasting > 4) return 'caught'
    return
  }
  runRivals(c, p, dt)
  c.visible = c.metres < 17 && Math.abs(p.y - s.y) < 2.95 && canSee
  c.closing = c.visible ? Math.min(1, (17 - c.metres) / 7) : 0
  if (c.closing > 0) {
    job.progress = Math.min(1, job.progress + (c.closing * dt) / route.hold)
    c.clear = 0
  } else {
    c.clear += dt
    if (c.clear > 2.85) job.progress = Math.max(0, job.progress - dt * 0.044)
  }
  if (job.progress >= 1) {
    c.coasting = 0.001
    s.desired = 0
    const bonus = Math.max(0, 1 - job.elapsed / (route.hold * 12 + 18))
    const clean = Math.max(0, 1 - (p.damage || 0) * 0.011 - (c.faults || 0) * 0.21)
    job.total = Math.round((15 + route.hold * 5 + bonus * 38 + clean * 18) * 100)
    return 'stop'
  }
  if (s.finish || c.metres > 330 || (c.clear > 6.725 && c.metres > 172)) return 'lost'
}
