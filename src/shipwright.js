import * as T from 'three'
import { safe, mobile } from './device.js'

// One vertex-coloured mesh per boat design and distance, shared by all
// the matching berths. Z runs down the keel from the transom to the stem.
const snow = 0xf6f5eb,
  cream = 0xe4ded2,
  aluminium = 0xaeafb0,
  gunmetal = 0x233340,
  glass = 0x274556,
  teak = 0xb98960,
  rubber = 0x1d252b,
  navy = 0x183259
const fabric = [0x264770, 0xae2c26, 0x186366, 0x345f91, 0x215258, 0xbb4837]
const sides = [-1, 1]
const box = new T.BoxGeometry().toNonIndexed()
const rod = new T.CylinderGeometry(0.5, 0.5, 1, mobile ? 5 : 8).toNonIndexed()
const vertical = new T.Vector3(0, 1, 0)
export function vessel(type, variant, fine) {
  const position = [],
    colours = []
  const point = new T.Vector3(),
    euler = new T.Euler(),
    q = new T.Quaternion(),
    c = new T.Color()
  function vertex(x, y, z) {
    position.push(x, y, z)
    colours.push(c.r, c.g, c.b)
  }
  function primitive(geo, tone, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0, rotation) {
    const attr = geo.attributes.position
    c.set(tone)
    if (!rotation) q.setFromEuler(euler.set(rx, ry, rz, 'YXZ'))
    for (let i = 0; i < attr.count; i++) {
      point.set(w * attr.getX(i), h * attr.getY(i), d * attr.getZ(i)).applyQuaternion(rotation || q)
      vertex(x + point.x, y + point.y, z + point.z)
    }
  }
  const b = (...p) => primitive(box, ...p)
  const line = (tone, a, d, r, round = false) => {
    const dir = new T.Vector3().subVectors(new T.Vector3(...d), new T.Vector3(...a))
    const h = dir.length()
    if (h < 0.0001) return
    q.setFromUnitVectors(vertical, dir.normalize())
    primitive(
      round ? rod : box,
      tone,
      (a[0] + d[0]) / 2,
      (a[1] + d[1]) / 2,
      (a[2] + d[2]) / 2,
      r,
      h,
      r,
      0,
      0,
      0,
      q,
    )
  }
  function panel(tone, a, d, e, f) {
    c.set(tone)
    for (const v of [a, d, e, a, e, f]) vertex(...v)
  }
  const sloop = type === 0,
    fly = type === 1,
    pilot = type === 2,
    sport = type === 3
  const accent = fabric[variant * 2 + type]
  const paint = variant ? (type === 2 ? 0x9a392a : navy) : snow
  const trim = variant ? cream : accent
  // Transom, chine, waterline, gunwale and flared bow. The table is a
  // half-breadth plan for a nominal ten metre boat, before instance scaling.
  const plan = fine
    ? [
        [-5, 1.19],
        [-4, 1.48],
        [-2.7, 1.64],
        [-1.6, 1.696],
        [0, 1.67],
        [1.15, 1.54],
        [2.3, 1.26],
        [3.35, 0.937],
        [4.13, 0.546],
        [4.71, 0.221],
        [5, 0.027],
      ]
    : [
        [-5, 1.25],
        [-2.2, 1.69],
        [1.1, 1.54],
        [3.47, 0.87],
        [5, 0.027],
      ]
  const sheer = (z) => (sport ? 0.727 : sloop ? 0.88 : 1.14) + 0.0131 * z * z + 0.047 * z
  const skin = (k, side) => {
    const [z, w] = plan[k],
      h = sheer(z)
    return [
      [w * side * 0.48, -0.84, z * 0.822],
      [w * side * 0.884, -0.052, z * 0.959],
      [w * side * 0.963, 0.184, z * 0.976],
      [w * side * 0.977, 0.242, z * 0.981],
      [w * side, h - 0.076, z],
      [w * side, h, z],
    ]
  }
  const rows = fine ? [0, 1, 2, 3, 4, 5] : [0, 4, 5]
  const tones = [rubber, paint, trim, paint, trim, snow]
  for (let j = 1; j < plan.length; j++) {
    for (const sign of sides) {
      const v = skin(j - 1, sign),
        w = skin(j, sign)
      for (let m = 1; m < rows.length; m++) {
        const r = rows[m - 1],
          s = rows[m]
        const edge = [v[r], v[s], w[s], w[r]]
        if (sign < 0) edge.reverse()
        panel(fine ? tones[r] : r === 4 ? trim : paint, ...edge)
      }
    }
    const a = skin(j - 1, 1)[5],
      d = skin(j, 1)[5]
    panel(snow, [-a[0], a[1], a[2]], [-d[0], d[1], d[2]], d, a)
  }
  const stern = skin(0, 1),
    port = skin(0, -1)
  for (let m = 1; m < rows.length; m++) {
    const j = rows[m - 1],
      k = rows[m]
    panel(paint, port[j], port[k], stern[k], stern[j])
  }
  const deck = sheer(0)
  function cabin(y, z, w, h, length, front = 0.32, back = 0.08) {
    const shape = (s, y, t, d) => [w * s * t * 0.5, y, z + d]
    const a = (s, d) => shape(s, y, 1, d * length * 0.5)
    const b = (s, d) => shape(s, y + h, 0.914, d * length * 0.5 + (d === 1 ? -front : back))
    for (const s of sides) {
      panel(glass, a(s, -1), b(s, -1), b(s, 1), a(s, 1))
      panel(glass, a(1, s), b(1, s), b(-1, s), a(-1, s))
      if (fine) {
        for (const k of [-1, 1]) line(cream, a(s, k), b(s, k), 0.093)
        line(aluminium, [s * w * 0.5, y, z], [s * w * 0.457, y + h, z], 0.057)
      }
    }
    if (fine) line(aluminium, a(0, 1), b(0, 1), 0.063)
    primitive(
      box,
      snow,
      0,
      y + h + 0.056,
      z - 0.5 * (front - back),
      w + 0.088,
      0.137,
      length + 0.19 - front - back,
    )
  }
  if (sloop) {
    b(cream, 0, deck + 0.126, -0.113, 2.19, 0.413, 5.14)
    cabin(deck + 0.296, -0.184, 2.16, 0.262, 4.36, 0.38, 0.37)
    b(aluminium, 0, 6.85, 0.69, 0.115, 11.46, 0.154)
    b(accent, 0, 2.55, -1.213, 0.227, 0.317, 3.84)
    if (fine) {
      b(teak, 0, deck + 0.17, -3.77, 1.34, 0.066, 1.83)
      b(cream, 0, deck + 0.709, 1.97, 0.66, 0.167, 0.47)
      b(glass, 0, deck + 0.814, 1.97, 0.59, 0.048, 0.41)
      for (const s of sides) {
        b(cream, s * 0.931, deck + 0.272, -3.59, 0.41, 0.34, 1.98)
        b(accent, s * 0.931, deck + 0.461, -3.64, 0.41, 0.102, 1.84)
        for (const h of [6.4, 9.54])
          line(aluminium, [0, h, 0.69], [s * (h < 8 ? 1.33 : 0.894), h + 0.167, 0.69], 0.063)
        const stay = [
          [s * 1.58, deck, 0.26],
          [s * 1.33, 6.57, 0.69],
          [s * 0.894, 9.71, 0.69],
          [0, 12.54, 0.69],
        ]
        for (let j = 1; j < stay.length; j++) line(gunmetal, stay[j - 1], stay[j], 0.022)
      }
      line(cream, [0, 12.43, 0.692], [0, 1.48, 4.92], 0.056)
      line(gunmetal, [0, 12.43, 0.69], [0, 1.46, -4.85], 0.024)
      line(aluminium, [0, 2.413, -1.56], [0, 1.43, 0.63], 0.062)
      panel(accent, [0, 11.54, 0.667], [0, 11.96, 0.667], [0.055, 11.77, -0.253], [0.028, 11.62, 0.188])
    }
  } else if (fly) {
    b(snow, 0, deck + 0.22, -0.36, 2.915, 0.632, 5.93)
    cabin(deck + 0.47, -0.664, 2.87, 1.022, 5.57, 1.29)
    b(cream, 0, deck + 1.76, -1.21, 2.24, 0.46, 3.56)
    if (fine) {
      cabin(deck + 1.94, -1.22, 2.12, 0.46, 3.17, 0.364)
      b(accent, 0, deck + 3.23, -1.61, 2.55, 0.12, 2.69)
      b(snow, 0, deck + 3.421, -2.16, 0.65, 0.29, 0.447)
      for (const s of sides) {
        line(snow, [s * 0.942, deck + 1.43, -1.986], [s * 1.11, deck + 3.27, -1.33], 0.151)
        line(aluminium, [s * 0.952, deck + 2.3, -0.19], [s * 1.14, deck + 3.21, -0.72], 0.047)
        b(teak, s * 0.4, deck + 0.447, -3.88, 0.633, 0.42, 0.66)
      }
    }
  } else if (pilot) {
    b(snow, 0, deck + 0.286, 0.79, 2.39, 0.798, 3.47)
    cabin(deck + 0.68, 0.799, 2.39, 0.969, 3.314, 0.18)
    b(accent, 0, deck + 1.84, 0.8, 2.55, 0.126, 3.55)
    if (fine) {
      b(aluminium, 0, deck + 2.43, 0.62, 0.101, 1.19, 0.116)
      b(aluminium, 0, deck + 2.76, 0.62, 1.54, 0.075, 0.09)
      b(cream, 0, deck + 3.111, 0.62, 0.19, 0.173, 0.068)
      b(teak, 0, deck + 0.088, -2.95, 2.45, 0.19, 3.26)
      b(accent, 0, deck + 0.326, -2.38, 1.12, 0.399, 0.671)
      for (const s of sides) line(aluminium, [s * 1.43, deck, -2.1], [s * 1.61, deck + 2.12, -4.9], 0.061)
    }
  } else {
    b(snow, 0, deck + 0.127, 0.21, 2.51, 0.379, 4.864)
    cabin(deck + 0.26, 0.34, 2.423, 0.452, 2.75, 0.614, 0.44)
    for (const s of sides) {
      b(cream, s * 0.817, deck + 0.32, -2.12, 0.67, 0.56, 0.66)
      b(accent, s * 0.817, deck + 0.64, -2.34, 0.65, 0.425, 0.172, -0.15)
      b(gunmetal, s * 0.445, 0.49, -5.068, 0.692, 1.01, 0.784, 0.1)
    }
  }
  if (fine) {
    for (const s of sides) {
      for (let i = 0; i < (safe ? 2 : 4); i++) {
        const t = (i + 1) / 5
        const z = -2.69 + 4.27 * t,
          w = 1.746 - 0.032 * (z + 0.94) ** 2
        if (!sport)
          primitive(rod, i === 1 ? accent : cream, w * s, deck - 0.294, z, 0.24, 0.61, 0.249, 0, 0, 0.066 * s)
        if (!pilot && i < 3)
          b(glass, s * (w - 0.077), deck - 0.23, z + 0.76, 0.054, 0.163, 0.509, 0, s * (-0.07 * (z + 1)))
      }
      for (let i = 1; i < plan.length; i++) {
        if (sport && i < 6) continue
        const a = skin(i - 1, s)[5],
          d = skin(i, s)[5]
        const top = (p) => [p[0] * 0.982, p[1] + 0.501, p[2]]
        line(aluminium, top(a), top(d), 0.032)
        if (i % 2 === 0) line(aluminium, d, top(d), 0.043)
      }
      line(gunmetal, [s * 1.12, deck, -4.8], [s * 1.43, 0.74, -5.7], 0.049)
      b(cream, s * 1.14, deck + 0.1, -4.496, 0.134, 0.17, 0.26)
    }
    if (!sport) {
      b(cream, 0, 0.54, -5.138, 1.836, 0.137, 0.508)
      b(teak, 0, 0.624, -5.164, 1.792, 0.072, 0.455)
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  geometry.setAttribute(
    'color',
    new T.Uint8BufferAttribute(
      colours.map((x) => Math.round(255 * x)),
      3,
      true,
    ),
  )
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return geometry
}
