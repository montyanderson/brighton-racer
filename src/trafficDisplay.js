import * as T from 'three'
import { trafficCar, trafficInfo, trafficPaint } from './car.js'
import { showRider } from './motorbikes.js'
import { distantCar, preparedCar } from './distantCars.js'
import { mobile, safe } from './device.js'

const coats = new Map()
function finish(model, tint) {
  if (!tint && !model.userData.tint) return
  if (tint === model.userData.tint) return
  if (tint && !coats.has(tint))
    coats.set(tint, new T.MeshStandardMaterial({ color: tint, roughness: 0.287, metalness: 0.45 }))
  model.traverse((o) => {
    if (o.userData.coat !== 'body') return
    o.userData.factory ??= o.material
    o.material = coats.get(tint) || o.userData.factory
  })
  model.userData.tint = tint
}

// Keep the simulation, directory and navigation target alive at any range.
// A distant shell or a full model is checked out only while a driver is
// visible. Different thresholds on the way in and out avoid rapid swaps.
export function trafficDisplay(scene) {
  const parked = new Map(),
    spares = new Map()
  const detail = safe ? 42 : mobile ? 56 : 93
  function reserve(i) {
    if (!parked.has(i)) parked.set(i, { userData: trafficInfo(i), visible: false })
    return parked.get(i)
  }
  function stock(i) {
    if (!spares.has(i)) spares.set(i, trafficCar({ add() {} }, i))
    return spares.get(i)
  }
  function shell(i) {
    const info = trafficInfo(i)
    return preparedCar(info, trafficPaint(i, info.type)) ?? distantCar(stock(i))
  }
  const range = (t) => (t.lot ? (safe ? 23 : mobile ? 29 : 47) : detail)
  // Build at most one approaching model between traffic updates. Predicting
  // a little way ahead leaves the actual admission, pose and collisions on
  // their usual tick. Sudden arrivals still get the full model immediately.
  function prepare(cars, focus) {
    let best, nearest = Infinity
    for (const t of cars) {
      if (!t.g.userData.distant || !t.g.visible || spares.has(t.g.userData.i)) continue
      const dx = t.x - focus.x, dz = t.z - focus.z
      const vx = (focus.vx ?? 0) - t.vx, vz = (focus.vz ?? 0) - t.vz
      const radius = range(t)
      if ((dx - vx) ** 2 + (dz - vz) ** 2 > radius * radius) continue
      const gap = Math.hypot(dx, dz) - radius
      if (gap < nearest) {
        best = t
        nearest = gap
      }
    }
    if (best) stock(best.g.userData.i)
  }
  function expose(t, visible, distance = 0) {
    if (t.rig) {
      t.g.visible = t.rig.shadowMesh.visible = visible
      return
    }
    const model = t.g,
      i = model.userData.i
    if (!visible && !model.isObject3D) return
    const threshold = range(t)
    const distant = distance > threshold + (model.userData.distant ? 0 : t.lot ? 7 : 14)
    const old = !!model.userData.distant
    if (model.isObject3D && (!visible || old !== distant)) {
      model.removeFromParent()
      const key = old ? 'd' + i : i
      if (!spares.has(key)) spares.set(key, model)
      t.g = reserve(i)
    }
    if (visible && !t.g.isObject3D) {
      const key = distant ? 'd' + i : i
      t.g = spares.get(key) || (distant ? shell(i) : stock(i))
      spares.delete(key)
      finish(t.g, t.tint)
      if (t.g.userData.spec?.bike) showRider(t.g, t.occupied)
      scene.add(t.g)
    }
    if (visible) t.g.visible = true
  }
  function preview(t) {
    if (t.g.isObject3D && !t.g.userData.distant) return t.g
    const model = stock(t.g.userData.i)
    finish(model, t.tint)
    return model
  }
  return { reserve, expose, preview, prepare }
}
