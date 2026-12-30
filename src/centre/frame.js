import { visitor } from '../leisureArt.js'
import { pole, orb, blob } from '../art.js'
import { windows } from '../shopfront.js'
import { relief } from '../grade.js'
import { mobile } from '../device.js'
import { edge, doorway, portal } from './plan.js'
import { fittings } from './finishes.js'

const contact = blob.clone()
contact.opacity = 0.36
contact.userData.floor = true

// Put the roof, lintels and upper floors on one datum. The public floor
// and free-standing furniture follow the same grade as the walking surface.
export function frame(plan, context) {
  const { surf, along, put, block, level } = context
  const { point: p, local, x, z, a } = plan
  const b = along(x, z, a)
  const art = context.art ?? fittings()
  const base = (u, v) => relief(...p(u, v)) - level
  function at(geo, color, u, y, v, w, h, d, rz = 0, rx = 0) {
    const [X, Z] = p(u, v)
    put(geo, color, X, y, Z, w, h, d, -a, rz, rx)
  }
  function guest(u, v, facing = Math.PI, sit = false, work = false) {
    const [X, Z] = p(u, v)
    visitor(context, X, base(u, v) + 0.17, Z, a + facing, sit, work)
    if (!sit) line(u - 0.11, v, u + 0.11, v, 1.65)
  }
  const rod = (...args) => at(pole, ...args)
  const ball = (...args) => at(orb, ...args)
  const panel = (m, u, y, v, w, h, U = 1, V = 1) =>
    surf.quad(m, ...p(u - w * 0.5, v), ...p(u + w * 0.5, v), y, h, 0, 0, U, V)
  function glass(u, y, v, w, h, coated = false) {
    const A = p(u - w * 0.5, v),
      B = p(u + w * 0.5, v)
    const offset = coated ? 2 : 0
    surf.quad(windows, ...A, ...B, y, h, 0, offset, 1, offset + 1)
    surf.quad(windows, ...B, ...A, y, h)
  }
  function shade(u, v, w, d, y = 0.169) {
    const a = w * 0.5 + 0.59,
      b = d * 0.5 + 0.59
    surf.flat(
      contact,
      [p(u - a, v - b), p(u + a, v - b), p(u + a, v + b), p(u - a, v + b)],
      y,
      1,
      [],
      true,
      (x, z) => {
        const [U, V] = local(x, z)
        return [(U - u) / (2 * a) + 0.5, (V - v) / (2 * b) + 0.5]
      },
    )
  }
  const sign = (id, u, y, v, w, h) =>
    surf.quad(art.letters, ...p(u - w * 0.5, v), ...p(u + w * 0.5, v), y, h, ...art.coords[id])
  const line = (u, v, U, V, H = 1.35, ...rest) => block(p(u, v), p(U, V), H, ...rest)
  function solid(u, v, w, d, h) {
    for (const i of [-1, 1]) {
      line(u - w / 2, v + (i * d) / 2, u + w / 2, v + (i * d) / 2, h)
      if (d > 0.56) line(u + (i * w) / 2, v - d / 2, u + (i * w) / 2, v + d / 2, h)
    }
  }
  function rotate(u, v, angle) {
    return frame(edge(p(u, v), p(u + Math.cos(angle), v + Math.sin(angle))), context)
  }
  function floor(mat, u, v, w, d, scale = 3, y = 0.154) {
    surf.flat(
      mat,
      [p(u - w / 2, v - d / 2), p(u + w / 2, v - d / 2), p(u + w / 2, v + d / 2), p(u - w / 2, v + d / 2)],
      y,
      scale,
      [],
      true,
      (X, Z) => local(X, Z).map((n) => n / scale),
    )
  }
  return {
    context,
    plan,
    art,
    p,
    b,
    rod,
    ball,
    guest,
    base,
    panel,
    glass,
    sign,
    line,
    solid,
    rotate,
    floor,
    shade,
  }
}

