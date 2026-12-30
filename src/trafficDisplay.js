import { trafficCar, trafficInfo } from './car.js'

// Keep the simulation, car directory and navigation target alive for each
// driver. Only the nearby set needs a hierarchy of Three.js drawables.
// All geometry and materials are already shared by the vehicle baker.
export function trafficDisplay(scene) {
  const parked = new Map(),
    spares = new Map()
  function reserve(i) {
    if (!parked.has(i)) parked.set(i, { userData: trafficInfo(i), visible: false })
    return parked.get(i)
  }
  function expose(t, visible) {
    if (t.rig) {
      t.g.visible = t.rig.shadowMesh.visible = visible
      return
    }
    const model = t.g,
      i = model.userData.i
    if (visible && !model.isObject3D) {
      if (spares.has(i)) {
        t.g = spares.get(i)
        spares.delete(i)
        scene.add(t.g)
      } else t.g = trafficCar(scene, i)
    } else if (!visible && model.isObject3D) {
      model.removeFromParent()
      // Retain at most one spare per paint and model, regardless of
      // how many districts a player visits.
      if (!spares.has(i)) spares.set(i, model)
      t.g = reserve(i)
    }
    if (visible) t.g.visible = true
  }
  function preview(t) {
    if (t.g.isObject3D) return t.g
    const i = t.g.userData.i
    if (!spares.has(i)) spares.set(i, trafficCar({ add() {} }, i))
    return spares.get(i)
  }
  return { reserve, expose, preview }
}
