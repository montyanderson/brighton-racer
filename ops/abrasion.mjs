// Seamless layers of paint transfer, exposed primer and hairline gouges.
// White means bare metal. Smooth mipmaps turn small marks into road dust.
import sharp from 'sharp'
let state = 3517
const r = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
const width = 640,
  height = 320
const paths = []
const f = (x) => +x.toFixed(2)
function stroke(x, y, len, w, shade, alpha, angle) {
  const upper = [],
    lower = []
  const n = 4 + Math.round(len / 5),
    kink = 0.61 * r()
  let prev = 0
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      l = len * t
    prev = 0.63 * prev + (r() - 0.5) * 0.94
    const a = y + angle * l + kink * Math.sin(7 * t) + prev * w * 0.33
    const spread = Math.pow(Math.max(0, Math.sin(t * Math.PI)), 0.76) * w
    upper.push([f(x + l), f(a + (0.134 + r() * 0.425) * spread)])
    lower.push([f(x + l), f(a - (0.152 + r() * 0.416) * spread)])
  }
  const path = 'M' + [...upper, ...lower.reverse()].map((p) => p.join(' ')).join('L') + 'Z'
  const paint = Math.round(shade * 255)
  paths.push(`<path d="${path}" fill="rgb(${paint},${paint},${paint})" opacity="${f(alpha)}"/>`)
}
for (let k = 0; k < 88; k++) {
  const x = r() * width,
    y = r() * height,
    len = 30 + 172 * r(),
    angle = (r() - 0.5) * 0.095
  stroke(x, y, len, 5 + r() * 20, 0.66, r() * 0.34, angle)
  for (let j = 0; j < 12; j++) {
    const t = r() * 0.75,
      dx = len * t
    stroke(
      x + dx,
      y + angle * dx + (r() - 0.5) * 21,
      3 + (1 - t) * len * r(),
      0.31 + 3.1 * r() ** 4,
      r() > 0.29 ? 0.57 + 0.426 * r() : 0.094,
      r() * 0.63 + 0.26,
      angle + (r() - 0.5) * 0.061,
    )
  }
}
for (let i = 0; i < 2900; i++)
  stroke(
    r() * width,
    r() * height,
    1 + r() ** 4 * 15,
    0.3 + 2.71 * r() ** 3,
    r(),
    0.28 + r() * 0.55,
    r() * 0.8 - 0.4,
  )
const copies = []
for (const x of [-width, 0])
  for (const y of [-height, 0, height]) copies.push(`<use xlink:href="#wear" x="${x}" y="${y}"/>`)
const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1920" height="960" viewBox="0 0 640 320"><rect width="640" height="320" fill="#070707"/><defs><g id="wear">${paths.join('')}</g></defs>${copies.join('')}</svg>`
const out = await sharp(Buffer.from(svg))
  .resize(width)
  .removeAlpha()
  .greyscale()
  .toColourspace('b-w')
  .png({ compressionLevel: 9 })
  .toFile('src/abrasion.png')
console.log(out.size, 'bytes')
