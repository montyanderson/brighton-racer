import * as T from 'three'
import { mobile, safe } from './device.js'
import { tile, blob } from './art.js'
import { relief } from './grade.js'
import { colonies, pose, startled } from './gullPlan.js'
import { plumage, feathers } from './herringGull.js'

export function herringGulls(scene, camera) {
  const groups = new Map()
  const reach = safe ? 86 : mobile ? 129 : 229
  const close = safe ? 8 : mobile ? 14 : 29
  const limit = close + (safe ? 16 : mobile ? 27 : 57)
  const threshold = mobile ? 15 : 27
  const mat = feathers()
  const temp = new T.Object3D()
  const sorted = []
  const cell = (x) => Math.floor(x / 176)
  for (const b of colonies(relief)) {
    const i = cell(b.x)
    if (!groups.has(i)) groups.set(i, [])
    groups.get(i).push(b)
    b.draw = {}
  }
  const draw = (name, geo, material, count) => {
    const mesh = new T.InstancedMesh(geo, material, count)
    mesh.name = name
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.matrixAutoUpdate = mesh.visible = mesh.frustumCulled = false
    mesh.count = 0
    scene.add(mesh)
    return mesh
  }
  const batch = (near, count) => {
    const geometry = plumage(near)
    const movement = new T.InstancedBufferAttribute(new Float32Array(count * 4), 4)
    movement.setUsage(T.DynamicDrawUsage)
    geometry.setAttribute('movement', movement)
    const mesh = draw(near ? 'Perching gulls' : 'Distant gulls', geometry, mat, count)
    mesh.receiveShadow = !mobile
    return mesh
  }
  const detailed = batch(true, close),
    distant = batch(false, limit)
  const shadow = draw('Gull contact', tile, blob, close)
  const meshes = [detailed, distant, shadow]
  // Visibility is independent of flight time. Animals behind the driver
  // can still react and complete their approach while outside the frame.
  const view = new T.Frustum(),
    clip = new T.Matrix4(),
    bounds = new T.Sphere()
  bounds.radius = 1.08
  const nearest = (a, b) => a.d2 - b.d2
  return (point, state, shore) => {
    const p = state.ride?.flight?.p || point
    if (shore < -reach - 98 || p.y > reach + 24) {
      for (const mesh of meshes) mesh.visible = false
      return
    }
    camera.updateMatrixWorld()
    view.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    const t = state.time
    const horn = t - (state.hornAt ?? -Infinity) < 0.54
    const speed = Math.abs(state.P.speed)
    const peers = state.peers
    const r = reach + 88
    sorted.length = 0
    for (let i = cell(p.x - r), last = cell(p.x + r); i <= last; i++) {
      const birds = groups.get(i)
      if (!birds) continue
      for (const b of birds) {
        const dx = p.x - b.x,
          dz = p.z - b.z
        if (dx * dx + dz * dz > r * r) continue
        let near = false
        if (!b.air && Math.abs(dx) < 71 && Math.abs(dz) < 71) {
          near = startled(b, p, horn, speed, !!state.P.walk && !p.plane)
          if (!near && peers?.size)
            for (const other of peers.values()) {
              if (
                other.kind >= -2 &&
                startled(b, other, t - (other.hornAt ?? -Infinity) < 0.54, 4.8, other.kind === -2)
              ) {
                near = true
                break
              }
            }
        }
        const a = pose(b, t, near, b.draw)
        const x = p.x - a.x,
          z = p.z - a.z,
          y = p.y - a.y
        b.d2 = x * x + z * z + y * y
        if (b.d2 >= reach * reach) continue
        bounds.center.set(a.x, a.y + 0.24, a.z)
        if (view.intersectsSphere(bounds)) sorted.push(b)
      }
    }
    sorted.sort(nearest)
    for (const mesh of meshes) mesh.count = 0
    for (let i = 0, n = Math.min(limit, sorted.length); i < n; i++) {
      const b = sorted[i],
        a = b.draw
      const mesh = i < close && b.d2 < threshold * threshold ? detailed : distant
      const slot = mesh.count++
      temp.position.set(a.x, a.y, a.z)
      temp.rotation.set(a.pitch, -a.angle, a.bank, 'YXZ')
      temp.scale.setScalar(b.scale)
      temp.updateMatrix()
      mesh.setMatrixAt(slot, temp.matrix)
      mesh.geometry.attributes.movement.setXYZW(slot, a.spread, a.flap, a.wrist, a.head)
      if (i < close && b.footprint && a.lift < 1.7 && b.d2 < 32 * 32) {
        const d = (1 - a.lift / 1.7) * b.footprint
        temp.position.set(b.x, b.y + 0.009, b.z)
        temp.rotation.set(0, -b.angle, 0)
        temp.scale.set(2 * d, 1, 1.24 * d)
        temp.updateMatrix()
        shadow.setMatrixAt(shadow.count++, temp.matrix)
      }
    }
    for (const mesh of meshes) {
      mesh.visible = !!mesh.count
      if (mesh.count) {
        mesh.instanceMatrix.needsUpdate = true
        if (mesh !== shadow) mesh.geometry.attributes.movement.needsUpdate = true
      }
    }
  }
}
