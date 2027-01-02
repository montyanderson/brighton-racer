import * as T from 'three'
import { innerScreen } from './laminate.js'

// Show the actual bonnet, front tyres, pipes and fenders in the cockpit.
// Select faces from the dentable panels. One private index buffer per
// material keeps the dashboard, seats, roof and second wheel out of view.
// Both views read the same positions, normals, livery and damage.
function buildNose(car, eyeX, eyeY, eyeZ) {
  const group = new T.Group()
  group.name = 'Bonnet'
  const links = [],
    hinges = []
  const open = !!car.spec.seat
  for (const panel of car.body.children) {
    if (!panel.isMesh || car.bags.includes(panel) || panel.material.userData.coat === 'glass') continue
    const src = panel.geometry
    if (!src.index) continue
    const { position } = src.attributes
    const indices = src.index.array
    const faces = []
    const near = eyeZ - (open ? 0.867 : 0.973)
    const belt = eyeY - (open ? 0.071 : 0.119)
    const keep = (i) => position.getZ(i) < near && position.getY(i) < belt
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i],
        b = indices[i + 1],
        c = indices[i + 2]
      if (keep(a) && keep(b) && keep(c)) faces.push(a, b, c)
    }
    if (!faces.length) continue
    const geometry = new T.BufferGeometry()
    for (const [key, attr] of Object.entries(src.attributes)) {
      const copy = new T.BufferAttribute(attr.array, attr.itemSize, attr.normalized)
      geometry.setAttribute(key, copy)
      links.push([copy, attr])
    }
    geometry.setIndex(faces)
    const part = new T.Mesh(geometry, panel.material)
    part.receiveShadow = true
    part.frustumCulled = false
    if (src.userData.joint) hinges.push([part, panel])
    group.add(part)
  }
  const syncRoof = car.hood?.inside(group)
  const screen = innerScreen(group, car, eyeX, eyeY, eyeZ)
  return {
    group,
    sync(aspect) {
      syncRoof?.()
      for (const [part, panel] of hinges) {
        part.visible = panel.visible
        part.position.copy(panel.position)
        part.quaternion.copy(panel.quaternion)
      }
      screen?.sync(aspect)
      group.position.copy(car.body.position)
      group.quaternion.copy(car.body.quaternion)
      for (const [copy, attr] of links) copy.version = attr.version
    },
    dispose() {
      screen?.dispose()
      group.removeFromParent()
      for (const child of group.children) child.geometry?.dispose()
    },
  }
}

// Account for a tall roof load and unusually low cockpits independently
// of the height used by collisions and the exterior camera.
const eyePositions = {
  solent: [0.355, 1.016, 0.027],
  krait: [0, 0.979, -0.188],
  morrow: [0.361, 1.022, -0.099],
  ray: [0.365, 1.083, -0.167],
  sable: [0.376, 1.149, 0.374],
  fulmar: [0, 0.978, -0.019],
  stanmer: [0.421, 1.769, -0.25],
  southdown: [0.556, 2.214, -2.909],
  porter: [0.368, 1.701, -0.881],
  howler: [0.428, 1.234, -0.015],
  shepherd: [0.443, 1.792, -0.077],
  pantech: [0.611, 2.292, -2.797],
  razorbill: [0.261, 0.947, -0.124],
  meridian: [0.366, 1.016, -0.062],
  marlin: [0.344, 0.995, -0.045],
}
export function driverView(camera, car, p, tilt) {
  const { spec } = car
  const cabin = eyePositions[car.root.userData.type]
  const eyeX = cabin?.[0] ?? spec.seat?.[0] ?? (spec.bus ? 0.536 : 0.378)
  const eyeY = cabin
    ? cabin[1]
    : spec.bus
      ? 1.863
      : spec.seat
        ? spec.seat[1] + 0.633
        : Math.min(2.186, Math.max(1.119, spec.height - 0.173))
  const eyeZ = cabin
    ? cabin[2]
    : spec.bus
      ? -3.89
      : spec.seat
        ? spec.seat[2] - 0.053
        : spec.height > 1.97
          ? -((spec.halfLength ?? 2.31) - 1.167)
          : -0.12
  const nose = (car.nose ??= buildNose(car, eyeX, eyeY, eyeZ))
  if (!nose.group.parent) car.root.add(nose.group)
  nose.sync(camera.aspect)
  camera.position.set(eyeX, eyeY, eyeZ)
  car.body.localToWorld(camera.position)
  car.body.getWorldQuaternion(camera.quaternion)
  camera.rotateY(-p.look)
  camera.rotateX(-0.077 - tilt * 0.51)
}
