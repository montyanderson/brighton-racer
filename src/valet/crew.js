import { Vector3 } from 'three'
import { illuminated } from '../illumination.js'
import { counterTeam } from '../pedestrians/counter.js'
import { pressureWash } from './pressure.js'
import { wizard } from './plan.js'
import { marine } from './kit.js'

// Each cleaner follows one side of the car. The feet track the slab
// and the water leaves the animated wrist even on low detail settings.
export function cleaningTeam(scene, site) {
  const staff = counterTeam(scene, site.name, illuminated)
  const tools = []
  let pressure
  const tight = site === wizard
  const half = tight ? 1.692 : 2.128
  const end = tight ? 4.418 : 8.638
  for (const lane of site.lanes)
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1
      const v = i ? 1.171 : end
      const start = site.point(lane + s * half, v)
      const person = staff.add(
        ...start,
        i ? 0x21578f : marine,
        true,
        site.ground(v) + 0.158,
        s * 1.57 - site.heading,
        0x172c48,
      )
      const [x, z] = site.point(lane + s * (site.pitch * 0.5 - 0.18), end + 0.837)
      const feed = new Vector3(x, site.level + 1.782, z)
      tools.push({ contact: new Vector3(), i, s, person, lane, v, home: v, feed })
    }
  return {
    update(dt, focus, cycle) {
      const active = cycle && !cycle.finished && cycle.site === site
      const wash = active && cycle.elapsed >= -0.261
      if (wash) pressure ??= pressureWash(scene)
      const p = focus
      const [u, v] = site.local(p.x, p.z)
      for (const item of tools) {
        const { i, s, person, lane, home } = item
        const working = wash && cycle.lane === lane
        const q = working ? cycle.rig.soil.body : null
        const t = working ? Math.max(0, cycle.elapsed) : 0
        const along = working ? v + q.y * (1 - 2 * (cycle.z ?? 1)) : home
        const dest = working ? Math.max(0.914, Math.min(end, along * 0.61 + v * 0.39)) : home
        const step = Math.max(-dt * 1.68, Math.min(dt * 1.68, dest - item.v))
        item.v += step
        person.stepDistance = item.distance = Math.abs(step)
        const side = lane + s * half
        const g = person.g
        g.position.set(
          site.x + side * site.c - item.v * site.s,
          site.ground(item.v) + 0.158,
          site.z + side * site.s + item.v * site.c,
        )
        let yaw = s * 1.57 - site.heading
        if (working) {
          const lift = 0.5 + 0.5 * Math.sin(t * 6.9 + i * 1.63)
          const region = Math.max(0, 1 - Math.abs(v - along) / q.y)
          const cab = cycle.rig.spec.seat && !cycle.rig.hood?.raised && region > 0.29
          const height = 0.221 + (q.w - 0.236) * (0.569 + 0.431 * region) * lift * (cab ? 0.63 : 1)
          const x = u + s * q.x * (0.926 - lift * lift * (cab ? 0.113 : 0.611))
          const z = along + 0.185 * Math.sin(t * 8.83 + i)
          item.pitch = Math.atan2(height - 0.907, Math.hypot(x - side, z - item.v))
          item.contact.set(
            site.x + x * site.c - z * site.s,
            site.ground(z) + 0.158 + height,
            site.z + x * site.s + z * site.c,
          )
          const arc = Math.atan2(z - item.v, Math.abs(x - side))
          yaw += arc * s * 0.827
        }
        item.working = working
        g.rotation.y += (yaw - g.rotation.y) * (1 - Math.exp(-dt * 12))
      }
      staff.update(dt, focus, pose)
      if (pressure) {
        for (const { i, working, person, contact, feed } of tools)
          if (working) pressure.lance(i, site, person, contact, feed)
        pressure.finish(cycle)
      }
    },
  }
  function pose(person, j) {
    const item = tools[j]
    if (!item.working && !item.distance) return
    const { i, pitch, distance, working, s } = item
    if (distance)
      for (const leg of person.limbs) {
        // A half-step sideways keeps both hands pointed at the panel.
        leg.hip.rotation.z += leg.hip.rotation.x * s * 0.746
        leg.hip.rotation.x *= 0.58
      }
    if (!working) return
    const l = person.limbs[i],
      r = person.limbs[1 - i]
    person.head.rotation.x = pitch * 0.458
    person.chest.rotation.x = -0.108 + pitch * 0.19
    l.shoulder.rotation.set(0.528 + pitch * 0.68, 0, -0.257 * s)
    l.elbow.rotation.set(1.162 + pitch * 0.426, 0, -0.183 * s)
    r.shoulder.rotation.set(0.859 + pitch * 0.47, 0, 0.272 * s)
    r.elbow.rotation.set(1.094 + pitch * 0.487, 0, 0.49 * s)
  }
}
