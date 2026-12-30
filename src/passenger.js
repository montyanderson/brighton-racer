import { Vector3, Quaternion, Group, Mesh, SphereGeometry, MeshStandardMaterial } from 'three'

const down = new Vector3(0, -1, 0),
  forward = new Vector3(),
  axis = new Vector3(),
  joint = new Vector3(),
  target = new Vector3(),
  bend = new Vector3(),
  inverse = new Quaternion()
// A two-bone chain with a pole to keep knees forward and elbows clear of
// the fuel tank. All targets are in the local space of the rider's seat.
function reach(upper, lower, end, target, pole) {
  target.sub(upper.position)
  const a = lower.position.length(),
    b = end.length()
  const d = Math.min(a + b - 0.00001, Math.max(Math.abs(a - b) + 0.00001, target.length()))
  axis.copy(target).normalize()
  pole.addScaledVector(axis, -axis.dot(pole)).normalize()
  const h = (a * a + d * d - b * b) / (2 * d)
  joint
    .copy(axis)
    .multiplyScalar(h)
    .addScaledVector(pole, Math.sqrt(Math.max(0, a * a - h * h)))
  upper.quaternion.setFromUnitVectors(down, axis.copy(joint).normalize())
  inverse.copy(upper.quaternion).invert()
  lower.quaternion.setFromUnitVectors(end.normalize(), target.sub(joint).applyQuaternion(inverse).normalize())
}
function helmet() {
  const group = new Group()
  const dome = new SphereGeometry(1, 28, 20)
  const ceramic = new MeshStandardMaterial({ color: 0xf5f1df, metalness: 0.31, roughness: 0.26 })
  const trim = new MeshStandardMaterial({ color: 0x111820, roughness: 0.683 })
  const amber = new MeshStandardMaterial({ color: 0xedb430, metalness: 0.41 })
  const shade = new MeshStandardMaterial({ color: 0x213144, roughness: 0.097, metalness: 0.63 })
  function shell(m, x, y, z, w, h, d, shape = dome) {
    const piece = new Mesh(shape, m)
    piece.position.set(x, y, z)
    piece.scale.set(w, h, d)
    piece.castShadow = piece.receiveShadow = true
    group.add(piece)
    return piece
  }
  shell(ceramic, 0, 0.096, 0, 0.149, 0.176, 0.168)
  shell(trim, 0, 0.063, -0.054, 0.154, 0.103, 0.168)
  shell(shade, 0, 0.064, -0.067, 0.153, 0.088, 0.157)
  shell(ceramic, 0, -0.016, -0.066, 0.141, 0.066, 0.142)
  shell(trim, 0, -0.005, -0.205, 0.063, 0.016, 0.009)
  shell(trim, 0, -0.046, -0.031, 0.133, 0.037, 0.141)
  shell(amber, 0, 0.093, 0.001, 0.039, 0.183, 0.175)
  for (const s of [-1, 1]) {
    shell(trim, s * 0.047, 0.096, 0, 0.012, 0.169, 0.164)
    shell(amber, s * 0.149, 0.073, -0.038, 0.013, 0.024, 0.022)
  }
  return group
}
function ride(legs, actor, torso, head, spec, sway, cockpit) {
  const {
    bike,
    grips: [x, h, z],
  } = spec
  const [, seat, back] = spec.seat
  const lean = spec.quad
    ? -0.223
    : bike === 'race'
      ? -0.744
      : bike === 'cross'
        ? -0.3
        : bike === 'step'
          ? -0.14
          : -0.164
  actor.scale.setScalar(0.97)
  torso.rotation.set(lean, 0, sway * 0.08)
  head.visible = !cockpit
  head.rotation.set(-lean * 0.864, -sway * 0.257, 0)
  const step = bike === 'step',
    sport = bike === 'race'
  for (const { hip, knee, foot, shoulder, elbow, s } of legs) {
    for (const n of shoulder.children) if (n !== elbow) n.visible = !cockpit
    const d = spec.quad ? -0.028 : step ? -0.098 : sport ? 0.249 : bike === 'cross' ? 0.054 : -0.207
    target
      .set(
        (spec.quad ? 0.351 : step ? 0.145 : 0.245) * s,
        (step ? 0.434 : spec.radius + 0.039) - seat,
        d - back,
      )
      .divideScalar(0.97)
    reach(hip, knee, forward.copy(foot.position), target, bend.set(0.38 * s, 0, -1))
    foot.quaternion.copy(hip.quaternion).multiply(knee.quaternion).invert()
    target
      .set(s * x, h - seat, z - back)
      .divideScalar(0.97)
      .applyQuaternion(inverse.copy(torso.quaternion).invert())
    reach(shoulder, elbow, forward.set(0.029 * s, -0.323, -0.091), target, bend.set(0.472 * s, -1, 0.249))
  }
}
// Repose the existing tailored model. The seat and the walking rig have
// separate transforms, but all garment meshes and textures stay shared.
export function seatedDriver(driver) {
  let actor, torso, head, legs, garment, lid
  function build() {
    actor = driver.g.clone()
    actor.name = 'Seated driver'
    const bones = new Map()
    function link(src, dst) {
      bones.set(src, dst)
      src.children.forEach((child, i) => link(child, dst.children[i]))
    }
    link(driver.g, actor)
    garment = bones.get(driver.outfit?.torso)
    torso = bones.get(driver.chest)
    head = bones.get(driver.head)
    torso.parent.position.y = 0
    legs = driver.limbs.map(({ hip, knee, foot, shoulder, elbow, s }) => ({
      hip: bones.get(hip),
      knee: bones.get(knee),
      foot: bones.get(foot),
      shoulder: bones.get(shoulder),
      elbow: bones.get(elbow),
      s,
    }))
  }
  return function sit(parent, x = 0, y = 0, z = 0, pose = 'car', sway = 0, cockpit = false) {
    if (!parent) {
      if (actor?.parent) actor.removeFromParent()
      return
    }
    if (!actor) build()
    if (actor.parent !== parent) parent.add(actor)
    actor.position.set(x, y, z)
    actor.visible = true
    actor.scale.setScalar(pose === 'car' ? 0.87 : 1.015)
    actor.rotation.set(0, 0, 0)
    if (garment) garment.visible = !cockpit
    const zip = pose === 'zip'
    const mounted = pose?.bike || pose?.quad
    if ((mounted || zip) && !lid) {
      lid = helmet()
      head.add(lid)
    }
    if (lid) for (const c of head.children) c.visible = c === lid ? !!mounted || zip : !mounted && !zip
    if (mounted) return ride(legs, actor, torso, head, pose, sway, cockpit)
    head.visible = true
    if (zip) {
      torso.rotation.set(0.106 + 0.16 * sway, 0, 0)
      head.rotation.set(-torso.rotation.x - 0.062, 0, 0)
      for (const { hip, knee, foot, shoulder, elbow, s } of legs) {
        for (const n of shoulder.children) n.visible = true
        hip.rotation.set(0.764 + 0.751 * sway, 0, s * 0.096)
        knee.rotation.set(-0.391 - 0.558 * sway, 0, 0)
        foot.rotation.set(-0.137, 0, 0)
        target.set(0.22 * s, 1.181, -0.151).applyQuaternion(inverse.copy(torso.quaternion).invert())
        reach(shoulder, elbow, forward.set(0.029 * s, -0.323, -0.091), target, bend.set(0.365 * s, -1, -0.24))
      }
      return
    }
    const jet = pose === 'jet',
      saddle = pose === 'carousel' || jet,
      slide = pose === 'slide',
      car = pose === 'car'
    torso.rotation.set(jet ? -0.294 : car ? 0.099 : slide ? 0.145 : -0.067, 0, sway * 0.046)
    head.rotation.set(-torso.rotation.x * 0.8, -sway * 0.187, 0)
    for (const { hip, knee, foot, shoulder, elbow, s } of legs) {
      for (const n of shoulder.children) n.visible = true
      hip.rotation.order = 'ZXY'
      hip.rotation.set(
        jet ? 1.029 : saddle ? 0.782 : 1.467,
        saddle ? -s * 0.354 : 0,
        s * (saddle ? 0.32 : 0.073),
      )
      knee.rotation.set(slide ? -0.314 : saddle ? -0.861 : car ? -0.701 : -1.381, 0, 0)
      foot.rotation.set(car ? -0.348 : slide ? -0.724 : 0, 0, 0)
      shoulder.rotation.set(
        (jet ? 1.153 : slide ? 0.249 : car ? 0.965 : 0.799) + s * sway * 0.186,
        0,
        s * 0.15,
      )
      elbow.rotation.set(jet ? 0.623 : slide ? 0.558 : car ? 0.832 : 1.232, 0, 0)
    }
  }
}
