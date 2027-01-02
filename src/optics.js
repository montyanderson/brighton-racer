// Read fitting positions once, before the body is merged by material. A side
// lamp can be round, a raked strip or a single bar across the whole car.
import { Box3 } from 'three'
import { bounds } from '../worker/vehicles.mjs'
const rigs = new WeakMap()
const box = new Box3()

function choose(parts, material, end, size, bike, reverse = false) {
  const side = bike ? 0 : size.w * 0.69
  let best,
    score = -Infinity
  for (const part of parts) {
    if (part.material !== material) continue
    const geo = part.geometry
    part.updateMatrix()
    if (!geo.boundingBox) geo.computeBoundingBox()
    box.copy(geo.boundingBox).applyMatrix4(part.matrix)
    // Curved strips are authored in body space and their local origin
    // can be metres away from the fitting.
    const x = (box.min.x + box.max.x) / 2,
      y = (box.min.y + box.max.y) / 2,
      z = (box.min.z + box.max.z) / 2
    if (x < -0.002 || end * z < size.l * 0.43 || y < 0.18 || y > 2.28) continue
    const width = box.max.x - box.min.x,
      height = box.max.y - box.min.y
    const u = x < 0.06 && width > size.w ? 0.408 * width : Math.max(x, 0)
    const area = Math.min(0.046, width * height)
    const mark =
      Math.sqrt(area) * 2.65 -
      Math.abs(u - side) * 0.6 -
      Math.abs(y - (end === 1 ? 0.76 : 0.639)) * 0.32 +
      z * end * 0.422
    if (mark <= score) continue
    const face = end < 0 ? box.min.z : box.max.z
    best = { x: u, y, z: face + end * 0.016, measured: true }
    score = mark
  }
  if (reverse || best) return best
  return { x: side, y: end < 0 ? 0.65 : 0.76, z: end * size.l }
}

export function fitLights(parts, spec, head, tail, player = false) {
  if (!spec || spec.boat || (rigs.get(spec)?.fitted && (!player || rigs.get(spec).hero))) return
  const size = bounds(spec)
  const front = choose(parts, head, -1, size, spec.bike)
  const rear = choose(parts, tail, 1, size, spec.bike)
  const back = choose(parts, head, 1, size, spec.bike, true)
  rigs.set(spec, { front, rear, back, fitted: true, hero: player })
}

// Distant shells may arrive before the high-detail model.
export function sockets(spec) {
  let rig = rigs.get(spec)
  if (!rig) {
    const size = bounds(spec)
    const x = spec.bike ? 0 : size.w * 0.7
    rig = { front: { x, y: 0.648, z: -size.l }, rear: { x, y: 0.745, z: size.l } }
    rigs.set(spec, rig)
  }
  return rig
}
