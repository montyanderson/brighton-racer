// Rebuild the two GPU tables from the original NASA Scientific Visualization
// Studio releases listed in docs/skies.md. The inputs are offline only.
import sharp from 'sharp'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { FloatType } from 'three'
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js'

async function source(name, digest) {
  const file = await readFile('references/sky/' + name)
  if (createHash('sha256').update(file).digest('hex') !== digest) throw Error('Unexpected input ' + name)
  return file
}
const size = 160,
  count = 1600,
  height = size + (2 * count) / size
const pixels = Buffer.alloc(size * height * 3)
const saturate = (x) => Math.min(1, Math.max(x, 0))
const quantize = (x) => Math.round(saturate(x) * 255)
async function grid(file, dem = false) {
  const { data, info } = await sharp(file)
    .toColourspace(dem ? 'grey16' : 'b-w')
    .raw({ depth: 'ushort' })
    .toBuffer({ resolveWithObject: true })
  const cells = new Uint16Array(data.buffer, data.byteOffset, data.length / 2)
  const width = info.width,
    height = info.height
  return (u, v) => {
    const x = u * width - 0.5,
      y = Math.max(0, Math.min(v * height - 0.5, height - 1.001))
    const i = Math.floor(x),
      j = Math.floor(y),
      dx = x - i,
      dy = y - j,
      k = i + j * width
    return (
      ((1 - dx) * cells[k] + dx * cells[k + 1]) * (1 - dy) +
      ((1 - dx) * cells[k + width] + dx * cells[k + width + 1]) * dy
    )
  }
}
// Orthographic visible hemisphere. RGB = albedo, east slope, north slope.
// LOLA elevation units are 0.5 m. Filter several rays over each pixel.
const albedo = await grid(
  await source('lroc_color_2k.jpg', 'f7130a1822681fa7512d7dcfd40db8c10b9ba4f06777910348698260ed7a2170'),
)
const heightAt = await grid(
  await source('ldem_4_uint.tif', 'e6668bec27fc9b8fbb02d198c7ddfb08eedeeb790167b494f95e6b34201da05e'),
  true,
)
for (let y = 0; y < size; y++)
  for (let x = 0; x < size; x++) {
    let r = 0,
      dx = 0,
      dy = 0,
      n = 0
    for (let b = 0; b < 4; b++)
      for (let a = 0; a < 4; a++) {
        const i = ((x + (a + 0.5) / 4) * 2) / size - 1,
          j = 1 - ((y + (b + 0.5) / 4) * 2) / size
        const z = 1 - i * i - j * j
        if (z < 0) continue
        const u = 0.5 + Math.atan2(i, Math.sqrt(z)) / (2 * Math.PI),
          v = 0.5 - Math.asin(j) / Math.PI
        r += albedo(u, v)
        dx +=
          (heightAt(u + 1 / 1440, v) - heightAt(u - 1 / 1440, v)) /
          Math.max(0.21, Math.cos((v - 0.5) * Math.PI))
        dy += heightAt(u, v - 1 / 720) - heightAt(u, v + 1 / 720)
        n++
      }
    if (n) {
      const k = 3 * (x + y * size)
      pixels[k] = quantize((r / n - 95) / 164)
      pixels[k + 1] = quantize(0.5 + dx / n / 11500)
      pixels[k + 2] = quantize(0.5 + dy / n / 11500)
    }
  }

// Integrate local peaks, including the shoulders of saturated bright stars.
// Keep the brightest *resolved* sources, one per 4 px radius. EXRLoader
// returns bottom row first, so v increases toward the north celestial pole.
const bytes = await source(
  'starmap_2020_4k.exr',
  '69b841cd048c2ef35543eb1c5819b322530e78aa4b0cab97ec1de3ef56a4ddcd',
)
const {
  data,
  width: w,
  height: h,
} = new EXRLoader()
  .setDataType(FloatType)
  .parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length))
const bright = []
for (let p = 0; p < w * h; p++) {
  const k = p * 4
  if (data[k] + data[k + 1] + data[k + 2] < 1.12) continue
  const x = p % w,
    y = (p - x) / w
  let red = 0,
    blue = 0,
    total = 0,
    dx = 0,
    dy = 0
  for (let j = -2; j <= 2; j++)
    for (let i = -2; i <= 2; i++) {
      if (y + j < 0 || y + j >= h) continue
      const s = 4 * (((x + i + w) % w) + (y + j) * w)
      const flux = data[s] * 0.24 + data[s + 1] * 0.65 + data[s + 2] * 0.11
      const weight = flux * flux
      total += weight
      red += data[s] * flux
      blue += data[s + 2] * flux
      dx += weight * i
      dy += weight * j
    }
  bright.push({ x: x + dx / total, y: y + dy / total, total, tint: (blue - red) / total })
}
bright.sort((a, b) => b.total - a.total)
const used = new Uint8Array(w * h)
let rank = 0
for (const { x, y, total, tint } of bright) {
  const ix = (Math.round(x) + w) % w,
    iy = Math.round(y)
  if (used[iy * w + ix]) continue
  for (let j = -4; j <= 4; j++)
    for (let i = -4; i <= 4; i++) {
      if (i * i + j * j <= 16) used[(iy + j) * w + ((ix + w + i) % w)] = 1
    }
  const at = 3 * size * size + rank * 6
  pixels.writeUInt16BE(Math.round((((x + 0.5) / w + 1) % 1) * 65535), at)
  pixels.writeUInt16BE(Math.round(saturate((y + 0.5) / h) * 65535), at + 2)
  pixels[at + 4] = quantize(Math.log2(1 + total) / 4.5)
  pixels[at + 5] = quantize(0.52 + 0.55 * tint)
  if ([0, 10, 100, 500, 1599].includes(rank)) console.log(rank + 1, ix, iy, pixels[at + 4], pixels[at + 5])
  if (++rank === count) break
}
if (rank !== count) throw Error('Incomplete bright-star table')
await sharp(pixels, { raw: { width: size, height, channels: 3 } })
  .png({ compressionLevel: 9 })
  .toFile('src/textures/planetarium.png')
