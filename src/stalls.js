import { group, scenery, pole, cube, label } from './art.js'
import { mobile } from './device.js'
import { runIn } from './turfPlan.js'
import { margin, boxWidth, riders } from './horsePlan.js'
const green = 0x137663,
  blue = 0x182f3b,
  teal = 0x315d54,
  ivory = 0xfdfaea,
  chrome = 0xb2baba,
  gold = 0xffb324
const sides = [-1, 1]
function align(parent, s, floor) {
  const [x, z, a] = runIn(s)
  const frame = group(parent, x, floor(x, z), z)
  const y = (d) => floor(...runIn(s, d))
  frame.rotation.set(0, -a, Math.atan((y(6) - y(-6)) / 12), 'YXZ')
  return frame
}
function gates(parent, plan, floor) {
  const frame = align(parent, -plan.length, floor)
  const kit = scenery(frame, true)
  const w = boxWidth,
    total = w * riders
  const doors = []
  const title = label(
    'B R I G H T O N     •     R A C E C O U R S E',
    '#183241',
    '#ffecd2',
    '900 72px Arial',
    1536,
    128,
  )
  title.userData.local = true
  for (let i = 0; i <= riders; i++) {
    const x = -total / 2 + i * w
    for (const s of sides) {
      kit.b(green, x, 1.706, 1.684 * s, 0.119, 3.356, 0.127)
      kit.b(chrome, x, 1.741, s * 1.684, 0.124, 0.251, 0.13)
      kit.b(blue, x, 0.501, s * 1.644, 0.173, 0.987, 0.172)
      kit.b(chrome, x, 3.27, s * 1.684, 0.144, 0.11, 0.147)
    }
    kit.b(blue, x, 1.167, 0, 0.154, 1.527, 3.32)
    kit.b(green, x, 2.02, 0, 0.168, 0.139, 3.371)
    kit.b(teal, x, 3.383, 0, 0.139, 0.161, 3.48)
    kit.b(chrome, x, 2.67, 1.15, 0.092, 1.574, 0.084, 0, 0, -0.734)
    kit.b(chrome, x, 2.67, -1.15, 0.092, 1.574, 0.084, 0, 0, 0.734)
    if (i === riders) continue
    const c = x + w * 0.5
    kit.b(blue, c, 1.165, 1.653, w - 0.083, 1.5, 0.115)
    kit.b(green, c, 1.951, 1.658, w - 0.083, 0.08, 0.141)
    for (const side of sides) {
      const pivot = group(frame, c + (w * 0.5 - 0.087) * side, 0, -1.728)
      const door = scenery(pivot, true)
      const h = -side * 0.362
      door.b(green, h, 1.072, 0, 0.708, 1.185, 0.109)
      door.b(ivory, h, 1.303, -0.067, 0.681, 0.108, 0.044)
      door.b(blue, h, 0.549, -0.064, 0.692, 0.14, 0.046)
      for (let k = 0; k < 4; k++) door.b(teal, (k + 0.5) * h * 0.509, 1.92, 0, 0.031, 0.589, 0.035)
      for (const v of [1.63, 2.216]) door.b(chrome, h, v, 0, 0.739, 0.064, 0.059)
      door.b(blue, h * 1.946, 1.325, 0, 0.071, 1.832, 0.087)
      door.b(gold, h * 1.94, 1.476, -0.067, 0.075, 0.252, 0.043)
      door.finish()
      doors.push({ pivot, side })
    }
  }
  for (const s of sides) {
    const x = (total / 2 + 0.388) * s
    kit.b(teal, x, 1.017, 0, 0.327, 0.622, 3.52)
    kit.b(blue, x, 1.013, 0, 0.75, 0.139, 3.2)
    for (const k of sides) {
      kit.put(pole, 0x22282b, x, 0.476, 1.307 * k, 0.942, 0.363, 0.942, 0, Math.PI * 0.5)
      kit.put(pole, chrome, x, 0.476, 1.307 * k, 0.519, 0.381, 0.519, 0, Math.PI * 0.5)
      kit.put(pole, teal, x, 0.476, 1.307 * k, 0.219, 0.41, 0.219, 0, Math.PI * 0.5)
    }
    kit.b(green, 0, 3.267, 1.686 * s, total + 0.27, 0.493, 0.237)
    kit.b(ivory, 0, 3.526, 1.696 * s, total + 0.33, 0.092, 0.273)
    kit.b(gold, 0, 3.038, 1.696 * s, total + 0.33, 0.044, 0.27)
    kit.put(cube, title, 0, 3.279, 1.812 * s, 5.85, 0.432, 0.05, 0, 0, 0, false)
  }
  kit.finish()
  return { frame, doors }
}
function fence(parent, s, floor) {
  const [x, z, a] = runIn(s)
  const frame = group(parent, x, 0, z)
  frame.rotation.y = -a
  const f = scenery(frame, true)
  const w = margin(s) - 0.1,
    n = Math.ceil(w / 1.21),
    length = (2 * w) / n
  const y = (dx) => floor(x + dx * Math.cos(a), z + dx * Math.sin(a))
  for (let i = 0; i < n; i++) {
    const X = -w + (i + 0.5) * length
    const h = y(X),
      rise = Math.atan((y(X + length / 2) - y(X - length / 2)) / length)
    f.b(0x573e2c, X, h + 0.334, 0, length + 0.042, 0.616, 0.397, 0, rise)
    f.b(0x684631, X, h + 0.546, -0.076, length + 0.031, 0.394, 0.369, 0, rise, 0.293)
    f.b(gold, X, h + 0.736, -0.054, length + 0.071, 0.121, 0.284, 0, rise)
    f.b(ivory, X, h + 0.326, 0.227, length + 0.053, 0.101, 0.073, 0, rise)
    if (!mobile)
      for (let j = 0; j < 21; j++) {
        const u = X + length * (j / 21 - 0.485)
        f.b(
          j % 3 ? 0x604832 : 0x836449,
          u,
          y(u) + 0.492,
          0.198,
          0.05,
          0.47 + 0.113 * Math.sin(j * 23),
          0.081,
          0,
          0.077 * Math.sin(j * 17),
          -0.241,
        )
      }
  }
  for (const sign of sides) {
    const X = sign * (w - 0.456),
      h = y(X)
    f.b(ivory, X, h + 0.993, 0, 0.124, 1.947, 0.128)
    f.b(sign > 0 ? 0xbd3032 : ivory, X - sign * 0.367, h + 1.707, 0, 0.69, 0.482, 0.035)
  }
  f.finish()
  return { frame, s }
}
export function courseDay(parent, plan, floor) {
  const start = gates(parent, plan, floor)
  const events = plan.hurdles.map((s) => fence(parent, s, floor))
  return (run) => {
    // Release both halves ahead of the field, then clear the chase camera.
    const time = run.time
    start.frame.visible = run.p.s + plan.length < 117
    if (start.frame.visible) {
      const f = Math.min(1, time / 0.182)
      for (const { pivot, side } of start.doors) pivot.rotation.y = -side * f * (2 - f) * 1.586
    }
    for (const { frame, s } of events) frame.visible = s - run.p.s < 326 && s - run.p.s > -54
  }
}
