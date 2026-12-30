import * as T from 'three'
import { box, group, clamp } from './art.js'
import { trafficCar } from './car.js'
import { recoveryCar } from './towing.js'
import { glowTexture } from './fireFX.js'

const amber = new T.MeshBasicMaterial({ color: 0xffb211 })
amber.color.multiplyScalar(2.3)
let glow
// Shared tyres, cradles and arm pivot across the local and remote rigs.
// The arm is built in world space so it can reach around a bend or across
// the camber of the road without stretching the loaded car.
export function spectacle(scene, spec, simple = false) {
  const root = group(scene),
    cradle = group(root)
  const { track, axle, radius } = spec
  const beam = box(root, 0x303641, 0, 0, 0, 0.238, 0.149, 1)
  const wire = box(root, 0x939aaa, 0, 0, 0, 0.03, 0.03, 1)
  const inner = box(beam, 0x87929c, 0, 0, 0.292, 0.843, 1.12, 0.442)
  inner.castShadow = false
  box(cradle, 0xeec236, 0, -0.035, 0, track * 2 + 0.368, 0.102, 0.174)
  if (!simple)
    for (const side of [-1, 1]) {
      box(cradle, 0x21232b, side * (track - 0.195), -0.061, 0, 0.092, 0.118, radius * 2.18)
      for (const dz of [-1, 1]) {
        box(cradle, 0xf4bd24, side * track, 0.041, dz * radius * 0.736, 0.413, 0.114, 0.117)
        box(cradle, 0x343944, side * (track + 0.149), 0.052, dz * radius * 0.738, 0.068, 0.124, 0.13)
      }
    }
  function line(part, x, y, z, X, Y, Z) {
    part.position.set((x + X) / 2, (y + Y) / 2, (z + Z) / 2)
    part.scale.z = Math.max(0.001, Math.hypot(x - X, y - Y, z - Z))
    part.lookAt(X, Y, Z)
  }
  function draw(p, t, u) {
    root.visible = u > 0
    if (!root.visible) return
    const c = Math.cos(p.angle),
      s = Math.sin(p.angle)
    const a = axle * Math.cos(t.pitch)
    const x = t.x + a * Math.sin(t.angle),
      z = t.z - a * Math.cos(t.angle),
      h = t.y + axle * Math.sin(t.pitch)
    const start = p.y - 2.91 * Math.sin(p.pitch)
    const v = clamp((u - 0.21) * 1.96, 0, 1)
    const X = p.x - s * 2.91,
      Z = p.z + c * 2.91
    const bx = X + (x - X) * v,
      bz = Z + (z - Z) * v,
      by = start + 0.396 + (h - start - 0.409) * v
    line(beam, X, start + 0.396, Z, bx, by, bz)
    line(
      wire,
      p.x - 2.65 * s,
      start + 1.98,
      p.z + 2.65 * c,
      x + Math.sin(t.angle) * 0.63,
      h + 0.294,
      z - Math.cos(t.angle) * 0.63,
    )
    cradle.visible = u > 0.21
    cradle.position.set(bx, by, bz)
    cradle.rotation.set(t.pitch, -t.angle, t.bank, 'YXZ')
  }
  return { root, draw }
}

export function towRig(scene, leg, road) {
  const t = recoveryCar(leg, road)
  const rig = (t.rig = trafficCar(scene, t.slot, false, true))
  t.g = rig.root
  t.g.visible = rig.shadowMesh.visible = false
  const lift = spectacle(scene, t.spec)
  const truck = group(scene)
  const lamps = []
  const bar = group(t.g, 0, t.spec.height * 0.47, t.spec.halfLength + 0.045)
  box(bar, 0x252936, 0, 0, 0, 1.24, 0.166, 0.043)
  for (const s of [-1, 1]) {
    box(bar, rig.tail, s * 0.381, 0, 0.037, 0.194, 0.107, 0.042)
    box(bar, amber, s * 0.534, 0, 0.037, 0.085, 0.109, 0.042)
    box(bar, 0xffd033, s * 0.132, 0, 0.029, 0.242, 0.12, 0.017)
    const flash = group(truck, s * 0.494, 2.208, -0.666)
    box(flash, amber, 0, 0, 0, 0.562, 0.144, 0.3)
    glow ??= glowTexture()
    const lamp = new T.Sprite(
      new T.SpriteMaterial({ map: glow, color: 0xffa329, blending: T.AdditiveBlending, depthWrite: false }),
    )
    lamp.scale.set(2.6, 1.82, 1)
    lamp.position.set(0, 0.028, 0.121)
    flash.add(lamp)
    lamps.push(lamp)
  }
  // A folding warning triangle stands just behind the disabled car.
  const sign = group(t.g, 0, 0.219, t.spec.halfLength + 1.45)
  box(sign, 0x31323d, 0, -0.153, 0, 0.55, 0.047, 0.156)
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3
    box(sign, rig.tail, Math.sin(a) * 0.138, -Math.cos(a) * 0.138, 0, 0.498, 0.061, 0.033).rotation.z = a
  }
  t.draw = (p, time) => {
    truck.position.set(p.x, p.y, p.z)
    truck.rotation.set(p.pitch, -p.angle, p.bank, 'YXZ')
    for (const [i, light] of lamps.entries()) {
      const beat = (time + 0.5 * i) % 1
      light.parent.visible = beat < 0.117 || (beat > 0.207 && beat < 0.335)
    }
    lift.root.visible = false
    if (!t.g.visible) return
    lift.draw(p, t, t.hooked ? 1 : t.winch)
    sign.visible = !t.hooked && t.winch < 0.05
    bar.visible = t.hooked || t.winch > 0.83
    t.g.position.set(t.x, t.y, t.z)
    t.g.rotation.set(t.pitch, -t.angle, t.bank, 'YXZ')
    rig.shadowMesh.position.set(t.x, t.ground + 0.037, t.z)
    rig.shadowMesh.rotation.set(t.groundPitch, -t.angle, t.groundBank, 'YXZ')
    rig.tail.color.set(0xff2720).multiplyScalar(p.stopping || !t.hooked ? 3 : 1.5)
    for (const [i, w] of rig.wheels.entries()) if (i % 2) w.rim.rotation.x = -t.dist / t.spec.radius
  }
  t.dispose = () => {
    for (const light of lamps) light.material.dispose()
    truck.removeFromParent()
    lift.root.removeFromParent()
    rig.dispose()
  }
  return t
}
