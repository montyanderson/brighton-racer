import * as T from 'three'
import { v, tau } from './art.js'
import { safe, mobile } from './device.js'
import { sides } from './siteKit.js'
import { water, slab, laneZ, pool } from './lanesPlan.js'
import { swimmer } from './sprint.js'
const kit = [0x21a597, 0xe54636, 0xffcb08, 0x2768dc, 0xf26fb0, 0x94f568]
const skin = [0x85492e, 0xd2916b, 0xde995f, 0x754129, 0xa66243, 0xe7b084]
const ball = new T.SphereGeometry(0.5, mobile ? 7 : 12, mobile ? 5 : 9)
const body = new T.MeshLambertMaterial()
const midnight = 0x162537,
  white = 0xf0fdff
const up = v(0, 1, 0)
export const chest = (x) => 23.762 - x * 0.9518
export function swimmers(parent) {
  const batch = new T.InstancedMesh(ball, body, 396)
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
  batch.count = 0
  batch.frustumCulled = false
  parent.add(batch)
  const obj = new T.Object3D(),
    color = new T.Color(),
    axis = v(),
    elbow = v(),
    offset = v()
  let k = 0,
    sign = 1,
    origin = 0,
    z0 = 0
  const y0 = water - slab
  function set(c, x, y, z, w, h, d) {
    obj.position.set(origin + sign * x, y0 + y, z0 + sign * z)
    obj.scale.set(w, h, d)
    obj.updateMatrix()
    batch.setMatrixAt(k, obj.matrix)
    batch.setColorAt(k++, color.set(c))
  }
  function bead(c, x, y, z, w, h, d) {
    obj.quaternion.identity()
    set(c, x, y, z, w, h, d)
  }
  function segment(c, x, y, z, X, Y, Z, t) {
    axis.set((X - x) * sign, Y - y, (Z - z) * sign)
    const length = axis.length()
    obj.quaternion.setFromUnitVectors(up, axis.normalize())
    set(c, (x + X) * 0.5, (y + Y) * 0.5, (z + Z) * 0.5, t, length + t * 0.627, t)
  }
  function crawl(i, phase, stop) {
    const s = skin[i],
      tone = kit[i]
    const rise = stop ? 0 : 0.026 * Math.sin(2 * phase)
    const head = stop ? 0 : Math.max(0, Math.sin(phase - 0.67))
    bead(midnight, 0.131, -0.106 + rise, 0, 0.856, 0.283, 0.391)
    bead(tone, -0.055, -0.058 + rise, 0, 0.321, 0.277, 0.367)
    bead(midnight, -0.198, -0.061 + rise, 0, 0.424, 0.294, 0.413)
    bead(s, -0.48, rise - 0.039 + head * 0.048, 0.036 * head, 0.277, 0.245, 0.238)
    bead(tone, -0.46, 0.028 + rise + 0.027 * head, 0.021 * head, 0.275, 0.186, 0.249)
    bead(midnight, -0.549, rise - 0.014 + head * 0.029, 0.017 * head, 0.158, 0.036, 0.257)
    bead(white, -0.477, 0.116 + rise + 0.026 * head, 0, 0.086, 0.017, 0.035)
    for (const side of sides) {
      const kick = stop ? 0 : 0.137 * Math.sin(phase * 3) * side
      segment(midnight, 0.387, -0.121, 0.091 * side, 0.731, -0.138 + kick * 0.42, 0.127 * side, 0.162)
      segment(0x283d4f, 0.725, -0.147 + kick * 0.42, 0.127 * side, 1.125, -0.126 + kick, 0.135 * side, 0.103)
      segment(s, 1.141, -0.128 + kick, 0.133 * side, 1.325, -0.109 + kick, 0.124 * side, 0.071)
      const t = stop ? Math.PI : phase + (side > 0 ? Math.PI : 0)
      const x = -0.218,
        y = -0.027 + rise + 0.072 * Math.sin(t),
        z = 0.184 * side
      const u = 0.578 * Math.cos(t),
        h = 0.209 * Math.sin(t) - 0.048,
        d = side * (0.092 + 0.059 * Math.sin(t))
      // Two links of equal length. Project the elbow pole onto the plane
      // normal to the shoulder-wrist axis to keep the recovery stroke bent.
      offset.set(u, h, d)
      const bend = Math.sqrt(Math.max(0.002, 0.32 * 0.32 - offset.lengthSq() * 0.25))
      offset.normalize()
      elbow.set(0, 0.436 + 0.563 * Math.sin(t), side * 0.715)
      elbow.addScaledVector(offset, -elbow.dot(offset)).setLength(bend)
      elbow.x += x + u * 0.5
      elbow.y += y + h * 0.5
      elbow.z += z + d * 0.5
      segment(midnight, x, y, z, elbow.x, elbow.y, elbow.z, 0.13)
      segment(midnight, elbow.x, elbow.y, elbow.z, x + u, y + h, z + d, 0.099)
      bead(tone, elbow.x, elbow.y, elbow.z, 0.115, 0.105, 0.108)
      segment(s, x + u, y + h, z + d, x + u - 0.147, y + h - 0.063, z + d - side * 0.01, 0.073)
    }
    if (stop) return
    // Hand entry and flutter kicks each leave a short trail of bubbles.
    const count = safe ? 7 : mobile ? 11 : 24
    for (let j = 0; j < count; j++) {
      const t = ((phase * 1.891) / tau + j * 0.618) % 1
      const w = (0.016 + 0.048 * Math.cos(j * 2.3) ** 2) * (1.078 - t)
      const arm = j % 3 === 0
      const height = arm ? 0.153 : 0.089
      const x = (arm ? -0.512 : 0.979) + t * 0.823
      if (Math.abs(origin + x * sign) > 24.97) continue
      bead(
        j % 4 === 0 ? 0x98f1fc : white,
        x,
        height * Math.sin(Math.PI * t) - 0.002,
        (j % 2 ? 1 : -1) * ((arm ? 0.271 : 0.087) + 0.169 * t + 0.08 * Math.sin(j * 8.7)),
        w * 2.176,
        w,
        w * 1.135,
      )
    }
  }
  return (p, race, time) => {
    batch.visible =
      Math.abs(p.x - pool.x) < (mobile ? 90 : 151) && Math.abs(p.z - pool.z) < (mobile ? 74 : 135)
    if (!batch.visible) return
    k = 0
    for (let i = 0; i < 6; i++) {
      if (!race && (i === swimmer || i === 4)) continue
      const lane = race?.lanes[i]
      const q = (time * (0.016 + i * 0.00171) + i * 0.412) % 2
      sign = lane || q < 1 ? 1 : -1
      origin = lane ? chest(lane.x) : 23.21 * (2 * Math.abs(q - 1) - 1)
      z0 = laneZ(i)
      crawl(i, lane ? lane.phase : time * (3 + i * 0.221), lane && (lane.finish || race.time < 0))
    }
    batch.count = k
    batch.instanceMatrix.needsUpdate = batch.instanceColor.needsUpdate = true
  }
}
