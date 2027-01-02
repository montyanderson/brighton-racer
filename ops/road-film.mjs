// A packed, tileable data map. Red holds clay splatter. Green carries
// the bubbles in the lather. Blue stores dried, gravity-drawn salt tracks.
import sharp from 'sharp'
const side = 256
const out = Buffer.alloc(side * side * 3)
let seed = 38421
const roll = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const clamp = (n) => Math.max(0, Math.min(1, n))
const ease = (x) => x * x * (3 - 2 * x)
function noise(w, h = w) {
  const cells = Float32Array.from({ length: w * h }, roll)
  const at = (x, y) => cells[(x % w) + (y % h) * w]
  return (x, y) => {
    const i = (x / side) * w,
      j = (y / side) * h,
      u = Math.floor(i),
      v = Math.floor(j)
    const a = ease(i - u),
      b = ease(j - v)
    return (
      (at(u, v) * (1 - a) + at(u + 1, v) * a) * (1 - b) + (at(u, v + 1) * (1 - a) + at(u + 1, v + 1) * a) * b
    )
  }
}
const cloud = noise(5),
  toss = noise(17, 11),
  silt = noise(37),
  fine = noise(128),
  runs = noise(94, 6)
const index = (x, y) => (((x + side) % side) + side * ((y + side) % side)) * 3
for (let y = 0; y < side; y++)
  for (let x = 0; x < side; x++) {
    const base = 0.41 * cloud(x, y) + 0.34 * toss(x, y) + 0.25 * silt(x, y)
    const chip = fine(x, y)
    const i = index(x, y)
    out[i] = Math.round(255 * clamp(base * 1.38 + chip * 0.28 + roll() * 0.22 - 0.59))
    out[i + 1] = Math.round(255 * clamp(base * 0.56 + 0.24 * chip + 0.184 * roll() + 0.088))
    out[i + 2] = Math.round(255 * clamp(runs(x, y) * 1.054 + 0.366 * base + 0.141 * chip - 0.393))
  }
function spot(channel, count) {
  for (let k = 0; k < count; k++) {
    const x = roll() * side,
      y = roll() * side
    const r = 0.56 + roll() ** 4 * (channel === 1 ? 2.16 : 3.43)
    const ry = r * (channel === 2 ? roll() ** 2 * 8.51 + 0.958 : 0.584 + roll() * 0.69)
    const value = 0.54 + roll() * 0.46
    const skew = channel === 0 ? 0.44 : 0.014
    for (let v = Math.floor(y - ry); v <= y + ry; v++) {
      const u = x + (v - y) * skew
      for (let a = Math.floor(u - r); a <= u + r; a++) {
        const d = ((a - u) / r) ** 2 + ((v - y) / ry) ** 2
        if (d >= 1) continue
        const i = index(a, v) + channel
        const shade = channel === 1 ? (d > 0.58 ? 0.22 : value) : value
        out[i] = Math.round(out[i] + (255 * shade - out[i]) * clamp((1 - d) * 4.71))
      }
    }
  }
}
spot(0, 1617)
spot(1, 2609)
spot(2, 172)
await sharp(out, { raw: { width: side, height: side, channels: 3 } })
  .png({ compressionLevel: 9 })
  .toFile('src/valet/film.png')

// The first-person view needs a much finer sheet than the paint. Give
// the cells a darker lower meniscus, a tiny specular rim and a thin
// translucent centre. Wrap across all four edges of the tile.
const resolution = 512
const suds = Buffer.alloc(resolution * resolution * 4)
const coarse = noise(4),
  soap = noise(12),
  streak = noise(93, 4),
  layer = noise(36),
  dense = noise(171)
const foam = new Float32Array(resolution * resolution)
const ring = new Float32Array(foam.length)
const offset = (x, y) => ((y + resolution) % resolution) * resolution + ((x + resolution) % resolution)
for (let j = 0; j < resolution; j++)
  for (let i = 0; i < resolution; i++) {
    const u = i * 0.5,
      v = j * 0.5,
      x = u + 8 * silt(u, v) + 1.82 * fine(u, v),
      y = v + 5 * toss(u, v)
    const pool =
      coarse(x, y) * 0.21 +
      0.18 * soap(x, y) +
      0.26 * layer(x, y) +
      0.184 * dense(x, y) +
      0.129 * streak(u, y) +
      roll() * 0.085
    foam[offset(i, j)] = clamp((pool - 0.342) * 2.93)
  }
for (let i = 0; i < 17316; i++) {
  const x = roll() * resolution,
    y = roll() * resolution
  const r = 0.432 + Math.pow(roll(), 3.58) * 5.47
  const f = 0.574 + roll() * 0.423
  for (let a = Math.floor(x - r); a <= x + r; a++)
    for (let b = Math.floor(y - r); b <= y + r; b++) {
      const d = ((a - x) ** 2 + (b - y) ** 2) / (r * r)
      if (d >= 1) continue
      const k = offset(a, b)
      const upper = d > 0.36 && d < 0.89 && b - y < 0
      const weight = clamp((1 - d) * 9.82)
      ring[k] += (f * (upper ? 0.795 : d > 0.61 ? -0.816 : -0.226) - ring[k]) * weight
    }
}
for (let k = 0; k < foam.length; k++) {
  const v = foam[k],
    b = ring[k]
  const lum = clamp(0.728 + v * 0.375 + b * 0.256 + 0.116 * (roll() - 0.51))
  const opacity = clamp((v - 0.185) * 1.428 + b * 0.268)
  const tone = lum * (0.767 + 0.222 * v)
  suds[k * 4] = Math.round(249 * tone)
  suds[k * 4 + 1] = Math.round(232 * tone + 21)
  suds[k * 4 + 2] = Math.round(189 * tone + 66)
  suds[k * 4 + 3] = Math.round(253 * opacity)
}
await sharp(suds, { raw: { width: resolution, height: resolution, channels: 4 } })
  .png({ palette: true, colours: 48, dither: 0, compressionLevel: 9 })
  .toFile('src/valet/suds.png')
