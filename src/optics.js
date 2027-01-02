// Read fitting positions once, before the body is merged by material. A side
// lamp can be round, a raked strip or a single bar across the whole car.
import { Box3, Uint8BufferAttribute } from 'three'
import { bounds } from '../worker/vehicles.mjs'
const rigs = new WeakMap()
const box = new Box3()

function choose(parts, material, end, size, { bike, forks, boom }, reverse = false) {
  // Compact counterbalance trucks carry the front lamps above the
  // driver, well behind the mast. Leave the bumper rule for road cars.
  const workLights = forks && !boom && end < 0
  const setback = size.l * (workLights ? 0.352 : 0.43)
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
    if (x < -0.002 || end * z < setback || y < 0.18 || y > 2.28) continue
    const width = box.max.x - box.min.x,
      height = box.max.y - box.min.y
    const u = x < 0.06 && width > size.w ? 0.408 * width : Math.max(x, 0)
    const area = Math.min(0.046, width * height)
    const mark =
      (part.userData.joint?.lid ? 2 : 0) +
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
  const front = choose(parts, head, -1, size, spec)
  const rear = choose(parts, tail, 1, size, spec)
  const back = choose(parts, head, 1, size, spec, true)
  const indicator = spec.popups ? parts.find((p) => p.userData.indicator)?.userData.indicator : undefined
  rigs.set(spec, { front, rear, back, indicator, fitted: true, hero: player })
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

// The lamps share a material per end. Use a byte tint on the existing
// vertices, so a single broken lens doesn't split full-width light bars,
// darken the car next door or require a shader compile during an impact.
export function dentLamps(batches, spec, head, tail) {
  const tints = []
  let front
  const { w, l } = bounds(spec)
  for (const batch of batches) {
    const [m, g] = batch
    if (m !== head && m !== tail) continue
    if (m === head) batch[0] = front ??= m.clone()
    batch[0].vertexColors = true
    const p = g.attributes.position
    const colours = new Uint8BufferAttribute(p.count * 3, 3, true)
    colours.array.fill(255)
    const mask = new Uint8Array(p.count)
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      const cabLamp = spec.forks && !spec.boom && z < 0 && y > 1.638
      if (Math.abs(z) < l * (cabLamp ? 0.352 : 0.49) || y > (spec.forks ? 2.49 : 1.87)) continue
      const side = spec.bike ? 3 : Math.abs(x) < w * 0.168 ? 0 : x < 0 ? 1 : 2
      mask[i] = side << (z < 0 ? 0 : 2)
    }
    g.setAttribute('color', colours)
    tints.push({ mask, colours })
  }
  let last = 0
  return {
    set(out) {
      if (out === last) return
      last = out
      for (const { mask, colours } of tints) {
        const arr = colours.array
        for (let i = 0; i < mask.length; i++) {
          const v = mask[i] & out ? 4 : 255
          arr[i * 3] = arr[i * 3 + 1] = arr[i * 3 + 2] = v
        }
        colours.needsUpdate = true
      }
    },
    dispose() {
      front?.dispose()
    },
  }
}
