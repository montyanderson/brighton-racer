import * as T from 'three'
import { illuminated } from './illumination.js'
const fabric = illuminated(new T.MeshLambertMaterial())

// Detached rig bones supply one instance per visible part, grouped by
// shape. All matrices are relative to the same world or landmark root.
export function rigBuffers(root, rigs, cast) {
  const bins = new Map()
  for (const rig of rigs)
    for (const p of rig.parts) {
      if (!bins.has(p.geo)) bins.set(p.geo, [])
      bins.get(p.geo).push(p)
    }
  const batches = Array.from(bins, ([geo, parts]) => {
    const obj = new T.InstancedMesh(geo, fabric, parts.length)
    obj.castShadow = cast
    obj.frustumCulled = false
    obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
    parts.forEach((p, i) => obj.setColorAt(i, p.color))
    root.add(obj)
    return { obj, parts }
  })
  return function upload() {
    for (const { obj, parts } of batches) {
      for (let i = 0; i < parts.length; i++) obj.setMatrixAt(i, parts[i].node.matrixWorld)
      obj.instanceMatrix.needsUpdate = true
    }
  }
}
