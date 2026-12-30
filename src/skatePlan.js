import survey from './foreshore.json' with { type: 'json' }
const bounds = (poly) => {
  const u = poly.map((p) => p[0]),
    v = poly.map((p) => p[1])
  return [Math.min(...u), Math.min(...v), Math.max(...u), Math.max(...v)]
}
const features = survey.skate.map(([name, p]) => ({ name, p, box: bounds(p) }))
const bowl = features.find((q) => q.name === 'bowl').p
const inside = (x, z, [a, b, c, d], r = 0) => x >= a - r && x <= c + r && z >= b - r && z <= d + r
const clamp = (t) => Math.max(0, Math.min(1, t))
const smooth = (x) => {
  const t = clamp(x)
  return t * t * (3 - 2 * t)
}
const hill = (x, half) => smooth(1 - Math.abs(x) / half)
const cut = [144, -528, 176, -496]
// This patch is bounded by four real terrain-grid lines. It contains
// the excavated double bowl, the only concrete below the park lawn.
export const excavated = (x, z) => inside(x, z, cut)
export function cutTile(geometry, nx, nz) {
  const { position: p } = geometry.attributes
  const a = geometry.index.array
  const indices = []
  for (let i = 0; i < 6 * nx * nz; i += 6) {
    if (excavated((p.getX(a[i]) + p.getX(a[i + 2])) / 2, -(p.getY(a[i]) + p.getY(a[i + 1])) / 2)) continue
    for (let j = 0; j < 6; j++) indices.push(a[i + j])
  }
  geometry.setIndex(indices)
}
export const skateParks = features
  .filter(
    ({ name, box: [x, z, X, Z] }) =>
      name === 'park' && Math.hypot(X - x, Z - z) > 14 && !(x > -4245 && X < -4230 && z > -46 && Z < -20),
  )
  .map(({ p, box }) => {
    const [x, z, X, Z] = box
    let longest = 0,
      dir = 0
    for (let i = 1; i < p.length; i++) {
      const dx = p[i][0] - p[i - 1][0],
        dz = p[i][1] - p[i - 1][1]
      const l = Math.hypot(dx, dz)
      if (l > longest) {
        longest = l
        dir = Math.atan2(dz, dx)
      }
    }
    const level = inside(156, -519, box),
      lagoon = inside(-4250, -30, box)
    const parts = features.filter((q) => q.p !== p && inside(q.p[0][0], q.p[0][1], box, 1))
    return {
      p,
      box,
      level,
      lagoon,
      x: (x + X) / 2,
      z: (z + Z) / 2,
      id: 'skate',
      a: 0,
      w: Math.hypot(X - x, Z - z),
      dir,
      parts,
    }
  })
// Signed distance to the actual mapped coping. Compute once per sample,
// then share the height grid between tyres, pedestrians and the concrete.
function distance(poly, x, z) {
  let hit = false,
    best = Infinity
  for (let i = 1; i < poly.length; i++) {
    const [a, b] = poly[i - 1],
      [e, f] = poly[i]
    if (b > z !== f > z && x < a + ((e - a) * (z - b)) / (f - b)) hit = !hit
    const u = e - a,
      v = f - b,
      t = clamp(((x - a) * u + (z - b) * v) / (u * u + v * v || 1))
    best = Math.min(best, (a + t * u - x) ** 2 + (b + t * v - z) ** 2)
  }
  return (hit ? 1 : -1) * Math.sqrt(best)
}
function profile(park, x, z) {
  const d = distance(park.p, x, z)
  if (d < 0) return 0
  const feather = smooth(d / 1.31)
  if (park.level) {
    const b = distance(bowl, x, z)
    const a = (x - 175.4) * 0.903 - (z + 505.5) * 0.43
    const u = (x - 175.4) * 0.43 + (z + 505.5) * 0.903
    const pipe = hill(Math.max(0, Math.abs(a) - 3.16), 1.29) * hill(Math.max(0, Math.abs(u) - 4.02), 1.13)
    const halfpipe = pipe * (1.31 * Math.pow(clamp(Math.abs(a) / 3.15), 2.4) + 0.28)
    const drop =
      b > 0 ? -(1.45 + 0.52 * smooth((x - 158) / 7)) * Math.sqrt(1 - Math.max(0, 1 - b / 2.68) ** 2) : 0
    const edge = 0.31 * hill(b, 1.3)
    const kicker = 1.13 * hill(x - 143, 3.45) * hill(Math.max(0, Math.abs(z + 517.6) - 1.84), 1.02)
    const quarter = 1.19 * hill(x - 134.09, 2.21) * hill(z + 517.1, 5)
    return feather * (0.074 + edge + drop + Math.max(kicker, quarter, halfpipe))
  }
  const cs = Math.cos(park.dir),
    sn = Math.sin(park.dir)
  const u = (x - park.x) * cs + (z - park.z) * sn
  const v = (z - park.z) * cs - (x - park.x) * sn
  const W = park.w
  let lift = 0.92 * hill(u + W * 0.12, W * 0.128) * hill(v, Math.min(4.7, W * 0.24))
  for (const part of park.parts) {
    if (!inside(x, z, part.box, 1.8)) continue
    const s = distance(part.p, x, z)
    lift = Math.max(lift, 1.18 * smooth((s + 1.61) / 3.17))
  }
  return (
    feather * (0.08 + Math.max(lift, 1.72 * hill(d - 1.72, 2.09) * smooth((Math.abs(u) / W - 0.102) * 5.76)))
  )
}
export function samples(park) {
  if (park.samples) return park.samples
  const [a, b, c, d] = park.box,
    x = Math.floor(a),
    z = Math.floor(b)
  const scale = park.level ? 3 : 2
  const w = (Math.ceil(c) - x) * scale + 1,
    h = (Math.ceil(d) - z) * scale + 1
  const data = new Float32Array(w * h)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) data[j * w + i] = profile(park, x + i / scale, z + j / scale)
  return (park.samples = { x, z, w, h, data, scale })
}
export function skateHeight(x, z) {
  for (const park of skateParks) {
    if (!inside(x, z, park.box)) continue
    const { x: a, z: b, w, h, data, scale } = samples(park)
    const u = (x - a) * scale,
      v = (z - b) * scale
    const i = Math.min(w - 2, Math.floor(u)),
      j = Math.min(h - 2, Math.floor(v))
    const m = u - i,
      n = v - j,
      k = j * w + i
    const y =
      m + n <= 1
        ? data[k] + m * (data[k + 1] - data[k]) + n * (data[k + w] - data[k])
        : data[k + w + 1] +
          (1 - m) * (data[k + w] - data[k + w + 1]) +
          (1 - n) * (data[k + 1] - data[k + w + 1])
    if (Math.abs(y) > 0.001) return 0.179 + y
  }
}
