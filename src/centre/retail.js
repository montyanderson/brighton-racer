import { mobile, safe } from '../device.js'
import { edge, bookDoor, kiosk, northTenants, west, doorway } from './plan.js'
import { frame, threshold, stacks, bookTable } from './frame.js'
import { pendant } from './cafe.js'

const bronze = 0x595049,
  black = 0x212128,
  brass = 0xbaa374,
  limestone = 0xd6cab1,
  silver = 0xa5a9a7
const shopRed = 0xbc1a28

function closeBuilding(f, pts, exclude, top) {
  const { context } = f
  const { surf, roof, block } = context
  for (let i = 0; i < pts.length; i++)
    if (!exclude.includes(i)) {
      const a = pts[i],
        b = pts[(i + 1) % pts.length],
        plan = edge(a, b),
        w = plan.width
      const g = frame(plan, context)
      g.b(0x998976, w / 2, (top - 3) / 2, -0.166, w + 0.018, top + 3, 0.331)
      g.b(0xaf9c84, w / 2, top, 0.021, w + 0.052, 0.229, 0.412)
      block(a, b, top + 1)
    }
  surf.flat(roof, pts, top - 0.061, 3.93)
  surf.flat(f.art.paving, pts, 0.154, 5.13)
}

// Align the glass sills with the rising pavement. The transom above the
// display stays level, including around the steep West Street corner.
function glazing(f, ceiling, paint = black, door = f.plan) {
  const { b, glass, base } = f
  const [left, right] = doorway(door)
  threshold(f, ceiling, paint, door)
  for (const [l, r] of [
    [0, left],
    [right, door.width],
  ]) {
    const n = Math.max(1, Math.round((r - l) / 2.13)),
      step = (r - l) / n
    for (let i = 0; i < n; i++) {
      const u = l + (i + 0.5) * step
      const y = base(u, 0)
      b(paint, u, y - 0.144, -0.047, step + 0.008, 0.75, 0.199)
      glass(u, y + 0.198, 0.012, step, ceiling - y - 0.202)
      b(silver, u, y + 0.227, 0.02, step, 0.071, 0.193)
      b(paint, u, ceiling - 0.216, 0.018, step, 0.109, 0.113)
      b(paint, u - step * 0.5, (y + ceiling) / 2, 0.01, 0.083, ceiling - y + 0.057, 0.154)
    }
    const y = base(r, 0)
    b(paint, r, (y + ceiling) / 2, 0.003, 0.109, ceiling - y + 0.1, 0.2)
  }
}

function cutStone(f, w, h, n) {
  const { b, sign, glass } = f
  b(limestone, w / 2, h - 0.1, -0.43, w, 0.591, 0.953)
  b(0xbbab92, w / 2, h - 0.48, 0.071, w, 0.295, 0.473)
  for (const y of [h - 0.344, h + 0.091]) b(0xebe1ce, w * 0.5, y, 0.177, w + 0.19, 0.122, 0.571)
  for (let j = 0; j < Math.floor(w / 0.37); j++)
    b(0xad9f87, 0.213 + j * 0.37, h - 0.561, 0.235, 0.156, 0.291, 0.185)
  b(0xdacfbd, w * 0.5, h - 1.061, -0.054, w, 1.114, 0.6)
  sign('burton', w * 0.5, h - 1.381, 0.253, 3.48, 0.591)
  for (const sign of [-1, 1]) f.ball(0xc0b79c, w * 0.5 + sign * 2.37, h - 1.07, 0.254, 0.443, 0.443, 0.082)
  b(0xc3b6a0, w * 0.5, 5.197, -0.04, w, 2.211, 0.561)
  for (const y of [4.183, 5.152, 5.68, 6.158]) b(0xbbae99, w / 2, y, 0.246, w, 0.032, 0.019)
  b(0xbdb29f, w * 0.5, 6.211, 0.071, w + 0.036, 0.282, 0.672)
  const rowHeight = (h - 7.97) / 3
  const span = (w - 1.36) / n
  const capitals = n === 5 ? [1, 4] : [0, 3, 4, 7, 8, 11]
  for (let i = 0; i <= n; i++) {
    const u = 0.68 + i * span
    const dressed = capitals.includes(i)
    const width = dressed ? 0.596 : 0.337
    b(limestone, u, (h + 4.61) / 2, 0.019, width, h - 7.832, 0.658)
    if (dressed) {
      for (let j = -1; j <= 1; j++) b(0xe8dcc4, u + j * 0.146, (h + 4.67) / 2, 0.371, 0.056, h - 8.82, 0.102)
      for (const y of [6.471, h - 2.17, h - 1.78]) b(0xe3d9c6, u, y, 0.114, 0.782, 0.257, 0.796)
      for (const k of [-1, 1]) {
        f.ball(0xf0dfc1, u + k * 0.225, h - 2.01, 0.498, 0.286, 0.271, 0.159)
        f.ball(0xb9a98f, u + k * 0.225, h - 2.01, 0.578, 0.115, 0.109, 0.024)
      }
    }
    if (i === n) continue
    const x = u + span / 2
    for (let j = 0; j < 3; j++) {
      const y = 6.297 + j * rowHeight
      b(0x191f27, x, y + rowHeight / 2, -0.214, span, rowHeight, 0.119)
      b(0x27313b, x, y + rowHeight * 0.47, -0.115, span - 0.286, rowHeight - 0.273, 0.11)
      if (j > 0) b(0xb8afa1, x, y + 0.061, -0.031, span, 0.327, 0.289)
      glass(x, y + 0.206, -0.027, span - 0.329, rowHeight - 0.288)
      if (!mobile) {
        b(0x111722, x, y + rowHeight * 0.5, 0.016, 0.062, rowHeight, 0.09)
        b(0x12181c, x, y + rowHeight * 0.716, 0.019, span - 0.28, 0.091, 0.079)
        if (j === 2)
          for (const s of [-1, 1])
            b(0xe5dac9, x + s * 0.369, y + 0.387, 0.018, 0.188, 0.384, 0.127, -s * 0.489)
      }
    }
  }
  for (const x of [0.29, w - 0.29]) b(limestone, x, (h + 4.613) / 2, 0.033, 0.662, h - 7.84, 0.682)
}

