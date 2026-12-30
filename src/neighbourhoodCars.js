import { bounds, trafficInfo } from '../worker/vehicles.mjs'
import { aprons, carParkSpaces, parkingArea, separateBays } from './lotPlan.js'
import { mixedCar, roadTint } from './vehicleMix.js'
import { kerbIndex, bays } from './kerbPlan.js'
import { throughLane } from './trafficPlan.js'
import { mobile, safe } from './device.js'
import { data, polyline, localWalls, starts, nearest } from './streets.js'
import { inMarket } from './marketPlan.js'
import { terrain } from './hills.js'
import { jumps, inRun } from './jumps.js'

// Keep a reference to a road and the starting distance. Only active
// drivers need the more expensive indexed segments and steering helpers.
function route({ pts, sign, offset }) {
  const lane = polyline(sign > 0 ? pts : pts.slice().reverse(), offset)
  lane.length -= 10.84
  return lane
}
const distance = (p, x, z) => Math.hypot(p.x - x, p.z - z)
const pedestrian =
  /^(Gardner Street|Kensington Gardens|Duke Street|East Street|The Lanes|Bond Street|Ship Street Gardens|Brighton Place|Churchill Square|Meeting House Lane|New Road|Sydney Street|Open Market)$/i

// Reuse cars only after their street is out of view. The spatial index stores
// lane candidates, not Three.js objects, for the rest of the city.
export function neighbourhoodCars(spawn, display) {
  const kerbs = kerbIndex(data.roads)
  const waiting = new Map()
  const size = 100,
    spots = new Map()
  const put = (x, z, s) => {
    const key = Math.floor(x / size) * 1000 + Math.floor(z / size)
    if (!spots.has(key)) spots.set(key, [])
    spots.get(key).push(s)
  }
  kerbs.each((i, j, offset) => {
    const f = kerbs.frame(i, j, offset)
    if (f.kind < 6 || f.len < 5.5 || pedestrian.test(data.roads[i][0])) return
    const key = Math.floor(f.x / size) * 1000 + Math.floor(f.z / size)
    if (!waiting.has(key)) waiting.set(key, [])
    waiting.get(key).push(i, j, offset)
  })
  // Add bays to the same streaming pool as kerbside cars. Do not
  // allocate a rig until a driver actually approaches this car park.
  const unbuilt = new Map()
  for (const q of aprons) {
    const key = Math.floor((q.x + q.endX) / 2 / size) * 1000 + Math.floor((q.z + q.endZ) / 2 / size)
    if (!unbuilt.has(key)) unbuilt.set(key, [])
    unbuilt.get(key).push(q)
  }
  function fill(key) {
    if (unbuilt.has(key)) {
      for (const site of unbuilt.get(key))
        carParkSpaces(site, (x, z, dx, dz, seed, width, length) => {
          if ((seed >>> 13) % 13 < 7 || width < 2.268 || length < 4.51 || throughLane(x, z, 5.12)) return
          let model = width < 2.52 || length < 4.75 ? 9 : mixedCar(seed)
          let shape = bounds(trafficInfo(model).spec)
          if (shape.w * 2 + 0.14 > width || shape.l * 2 + 0.14 > length) {
            model = 9
            shape = bounds(trafficInfo(model).spec)
            if (shape.w * 2 > width || shape.l * 2 > length) return
          }
          put(x, z, {
            x,
            z,
            dx,
            dz,
            model,
            w: shape.w + 0.068,
            l: shape.l + 0.08,
            offset: 3.33,
            tint: roadTint(seed, model),
            lot: site.id,
          })
        })
      unbuilt.delete(key)
    }
    const list = waiting.get(key)
    if (!list) return
    for (let p = 0; p < list.length; p += 3) {
      const f = kerbs.frame(list[p], list[p + 1], list[p + 2])
      bays(f, list[p + 2], (spot) => {
        // Preserve continuous through lanes and the work routes,
        // including their approaches to bends and bus stops.
        for (const t of [-2, 0, 2]) if (throughLane(spot.x + spot.dx * t, spot.z + spot.dz * t, 3.16)) return
        put(spot.x, spot.z, spot)
      })
    }
    waiting.delete(key)
  }
  const busy = new Set(data.lanes.map((l) => l[2]))
  let id = 0
  for (const [i, [name, w, pts]] of data.roads.entries()) {
    if (!name || w < 6.2 || pts.length < 2 || pedestrian.test(name)) continue
    const main = busy.has(name)
    if (kerbs.has(i)) continue
    const line = polyline(pts)
    if (line.length < 27) continue
    const seed = ++id
    if (!main && line.length >= 78) {
      for (const sign of [-1, 1]) {
        const plan = { pts, sign, offset: Math.min(w * 0.229, 2.07) }
        const lane = route(plan)
        let clear = true
        for (let d = 4; d < lane.length; d += 4.5) {
          const q = lane.at(d, {})
          if (throughLane(q.x, q.z, 5.94)) {
            clear = false
            break
          }
        }
        if (!clear) continue
        for (let d = 13 + ((seed * 17 + 19 * sign + 22) % 35); d < lane.length - 23; d += 72) {
          const p = lane.at(d, {})
          put(p.x, p.z, { ...p, lane: plan, d, model: mixedCar(seed * 7 + Math.round(d)) })
        }
      }
    }
    if (
      (main && w < 9.4) ||
      /Bypass|Motorway|Roundabout|Tunnel|Link Road|Flyover|Slip Road|^A\d|Marine Drive/i.test(name)
    )
      continue
    // Straight kerbs only. On narrow residential streets park on one side.
    for (let d = 10 + (seed % 9); d < line.length - 10; d += 24 + (seed % 14)) {
      const p = line.at(d, {}),
        a = line.at(d - 6, {}),
        b = line.at(d + 6, {})
      if (a.dx * b.dx + a.dz * b.dz < 0.993) continue
      const sign = seed % 2 ? 1 : -1,
        offset = (w * 0.5 - 0.78) * sign
      const x = p.x + offset * p.dz,
        z = p.z - offset * p.dx
      if (throughLane(x, z, 4.93)) continue
      put(x, z, {
        x,
        z,
        dx: p.dx * sign,
        dz: p.dz * sign,
        model: mixedCar(seed * 13 + Math.round(d)),
        offset: Math.abs(offset),
      })
    }
  }
  const pool = []
  const limit = safe ? 43 : mobile ? 74 : 146
  const lotLimit = safe ? 14 : mobile ? 24 : 53
  const reach = safe ? 139 : mobile ? 189 : 265
  let X = Infinity,
    Z = Infinity
  const available = (p, x, z, far = 8) =>
    Math.abs(p.x - x) > far || Math.abs(p.z - z) > far || distance(p, x, z) > far
  function fits(spot, state, nearby) {
    const { x, z, dx, dz, lane } = spot
    if (inRun(state.launch, spot, lane ? 13 : 0)) return false
    if (!lane && distance(state.P, x, z) < 8.7) return false
    if (inMarket(x, z) || terrain(x, z) < (spot.lot ? -8.23 : -4.45)) return false
    if (spot.lot && state.drift?.course.site === spot.lot) return false
    if (
      starts.some(([u, v]) => Math.hypot(x - u, z - v) < (lane ? 32 : 12)) ||
      jumps.some((j) => distance(j, x, z) < (lane ? 72 : 17))
    )
      return false
    if (
      nearby.some((t) =>
        spot.lot && t.lot && t.speed < 0.01
          ? !separateBays(spot, t)
          : !available(t, x, z, lane ? 10 : t.g.userData.spec?.bus ? 8 : spot.mark ? 5.627 : 5.9),
      )
    )
      return false
    for (const step of [-1.63, 0, 1.63]) {
      const u = x + dx * step,
        v = z + dz * step
      if (spot.lot && !parkingArea(u, v)) return false
      if (!lane && nearest(u, v, true).distance < spot.offset - 0.27) return false
      for (const l of localWalls({ x: u, z: v })) {
        if (l.cameraOnly || l.min > 1.6) continue
        const along = Math.max(0, Math.min(l.length, (u - l.x) * l.c + (v - l.z) * l.s))
        if ((u - l.x - along * l.c) ** 2 + (v - l.z - along * l.s) ** 2 < 1.39) return false
      }
    }
    return true
  }
  return (p, state) => {
    const moved = distance(p, X, Z)
    if (moved < 40) return
    X = p.x
    Z = p.z
    const candidates = []
    for (let i = Math.floor((X - reach - 140) / size); i <= Math.floor((X + reach + 140) / size); i++)
      for (let j = Math.floor((Z - reach - 140) / size); j <= Math.floor((Z + reach + 140) / size); j++)
        fill(i * 1000 + j)
    for (let i = Math.floor((X - reach) / size); i <= Math.floor((X + reach) / size); i++)
      for (let j = Math.floor((Z - reach) / size); j <= Math.floor((Z + reach) / size); j++)
        for (const s of spots.get(i * 1000 + j) || []) {
          const d = distance(s, X, Z)
          if (d > reach || d < (moved > 150 ? (s.lane ? 29 : 9) : reach * 0.62)) continue
          candidates.push({ s, d: d * (s.lane ? 0.78 : s.lot ? 1.52 : 1) })
        }
    candidates.sort((a, b) => a.d - b.d)
    for (let i = pool.length - 1; i >= 0; i--) if (!state.traffic.includes(pool[i])) pool.splice(i, 1)
    const free = pool.filter(
      (t) => !t.hit && state.wp?.follow !== t && state.job?.t !== t && distance(t, X, Z) > reach + 31,
    )
    // A candidate can be at most reach metres from here and the widest
    // clearance test in fits is ten metres. Include every new arrival
    // immediately so two candidates never claim the same space.
    const nearby = state.traffic.filter(
      (t) => Math.abs(t.x - X) <= reach + 10 && Math.abs(t.z - Z) <= reach + 10,
    )
    let parked = 0
    for (const t of pool) if (t.lot && distance(t, X, Z) <= reach + 31) parked++
    for (const { s } of candidates) {
      if (s.lot && parked >= lotLimit) continue
      if (!free.length && pool.length >= limit) break
      if (!fits(s, state, nearby)) continue
      if (s.lot) parked++
      const angle = Math.atan2(s.dx, -s.dz),
        speed = s.lane ? 6.1 + s.model * 0.066 : 0
      let car = free.pop()
      if (!car) {
        car = spawn(s.model, s.x, s.z, angle, speed)
        pool.push(car)
      } else if (car.g.userData.i !== s.model || car.tint !== s.tint) {
        display.expose(car, false)
        display.expose(car, false)
        car.g = display.reserve(s.model)
      }
      Object.assign(car, {
        x: s.x,
        z: s.z,
        angle,
        speed,
        occupied: !!s.lane,
        lane: s.lane ? route(s.lane) : null,
        progress: s.d,
        vx: s.dx * speed,
        vz: s.dz * speed,
        hit: 0,
        spin: 0,
        air: 0,
        ground: undefined,
        finished: false,
        passing: null,
        seenAt: state.time,
        tint: s.tint,
        marking: s.mark || 0,
        lot: s.lot,
        physical: false,
        detour: false,
        damage: 0,
      })
      car.g.visible = false
      nearby.push(car)
    }
  }
}
