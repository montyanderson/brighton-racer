import { box, group, orb, pole, mesh, mix, clamp } from './art.js'
import { drivingSurface } from './surface.js'
const uniform = {
  medic: true,
  scale: 1.018,
  trim: 0xd3e3b6,
  shirt: 0x0d614d,
  shorts: 0x125042,
  skin: 0xb77c56,
  hair: 0x2f221b,
  bun: true,
}
const ease = (v, start, end) => {
  const t = clamp((v - start) / (end - start), 0, 1)
  return t * t * (3 - 2 * t)
}
// A single cot and crew member serve every shift. Keep the caster frame
// clear of the back step before sliding the mattress into the patient bay.
export function transfer(scene, customer) {
  const root = group(scene)
  root.name = 'Stretcher crew'
  root.visible = false
  const attendant = customer(root, uniform)
  const bed = group(root)
  const legs = group(bed)
  const green = 0x156656,
    aluminium = 0xb8c4c9,
    tyre = 0x30363d,
    orange = 0xeb7934
  box(bed, green, 0, -0.053, 0, 0.612, 0.074, 1.919)
  box(bed, 0xbde2de, 0, 0.032, 0, 0.567, 0.115, 1.867)
  mesh(bed, orb, 0xfcf8ed, 0, 0.14, -0.701, 0.428, 0.126, 0.44)
  const blanket = group(bed)
  mesh(blanket, orb, 0x588aa2, 0, 0.194, 0.162, 0.489, 0.253, 1.529)
  mesh(blanket, orb, 0x71b1bf, 0, 0.222, -0.212, 0.533, 0.293, 0.699)
  mesh(blanket, orb, 0xe4eded, 0, 0.278, -0.423, 0.481, 0.176, 0.182)
  mesh(bed, orb, 0x4e3325, 0, 0.247, -0.688, 0.258, 0.275, 0.294)
  mesh(bed, orb, 0xe3ab84, 0, 0.302, -0.651, 0.229, 0.223, 0.267)
  mesh(bed, orb, 0xe3ab84, 0, 0.415, -0.64, 0.046, 0.062, 0.047)
  for (const s of [-1, 1]) {
    mesh(bed, orb, 0x482e26, 0.053 * s, 0.4, -0.687, 0.036, 0.015, 0.013)
    box(bed, orange, s * 0.301, 0.146, 0.008, 0.036, 0.039, 1.457)
    box(bed, tyre, 0, -0.062, s * 0.949, 0.633, 0.047, 0.064)
    box(legs, orange, s * 0.233, -0.404, 0, 0.045, 0.933, 0.055).rotation.x = 0.832
    box(legs, aluminium, s * 0.181, -0.404, 0, 0.045, 0.933, 0.055).rotation.x = -0.832
    box(legs, aluminium, s * 0.212, -0.696, 0, 0.06, 0.075, 1.469)
    for (const k of [-1, 1]) {
      mesh(legs, pole, tyre, s * 0.22, -0.796, k * 0.658, 0.144, 0.077, 0.144).rotation.z = Math.PI / 2
      box(bed, aluminium, s * 0.306, 0.025, k * 0.681, 0.034, 0.274, 0.032)
    }
  }
  let doors
  function open(value) {
    if (!doors) return
    doors[0].rotation.y = -value * 1.785
    doors[1].rotation.y = value * 1.785
  }
  function hide() {
    root.visible = false
    open(0)
    doors = null
  }
  function draw(run, p, car, dt, time, cx, cz) {
    doors = car.doors
    const leg = run.route.legs[run.index]
    const progress = run.progress
    const load = leg.pick
    open(ease(progress, 0, 0.164) * (1 - ease(progress, 0.856, 1)))
    root.visible = (load || progress > 0) && Math.hypot(leg.x - p.x, leg.z - p.z) < 69
    if (!root.visible) return
    const u = load ? progress : 1 - progress
    const roll = ease(u, 0.091, 0.394),
      line = ease(u, 0.309, 0.534),
      stow = ease(u, 0.516, 0.833)
    const fold = ease(u, 0.46, 0.631)
    const s = Math.sin(p.angle),
      c = Math.cos(p.angle)
    // First roll alongside, then cross behind the doors. Use the driver's
    // actual stopping place. A centred van still needs room to unload.
    const back = load ? (cx - p.x) * -s + (cz - p.z) * c : 4.621
    const across = load ? (cx - p.x) * c + (cz - p.z) * s : 2.932
    const z = mix(mix(back, 5.697, roll), 1.733, stow),
      x = across * (1 - (load ? line : ease(u, 0.013, 0.307)))
    const X = p.x + x * c - z * s,
      Z = p.z + x * s + z * c
    const y = drivingSurface(X, Z, time, false)
    const angle =
      leg.angle +
      (load ? 0 : Math.PI * 0.5 * (1 - ease(u, 0.09, 0.362))) +
      Math.atan2(Math.sin(p.angle - leg.angle), Math.cos(p.angle - leg.angle)) * ease(u, 0.05, 0.48)
    bed.rotation.set(stow * p.pitch, -angle, stow * p.bank, 'YXZ')
    bed.position.set(X, mix(y + 0.869, p.y + 0.808 - p.pitch * z, fold), Z)
    legs.scale.y = 1 - 0.866 * fold
    legs.visible = fold < 0.999
    blanket.scale.y = 1 + 0.014 * Math.sin(time * 2.14)
    const behind = Math.max(4.659, z + 1.307)
    const ax = p.x + x * c - behind * s,
      az = p.z + x * s + behind * c
    const keep = 1 - ease(u, 0.426, 0.677)
    const wx = mix(ax, X - Math.sin(angle) * 1.322, keep),
      wz = mix(az, Z + Math.cos(angle) * 1.322, keep)
    attendant(wx, drivingSurface(wx, wz, time, false), wz, angle, u > 0.05 && u < 0.725, false, time, dt)
  }
  return { draw, hide }
}