function kioskStand(side) {
  const { b, sign, line } = side
  const { u, width, depth } = kiosk
  const low = side.base(u, depth)
  b(black, u, low + 1.366, 0.71, width, 2.804, 1.245)
  b(0x424144, u, low + 1.628, depth + 0.023, width - 0.257, 1.596, 0.068)
  b(0x22212a, u, low + 2.733, 0.764, width + 0.084, 0.557, 1.441)
  sign('mobile', u, low + 2.55, 1.499, 2.577, 0.389)
  const shells = [0xa57e60, 0xc0cece, 0x354f5e, 0x374451, 0x8d3345, 0x171e2b]
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 3; j++) {
      const x = u + (i - 5.5) * 0.204,
        y = low + 1.24 + 0.383 * j
      b(shells[(i * 11 + j) % 6], x, y, depth + 0.083, 0.151, 0.28, 0.037)
      if (!mobile) b(0x2a2b32, x - 0.044, y + 0.087, depth + 0.11, 0.041, 0.089, 0.021)
    }
  b(0xecdeba, u, low + 1.021, 1.431, width, 0.086, 0.313)
  line(u - width / 2, 1.557, u + width / 2, 1.557, 3.1)
  for (const k of [-1, 1]) line(u + (k * width) / 2, 0, u + (k * width) / 2, 1.554, 3.1)
}

