// Deterministic, original, tileable data for the sea shader. Store the
// slope and height of a short, directional wave field. The fourth channel
// records the edges of irregular foam cells. This work stays off the phone.
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
const size = 256,
  count = size * size
const pixels = Buffer.alloc(count * 4)
const wave = new Float64Array(count * 3)
let seed = 1013
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const wrap = (n, m) => ((n % m) + m) % m
const pack = (v) => Math.min(255, Math.max(0, Math.round(255 * v)))
const waves = 96
let rms = 0,
  rx = 0,
  ry = 0
for (let n = 0; n < waves; n++) {
  const r = 4 + 53 * random() ** 2
  const angle = (random() - 0.5) * 2.32
  const sx = Math.round(Math.sin(angle) * r),
    sy = Math.round(Math.cos(angle) * r)
  const h = (0.42 + 0.58 * random()) / Math.pow(r, 0.82)
  const phase = random() * Math.PI * 2
  const spread = (Math.PI * 2) / size
  rms += (h * h) / 2
  rx += (h * sx) ** 2 / 2
  ry += (h * sy) ** 2 / 2
  for (let i = 0; i < count; i++) {
    const p = phase + (sx * (i % size) + sy * Math.floor(i / size)) * spread
    const slope = Math.cos(p) * h
    wave[i * 3] += slope * sx
    wave[i * 3 + 1] += slope * sy
    wave[i * 3 + 2] += Math.sin(p) * h
  }
}
const period = 25
const points = Array.from({ length: period ** 2 }, () => [random(), random()])
function seam(u, v) {
  let a = 4,
    b = 4
  for (let i = Math.floor(u) - 1; i <= Math.floor(u) + 1; i++)
    for (let j = Math.floor(v) - 1; j <= Math.floor(v) + 1; j++) {
      const [x, y] = points[wrap(j, period) * period + wrap(i, period)]
      const d = (u - i - x) ** 2 + (v - j - y) ** 2
      if (d < a) {
        b = a
        a = d
      } else if (d < b) b = d
    }
  const gap = Math.sqrt(b) - Math.sqrt(a)
  return 1 - Math.min(1, gap * (3.1 + random() * 2.1))
}
for (let i = 0; i < count; i++) {
  const u = ((i % size) * period) / size,
    v = (Math.floor(i / size) * period) / size
  const x = wave[i * 3] / Math.sqrt(rx),
    y = wave[i * 3 + 1] / Math.sqrt(ry),
    h = wave[i * 3 + 2] / Math.sqrt(rms)
  pixels[i * 4] = pack(0.5 + 0.176 * x)
  pixels[i * 4 + 1] = pack(0.5 + 0.176 * y)
  pixels[i * 4 + 2] = pack(0.5 + 0.17 * h)
  // Keep alpha well above zero to preserve detail in premultiplied decoders.
  pixels[i * 4 + 3] = 80 + Math.round(175 * seam(u + x * 0.068, v + y * 0.079))
}
await mkdir('src/textures/channel', { recursive: true })
await sharp(pixels, { raw: { width: size, height: size, channels: 4 } })
  .png({ compressionLevel: 9 })
  .toFile('src/textures/channel/waves.png')
