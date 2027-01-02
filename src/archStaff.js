import * as T from 'three'
import { character } from './people.js'
import { rigBuffers } from './rigBuffers.js'
import { edgePoint, edgeAngle, terraceY, bayU } from './piazzaPlan.js'
import { mobile, safe } from './device.js'

const staff = [
  [bayU(74) + 0.773, -3.451, 0xb17248, 0x342721, 0x28313e, 0x4a3828],
  [bayU(77) - 0.4, -3.442, 0xe0ac7a, 0x5c3a28, 0x204892, 0x213352],
  [bayU(87) - 0.547, -3.43, 0x874d34, 0x201820, 0xebe6d9, 0x27343b],
  [bayU(93) + 0.856, -3.451, 0xedb78b, 0x976944, 0x1d2427, 0x39382c],
  [bayU(104) - 0.94, -3.463, 0xd6a07d, 0xbab0a3, 0xc9dee8, 0x353854],
  [184.285, 4.549, 0xba8564, 0x473a2c, 0xf1edde, 0x69843b],
  [250.77, 2.919, 0xe5b088, 0x272123, 0xf1f1e7, 0x26314b],
  [270.33, 3.429, 0x714335, 0x212024, 0x373537, 0xab7759],
].map(([u, d, ...kit], i) => {
  const [x, z] = edgePoint(u, d)
  return { x, z, y: terraceY(u, d), kit, i }
})

function counter(parent, p) {
  const [skin, hair, shirt, apron] = p.kit
  const person = character(false, {
    skin,
    hair,
    shirt,
    apron,
    trim: 0xffefd9,
    bun: p.i % 2 === 0,
    shorts: 0x303031,
    scale: 0.989 + (p.i % 3) * 0.024,
  })
  // Counters are closed down to the floor. Cull the lower body behind
  // the fascia, including legs which could poke through on the slope.
  person.g.updateMatrixWorld()
  person.parts = person.parts.filter(({ node }) => node.matrixWorld.elements[13] > 0.87)
  const root = new T.Group()
  parent.add(root)
  const upload = rigBuffers(root, [person], !mobile)
  const { g, chest, head, limbs } = person
  g.position.set(p.x, p.y, p.z)
  g.rotation.y = Math.PI - edgeAngle
  return (pos, t, visible) => {
    root.visible = visible
    if (!visible) return
    const dx = pos.x - p.x,
      dz = pos.z - p.z
    const toward = dz * Math.cos(edgeAngle) - dx * Math.sin(edgeAngle)
    const serving = toward > 0 && toward < 2.842 && Math.abs(dx) < 2.5 && Math.abs(p.y - pos.y) < 1
    const yaw = serving
      ? -Math.atan2(dx * Math.cos(edgeAngle) + dz * Math.sin(edgeAngle), toward)
      : 0.312 * Math.sin(t * 0.576)
    const tilt = (1 + Math.sin(t * 1.09)) * 0.5
    head.rotation.set(serving ? 0.031 : -0.127 * tilt, yaw * 0.61, 0)
    chest.rotation.set(-0.039 - tilt * 0.076, yaw * 0.377, 0)
    for (const { shoulder, elbow, s } of limbs) {
      const reach = (1 + Math.sin(t * 1.313 + s * 1.31)) * 0.5
      shoulder.rotation.x = 0.543 + reach * 0.361
      shoulder.rotation.z = -s * 0.108
      elbow.rotation.x = 1.096 + 0.217 * tilt
    }
    g.updateMatrixWorld()
    upload()
  }
}

export function archStaff(node) {
  // Draw only nearby rooms and stagger creation across the promenade.
  // No background timers or rig allocations on the other side of town.
  let last = 0
  const people = []
  node.userData.update = (p) => {
    const time = performance.now() * 0.001
    if (time - last < (mobile ? 0.054 : 0.032)) return
    last = time
    for (const person of staff) {
      const range = safe ? 12 : mobile ? 17 : 24
      const visible =
        Math.abs(p.y - person.y) < 4.42 && (p.x - person.x) ** 2 + (p.z - person.z) ** 2 < range * range
      const i = person.i
      if (visible && !people[i]) people[i] = counter(node, person)
      people[i]?.(p, time + i * 17.4, visible)
    }
  }
}
