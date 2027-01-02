// Original safety-glass texture. A low-energy star with longer split
// ends, short radial forks and intermittent circumferential fractures.
import sharp from 'sharp'
let seed = 477514
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const tau = 2 * Math.PI
const art = [
  '<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="2400" viewBox="-500 -500 1000 1000"><rect x="-500" y="-500" width="1000" height="1000"/><g stroke-linejoin="round" stroke-linecap="round" fill="none" stroke="white">',
]
function point(a, d) {
  return [Math.cos(a) * d, Math.sin(a) * d]
}
const trace = (points) => 'M' + points.map((p) => p.map((x) => x.toFixed(2)).join(' ')).join('L')
function crack(points, w, light = 0.89) {
  art.push(`<path d="${trace(points)}" stroke-width="${w}" opacity="${light}"/>`)
}
function arm(p, a, n, length, w) {
  const points = [p]
  for (let i = 0; i < n; i++) {
    const [x, y] = point(a + (random() - 0.5) * 0.441, ((0.45 + 1.1 * random()) * length) / n)
    p = [p[0] + x, p[1] + y]
    points.push(p)
  }
  crack(points, w, 0.57 + 0.43 * random())
}
const spokes = 23
const arcs = []
for (let i = 0; i < spokes; i++) {
  const a = (tau * (i + 0.56 * random())) / spokes
  const length = (i % 3 ? 117 : 343) + random() * 125
  let angle = a
  const path = []
  const radii = [0, 6, 12, 19, 28, 41, 63, 91, 129, 170, 219, 285, 338, 396, 467]
  for (let j = 0; j < radii.length; j++) {
    const r = radii[j] * (0.86 + 0.222 * random())
    if (r > length) break
    angle += 0.194 * (random() - 0.525)
    const p = point(angle, r)
    if (j) {
      const prev = path.at(-1)
      const mid = [
        (prev[0] + p[0]) * 0.5 + (p[1] - prev[1]) * (random() - 0.5) * 0.242,
        (prev[1] + p[1]) * 0.5 + (p[0] - prev[0]) * (random() - 0.5) * 0.242,
      ]
      crack([prev, mid, p], 0.41 + random() * 0.88 + (1 - j / 15) * 1.03)
      if (random() < 0.34)
        arm(
          mid,
          angle + (random() > 0.5 ? 1 : -1) * (0.35 + 0.64 * random()),
          5,
          (r * 0.49 + 6) * random() + 5,
          0.53 + random() * 0.59,
        )
    }
    path.push(p)
  }
  arm(path.at(-1), angle, 4, 21, 0.62)
  arcs.push(path)
}
for (let i = 0; i < spokes; i++) {
  const a = arcs[i],
    b = arcs[(i + 1) % spokes]
  for (let j = 1; j < Math.min(a.length, b.length); j++) {
    if (random() > 0.94 - j * 0.097) continue
    const p = a[j],
      q = b[j]
    const s = 1 + (random() - 0.51) * 0.157
    const m = [(p[0] + q[0]) * 0.5 * s, (p[1] + q[1]) * 0.5 * s]
    crack([p, m, q], 0.57 + random() * 1.12, 0.43 + random() * 0.57)
    if (random() < 0.27) {
      const next = a[j + 1] || a[j - 1]
      art.push(
        `<path fill="white" stroke="none" opacity="${0.04 + 0.201 * random()}" d="${trace([p, m, q, next])}Z"/>`,
      )
    }
  }
}
for (let i = 0; i < 114; i++) {
  const angle = tau * random(),
    r = random() ** 2 * 24
  arm(point(angle, r), angle + 0.35, 2, 1.9 + random() ** 4 * 34, 0.84 + random())
}
art.push('</g></svg>')
for (const size of [768, 384]) {
  const name = 'src/laminate' + (size < 500 ? '-small' : '') + '.png'
  const out = await sharp(Buffer.from(art.join('')))
    .resize(size)
    .greyscale()
    .toColourspace('b-w')
    .png({ compressionLevel: 9 })
    .toFile(name)
  console.log(name, out.size)
}
