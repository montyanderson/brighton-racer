// Sections are measured from the centre of the vehicle, in metres, nose
// to tail. Shape the lower edge around each tyre rather than covering it
// with a dark disc. More stations cluster at the ends of the wheel arches.
import * as T from 'three'
import { mesh } from './art.js'

const flank = [
  [0, 1],
  [0.22, 1],
  [0.52, 0.998],
  [0.707, 0.991],
  [0.815, 0.98],
  [0.89, 0.947],
  [0.935, 0.889],
  [0.969, 0.796],
  [0.989, 0.687],
  [1, 0.536],
  [0.998, 0.392],
  [0.989, 0.274],
  [0.966, 0.135],
  [0.941, 0.062],
  [0.929, 0.019],
  [0.883, 0.005],
  [0.786, 0.004],
  [0.659, 0.002],
  [0.47, 0],
  [0, 0],
]
const hard = [
  [0, 1],
  [0.55, 1],
  [0.816, 0.997],
  [0.922, 0.97],
  [0.978, 0.906],
  [0.997, 0.799],
  [1, 0.601],
  [0.991, 0.441],
  [0.975, 0.166],
  [0.974, 0.063],
  [0.957, 0.028],
  [0.909, 0.01],
  [0.776, 0],
  [0.564, 0],
  [0, 0],
]
const square = (x) => x * x
function section(rows, z, index = 1) {
  while (rows[index][0] < z) index++
  const a = rows[Math.max(0, index - 2)],
    b = rows[index - 1],
    d = rows[index],
    e = rows[Math.min(rows.length - 1, index + 1)]
  const span = d[0] - b[0],
    u = (z - b[0]) / span
  function value(j) {
    const m = (span * ((d[j] || 0) - (a[j] || 0))) / (d[0] - a[0]),
      v = (span * ((e[j] || 0) - (b[j] || 0))) / (e[0] - b[0])
    return (
      (b[j] || 0) * square(1 - u) * (1 + 2 * u) +
      (d[j] || 0) * square(u) * (3 - 2 * u) +
      u * (1 - u) * ((1 - u) * m - u * v)
    )
  }
  return [value(1), value(2), value(3), value(4)]
}
// A decal over the centre of the hood follows the same cubic stations.
export function paintLine(rows, x, z) {
  const [w, , h, y] = section(rows, z)
  return [x, h + y * (x / w) ** 2 + 0.005, z]
}
// Sample the outer flank for stripes, seams and lettering. Clamp to
// the returned edge over the arch so graphics never cover a tyre.
export function flankPoint(k, s, y, z, standOff = 0.009) {
  const { rows, profile } = k.panels
  const [width, lo, hi, rise] = section(rows, z)
  const { radius, axle } = k.spec
  const cut = archFloor(radius, axle, z, lo)
  y = Math.max(cut + 0.028, Math.min(hi + rise - 0.032, y))
  for (let j = 1; j < profile.length; j++) {
    const [x, h] = profile[j],
      v = cut + (hi + rise * x * x - cut) * h
    if (v > y) continue
    const [a, b] = profile[j - 1],
      p = cut + (hi + rise * a * a - cut) * b
    const u = Math.max(0, Math.min(1, (p - y) / Math.max(0.0001, p - v)))
    return [s * (width * (a + u * (x - a)) + standOff), y, z]
  }
  return [s * width, y, z]
}
function archFloor(radius, axle, z, lo) {
  const offset = Math.abs(Math.abs(z) - axle),
    rad = radius * 1.102
  return offset <= rad
    ? radius + Math.sqrt(Math.max(0, rad * rad - offset * offset))
    : lo + (radius - lo) * Math.max(0, 1 - (offset - rad) / 0.058)
}
export function coachPanels(k, rows, angular = false, tub = null) {
  const {
    spec: { radius, axle },
    playable,
    c,
    body,
  } = k
  const profile = angular ? hard : flank
  k.panels = { rows, profile }
  const rad = radius * 1.102
  const cuts = playable ? 20 : 10
  const knots = new Set(rows.map((r) => r[0]))
  if (tub) {
    const { front, rear } = tub
    for (const z of [front - 0.023, front, rear, rear + 0.023]) knots.add(z)
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i <= cuts; i++) knots.add(side * axle + rad * Math.cos((i * Math.PI) / cuts))
    for (const offset of [-1, 1]) knots.add(side * axle + offset * (rad + 0.058))
  }
  for (let i = 1; i < rows.length; i++) {
    const prev = rows[i - 1][0],
      n = playable ? 6 : 2
    for (let j = 1; j < n; j++) knots.add(prev + ((rows[i][0] - prev) * j) / n)
  }
  const points = [],
    faces = [],
    n = profile.length * 2 - 2
  let index = 1
  for (const z of [...knots].sort((a, b) => a - b)) {
    if (z < rows[0][0] || z > rows.at(-1)[0]) continue
    while (rows[index][0] < z) index++
    const [width, lo, hi, rise] = section(rows, z, index)
    const cut = archFloor(radius, axle, z, lo)
    const base = points.length / 3
    for (let j = 0; j < n; j++) {
      const [x, h] = profile[j < profile.length ? j : n - j]
      const edge = Math.min(1, Math.max(0, (x - 0.524) / 0.228))
      const top = hi + rise * x * x
      const floor = Math.max(lo, Math.min(top - 0.03, lo + (cut - lo) * edge))
      // A narrow return lip lets the surface curl into the wheel well.
      const cutaway = tub && z >= tub.front && z <= tub.rear && x < 0.713 && h > 0.95
      const y = cutaway ? tub.floor : floor + (top - floor) * h
      points.push((j < profile.length ? x : -x) * width, y, z)
      if (base) {
        const p = base + j,
          q = base + ((j + 1) % n)
        faces.push(p - n, p, q, q, q - n, p - n)
      }
    }
  }
  const end = points.length / 3 - n
  for (let j = 1; j < n - 1; j++) faces.push(0, j, j + 1, end, end + j + 1, end + j)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  return mesh(body, geometry, c, 0, 0, 0)
}
export function grille(k, x, y, z, w, h, n = 7, vertical = false, material = k.steel) {
  const { part, panel, black } = k,
    s = z > 0 ? 1 : -1
  part(black, x, y, z, w, h, 0.059)
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n - 0.5
    if (vertical) panel(material, x + w * u, y, z + s * 0.034, (w / n) * 0.24, h * 0.93, 0.016)
    else panel(material, x, y + h * u, z + s * 0.034, w * 0.955, (h / n) * 0.21, 0.018)
  }
}
export function exhaust(k, x, y, z, size = 0.119) {
  k.disc(k.chrome, x, y, z, size, 0.16)
  k.disc(k.black, x, y, z + 0.083, size * 0.794, 0.01)
}
export function spoiler(k, h, z, width, depth, base, colour = k.graphite) {
  const { black, part, panel } = k
  for (const s of [-1, 1]) {
    panel(black, s * width * 0.263, h - (h - base) * 0.5, z - 0.076, 0.045, h - base, 0.11).rotation.x = 0.22
    part(colour, s * width * 0.5, h, z, 0.036, 0.178, depth + 0.092)
  }
  part(colour, 0, h, z, width, 0.05, depth).rotation.x = -0.152
  panel(black, 0, h + 0.055, z + depth * 0.5, width, 0.047, 0.029)
}
export function vents(k, x, y, z, n, pitch, w, theta = 0) {
  for (let j = 0; j < n; j++)
    k.panel(k.black, x, y + Math.sin(theta) * pitch * j, z + pitch * j, w, 0.019, 0.057).rotation.x =
      theta + 0.129
}
export function sideNumber(k, s, text, y, z, w, bg = '#f6f4e5', fg = '#192235') {
  k.sign(text, bg, fg, s * (k.w + 0.008), y, z, w, w * 0.684, (s * Math.PI) / 2)
}
