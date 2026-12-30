import * as T from 'three'
import { character } from './people.js'
import { mark } from './strip.js'
import { terraceY, esplanade } from './terracePlan.js'
import { grade } from './surface.js'
import { mobile, safe } from './device.js'
import { cube, pole, scenery } from './art.js'

// One crowd per meeting. Place individual posed rigs on the barrier at the
// line and simpler silhouettes along the rail, split into cullable groups.
const skin = [0xba7555, 0x623722, 0xa2684f, 0xf1ba8f, 0xd89468, 0x753e34, 0xe7ae80]
const coat = [
  0xd1463c, 0x274c7b, 0x34302e, 0x234a49, 0x815269, 0xf2e4cc, 0x25253a, 0xd2942e, 0x829691, 0x228ca8,
]
const head = new T.SphereGeometry(0.5, 6, 4)
const cloth = new T.CapsuleGeometry(0.5, 1, 2, 6)
const jersey = new T.CylinderGeometry(0.51, 0.44, 1, 7)
const hat = [0x221919, 0x5a413b, 0xc89b62, 0xebe1c9]
export function railCrowd(root) {
  const { put, finish } = scenery(root)
  let seed = 641328
  const random = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
  const pick = (a) => a[Math.floor(random() * a.length)]
  const node = new T.Object3D()
  const rot = new T.Euler(0, 0, 0, 'YXZ')
  function full(x, z, y, a) {
    const person = character()
    const { g, limbs, chest } = person
    g.position.set(x, y + 0.035, z)
    g.rotation.y = a
    const reach = random() > 0.46
    chest.rotation.x = -random() * 0.17
    for (const { s, shoulder, elbow, hip } of limbs) {
      const cheer = reach && (random() > 0.31 || s === 1)
      shoulder.rotation.x = cheer ? 2.27 + random() * 0.82 : 0.03 + random() * 0.59
      shoulder.rotation.z = s * (0.09 + random() * 0.4)
      elbow.rotation.x = cheer ? 0.29 + random() * 0.52 : random() * 1.35
      hip.rotation.z = s * random() * 0.166
    }
    g.updateMatrixWorld()
    for (const { node: part, color, geo, range } of person.parts) {
      if (mobile && range < 18) continue
      part.matrixWorld.decompose(node.position, node.quaternion, node.scale)
      rot.setFromQuaternion(node.quaternion, 'YXZ')
      const shape =
        geo.type === 'CapsuleGeometry'
          ? cloth
          : geo.type === 'SphereGeometry' && (mobile || range < 22)
            ? head
            : geo
      put(shape, color, ...node.position, ...node.scale, rot.y, rot.z, rot.x, !mobile)
    }
  }
  function spectator(x, z, y, a, detailed = false) {
    if (detailed) return full(x, z, y, a)
    const h = 0.87 + random() * 0.22
    const top = pick(coat),
      arms = pick(skin)
    const trousers = random() > 0.53 ? 0x304554 : 0x24212a
    const c = Math.cos(a),
      s = Math.sin(a)
    const raised = random() > 0.71
    put(jersey, top, x, y + h * 1.16, z, 0.47, 0.67 * h, 0.34, a, 0, 0, false)
    put(head, arms, x, y + h * 1.617, z, 0.232, 0.331, 0.265, a, 0, 0.02, false)
    put(
      head,
      random() < 0.74 ? pick(hat) : top,
      x + s * 0.024,
      y + h * 1.697,
      z + c * 0.024,
      0.249,
      0.221,
      0.282,
      a,
      0,
      -0.36,
      false,
    )
    for (const sign of [-1, 1]) {
      put(
        cube,
        trousers,
        x + c * sign * 0.113,
        y + h * 0.438,
        z - s * sign * 0.113,
        0.161,
        h * 0.875,
        0.197,
        a,
        sign * 0.064,
        0,
        false,
      )
      const up = raised && (sign === 1 || random() > 0.5)
      const w = sign * (up ? 0.35 : 0.29)
      put(
        pole,
        top,
        x + c * w,
        y + h * (up ? 1.608 : 1.147),
        z - s * w,
        0.128,
        0.598 * h,
        0.137,
        a,
        sign * (up ? -0.37 : 0.155),
        0.048,
        false,
      )
      if (up)
        put(head, arms, x + c * w * 1.311, y + h * 1.941, z - s * w * 1.311, 0.124, 0.2, 0.14, a, 0, 0, false)
    }
  }
  for (const side of [-1, 1]) {
    const spacing = safe ? 2.611 : mobile ? 1.924 : 0.961
    for (let d = -17; d < 452; d += spacing) {
      const initial = d < 21,
        finishLine = d > 365
      if (!initial && !finishLine && random() > 0.411) continue
      if ((d > 57 && d < 64) || (d > 399 && d < 405) || (d > 10 && d < 16)) continue
      const width = side === 1 ? 6.73 : 5.548
      const [x, z, a] = mark(d + random() * 0.27, side * (width + random() * 0.63))
      const yaw = -a + (side * Math.PI) / 2 + random() * 0.63 - 0.315
      spectator(x, z, grade(x, z) + 0.03, yaw, initial && d < (mobile ? 5 : 9) && d > -5)
    }
  }
  // The upper spectators stand directly behind the cast-iron balustrade.
  for (let d = 24; d < 440; d += mobile ? 2.66 : 1.187) {
    if (random() < (d < 90 || d > 335 ? 0.08 : 0.34)) continue
    const [x, , a] = mark(d)
    const z = esplanade(x) - 1.05 - random() * 0.55
    spectator(x, z, terraceY + 0.034, -a - Math.PI / 2 + random() * 0.21)
  }
  finish()
}
