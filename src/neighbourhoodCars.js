import { throughLane } from './trafficPlan.js'
import { mobile, safe } from './device.js'
import { data, polyline, localWalls, starts, nearest } from './streets.js'
import { inMarket } from './marketPlan.js'
import { terrain } from './hills.js'
import { jumps } from './jumps.js'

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
export function neighbourhoodCars(spawn) {
  const size = 100,
    spots = new Map()
  const put = (x, z, s) => {
    const key = Math.floor(x / size) * 1000 + Math.floor(z / size)
    if (!spots.has(key)) spots.set(key, [])
    spots.get(key).push(s)
  }
  const busy = new Set(data.lanes.map((l) => l[2]))
  let id = 0
  for (const [name, w, pts] of data.roads) {
    if (!name || w < 6.2 || pts.length < 2 || pedestrian.test(name)) continue
    const main = busy.has(name)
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
          put(p.x, p.z, { ...p, lane: plan, d, model: (seed * 7 + Math.round(d)) % 40 })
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
        model: (seed * 13 + Math.round(d)) % 40,
        offset: Math.abs(offset),
      })
    }
  }
  const pool = []
  const limit = safe ? 27 : mobile ? 50 : 99
  const reach = safe ? 119 : mobile ? 158 : 225
  let X = Infinity,
    Z = Infinity
  const available = (p, x, z, far = 8) =>
    Math.abs(p.x - x) > far || Math.abs(p.z - z) > far || distance(p, x, z) > far
  function fits(spot, state) {
    const { x, z, dx, dz, lane } = spot
    if (state.launch) {
      const l = state.launch,
        dx = x - l.x,
        dz = z - l.z,
        t = dx * l.s - dz * l.c
      if (Math.abs(dx * l.c + dz * l.s) < (lane ? 18 : 3.8) && t > -16 && t < 155) return false
    }
    if (inMarket(x, z) || terrain(x, z) < -4.45) return false
    if (
      starts.some(([u, v]) => Math.hypot(x - u, z - v) < (lane ? 32 : 12)) ||
      jumps.some((j) => distance(j, x, z) < (lane ? 72 : 17))
    )
      return false
    if (state.traffic.some((t) => !available(t, x, z, lane ? 10 : t.g.userData.spec?.bus ? 8 : 5.9)))
      return false
    for (const step of [-1.63, 0, 1.63]) {
      const u = x + dx * step,
        v = z + dz * step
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
    for (let i = Math.floor((X - reach) / size); i <= Math.floor((X + reach) / size); i++)
      for (let j = Math.floor((Z - reach) / size); j <= Math.floor((Z + reach) / size); j++)
        for (const s of spots.get(i * 1000 + j) || []) {
          const d = distance(s, X, Z)
          if (d > reach || d < (moved > 150 ? (s.lane ? 29 : 9) : reach * 0.62)) continue
          candidates.push({ s, d: d * (s.lane ? 0.78 : 1) })
        }
    candidates.sort((a, b) => a.d - b.d)
    for (let i = pool.length - 1; i >= 0; i--) if (!state.traffic.includes(pool[i])) pool.splice(i, 1)
    const free = pool.filter(
      (t) => !t.hit && state.wp?.follow !== t && state.job?.t !== t && distance(t, X, Z) > reach + 31,
    )
    for (const { s } of candidates) {
      if (!free.length && pool.length >= limit) break
      if (!fits(s, state)) continue
      const angle = Math.atan2(s.dx, -s.dz),
        speed = s.lane ? 6.1 + s.model * 0.066 : 0
      let car = free.pop()
      if (!car) {
        car = spawn(s.model, s.x, s.z, angle, speed)
        pool.push(car)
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
      })
      car.g.visible = false
    }
  }
}