export function bookshop(f, pts) {
  const { context, b, art, plan, sign, base, solid } = f
  const side = frame({ ...west, h: plan.h, door: bookDoor, gap: 2.09 }, context)
  closeBuilding(f, pts, [2, 3], plan.h)
  for (const face of [f, side]) {
    const w = face.plan.width
    cutStone(face, w, plan.h, face === f ? 5 : 11)
    glazing(face, 3.15)
    face.b(0x27262a, w / 2, 3.697, 0.024, w + 0.28, 1.218, 0.444)
  }
  sign('waterstones', 5.87, 3.298, 0.26, 5.67, 0.744)
  side.sign('waterstones', 21.41, 3.331, 0.262, 5.69, 0.706)
  side.sign('cafe', 12.05, 3.35, 0.262, 3.48, 0.681)
  side.sign('waterstones', 3.78, 3.376, 0.262, 5.261, 0.63)
  b(black, 0, 1.59, 0, 0.297, 3.261, 0.289)
  b(0x382f29, 5.681, 3.264, -13.43, 12.66, 0.21, 27.544)
  b(0x403129, 11.363, 1.211, -13.585, 0.46, 4.69, 26.79)
  side.floor(context.surf.paving || art.paving, west.width / 2, 1.415, west.width, 2.84, 3.41, 0.126)
  f.floor(context.surf.paving || art.paving, -1.377, 2.382, 2.778, 4.758, 3.41, 0.126)
  kioskStand(side)
  const rear = f.rotate(10.99, -12.99, Math.PI / 2)
  const left = frame(west, context)
  for (const u of [-9.645, -5.777, -1.91, 1.911, 5.77, 9.63])
    stacks(rear, u, 0, 3.639, { height: 2.02, colour: 0x543929 })
  for (const [i, v] of [-5.37, -9.38, -13.4, -17.42, -21.45].entries()) {
    stacks(f, 7.582, v, 3.76, { height: 1.715, section: i % 2 ? 'brighton' : 'fiction', colour: 0x60442d })
    if (i % 2 === 0) bookTable(f, 2.47, v + 1.068, 1.59)
  }
  for (const u of [9.57, 13.07, 16.736, 20.219, 23.33]) {
    const view = left.rotate(u, -0.872, 0)
    bookTable(view, 0, 0, 2.49)
    if (!safe) {
      for (const k of [-1, 1]) {
        const x = k * 0.56
        view.b(k > 0 ? 0x167877 : 0x9e3631, x, view.base(x, 0) + 1.406, 0, 0.334, 0.49, 0.052)
        view.b(0xf5eac9, x, view.base(x, 0) + 1.481, 0.037, 0.223, 0.09, 0.043)
      }
    }
  }
  bookTable(f, 6.179, -1.12, 2.912)
  bookTable(f, 9.471, -1.12, 2.419)
  sign('new', 7.747, 2.26, -0.78, 2.729, 0.39)
  b(black, 7.75, 2.443, -0.85, 2.8, 0.455, 0.08)
  for (const u of [6.533, 8.98]) b(black, u, 2.899, -0.821, 0.032, 0.555, 0.048)
  const y = base(7, -24.43)
  b(0x5b4330, 7, y + 0.527, -24.43, 4.99, 1.22, 1.385)
  b(0xc09968, 7, y + 1.153, -24.43, 5.056, 0.106, 1.48)
  solid(7, -24.43, 4.993, 1.59, 1.23)
  f.guest(6.739, -25.416, Math.PI, false, true)
  if (!mobile) f.guest(8.393, -10.319, 2.89, false, true)
  for (const u of [2.54, 7.44])
    for (let j = 0; j < 6; j++) {
      const v = -2.082 - j * 4.42
      b(bronze, u, 3.091, v, 3.442, 0.107, 0.187)
      b(art.strip, u, 3.024, v, 3.27, 0.061, 0.141)
      if (!mobile) pendant(f, u + 1.84, v, 3.161, 0.47)
    }
  for (const v of [-6.842, -18.122]) {
    b(0x737a81, 6.428, 16.921, v, 3.53, 0.597, 4.525)
    for (let i = 0; i < 5; i++) b(0x454849, 6.432, 17.246, v - 1.893 + i * 0.927, 3.32, 0.111, 0.786)
  }
}

// Art Deco framing of the former department store continues across all
// three tenants. Upper windows are paired, split by recessed pilasters.
function vokinsStone({ b, glass, rod, plan }) {
  const n = 7,
    step = plan.width / n
  b(0xab9272, plan.width / 2, 7.939, -0.34, plan.width, 8.159, 0.359)
  for (let i = 0; i < n; i++) {
    const mid = (i + 0.5) * step
    for (const k of [-1, 1])
      for (const j of [0, 1]) {
        const x = mid + step * 0.204 * k,
          y = 4.504 + 3.698 * j
        b(0x817464, x, y + 1.439, -0.032, 1.681, 3.27, 0.184)
        b(j === 1 ? 0xbcb9ad : 0xa7a39a, x, y + 1.45, 0.064, 1.529, 3.14, 0.096)
        b(0x736153, x, y + 2.393, 0.131, 1.613, 0.063, 0.135)
        b(0xae9c7d, x, y + 3.025, 0.141, 1.693, 0.16, 0.169)
        glass(x, y - 0.034, 0.132, 1.52, 3.018)
        b(0xd6bf95, x, y - 0.18, 0.157, 1.683, 0.229, 0.224)
      }
    b(0xcab388, mid, 7.912, 0.011, 0.188, 7.356, 0.403)
    for (const y of [4.079, 7.981, 11.647]) {
      b(0xc5ad89, mid, y, 0.067, step, 0.254, 0.351)
      b(0xe1cba5, mid, y + 0.114, 0.212, step, 0.036, 0.167)
    }
  }
  for (let i = 0; i <= n; i++) {
    const x = i * step,
      heavy = i === 2 || i === 4
    b(0xc7af88, x, 8.038, 0.061, 0.744, 7.857, 0.704)
    if (heavy || !safe) for (const k of [-1, 1]) b(0xd3bd96, x + k * 0.263, 8.037, 0.416, 0.063, 7.701, 0.087)
    if (heavy) {
      for (const y of [4.181, 7.04, 8.96, 11.933]) b(0xcbb994, x, y, 0.408, 1.042, 0.201, 0.327)
      b(0xa48c6a, x, 7.975, 0.379, 0.87, 1.51, 0.296)
      rod(0xd5c39c, x, 7.984, 0.599, 0.608, 0.135, 0.608, 0, Math.PI / 2)
      rod(0xb59b78, x, 7.984, 0.673, 0.361, 0.049, 0.36, 0, Math.PI / 2)
      b(0xc2a783, x, 12.134, 0.03, 1.86, 0.476, 0.568)
    }
  }
  for (let i = 0; i < 2; i++) {
    const u = i === 0 ? 7 : 21
    b(0x6c706c, u, 12.242, -19.271, 6.78, 0.774, 11.221)
    for (let j = 0; j < 9; j++) b(0x333b3f, u, 12.642, -23.88 + j * 1.172, 6.572, 0.187, 0.881, 0.0, 0.213)
  }
}

