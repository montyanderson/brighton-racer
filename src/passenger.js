// Repose the existing tailored model. The seat and the walking rig have
// separate transforms, but all garment meshes and textures stay shared.
export function seatedDriver(driver) {
  let actor, torso, head, legs
  function build() {
    actor = driver.g.clone()
    actor.name = 'Seated driver'
    const bones = new Map()
    function link(src, dst) {
      bones.set(src, dst)
      src.children.forEach((child, i) => link(child, dst.children[i]))
    }
    link(driver.g, actor)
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
  return function sit(parent, x = 0, y = 0, z = 0, pose = 'car', sway = 0) {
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
    const jet = pose === 'jet',
      saddle = pose === 'carousel' || jet,
      slide = pose === 'slide',
      car = pose === 'car'
    torso.rotation.set(jet ? -0.294 : car ? 0.099 : slide ? 0.145 : -0.067, 0, sway * 0.046)
    head.rotation.set(-torso.rotation.x * 0.8, -sway * 0.187, 0)
    for (const { hip, knee, foot, shoulder, elbow, s } of legs) {
      hip.rotation.order = 'ZXY'
      hip.rotation.set(
        jet ? 1.029 : saddle ? 0.782 : 1.467,
        saddle ? -s * 0.354 : 0,
        s * (saddle ? 0.32 : 0.073),
      )
      knee.rotation.x = slide ? -0.314 : saddle ? -0.861 : car ? -0.701 : -1.381
      foot.rotation.x = car ? -0.348 : slide ? -0.724 : 0
      shoulder.rotation.set(
        (jet ? 1.153 : slide ? 0.249 : car ? 0.965 : 0.799) + s * sway * 0.186,
        0,
        s * 0.15,
      )
      elbow.rotation.x = jet ? 0.623 : slide ? 0.558 : car ? 0.832 : 1.232
    }
  }
}
