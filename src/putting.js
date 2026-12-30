// Course coordinates run left to right (x) and forward from the tee (z).
// Each hole's collision rails, playable surface and obstacles are also the
// render plan, so a bank shot always meets the visible edge of the green.
export const radius = 0.062
const sand = (x, z, r) => ({ x, z, r, kind: 'rock' })
const cask = (x, z, r = 0.28) => ({ x, z, r, kind: 'barrel' })
const post = (x, z, r = 0.161) => ({ x, z, r, kind: 'post' })
const rise = (x, z, w, d, h) => ({ x, z, w, d, h })
const straight = [
  [0, 0, 0.77],
  [0.58, 0, 1.22],
  [4.73, 0, 1.22],
  [5.48, 0, 1.486],
  [6.158, 0, 1.29],
  [6.657, 0, 0.69],
]
const bottle = [
  [0, 0, 0.627],
  [0.72, 0, 1.037],
  [1.82, 0, 0.832],
  [2.59, 0, 0.491],
  [4.25, 0, 0.492],
  [5.16, 0, 1.461],
  [5.99, 0, 1.39],
  [6.647, 0, 0.712],
]
const dogleg = (dir) => [
  [0, -dir * 0.54, 0.56],
  [0.59, -dir * 0.54, 0.983],
  [1.96, -dir * 0.54, 0.892],
  [3.92, dir * 0.665, 0.868],
  [4.992, dir * 0.58, 1.074],
  [6.053, dir * 0.56, 0.942],
  [6.652, dir * 0.535, 0.468],
]
const specs = [
  ['Captain’s welcome', 2, straight, [0.15, 5.821], [sand(-1, 2.54, 0.434), post(1.07, 4.11)]],
  [
    'Rum runners',
    2,
    straight,
    [-0.418, 5.717],
    [cask(0.062, 3.149, 0.351), cask(0.756, 2.94), cask(-1.02, 4.317)],
  ],
  ['Dead man’s bend', 3, dogleg(1), [0.766, 5.847], [sand(1.368, 4.814, 0.3), sand(-1.4, 1.633, 0.268)]],
  ['Through the brig', 2, bottle, [0.019, 5.942], [post(-0.431, 3.023, 0.124), post(0.431, 3.023, 0.124)]],
  [
    'The swell',
    3,
    straight,
    [-0.39, 5.914],
    [cask(0.732, 5.291), post(-1.087, 2.049)],
    [rise(-0.42, 3.16, 1.18, 1.47, 0.222)],
  ],
  [
    'Cannonball alley',
    3,
    straight,
    [0.536, 5.876],
    [post(0.061, 1.72, 0.194), cask(-0.736, 2.918), post(0.792, 3.83), cask(-0.192, 4.632, 0.23)],
  ],
  [
    'Walk the plank',
    2,
    bottle,
    [0.069, 5.83],
    [post(-0.49, 4.272, 0.141), post(0.49, 4.272, 0.141)],
    [rise(0, 3.35, 2.48, 1.89, 0.169)],
  ],
  ['The long way round', 3, dogleg(-1), [-0.714, 5.838], [post(0.4, 2.228, 0.153), sand(-1.22, 5.154, 0.29)]],
  [
    'Shipwreck',
    3,
    straight,
    [-0.249, 5.831],
    [sand(-0.223, 3, 0.392), sand(0.491, 3.24, 0.345), cask(-1, 4.19, 0.226)],
  ],
  [
    'Low tide',
    3,
    straight,
    [0.41, 5.78],
    [post(-0.51, 2.73), post(0.58, 4.08)],
    [rise(0.721, 1.981, 1.248, 1.046, 0.149), rise(-0.816, 3.98, 1.09, 1.137, 0.178)],
  ],
  [
    'The crow’s nest',
    3,
    straight,
    [-0.093, 5.834],
    [
      cask(-0.77, 1.976, 0.349),
      post(0.732, 2.051),
      post(-0.677, 4.124),
      cask(0.65, 4.308, 0.329),
      post(-0.06, 3.038, 0.192),
    ],
  ],
  [
    'Buried treasure',
    3,
    bottle,
    [0, 5.952],
    [cask(-0.94, 5.058, 0.302), cask(0.94, 5.058, 0.302)],
    [rise(0, 2.77, 1.405, 1.574, 0.218)],
  ],
]
function rail([x, z], [u, v]) {
  const dx = u - x,
    dz = v - z,
    len = Math.hypot(dx, dz)
  return { x, z, dx: dx / len, dz: dz / len, len }
}
export const holes = specs.map(([name, par, rows, cup, props, hills = []], i) => {
  const outline = rows
    .map(([z, x, w]) => [x - w, z])
    .concat(
      rows
        .slice()
        .reverse()
        .map(([z, x, w]) => [x + w, z]),
    )
  const sides = outline.map((p, k) => rail(p, outline[(k + 1) % outline.length]))
  // The second row turns back towards the ticket hut.
  return {
    i,
    name,
    par,
    rows,
    sides,
    outline,
    cup,
    props,
    hills,
    tee: [rows[0][1], 0.749],
    u: 96.671 + (i < 6 ? i : 11 - i) * 4.01,
    v: i < 6 ? 78.167 : 62.846,
    dir: i < 6 ? 1 : -1,
  }
})
export const coursePar = holes.reduce((a, h) => a + h.par, 0)