const fabric = [0x354965, 0xddcfb1, 0x823839, 0x354443, 0xd87435, 0x424450, 0xd3b160, 0x8c9a94]
function outfit(f, u, v, dark = false) {
  const { b, ball, rod, base } = f,
    y = base(u, v) + 0.216
  const jacket = dark ? 0x293648 : 0xc6aa88
  rod(silver, u, y + 0.011, v, 0.671, 0.06, 0.662)
  for (const k of [-1, 1]) {
    rod(dark ? 0x2d3136 : 0x465571, u + 0.108 * k, y + 0.476, v, 0.166, 0.894, 0.193)
    b(0x373635, u + 0.11 * k, y + 0.079, v + 0.062, 0.171, 0.104, 0.301)
    rod(jacket, u + 0.253 * k, y + 1.183, v, 0.139, 0.734, 0.162, k * 0.101)
  }
  ball(jacket, u, y + 1.273, v, 0.496, 0.854, 0.285)
  b(0xf8eddb, u, y + 1.38, v + 0.122, 0.167, 0.323, 0.028)
  b(0x493029, u, y + 1.371, v + 0.151, 0.044, 0.307, 0.025)
  rod(0xe0d1bc, u, y + 1.605, v, 0.148, 0.16, 0.171)
  ball(0xcbb8a0, u, y + 1.762, v, 0.25, 0.32, 0.26)
  f.shade(u, v, 0.64, 0.65)
}
function rack(f, u, v, w, index) {
  const { base, b, solid, shade } = f
  const y = base(u, v)
  const count = Math.ceil(w / (mobile ? 0.276 : 0.163))
  for (const k of [-1, 1]) {
    b(silver, u + k * (w / 2 - 0.071), y + 0.938, v, 0.061, 1.665, 0.071)
    b(silver, u + k * (w / 2 - 0.071), y + 0.235, v, 0.144, 0.172, 0.698)
  }
  b(silver, u, y + 1.74, v, w, 0.064, 0.057)
  for (let i = 0; i < count; i++) {
    const x = u + w * ((i + 0.5) / count - 0.5),
      h = 0.616 + 0.119 * ((i + index) % 4)
    b(
      fabric[(index + Math.floor(i / 2)) % 8],
      x,
      y + 1.643 - h / 2,
      v,
      (w / count) * 0.84,
      h,
      0.47 + 0.037 * (i % 3),
      (i % 3) * 0.05,
    )
    if (!mobile) {
      b(bronze, x, y + 1.676, v, 0.033, 0.166, 0.041)
      const jacket = fabric[(index + Math.floor(i / 2)) % 8]
      for (const k of [-1, 1])
        b(jacket, x, y + 1.434, v + k * 0.254, (w / count) * 0.86, 0.361, 0.144, 0, -k * 0.21)
      if (i % 3 === 1) b(0xf2efe3, x, y + 1.499, v + 0.334, 0.099, 0.158, 0.014, 0.155)
    }
  }
  solid(u, v, w, 0.672, 1.52)
  shade(u, v, w, 0.674)
}

