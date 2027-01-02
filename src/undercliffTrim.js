// Form door shut lines against the curved skin and let brightwork follow
// the shoulder. Both body finishes and door gaps deform in a side impact.
import { flankPoint, paintLine } from './coachPanels.js'
import { moulding, surface } from './bodywork.js'

const mix = (a, b, t) => a + (b - a) * t
export function crease(k, m, start, end, size = 0.009, offset = 0.007) {
  for (const s of k.sides)
    moulding(
      k,
      m,
      size,
      (t) => flankPoint(k, s, mix(start[0], end[0], t), mix(start[1], end[1], t), offset),
      18,
    )
}

export function doors(k, upper, lower, starts, handle = k.chrome) {
  if (!k.playable) return
  for (const s of k.sides) {
    for (let i = 0; i < starts.length; i++) {
      const [top, bottom] = starts[i]
      const corner = i ? -0.056 : 0.056
      moulding(
        k,
        k.black,
        0.004,
        (t) => {
          const f = 1 - t
          return flankPoint(k, s, mix(lower, upper, t), mix(bottom, top, t) + corner * f ** 8, 0.003)
        },
        24,
      )
      if (!i) continue
      const p = flankPoint(k, s, upper - 0.098, top - 0.148, 0.003)
      k.part(k.black, ...p, 0.032, 0.046, 0.191)
      k.part(handle, p[0] + s * 0.016, p[1] + 0.006, p[2], 0.035, 0.028, 0.147)
    }
  }
  crease(k, k.black, [lower, starts[0][1] + 0.046], [lower, starts.at(-1)[1] - 0.046], 0.004, 0.003)
}

// Bonnet inlays follow each cubic section rather than floating above it.
export function bonnet(k, material, from, to, y = 0) {
  for (const s of k.sides)
    surface(
      k,
      material,
      4,
      25,
      (u, t) => {
        const x = mix(from[0], to[0], t) + (u - 0.5) * mix(from[2], to[2], t)
        const p = paintLine(k.panels.rows, s * x, mix(from[1], to[1], t))
        p[1] += y
        return p
      },
      s > 0,
    )
}

export function blades(k, x, y, z, span, lift, count = 4) {
  const { part, panel, light, tail, black } = k
  const dir = Math.sign(z)
  const led = z < 0 ? light : tail
  for (const s of k.sides) {
    const theta = lift * s
    const tile = (m, dx, dy, dz, w, h, d) => {
      const u = dx * Math.cos(lift) - dy * Math.sin(lift)
      const v = dx * Math.sin(lift) + dy * Math.cos(lift)
      part(m, s * (x + u), y + v, z + dir * dz, w, h, d).rotation.z = theta
    }
    tile(black, 0, 0, 0, span, 0.115, 0.078)
    tile(led, 0, 0.031, 0.042, span * 0.918, 0.014, 0.017)
    for (let i = 0; i < count; i++) {
      const q = span * ((i + 0.5) / count - 0.5) * 0.915
      tile(led, q, -0.013, 0.043, (0.711 * span) / count, 0.045, 0.015)
    }
    panel(black, x * s, y, z - dir * 0.056, span * 0.896, 0.063, 0.087).rotation.z = theta
  }
}

export function floor(k, level, front, back, depth = 0.272, span = 0.89) {
  const { part, panel, L, sides, black, graphite, spec, w } = k
  part(black, 0, level + 0.059, -L + 0.132, front * 0.915, 0.11, 0.284)
  part(black, 0, level, -L + 0.063, front, 0.044, 0.218)
  part(black, 0, level + 0.143, L - depth * 0.5 - 0.027, back * 0.953, 0.18, depth).rotation.x = -0.171
  part(black, 0, level + 0.056, L - 0.07, back, 0.069, depth).rotation.x = -0.165
  for (let i = -4; i <= 4; i++)
    panel(graphite, i * 0.096 * back, level + 0.069, L - 0.102, 0.024, 0.117, depth + 0.077).rotation.x =
      -0.139
  for (const s of sides)
    part(black, s * w * span, level + 0.019, 0, 0.164, 0.086, 2 * (spec.axle - 1.194 * spec.radius))
}
