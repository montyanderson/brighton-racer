import * as T from 'three'
import { scenery, group, canvas } from './art.js'
import { breakaway } from './breakaway.js'
import { strikeProps } from './roadside.js'
import { beamGap, timingBoard, beamPost } from './speedPlan.js'

const yellow = 0xf7ab25,
  trim = 0xdde4de,
  ink = 0x18232d
// Four survey posts, two with inward-facing displays. The entire kit follows
// the nearest speed check. Both directions share the same sign and texture.
export function speedBoards(parent, level, state, impact) {
  const root = group(parent)
  root.name = 'Speed timing boards'
  root.visible = false
  let context
  const map = canvas(448, 480, (g) => {
    context = g
  })
  const display = new T.MeshBasicMaterial({ map })
  const glow = new T.MeshBasicMaterial({ color: 0xffcb32 })
  const plate = new T.PlaneGeometry()
  let lastGate = null,
    lastValue = null
  function screen(gate, stat) {
    if (stat === lastValue) return
    lastValue = stat
    const g = context
    const colour = stat ? '#95ffd6' : '#ffd03b'
    g.fillStyle = '#10171a'
    g.fillRect(0, 0, 448, 480)
    g.fillStyle = colour
    g.fillRect(0, 0, 448, 99)
    g.fillStyle = '#081215'
    g.textAlign = 'center'
    g.font = '900 63px Arial'
    g.fillText(stat ? 'SPEED' : 'TARGET', 224, 73)
    g.fillStyle = colour
    g.font = 'bold 230px monospace'
    g.fillText(String(stat ? Math.round(stat.mph) : gate.goal), 224, 331, 418)
    g.font = 'bold 83px Arial'
    g.fillText('M P H', 224, 442)
    map.needsUpdate = true
  }
  const parts = []
  for (const face of [-1, 1]) {
    const clock = group(root)
    const { b, put, finish } = scenery(clock, true)
    // A lipped weather hood, captive electronics box, ballast and rubber feet.
    b(ink, 0, 0.078, 0, 0.8, 0.156, 0.64)
    b(0x414851, 0, 0.172, 0, 0.62, 0.085, 0.52)
    b(0x76818a, 0, 1.145, 0, 0.123, 1.91, 0.12)
    b(ink, 0, 0.572, 0, 0.138, 0.686, 0.143)
    b(yellow, 0, 0.63, 0, 0.147, 0.126, 0.147)
    b(yellow, 0, 0.342, 0, 0.147, 0.11, 0.147)
    b(ink, 0, 2.024, 0, 1.02, 1.199, 0.261)
    b(yellow, 0, 2.023, 0.078, 1.062, 1.16, 0.139)
    b(ink, 0, 2.023, 0.15, 0.963, 1.052, 0.07)
    b(ink, 0, 2.611, 0.161, 1.102, 0.052, 0.416)
    b(0x424c52, 0, 2.038, -0.152, 0.644, 0.713, 0.097)
    for (const d of [-1, 1]) {
      b(trim, d * 0.433, 1.494, 0.157, 0.044, 0.042, 0.012)
      b(ink, 0, 2.016 + d * 0.171, -0.205, 0.512, 0.06, 0.02)
      b(0x8c9293, d * 0.431, 2.545, 0.158, 0.028, 0.028, 0.02)
      b(yellow, d * 0.448, 2.635, 0.03, 0.095, 0.054, 0.078)
      b(glow, d * 0.448, 2.698, 0.03, 0.068, 0.076, 0.063)
    }
    put(plate, display, 0, 2.02, 0.188, 0.92, 1, 1, 0, 0, 0, false)
    finish()
    const receiver = group(root)
    const batch = scenery(receiver, true)
    const add = batch.b
    add(ink, 0, 0.059, 0, 0.56, 0.118, 0.56)
    add(trim, 0, 0.542, 0, 0.163, 0.88, 0.18)
    add(ink, 0, 1.092, 0, 0.266, 0.414, 0.28)
    add(yellow, 0, 1.23, 0, 0.289, 0.241, 0.282)
    add(glow, 0, 1.034, 0.148, 0.15, 0.064, 0.024)
    add(ink, 0, 1.36, 0, 0.328, 0.042, 0.368)
    for (const d of [0.242, 0.546]) add(yellow, 0, d, 0, 0.184, 0.138, 0.201)
    batch.finish()
    parts.push(
      {
        item: clock,
        shape: timingBoard,
        heading: new T.Quaternion(),
        forward: (face * beamGap) / 2,
        side: -face,
      },
      {
        item: receiver,
        shape: beamPost,
        heading: new T.Quaternion(),
        forward: (face * beamGap) / 2,
        side: face,
      },
    )
  }
  const up = new T.Vector3(0, 1, 0),
    axis = new T.Vector3()
  let sim
  function move({ i, shape, lower: a, upper: b }) {
    const { item, heading } = parts[i]
    axis.set(b.x - a.x, b.y - a.y, b.z - a.z).normalize()
    item.position.set(a.x, a.y, a.z).addScaledVector(axis, -shape.anchor)
    item.quaternion.setFromUnitVectors(up, axis).multiply(heading)
  }
  function draw(gate, stat) {
    root.visible = !!gate
    if (!gate) return
    if (gate !== lastGate) {
      const { x, z, a, c, s, width } = gate
      const points = parts.map(({ forward, side, shape, heading }) => {
        const u = side * (width * 0.5 + 0.628)
        heading.setFromAxisAngle(up, (forward > 0 ? 0 : Math.PI) - a)
        return [x + c * u + s * forward, z + s * u - c * forward, shape]
      })
      sim = breakaway(points, level, move)
      lastValue = undefined
      lastGate = gate
    }
    screen(gate, stat)
  }
  function step(gate, dt, d2) {
    if (!sim || gate !== lastGate) return
    if (d2 < 54 * 54) strikeProps(sim, state, impact, gate.x, gate.z, 21, 21)
    if (sim.awake.size) sim.tick(dt, state.P)
  }
  return { draw, step, reset: () => sim?.reset() }
}
