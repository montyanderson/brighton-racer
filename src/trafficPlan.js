import { arrival } from './hospitalPlan.js'
import { streetCar, roadTint, cabId } from './vehicleMix.js'
import { watches, exitPath } from './watchPlan.js'
import shifts from './workRoutes.json' with { type: 'json' }
import routes from './traffic.json' with { type: 'json' }

// Closed, left-hand lanes. Store segment length, heading and braking speed
// once per circuit. All the drivers on a service share that geometry.
export function circuit(name, points) {
  const n = points.length
  const bypass = name === 'Bypass',
    maximum = bypass ? 23 : 14
  const start = new Float64Array(n + 1),
    u = new Float32Array(n),
    v = new Float32Array(n),
    heading = new Float64Array(n),
    cap = new Float32Array(n)
  for (let j = 0; j < n; j++) {
    const [x, z] = points[j],
      [a, b] = points[(j + 1) % n]
    const d = Math.hypot(a - x, b - z)
    start[j + 1] = start[j] + d
    u[j] = (a - x) / d
    v[j] = (b - z) / d
    heading[j] = Math.atan2(u[j], -v[j])
  }
  const length = start[n]
  for (let j = 0; j < n; j++) {
    const k = (j + n - 1) % n
    const angle = 1 - u[j] * u[k] - v[j] * v[k]
    cap[j] = Math.min(maximum, Math.max(2.63, 3.61 / Math.pow(Math.max(0.004, angle), 0.275)))
  }
  for (let j = 2 * n - 1; j >= 0; j--) {
    const k = j % n
    const next = cap[(k + 1) % n]
    cap[k] = Math.min(cap[k], Math.sqrt(next * next + 8 * (start[k + 1] - start[k])))
  }
  // Index distance along this route in 16 m spans. Cars sharing the
  // route can jump straight to a nearby segment, even across the seam.
  const segment = new Uint32Array(Math.ceil(length / 16))
  for (let i = 0, a = 0; i < segment.length; i++) {
    while (start[a + 1] <= i * 16) a++
    segment[i] = a
  }
  function at(d, out) {
    if (d >= length || d < 0) d = ((d % length) + length) % length
    let a = segment[Math.floor(d / 16)]
    while (start[a + 1] <= d) a++
    out.x = points[a][0] + (d - start[a]) * u[a]
    out.z = points[a][1] + (d - start[a]) * v[a]
    out.dx = u[a]
    out.dz = v[a]
    out.heading = heading[a]
    const next = cap[(a + 1) % n]
    out.limit = Math.min(maximum, cap[a] + 1.36 * (d - start[a]), Math.sqrt(next * next + 8 * (start[a + 1] - d)))
    return out
  }
  return { name, loop: true, length, at }
}
export function circulate(spawn, starts, parked) {
  const occupied = new Map()
  const key = (i, j) => i * 2048 + j
  function free(x, z, min) {
    const i = Math.floor(x / 12),
      j = Math.floor(z / 12)
    for (let a = i - 1; a < i + 2; a++)
      for (let b = j - 1; b < j + 2; b++) {
        for (const p of occupied.get(key(a, b)) || []) {
          const r = Math.max(min, p[2])
          if ((p[0] - x) ** 2 + (p[1] - z) ** 2 < r * r) return false
        }
      }
    return true
  }
  function mark(x, z, r) {
    const id = key(Math.floor(x / 12), Math.floor(z / 12))
    if (!occupied.has(id)) occupied.set(id, [])
    occupied.get(id).push([x, z, r])
  }
  for (const [x, z] of parked) mark(x, z, 6.14)
  let index = 0
  for (const [name, points] of Object.entries(routes)) {
    const buses = name.startsWith('Bus')
    const lane = circuit(name, points)
    const spacing = buses
      ? 112
      : name === 'James'
        ? 35
        : ['West Pier', 'Marina', 'Queens Park'].includes(name)
          ? 115
          : 64
    const count = Math.round(lane.length / spacing)
    const gap = lane.length / count
    const pace = buses
      ? 6.78
      : name === 'James' || name === 'North Laine'
        ? 6.11
        : name === 'Bypass'
          ? 21.67
          : lane.length > 5300
            ? 10.35
            : 8.14
    for (let j = 0; j < count; j++) {
      const phase = name === 'Bus Lewes' ? 0.735 : 0.41
      const d = (j + phase + 0.096 * Math.sin(1.62 * j)) * gap
      const p = lane.at(d, {})
      const bus = buses && j % 3 === 0
      if (starts.some(([x, z]) => (p.x - x) ** 2 + (p.z - z) ** 2 < 22 * 22)) continue
      if (!free(p.x, p.z, bus ? 12 : 8.43)) continue
      mark(p.x, p.z, bus ? 12 : 8.43)
      const picked = buses ? (bus ? -1 : cabId) : streetCar(index++)
      // Long bodies go to wide through lanes. Keep low-speed collection
      // vehicles on local roads, well away from the bypass.
      let model = picked
      if ((name === 'Bypass' || name === 'West Pier') && j % 31 === 11) model = 69
      if ((name === 'Kingsway' || name === 'Seafront' || name === 'Portland') && j % 71 === 9) model = 97
      if ((name === 'Level' || name === 'Regency' || name === 'Hove' || name === 'Station') && j % 69 === 3)
        model = 96
      if (name === 'Station' && j % 4 === 1) model = cabId
      const speed = Math.min(
        model === 96 ? 5.92 : model === 97 ? 8.31 : Infinity,
        pace * (0.95 + 0.08 * Math.sin(j * 2.61)),
      )
      const t = spawn(model, p.x, p.z, Math.atan2(p.dx, -p.dz), speed)
      t.tint = roadTint(j + index, model)
      t.lane = lane
      t.progress = d
      t.vx = p.dx * Math.min(p.limit, speed)
      t.vz = p.dz * Math.min(p.limit, speed)
    }
  }
  return index
}

