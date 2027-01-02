import { Group } from 'three'
import { bind, limbs as segments, bone } from './pattern.js'

// Rest positions also define the inverse bind offsets packed by stream.js.
export function skeleton(g = new Group()) {
  const joints = []
  function joint(parent, index, parentId = bone.pelvis) {
    const node = new Group()
    const offset = bind[index],
      base = bind[parentId]
    node.position.set(offset[0] - base[0], offset[1] - base[1], offset[2] - base[2])
    parent.add(node)
    joints[index] = node
    return node
  }
  const hips = joint(g, bone.pelvis)
  hips.position.y = 0.895
  const chest = joint(hips, bone.shirt)
  const head = joint(chest, bone.head)
  const limbs = segments.map((id) => {
    const hip = joint(hips, id.hip)
    const knee = joint(hip, id.knee, id.hip)
    const foot = joint(knee, id.foot, id.knee)
    const shoulder = joint(chest, id.shoulder)
    const elbow = joint(shoulder, id.elbow, id.shoulder)
    shoulder.rotation.z = id.s * 0.093
    return { s: id.s, hip, knee, foot, shoulder, elbow }
  })
  return { g, hips, chest, head, limbs, joints }
}