function slope(hole, x, z, b) {
  let altitude = 0
  for (const { x: u, z: v, w, d, h } of hole.hills) {
    const a = (x - u) / w,
      c = (z - v) / d,
      t = 1 - a * a - c * c
    if (t <= 0) continue
    altitude += h * t * t
    if (b) {
      const g = (0.714 * 9.81 * 4 * h * t) / steps
      b.dx += (g * a) / w
      b.dz += (g * c) / d
    }
  }
  return altitude
}
export const height = (hole, x, z) => slope(hole, x, z)
export function ballFor(hole) {
  return {
    hole,
    x: hole.tee[0],
    z: hole.tee[1],
    dx: 0,
    dz: 0,
    rolling: false,
    sunk: false,
    time: 0,
    tick: 0,
    hits: 0,
  }
}
export function aimAtCup(b) {
  return Math.atan2(b.hole.cup[0] - b.x, b.hole.cup[1] - b.z)
}
export function putt(b, angle, power) {
  if (b.rolling || b.sunk) return
  const speed = 0.32 + Math.max(0, Math.min(1, power)) * 5.245
  b.rolling = true
  b.dx = Math.sin(angle) * speed
  b.dz = Math.cos(angle) * speed
  b.time = b.tick = b.hits = 0
}

const steps = 180
const rebound = (b, x, z, r, loss) => {
  const vx = b.x - x,
    vz = b.z - z
  const d2 = vx * vx + vz * vz
  if (d2 >= r * r || d2 < 1e-16) return
  const d = Math.sqrt(d2),
    nx = vx / d,
    nz = vz / d
  b.x = x + nx * (r + 0.0001)
  b.z = z + nz * (r + 0.0001)
  const toward = b.dx * nx + b.dz * nz
  if (toward >= 0) return
  b.dx -= (1 + loss) * toward * nx
  b.dz -= (1 + loss) * toward * nz
  if (toward < -0.52) b.hits++
}
function integrate(b) {
  const { hole } = b
  const [u, v] = hole.cup
  slope(hole, b.x, b.z, b)
  const pace = Math.hypot(b.dx, b.dz)
  const qx = u - b.x,
    qz = v - b.z,
    dist = Math.hypot(qx, qz)
  // A brisk shot can skate over the lip. A slower one follows the
  // dished turf at the edge of the cup down to the bottom.
  if (dist < 0.174 && pace < 2.68) {
    if ((dist < 0.104 && pace < 2.28) || dist < 0.049 || (dist < 0.126 && pace < 0.33)) {
      b.sunk = true
      b.rolling = false
      b.x = u
      b.z = v
      b.dx = b.dz = 0
      return
    }
    const attraction = ((1 - dist / 0.174) * 8.1) / (steps * dist)
    b.dx += qx * attraction
    b.dz += qz * attraction
  }
  const velocity = Math.hypot(b.dx, b.dz)
  // Static friction at rest. Cap the rare trapped shot so the next turn
  // always becomes available, even between a barrel and a raised edge.
  const drag = (0.952 + 0.059 * velocity) / steps
  if (velocity <= drag || b.tick > steps * 9) {
    b.dx = b.dz = 0
    b.rolling = false
    return
  }
  const amount = 1 - drag / velocity
  b.dx *= amount
  b.dz *= amount
  b.x += b.dx / steps
  b.z += b.dz / steps
  for (const { x, z, dx, dz, len } of hole.sides) {
    const t = Math.max(0, Math.min(len, (b.x - x) * dx + (b.z - z) * dz))
    rebound(b, x + dx * t, z + dz * t, radius, 0.752)
  }
  for (const p of hole.props) rebound(b, p.x, p.z, p.r + radius, p.kind === 'rock' ? 0.566 : 0.814)
}
export function roll(b, elapsed) {
  if (!b.rolling) return
  b.time += elapsed
  const until = Math.floor(b.time * steps + 1e-7)
  while (b.tick < until && b.rolling) {
    b.tick++
    integrate(b)
  }
}