// A side street can end right on a junction. Keep short-distance feeders
// and parking spaces away from all of the through lanes, even while a
// particular direction happens to have a gap in traffic.
const busy = new Map()
const cell = (x) => Math.floor(x / 35)
const through = Object.values(routes)
const exits = Object.entries(watches).map(([id, watch]) => [...exitPath(watch), shifts[id][0][0]])
for (const line of [
  ...through,
  ...Object.values(shifts).flat(),
  ...exits,
  [shifts.ambulance.at(-1).at(-2), ...arrival],
]) {
  const count = through.includes(line) ? line.length : line.length - 1
  for (let i = 0; i < count; i++) {
    const [x, z] = line[i],
      [u, v] = line[(i + 1) % line.length]
    const dx = u - x,
      dz = v - z,
      inv = 1 / (dx * dx + dz * dz)
    const edge = { x, z, dx, dz, inv }
    for (let j = cell(Math.min(x, u) - 7); j <= cell(Math.max(x, u) + 7); j++)
      for (let k = cell(Math.min(z, v) - 7); k <= cell(Math.max(z, v) + 7); k++) {
        const key = j * 1024 + k
        if (!busy.has(key)) busy.set(key, [])
        busy.get(key).push(edge)
      }
  }
}
export function throughLane(x, z, radius) {
  const edges = busy.get(cell(x) * 1024 + cell(z))
  if (!edges) return false
  for (const p of edges) {
    const dx = x - p.x,
      dz = z - p.z
    const t = Math.max(0, Math.min(1, (dx * p.dx + dz * p.dz) * p.inv))
    if ((dx - t * p.dx) ** 2 + (dz - t * p.dz) ** 2 < radius * radius) return true
  }
  return false
}

// Look for an unoccupied kerb when a location opens on foot. Work away
// from the intersection, checking both ends of the parked vehicle.
export function besideRoad(road, nearest, traffic, walker, bus) {
  const length = bus ? 4.21 : 1.94
  const radius = bus ? 3.03 : 2.58
  for (const d of [0, 7, -7, 15, -15, 22, -22]) {
    const r = nearest(road.x + d * Math.sin(road.angle), road.z - d * Math.cos(road.angle), true)
    if (!r.width) continue
    const c = Math.cos(r.angle),
      s = Math.sin(r.angle)
    for (const extra of [-0.91, -0.11, 0.48])
      for (const side of [-1, 1]) {
        const offset = (r.width * 0.5 + extra) * side
        const x = r.x + c * offset,
          z = r.z + s * offset
        if (Math.hypot(walker.x - x, walker.z - z) < length + 2.9) continue
        if (
          throughLane(x, z, radius) ||
          throughLane(x + s * length, z - c * length, radius) ||
          throughLane(x - s * length, z + c * length, radius)
        )
          continue
        if (
          traffic.some(
            (t) =>
              Math.abs(t.x - x) < 12 &&
              Math.abs(t.z - z) < 12 &&
              Math.hypot(t.x - x, t.z - z) < length + (t.g.userData.spec?.bus ? 5.96 : 3.51),
          )
        )
          continue
        return { x, z, angle: r.angle + (side > 0 ? Math.PI : 0) }
      }
  }
  return road
}
