import { boarding, mooring, launchBearing } from './floatplane.js'

// Fictional water stops. Each has a level spot for the board up the
// shingle, a berth off the waterline and a clear takeoff heading.
function stop(id, title, x, beach, z, angle) {
  return {
    id,
    title,
    x,
    z,
    y: mooring.y,
    r: 94,
    angle,
    boarding: [x, beach, Math.PI],
  }
}
export const homePort = {
  id: 'seaplane',
  title: 'Brighton Beach',
  ...mooring,
  angle: launchBearing,
  r: 61,
  boarding,
}
export const ports = [
  stop('lagoon-flight', 'Hove Lagoon', -4465, -26, 117, 1.79),
  stop('lawns-flight', 'Hove Lawns', -2046, 348, 489, 1.83),
  homePort,
  stop('madeira-flight', 'Madeira Drive', 990, 1128, 1278, -1.248),
  stop('marina-flight', 'Marina East', 3279, 1673, 1817, 2.035),
  stop('ovingdean-flight', 'Ovingdean', 4512, 2206, 2361, -1.168),
  stop('rottingdean-flight', 'Rottingdean', 5348, 2594, 2752, -1.215),
  stop('saltdean-flight', 'Saltdean', 6637, 2916, 3068, -1.265),
]
export const portStops = ports
  .filter((q) => q !== homePort)
  .map((q) => [
    q.id,
    q.title + ' seaplane',
    q.x,
    q.z,
    q.angle,
    'Fly along the coast · Land at any beach stop',
  ])

export function boardingPort(f, afloat) {
  for (const q of ports) {
    if (Math.abs(f.x - q.x) > 14) continue
    if (
      (f.x - q.boarding[0]) ** 2 + (f.z - q.boarding[1]) ** 2 < 81 ||
      (afloat && (f.x - q.x) ** 2 + (f.z - q.z) ** 2 < 121)
    )
      return q
  }
  return null
}

export function arrive(run) {
  const { p } = run
  run.ashore = null
  run.near = null
  let closest = 524 ** 2
  for (const q of ports) {
    if (Math.abs(p.x - q.x) > 524) continue
    const d = (p.x - q.x) ** 2 + (p.z - q.z) ** 2
    if (d >= closest) continue
    closest = d
    run.near = q
    if (p.landed && d <= q.r ** 2) run.ashore = q
  }
  if (run.current === run.ashore) run.current = undefined
  run.reach = run.current ? Math.hypot(run.current.x - p.x, run.current.z - p.z) : 0
}

// Order the destinations by distance, with the ones ahead first. Keep
// that order while cycling even if the pilot turns the water rudder.
export function selectPort(run) {
  const { p } = run
  if (!p.landed || run.stage !== 'free' || run.won) return
  if (!run.choices) {
    const weight = (q) => {
      const dx = q.x - p.x,
        dz = q.z - p.z
      return Math.hypot(dx, dz) + (dx * Math.sin(p.angle) - dz * Math.cos(p.angle) < 0 ? 20000 : 0)
    }
    run.choices = ports.filter((q) => q !== run.ashore).sort((a, b) => weight(a) - weight(b))
  }
  run.current = run.choices[run.choices.indexOf(run.current) + 1]
  arrive(run)
}
