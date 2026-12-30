// Double-curved windows, roof panels and formed trim. Coordinates are
// metres in the vehicle, +X to the driver's right, +Z towards the rear.
import * as T from 'three'
import { mesh } from './art.js'
const mix = (a, b, t) => a + (b - a) * t
const bow = (t) => 4 * t * (1 - t)
export function surface(k, m, u, v, sample, flip = false) {
  const n = k.playable ? u : Math.max(1, Math.ceil(u * 0.321))
  const r = k.playable ? v : Math.max(1, Math.ceil(v * 0.321))
  const vertices = [],
    idx = []
  for (let j = 0; j <= r; j++)
    for (let i = 0; i <= n; i++) {
      const base = vertices.length / 3
      vertices.push(...sample(i / n, j / r))
      if (!j || !i) continue
      const a = base - n - 2,
        b = base - n - 1,
        c = base - 1
      if (flip) idx.push(a, c, b, b, c, base)
      else idx.push(a, b, c, c, b, base)
    }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(idx)
  geometry.computeVertexNormals()
  return mesh(k.body, geometry, m, 0, 0, 0)
}
// Step the frame along each curve. Parallel transport keeps sections from
// twisting where a nearly flat bonnet turns sharply around a fender.
export function moulding(k, m, r, curve, resolution = 15) {
  const n = k.playable ? resolution : Math.max(1, Math.ceil(resolution * 0.321))
  const pts = Array.from({ length: n + 1 }, (_, i) => new T.Vector3(...curve(i / n)))
  let normal = new T.Vector3(0, 1, 0)
  const axes = pts.map((p, i) => {
    const t = new T.Vector3().subVectors(pts[Math.min(i + 1, n)], pts[Math.max(0, i - 1)]).normalize()
    const b = new T.Vector3().crossVectors(t, normal)
    if (b.lengthSq() < 0.0001) b.crossVectors(t, new T.Vector3(0, 0, 1))
    b.normalize()
    normal = new T.Vector3().crossVectors(b, t)
    return [normal, b]
  })
  const steps = k.playable ? 8 : 4
  return surface(k, m, k.playable ? steps : 10, resolution, (u, v) => {
    const i = Math.min(n, Math.round(v * n)),
      a = 2 * Math.PI * u,
      p = pts[i]
    const [h, b] = axes[i],
      scale = typeof r === 'number' ? r : r(v)
    const x = Math.cos(a) * scale,
      y = Math.sin(a) * scale
    return [p.x + x * h.x + y * b.x, p.y + x * h.y + y * b.y, p.z + x * h.z + y * b.z]
  })
}
export function trimLine(k, m, points, r = 0.015) {
  for (let i = 1; i < points.length; i++) k.stick(m, points[i - 1], points[i], r)
}
export function cabin(k, options) {
  const { h, c, glass, black, chrome, sides, playable } = k
  const {
    belt,
    start,
    front,
    rear,
    end,
    base = k.w * 0.921,
    top = base * 0.837,
    roof = c,
    post = c,
    edge = black,
    lip = 0.087,
    curve = 0.081,
    centre = null,
    pillar = black,
    thick = 0.029,
    wide = 0.077,
    doors = 1,
    open = false,
    targa = false,
    rack = false,
    visor = false,
    screen = 0.16,
    inset = 0.034,
    cap = 0.052,
  } = options
  // "start" and "end" follow the centreline at the belt, "front"
  // and "rear" are their counterparts where the glass meets the roof.
  const strip = (side, u, t) => {
    const offset = side > 0 ? -1 : 1
    const r = side > 0 ? end : start
    const z = side > 0 ? rear : front
    const v = 2 * u - 1,
      range = 1 - v * v
    return [
      v * (mix(base, top, t) + bow(t) * inset),
      mix(belt - 0.018, h - cap - 0.014, t) + curve * range * t * 0.493 + bow(t) * curve * 0.356,
      mix(r + screen * v * v * offset, z + lip * v * v * offset, t) - curve * bow(t) * 0.802 * offset,
    ]
  }
  const flank = (s, u, t) => {
    const a = strip(-1, 1, t),
      b = strip(1, 1, t)
    return [s * (a[0] + 0.024 * bow(u) * (1 - t * 0.68)), a[1] - 0.007 * bow(u), mix(a[2], b[2], u)]
  }
  const topPanel = (u, t, off = 0) => {
    const a = strip(-1, u, 1),
      b = strip(1, u, 1)
    return [a[0] * (1.019 + 0.018 * bow(t)), a[1] + 0.017 + cap * bow(t) * 0.663 + off, mix(a[2], b[2], t)]
  }
  const frame = (side, t, delta) => strip(side, t, delta)
  for (const s of sides) {
    if (!open || s === -1) {
      surface(k, open || targa ? k.tint : glass, 20, 8, (u, t) => strip(s, u, t), s < 0)
      moulding(k, edge, 0.021, (u) => frame(s, u, 0), 18)
      moulding(k, s < 0 ? post : roof, 0.026, (u) => frame(s, u, 1), 18)
    }
    if (!open && !targa) {
      surface(k, glass, 18, 8, (u, t) => flank(s, u, t), s > 0)
      moulding(k, edge, 0.017, (u) => flank(s, u, 0))
      moulding(k, edge, 0.021, (u) => flank(s, u, 1))
      if (centre != null) {
        moulding(k, pillar, thick, (t) => flank(s, centre, t), 9)
        if (playable && thick > 0.039) moulding(k, black, 0.012, (t) => flank(s, centre - 0.029, t), 9)
      }
    }
    moulding(k, post, thick + 0.009, (t) => flank(s, 0, t), 12)
    if (!open) {
      // The C-pillar is a tapered panel, not a round post.
      surface(
        k,
        roof,
        5,
        10,
        (u, t) => {
          const p = flank(s, 1 - u * wide * (0.547 + 0.54 * t), t)
          p[0] += s * (0.008 + 0.012 * bow(u))
          return p
        },
        s < 0,
      )
      moulding(k, roof, thick + 0.013, (t) => flank(s, 1, t), 10)
      if (!targa) moulding(k, roof, 0.033, (u) => flank(s, u, 1))
    }
    if (playable) {
      const door = centre ?? 0.68
      if (doors > 0)
        for (let i = 0; i < doors; i++) {
          const t = i === 0 ? door : 1 - wide
          const [x, , z] = flank(s, t, 0.01)
          const side = s * k.w
          k.part(edge, side - s * 0.008, belt - 0.137, z - 0.119, 0.047, 0.047, 0.211)
          k.panel(chrome, side + s * 0.015, belt - 0.131, z - 0.124, 0.023, 0.021, 0.168)
          k.panel(black, x, belt - 0.039, z, 0.012, 0.072, 0.011)
        }
      const p = flank(s, 0.021, 0.117)
      k.mirrorsPos ??= [Math.abs(p[0]) + 0.131, p[1], p[2] + 0.039]
    }
  }
  if (!open) {
    const section = targa ? 0.841 : 0
    surface(k, roof, 22, 17, (u, t) => topPanel(u, mix(section, 1, t)), true)
    if (targa) {
      moulding(k, roof, 0.041, (u) => topPanel(u, section))
      for (const s of sides) moulding(k, roof, 0.042, (t) => flank(s, section, t))
    } else if (rack) {
      for (const s of sides) {
        const t = 0.5 + s * 0.386
        for (const q of [0.134, 0.827]) {
          const p = topPanel(t, q, 0.027)
          k.part(black, ...p, 0.081, 0.073, 0.281)
        }
        moulding(k, chrome, 0.023, (u) => topPanel(t, 0.124 + u * 0.717, 0.076))
      }
    }
  }
  if (visor) {
    surface(
      k,
      k.blue,
      24,
      2,
      (u, t) => {
        const p = strip(-1, u, 0.85 + t * 0.15)
        p[2] -= 0.011
        return p
      },
      true,
    )
  }
  if (playable) {
    for (const s of sides) {
      const p = strip(-1, s < 0 ? 0.041 : 0.52, 0.052),
        q = strip(-1, s < 0 ? 0.466 : 0.919, 0.089)
      k.stick(black, p, q, 0.014)
    }
  }
  const [x, y, z] = k.mirrorsPos || [base + 0.118, belt + 0.049, start + screen + 0.066]
  if (!options.noMirrors) k.mirrors(x, y, z)
  return { flank, topPanel, strip }
}