function showroom(g, id, top, depth) {
  const { b, plan, art, sign, solid, guest } = g
  const w = plan.width,
    ink = id === 'maxx' ? shopRed : id === 'moss' ? 0x777876 : 0x19191d
  const trim = id === 'maxx' ? silver : 0x262626
  glazing(g, top - 1.17, trim)
  b(ink, w / 2, top - 0.635, 0.111, w, 1.213, 0.652)
  b(0x352827, w / 2, top - 1.215, 0.121, w, 0.05, 0.72)
  b(silver, w / 2, top - 0.033, 0.137, w + 0.04, 0.064, 0.394)
  const x = id === 'size' ? w - 0.886 : plan.door
  sign(
    id,
    x,
    top - (id === 'size' ? 0.856 : 1.156),
    0.454,
    id === 'maxx' ? 4.857 : id === 'size' ? 1.277 : 3.117,
    id === 'maxx' ? 1.029 : id === 'size' ? 0.434 : 0.897,
  )
  for (const u of [0.123, w - 0.136]) b(trim, u, (top - 1.7) * 0.5, 0.115, 0.282, top - 0.093, 0.398)
  const blade = g.rotate(w - 0.43, 0.778, -Math.PI / 2)
  blade.b(ink, 0, top - 0.682, 0, 0.971, 0.502, 0.162)
  blade.sign(id, 0, top - 0.854, 0.086, 0.926, 0.343)
  g.rotate(w - 0.43, 0.778, Math.PI / 2).sign(id, 0, top - 0.854, 0.086, 0.926, 0.343)
  b(0xbbb19d, w / 2, top - 0.376, -depth / 2, w, 0.195, depth)
  for (const u of [0.09, w - 0.09]) {
    b(0xbdafa2, u, top / 2 - 1.59, -depth / 2, 0.161, top + 2.77, depth)
    g.line(u, 0, u, -depth, 5.3)
    const facing = g.rotate(u + (u < 1 ? 0.093 : -0.093), -depth * 0.5, u < 1 ? -Math.PI / 2 : Math.PI / 2)
    facing.panel(art.ash, 0, 0.119, 0, depth - 0.31, 3.09, depth / 3.6, 1)
    for (let j = 0; j < Math.floor(depth / 5); j++) {
      const x = depth * 0.5 - 2.78 - j * 5
      facing.b(black, x, 1.797, 0.047, 1.891, 2.432, 0.119)
      facing.b(fabric[(j + 3) % 8], x, 1.797, 0.112, 1.778, 2.309, 0.06)
      facing.sign(id, x, 1.643, 0.16, 1.536, 0.374)
      facing.b(art.strip, x, 3.13, 0.212, 1.555, 0.049, 0.181)
    }
  }
  g.line(0, -depth, w, -depth, 5.28)
  b(0x9d8a77, w * 0.5, top / 2 - 0.885, -depth, w, top + 2.1, 0.287)
  const lamps = Math.floor(w / 2.61)
  for (let i = 0; i < lamps; i++)
    for (let k = 0; k < depth / 4; k++) {
      const u = w * ((i + 0.5) / lamps),
        v = -1.993 - k * 3.72
      b(0x534e47, u, top - 0.517, v, 0.197, 0.115, 2.261)
      b(art.strip, u, top - 0.594, v, 0.154, 0.042, 2.187)
    }
  if (id === 'maxx') {
    for (const x of [1.16, 3.35, 5.42, 13.74, 15.89]) {
      outfit(g, x, -0.993, x < 4)
      if (!mobile) {
        b(shopRed, x, top - 1.969, -0.493, 0.61, 0.496, 0.049)
        sign('sale', x, top - 1.819, -0.451, 0.504, 0.179)
      }
    }
    for (const [i, v] of [-4.44, -8.66, -12.88, -17.1, -21.32, -25.54].entries()) {
      for (const [j, u] of [3.086, 7.169, 13.979].entries()) rack(g, u, v, 3.065, i + j * 3)
    }
    for (const [j, z] of ['clothing', 'mens', 'home'].entries()) {
      const v = -5.47 - j * 8.5
      b(0x352732, 5.38, top - 1.341, v, 3.313, 0.919, 0.18)
      sign(z, 5.38, top - 1.651, v + 0.105, 3.153, 0.636)
    }
    b(shopRed, 7.349, 1.08, -29.12, 9.6, 3.47, 0.263)
    sign('tills', 7.349, 2.147, -28.96, 4.431, 0.75)
    b(silver, 7.349, 0.624, -27.718, 9.634, 1.09, 1.27)
    solid(7.349, -27.718, 9.63, 1.279, 1.17)
    guest(6.39, -28.672, Math.PI, false, true)
    if (!mobile) guest(5.52, -9.53, 3.17, false, true)
  } else if (id === 'moss') {
    for (const u of [1.49, 5.64]) {
      outfit(g, u, -0.932, u < 3)
      for (const v of [-4.15, -7.38, -10.63]) rack(g, u, v, 2.11, (u < 3 ? 2 : 6) + Math.floor(-v))
    }
    sign('moss', w / 2, 2.528, -depth + 0.166, 3.33, 0.678)
  } else {
    const bay = g.rotate(0.38, -7.05, -Math.PI / 2)
    for (let k = 0; k < 5; k++) {
      bay.b(brass, 0, 0.48 + k * 0.41, 0, 12.53, 0.061, 0.472)
      for (let i = 0; i < 15; i++) {
        const x = -5.85 + i * 0.824,
          y = 0.62 + k * 0.41
        bay.b(fabric[(i + 3 * k) % 8], x, y, 0.065, 0.46, 0.18, 0.162)
        bay.b(0xe9e0c5, x, y - 0.074, 0.065, 0.48, 0.052, 0.17)
      }
    }
    outfit(g, 2.231, -1.485, true)
    outfit(g, 3.374, -1.558)
    const centre = g.rotate(2.556, -2.09, 0.347)
    centre.glass(0, 0.05, 1.28, 2.238, 2.581)
    g.line(1, -0.46, 4.16, -0.474, 3)
    for (const v of [-5.14, -8.379, -11.621]) rack(g, 3.217, v, 2.627, 5)
    sign('size', w / 2, 1.8, -depth + 0.169, 2.102, 0.881)
  }
}

