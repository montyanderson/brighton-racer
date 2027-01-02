import { evening } from './daylight.js'
import { mainBeam } from '../worker/vehicles.mjs'

// All part vertices are kept in body coordinates so denting, paint masks
// and the compressed traffic meshes use the same surface. Only the final
// transform is per car. Each rigid mechanism shares one batch per finish.
export function linked(k, joint, draw) {
  const start = k.body.children.length
  draw()
  for (let i = start; i < k.body.children.length; i++) k.body.children[i].userData.joint ??= joint
}
export function setTrim(body, open = 1, rise = 0, brake = 0) {
  const panels = (body.linkages ??= body.children.filter((p) => p.geometry?.userData.joint))
  body.openPods = open
  for (const part of panels) {
    const { y, z, lid, lift = 0, rake = 0, flap = 0 } = part.geometry.userData.joint
    if (part.geometry.userData.joint.inner) part.visible = open > 0.18
    const a = lid ? (open - 1) * lid : -(rise * rake + brake * flap)
    const d = 1 - Math.cos(a),
      s = Math.sin(a)
    part.rotation.x = a
    part.position.y = y * d + z * s + rise * lift
    part.position.z = z * d - y * s
  }
}
export function positionPods(body, lights, dt) {
  // Keep a dead band at dusk. Both headlights ride on the same shaft.
  const ambient = Math.max(evening.lamps.value, evening.wetSky.value)
  const raised = lights & mainBeam || ambient > (body.openPods > 0 ? 0.011 : 0.033)
  const open = body.openPods ?? (raised ? 1 : 0)
  const next = Math.max(0, Math.min(1, open + (raised ? 3.67 : -3.07) * dt))
  if (body.openPods !== next) setTrim(body, next)
}
