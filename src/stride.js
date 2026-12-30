// A positive longitudinal coordinate points towards the nose. Four
// separate stance intervals keep each planted hoof fixed in world space.
// At racing speed the trailing hind leads the stride, the leading fore
// leaves the ground last. See the gait references in docs/freeplay.md.
const lerp = (a, b, t) => a + (b - a) * t
const bound = (t) => Math.min(1, Math.max(0, t))
function smooth(t) {
  t = bound(t)
  return t * t * (3 - 2 * t)
}
export const tempo = (s) =>
  s < 2.5
    ? lerp(1.28, 0.792, s / 2.5)
    : s < 9
      ? lerp(0.792, 0.495, (s - 2.5) / 6.5)
      : lerp(0.495, 0.419, bound((s - 9) / 8))
export const period = (s, fore) => {
  const jogging = tempo(s) * (fore ? 0.57 : 0.598)
  const contact = fore ? lerp(0.131, 0.077, bound((s - 9) / 8)) : lerp(0.143, 0.094, bound((s - 9) / 8))
  return Math.min((fore ? 1.43 : 1.66) / Math.max(s, 0.1), lerp(jogging, contact, smooth((s - 1.4) / 6.1)))
}
const front = [
  [0, 0, 0, 0],
  [0.112, -0.249, 0.311, -1.044],
  [0.31, 0.017, 0.61, -1.596],
  [0.472, 0.616, 0.639, -1.316],
  [0.651, 1.308, 0.484, -0.742],
  [0.811, 1.842, 0.339, -0.174],
  [0.902, 1.562, 0.164, 0.153],
  [1, 1.318, 0, 0],
]
const hind = [
  [0, 0, 0, 0],
  [0.139, -0.297, 0.326, -0.686],
  [0.288, -0.482, 0.614, -0.976],
  [0.454, -0.184, 0.539, -1.071],
  [0.627, 0.482, 0.395, -1.197],
  [0.752, 1.238, 0.297, -1.121],
  [0.893, 1.771, 0.172, -0.337],
  [1, 1.592, 0, 0],
]