export function department(f, pts) {
  closeBuilding(f, pts, [4], 12.006)
  vokinsStone(f)
  for (const [i, { unit }] of northTenants.entries()) {
    const room = frame(unit, f.context)
    showroom(room, ['moss', 'size', 'maxx'][i], 4.068, [13.66, 14.73, 31.27][i])
  }
}

// Separate red-brick return at 75–76. Leave the fascia blank between tenants.
export function northUnit(f, pts) {
  const { plan, b, glass, panel, art } = f,
    w = plan.width
  closeBuilding(f, pts, [1], 10.937)
  f.line(0, 0, w, 0, 11.7)
  b(0x904434, w / 2, 7.163, -0.149, w, 7.968, 0.333)
  for (const y of [3.969, 10.894, 11.187]) b(0xdbc8b1, w / 2, y, 0.134, w, 0.203, 0.351)
  for (let i = 0; i < 3; i++) {
    const u = ((i + 0.5) * w) / 3
    for (const y of [4.625, 7.841]) {
      b(0xe1dad0, u, y + 1.141, 0.064, 1.628, 2.201, 0.203)
      b(0x354454, u, y + 1.141, 0.172, 1.421, 2.059, 0.046)
      glass(u, y + 0.108, 0.205, 1.405, 2.01)
      for (const k of [-1, 1]) b(0xe1dad0, u + k * 0.24, y + 1.135, 0.227, 0.043, 2.094, 0.068)
      for (let j = 1; j <= 5; j++)
        b(0xe1dad0, u, y + 0.119 + j * 0.344, 0.218, 1.397, j === 3 ? 0.081 : 0.032, 0.056)
      b(0xe2cbb4, u, y, 0.219, 1.819, 0.146, 0.311)
    }
  }
  b(0x23565a, w / 2, 3.327, -0.026, w, 1.215, 0.389)
  b(0x462e29, w / 2, 1.393, -0.283, w, 3.493, 0.319)
  for (let i = 0; i < 5; i++) {
    const u = ((i + 0.5) * w) / 5
    panel(art.ash, u, -0.249, -0.087, w / 5 - 0.137, 2.768, 0.734, 1.3)
    b(black, u - w / 10, 1.349, 0.027, 0.122, 3.014, 0.166)
    glass(u, 0.032, 0.046, w / 5 - 0.104, 2.431, true)
  }
  b(0x653e2c, 6.661, 11.969, -6.72, 1.137, 2.146, 0.96)
  b(0xd2c9b6, 6.661, 13.031, -6.72, 1.391, 0.207, 1.134)
}
