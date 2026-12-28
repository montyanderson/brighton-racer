import { suburbCount } from './device.js'
import { outer, polyline } from './streets.js'
import { floorAt } from './people.js'

// Reuse a small pool well outside the camera range. Never move a car that
// the player has taken, is following, or has just collided with.
export function suburbs(spawn, people) {
  const routes = outer.roads
    .filter(([n, w]) => n && w >= 6)
    .map(([, w, p]) => ({ p, w, l: polyline(p) }))
    .filter((r) => r.l.length > 48)
  const locals = people.slice(-suburbCount)
  const fleet = []
  let X = Infinity,
    Z = Infinity
  return (pos, state) => {
    if (Math.hypot(pos.x - X, pos.z - Z) < 64) return
    X = pos.x
    Z = pos.z
    if (X > -1980 && X < 2400 && Z > -640 && Z < 1310) return
    const nearby = []
    for (const r of routes) {
      const k = r.p.findIndex(([x, z]) => Math.hypot(X - x, Z - z) < 235)
      if (k < 0) continue
      let d = 0
      for (let j = 0; j < k; j++) d += Math.hypot(r.p[j + 1][0] - r.p[j][0], r.p[j + 1][1] - r.p[j][1])
      nearby.push({ ...r, d })
    }
    if (!nearby.length) return
    const distance = (r) => r.p.reduce((d, [x, z]) => Math.min(d, (X - x) ** 2 + (Z - z) ** 2), Infinity)
    for (const r of nearby) r.distance = distance(r)
    nearby.sort((a, b) => a.distance - b.distance)
    const far = (o) => Math.hypot(o.x - X, o.z - Z) > 270
    for (let k = 0; k < Math.min(locals.length, nearby.length * 3); k++) {
      const ped = locals[k]
      if (ped.fall || !far(ped)) continue
      const { p, w, l, d } = nearby[k % nearby.length]
      const lane = polyline(p, (k % 2 ? 1 : -1) * (w / 2 + 1))
      const distance = Math.min(
        l.length - 1,
        Math.max(1, d + (Math.sin(k * 4.53) * 0.42 + 0.5) * Math.min(115, l.length)),
      )
      lane.at(distance, ped.pt)
      const { x, z } = ped.pt
      if (Math.hypot(X - x, Z - z) < 32 || locals.some((o) => Math.hypot(o.x - x, o.z - z) < 5)) continue
      Object.assign(ped, {
        path: { length: lane.length * 2, position: lane.position },
        t: distance,
        x,
        z,
        vx: 0,
        vz: 0,
      })
      ped.g.position.set(x, floorAt(x, z), z)
    }
    let count = 0
    for (const { p, l, d, w } of nearby) {
      if (l.length < 89) continue
      const j = count++,
        car = fleet[j]
      if (j >= 12) break
      if (car && (!far(car) || car.hit || state.wp?.follow === car || !state.traffic.includes(car))) continue
      const reverse = j % 2 === 1
      const lane = polyline(reverse ? p.slice().reverse() : p, Math.min(2.18, w * 0.22))
      const progress = Math.min(l.length - 24, Math.max(10, (reverse ? l.length - d : d) + 42))
      const q = lane.at(progress, {})
      if (
        Math.hypot(q.x - X, q.z - Z) < 37 ||
        state.traffic.some((t) => Math.hypot(q.x - t.x, q.z - t.z) < 12)
      )
        continue
      const a = Math.atan2(q.dx, -q.dz)
      const t = car || (fleet[j] = spawn(j, q.x, q.z, a, 7.4))
      Object.assign(t, { lane, progress, x: q.x, z: q.z, angle: a, speed: 7.4, hit: 0, occupied: true })
    }
  }
}