function swing(keys, t, k) {
  let i = 1
  while (t > keys[i][0] && i < keys.length - 1) i++
  const p = keys[i - 1],
    q = keys[i],
    a = keys[Math.max(i - 2, 0)],
    b = keys[Math.min(i + 1, keys.length - 1)]
  const d = q[0] - p[0],
    u = (t - p[0]) / d
  const va = ((q[k] - a[k]) / (q[0] - a[0])) * d,
    vb = ((b[k] - p[k]) / (b[0] - p[0])) * d
  return lerp(p[k], q[k], u * u * (3 - 2 * u)) + u * (1 - u) * (va * (1 - u) - vb * u)
}
export function skeleton(phase, speed, time = 0) {
  const moving = smooth(speed / 0.926),
    gallop = smooth((speed - 3.47) / 4.27)
  const r = phase * Math.PI * 2
  // Croup compresses first. Withers compress when the fores take weight.
  const wave = (t) => -Math.cos(r - Math.PI * 2 * t)
  const walk = 0.028 * Math.sin(r * 2)
  const pelvis = moving * lerp(walk, 0.099 * wave(0.184), gallop)
  const chest = moving * lerp(-walk, 0.094 * wave(0.556), gallop)
  const body = (pelvis + chest) * 0.5 + (1 - moving) * Math.sin(time * 2.8) * 0.007
  const pitch = (chest - pelvis) * 0.872
  const sway = (0.023 - 0.014 * gallop) * moving * Math.cos(r)
  const bend =
    0.177 * Math.sin(2 * Math.PI * (phase - 0.47)) * gallop + 0.056 * Math.sin(time * 1.873) * (1 - moving)
  return { phase, speed, moving, gallop, pelvis, chest, body, pitch, sway, bend }
}
const plus = (p, x, y) => [p[0] + x, p[1] + y]
function joint(p, q, a, b, sign) {
  const x = q[0] - p[0],
    y = q[1] - p[1],
    r = Math.max(0.012, Math.hypot(x, y))
  const f = (a * a + r * r - b * b) / (2 * r * r)
  const k = (sign * Math.sqrt(Math.max(0.00001, a * a - (f * r) ** 2))) / r
  return [p[0] + x * f - y * k, p[1] + y * f + x * k]
}
export function touchDown(speed, fore, lead, gallop = smooth((speed - 3.47) / 4.27)) {
  // Walk is lateral four-beat, trot pairs diagonals.
  const jog = smooth((speed - 1.75) / 1.61)
  const offset = lerp(
    fore ? (lead ? 0.751 : 0.251) : lead ? 0.5 : 0,
    fore ? (lead ? 1 : 0.5) : lead ? 0.5 : 0,
    jog,
  )
  return lerp(offset, fore ? (lead ? 0.58 : 0.408) : lead ? 0.181 : 0, gallop)
}
export function leg(g, fore, lead) {
  const { speed, phase, moving, gallop } = g
  const delay = touchDown(speed, fore, lead, gallop)
  const u = (1 + phase - delay) % 1,
    span = period(speed, fore),
    duty = span / tempo(speed)
  const support = u <= duty
  const d = speed * span
  const bias = (fore ? 0.607 : -0.62) + (lead ? 1 : -1) * (0.031 + 0.105 * gallop)
  const t = bound((u - duty) / (1 - duty)),
    path = fore ? front : hind
  const reach = support
    ? -u / duty
    : lerp(-Math.cos(Math.PI * t) * 0.5 - 0.5, swing(path, t, 1) / path.at(-1)[1] - 1, gallop)
  const jump = g.jump || 0
  const foot = lerp(bias + (0.5 + reach) * d, fore ? (lead ? 0.618 : 0.556) : lead ? -1.42 : -1.53, jump)
  const lift = lerp(
    support ? 0 : Math.max(0, swing(path, t, 2)) * lerp(0.302, 1, gallop) * moving,
    fore ? 0.63 : 0.486,
    jump,
  )
  const rot = lerp(
    support ? 0 : swing(path, t, 3) * lerp(0.52, 1, gallop) * moving,
    fore ? -1.682 : -0.808,
    jump,
  )
  const toe = [foot, 0.073 + lift]
  const angle = rot + moving * (support ? -0.195 * Math.sin((u / duty) * Math.PI) : 0)
  const ankle = plus(toe, -Math.sin(angle + 0.441) * 0.16, Math.cos(angle + 0.441) * 0.16)
  // First solve a flexed shoulder and elbow or hip and stifle, then
  // the carpus or hock against a moving fetlock. The two chains fold
  // in opposite directions. A planted foot never follows torso bob.
  let root
  const x = foot - (fore ? 0.61 : -0.63),
    fold = bound(lift * 1.69)
  if (fore) root = [0.653 + x * 0.067 + gallop * 0.023, 1.189 + g.chest + 0.058 * lift]
  else root = [-0.576 + 0.084 * x, 1.283 + g.pelvis - 0.031 * fold]
  const a = fore ? 0.354 : 0.477,
    b = fore ? 0.491 : 0.498,
    c = fore ? 0.412 : 0.457
  const L = b + c - 0.002
  // The scapula slides over the ribcage at full extension. Allow the
  // proximal joint to follow that motion before the two-bone solve.
  const dx = ankle[0] - root[0],
    dy = ankle[1] - root[1],
    d0 = Math.hypot(dx, dy)
  const length = a + L - 0.012
  const stretch = d0 - length
  const D = d0 - (stretch + Math.hypot(stretch, 0.052)) * 0.5
  if (D < d0) root = plus(root, dx * (1 - D / d0), dy * (1 - D / d0))
  const centre = Math.atan2(dx, -dy)
  const range = Math.acos(Math.max(-1, Math.min(1, (a * a + D * D - L * L) / (2 * a * D))))
  const target = fore
    ? -0.453 + Math.atan(x) * 1.055 + fold * (1.218 - 0.991 * jump)
    : 0.49 + Math.atan(x) * 1.062 + 0.19 * fold
  const free = Math.max(centre - range, Math.min(centre + range, target))
  const foldWeight =
    smooth((lift - 0.132) / 0.379) *
    (fore ? 1 - smooth((t - 0.45) / 0.39) * (1 - jump) * smooth((1 - t) / 0.14) : 1)
  const hip = fore
    ? lerp(centre - range * 0.996, free, foldWeight)
    : lerp(centre + range * 0.771, free, 0.284 + foldWeight * 0.716)
  const elbow = plus(root, a * Math.sin(hip), -a * Math.cos(hip))
  const knee = joint(elbow, ankle, b, c, fore ? 1 : -1)
  return { support, root, elbow, knee, ankle, toe, rot }
}