export function threshold(f, height, metal = 0x242a2c, opening = f.plan) {
  const { b, glass, art, base } = f
  const [l, r] = doorway(opening)
  const { gap, door } = opening
  const y = base(door, 0)
  portal(opening, f.context.block)
  for (const k of [-1, 1]) {
    const u = door + k * (gap / 2 + 0.036)
    b(metal, u, y + 1.32, -0.09, 0.093, 2.59, 0.32)
    b(0x9b9689, u, y + 1.16, 0.045, 0.032, 0.95, 0.075)
    const leaf = u + k * 0.39
    glass(leaf, y + 0.1, -0.218, 0.74, 2.34)
    for (const dy of [0.14, 1.12, 2.42]) b(0xa6a9a6, leaf, y + dy, -0.215, 0.75, 0.043, 0.035)
    b(metal, leaf + k * 0.36, y + 1.29, -0.216, 0.046, 2.4, 0.047)
  }
  b(metal, door, y + 2.55, -0.09, gap + 0.22, 0.17, 0.32)
  b(art.strip, door, y + 2.45, -0.14, gap - 0.14, 0.028, 0.1)
  if (height - y > 2.66) glass(door, y + 2.635, -0.028, r - l, height - y - 2.635)
}

// One repeated texture does the spines. Real end panels, projecting shelves
// and a shadowed kick plate give the stacks depth from a grazing angle.
export function stacks(f, u, v, w, { height = 1.84, top = false, colour = 0xb3855d, section } = {}) {
  const { b, panel, base, art, solid, sign } = f
  const y = top ? 6.7 : base(u, v) + 0.13
  b(colour, u, y + height * 0.5 - 0.08, v, w, height + 0.16, 0.59)
  b(0x49392c, u, y + 0.067, v, w + 0.015, 0.14, 0.615)
  for (const i of [-1, 1]) {
    const face = v + i * 0.301
    panel(art.shelves, u, y + 0.124, face, w - 0.135, height - 0.187, (w - 0.135) / 3.41, 1)
    b(colour, u + i * (w * 0.5 - 0.031), y + height * 0.5, v, 0.062, height, 0.65)
  }
  b(colour, u, y + height, v, w + 0.032, 0.076, 0.656)
  if (!top) {
    solid(u, v, w, 0.64, height)
    f.shade(u, v, w, 0.63)
    if (section) sign(section, u, y + height + 0.015, v + 0.315, Math.min(1.32, w - 0.19), 0.26)
    if (!mobile)
      for (let i = 1; i <= 4; i++) b(0x987251, u, y + 0.126 + (height - 0.187) * i * 0.2, v, w, 0.029, 0.644)
  }
}

export function bookTable(f, u, v, w = 1.72) {
  const { b, base, solid } = f
  const y = base(u, v) + 0.13
  b(0x583824, u, y + 0.303, v, w - 0.16, 0.72, 0.76)
  b(0xb38354, u, y + 0.726, v, w, 0.099, 0.89)
  const jackets = [0x933230, 0x1a3148, 0xeaac54, 0x207a74, 0xf5ddb8, 0x402d3d, 0x928063]
  const n = Math.floor(w / 0.29)
  for (let j = 0; j < 2; j++)
    for (let k = 0; k < n; k++) {
      const x = u + ((k + 0.5) / n - 0.5) * w,
        z = v + (j - 0.5) * 0.389,
        h = 0.073 + ((j + k * 3) % 5) * 0.037
      b(0xf1ddba, x, y + 0.768 + h * 0.5, z, 0.22, h, 0.32)
      b(jackets[(k + j * 3) % 7], x, y + 0.783 + h, z, 0.226, 0.031, 0.326)
      if (!mobile) b(0xf8e9b3, x, y + 0.801 + h, z + 0.057, 0.173, 0.007, 0.047)
    }
  solid(u, v, w, 0.87, 0.8)
  f.shade(u, v, w, 0.84)
}
