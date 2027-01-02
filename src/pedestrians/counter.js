import { mobile, safe } from '../device.js'
import { skeleton } from './rig.js'
import { walkCycle, attend } from './motion.js'
import { apron, dress } from './wardrobe.js'
import { streamPeople } from './stream.js'

const skin = [0xcf9168, 0x83523e, 0xdba988, 0x8a5d42, 0x603c31, 0xb17760, 0xe5ae87]
const hair = [0x281d1a, 0x734532, 0x472c29, 0x171716, 0xa2764b, 0x49342f]

// A fixed counter team is independent of the global traffic generator.
// Keep the same uniforms, faces and positions on every return visit.
export function counterTeam(room, label = '', light) {
  const models = streamPeople(room, { mobile, safe, light })
  const staff = []
  let hash = 739
  for (const ch of label) hash = (Math.imul(hash, 31) + ch.codePointAt(0)) >>> 0
  function add(x, z, colour, cap = false, y = 0, yaw = Math.PI, tint = 0x22252b, id = staff.length) {
    const index = (hash + Math.imul(id + 256, 3943)) % 9973
    const style = apron + (cap ? 0 : 1 + (index % 2))
    const p = skeleton()
    p.outfit = dress(
      index,
      skin[index % skin.length],
      hair[index % hair.length],
      0x222935,
      0xfce7bc,
      0x181b21,
      0.975 + (index % 31) * 0.002,
      { style, shirt: colour, apron: tint },
    )
    const scale = p.outfit.height
    p.g.position.set(x, y, z)
    p.g.rotation.y = yaw
    p.g.scale.set(scale * p.outfit.width, scale, scale)
    p.animate = walkCycle(p, index, p.outfit)
    p.staffIndex = staff.length
    staff.push(p)
    return p
  }
  function update(dt, focus, pose) {
    models.start()
    for (const p of staff) {
      const v = p.g.position
      const d = (v.x - focus.x) ** 2 + (v.z - focus.z) ** 2
      if (d > (safe ? 40 : 79) ** 2) continue
      p.animate(p.stepDistance || 0, dt)
      attend(p, focus, dt)
      const t = p.outfit.clock
      const greet = Math.max(0, 1 - d / 23)
      const work = Math.sin(t * 1.86)
      p.chest.rotation.x -= 0.085 + 0.034 * work
      p.head.rotation.x -= 0.143 * (1 - greet)
      p.limbs[0].shoulder.rotation.x = 0.385 + 0.212 * work
      p.limbs[0].elbow.rotation.x = 0.88 + 0.239 * Math.cos(t * 1.87)
      p.limbs[1].shoulder.rotation.x = 0.213 + greet * 0.384
      p.limbs[1].elbow.rotation.x = 0.446 + greet * (0.55 + 0.321 * Math.sin(t * 2.4))
      pose?.(p, p.staffIndex)
      p.g.updateMatrixWorld(true)
      models.add(p, Math.sqrt(d))
    }
    models.finish()
  }
  return { add, update, dispose: models.dispose }
}
