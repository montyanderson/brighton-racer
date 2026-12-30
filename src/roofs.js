import * as T from 'three'
const colors = {
  light_grey: 0xbab9b6,
  dark_grey: 0x514e4f,
  grey: 0x85858a,
  gray: 0x868280,
  red: 0xae5139,
  brown: 0x78554a,
  black: 0x2d3036,
  white: 0xfffcf2,
  cream: 0xffefcc,
  beige: 0xdbc7ac,
  green: 0x537762,
  blue: 0x688fa7,
  yellow: 0xebcb8e,
  pink: 0xf0b2a4,
}
export function pigment(name, fallback) {
  if (!name) return fallback
  if (/^#?[0-9a-f]{6}$/i.test(name)) return parseInt(name.replace('#', ''), 16)
  return colors[name.toLowerCase()] ?? fallback
}
// Slice the real outline into planar faces, keeping party walls vertical.
// Each face is the region where its plane is the lowest one.
function cut(poly, f) {
  let a = poly.at(-1),
    d = f(a),
    out = []
  for (const b of poly) {
    const e = f(b)
    if (d * e < 0) {
      const q = d / (d - e)
      out.push([a[0] + q * (b[0] - a[0]), a[1] + q * (b[1] - a[1])])
    }
    if (e <= 0) out.push(b)
    a = b
    d = e
  }
  return out
}
export function roofProfile(pts, shape, kind, road, period, sample) {
  const domestic = /^(house|residential|detached|semidetached_house|terrace|bungalow)$/.test(kind)
  const fitted = sample?.rise > 0
  if (
    period ||
    (!shape && !domestic && !fitted) ||
    shape === 'flat' ||
    (!shape && sample?.flat) ||
    pts.length < 3
  )
    return
  let best = Infinity,
    c = 1,
    s = 0
  for (let i = 0; i < pts.length; i++) {
    const [x, z] = pts[i],
      [X, Z] = pts[(i + 1) % pts.length],
      L = Math.hypot(X - x, Z - z)
    if (L < 1) continue
    const a = (X - x) / L,
      b = (Z - z) / L
    // Favour the main run of the facade over short bay-window returns.
    const score = 1 - Math.abs(a * Math.sin(road.angle) - b * Math.cos(road.angle)) + 1.5 / L
    if (score < best) {
      best = score
      c = a
      s = b
    }
  }
  if (fitted) {
    c = Math.cos(sample.angle)
    s = Math.sin(sample.angle)
  }
  const u = ([x, z]) => x * c + z * s,
    v = ([x, z]) => z * c - x * s
  const U = pts.map(u),
    V = pts.map(v),
    x = Math.min(...U),
    X = Math.max(...U),
    z = Math.min(...V),
    Z = Math.max(...V)
  if (X - x < 2 || Z - z < 2 || X - x > 76 || Z - z > 36) return
  const hip = /hip|pyramid|dome/.test(shape) || (!shape && (fitted ? sample.hip : kind === 'detached'))
  const model = Math.min((Z - z) * 0.265, hip ? (X - x) * 0.32 : 4.2, domestic ? 3.15 : 5)
  const rise = fitted ? sample.rise : sample ? Math.min(model, Math.max(0.15, sample.height * 0.254)) : model
  const offset = fitted ? sample.fraction : 0.5
  const slopes = [(p) => (v(p) - z) / ((Z - z) * offset), (p) => (Z - v(p)) / ((Z - z) * (1 - offset))]
  if (hip) {
    const span = Math.min((X - x) * 0.5, (Z - z) * 0.5)
    slopes.push(
      (p) => (u(p) - x) / span,
      (p) => (X - u(p)) / span,
    )
  }
  return { rise, slopes, u, v }
}
export function pitch(surf, pts, profile, height, roof, wall, tint, colour) {
  const { rise, slopes, u, v } = profile
  const tris = T.ShapeUtils.triangulateShape(
    pts.map((p) => new T.Vector2(...p)),
    [],
  )
  const tone = new T.Color(pigment(colour, 0x66616a)).multiplyScalar(1.47)
  const face = (poly, m, ink, side) => {
    const b = surf.batch(m, ...pts[0]),
      offset = b.pos.length / 3
    for (const [p, y] of poly) {
      b.pos.push(p[0], surf.datum + height + y, p[1])
      b.uv.push((side ? u(p) + v(p) : u(p)) / 3.8, (side ? y : v(p)) / 3.8)
      b.tint.push(ink.r, ink.g, ink.b)
    }
    for (let j = 2; j < poly.length; j++) b.indices.push(offset, offset + j, offset + j - 1)
  }
  for (const h of slopes) {
    const region = (poly) => {
      for (const g of slopes) if (h !== g && poly.length) poly = cut(poly, (p) => h(p) - g(p))
      return poly
    }
    for (const tri of tris) {
      const poly = region(tri.map((i) => pts[i]))
      if (poly.length >= 3)
        face(
          poly.map((p) => [p, h(p) * rise]),
          roof,
          tone,
          false,
        )
    }
    for (let i = 0; i < pts.length; i++) {
      const edge = region([pts[i], pts[(i + 1) % pts.length]])
      if (edge.length < 2) continue
      const a = edge[0],
        b = edge.find((p) => Math.abs(a[0] - p[0]) + Math.abs(a[1] - p[1]) > 0.001)
      if (!b || Math.max(h(a), h(b)) < 0.001) continue
      face(
        [
          [a, 0],
          [b, 0],
          [b, h(b) * rise],
          [a, h(a) * rise],
        ],
        wall,
        tint,
        true,
      )
    }
  }
}
