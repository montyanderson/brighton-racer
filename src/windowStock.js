// Props in the first metre behind the glazing. Reuse the street's existing
// box and cylinder batches. Safe mode keeps just the nearest display row.
import { pole } from './art.js'
import { mobile, safe } from './device.js'
const porcelain = 0xf4ecdc
const ink = 0x202029
const chrome = 0x929da0
const walnut = 0x62402a
const covers = [0xce523e, 0xd6b880, 0x265558, 0xe5b123, 0x46476c, 0xa16556, 0x16415d, 0xefe3b5]
const ocean = [0x4788aa, 0x419778, 0x8d7caf, 0xdb8244, 0x267674]

export function recordCrates({ shape, box }, u, width, rand) {
  const each = Math.max(1, Math.min(safe ? 2 : 5, Math.floor(width / 0.36)))
  const span = Math.min(0.44, width / each)
  for (let j = 0; j < (safe ? 1 : 2); j++) {
    const y = 0.84 + j * 0.52,
      v = -0.15 - j * 0.41
    box(walnut, u, y - 0.08, v - 0.16, width, 0.18, 0.39)
    box(0xc18a52, u, y + 0.005, v + 0.03, width, 0.034, 0.04)
    for (let i = 0; i < each; i++) {
      const x = u + (i - (each - 1) * 0.5) * span
      const paint = covers[Math.floor(rand() * covers.length)]
      // LP sleeves lean against a full crate, with a disc peeking out.
      box(paint, x, y + 0.158, v, 0.314, 0.314, 0.019, 0, 0, -0.089)
      if (!safe) {
        for (let k = 1; k <= 3; k++)
          box(
            covers[(i + k + 4 * j) % covers.length],
            x,
            y + 0.16 + k * 0.012,
            v - k * 0.068,
            0.316,
            0.31,
            0.05,
            0,
            0,
            -0.094,
          )
      }
      if (i % 2 === j || each === 1) {
        const dx = x + (i % 2 === j ? 0.083 : -0.07)
        shape(pole, ink, dx, y + 0.185, v + 0.027, 0.283, 0.015, 0.283, 0, 0, Math.PI / 2)
        shape(
          pole,
          i % 2 ? 0xbf4331 : porcelain,
          dx,
          y + 0.185,
          v + 0.038,
          0.112,
          0.012,
          0.112,
          0,
          0,
          Math.PI / 2,
        )
      } else {
        box(0xecd288, x - 0.06, y + 0.145, v + 0.024, 0.126, 0.183, 0.012, 0, 0.48)
        box(ink, x + 0.007, y + 0.269, v + 0.012, 0.246, 0.022, 0.016)
      }
      if (!mobile) box(porcelain, x, y - 0.054, v + 0.05, 0.119, 0.052, 0.011)
    }
  }
}

export function chemist({ box }, u, length, rand) {
  const cols = Math.max(2, Math.min(safe ? 4 : 9, Math.floor(length / 0.169)))
  const w = length / cols
  for (let j = 0; j < (safe ? 1 : 2); j++) {
    const y = 0.717 + j * 0.397
    box(porcelain, u, y, -0.39, length, 0.048, 0.38)
    for (let k = 0; k < cols; k++) {
      const x = u + (k - (cols - 1) * 0.5) * w
      const tint = ocean[(k + 3 * j) % ocean.length]
      const h = 0.156 + rand() * 0.129
      box(k % 3 ? porcelain : tint, x, y + 0.024 + h * 0.5, -0.344, w * 0.85, h, 0.166)
      box(k % 3 ? tint : porcelain, x, y + 0.052 + h * 0.26, -0.256, w * 0.85, h * 0.24, 0.015)
    }
  }
}

export function laundry({ box, shape }, u, length) {
  const n = Math.min(safe ? 1 : 3, Math.max(1, Math.floor(length / 0.721)))
  const w = Math.min(0.813, length / n)
  for (let k = 0; k < n; k++) {
    const x = u + (k - (n - 1) * 0.5) * w
    const body = k % 2 ? porcelain : 0xc5d7da
    const d = Math.min(0.59, w * 0.81)
    box(body, x, 0.88, -0.57, w - 0.02, 1.079, 0.821)
    shape(pole, chrome, x, 0.881, -0.118, d, 0.095, d, 0, 0, Math.PI * 0.5)
    shape(pole, 0x1e2e3c, x, 0.881, -0.061, d * 0.763, 0.05, d * 0.763, 0, 0, Math.PI * 0.5)
    box(0x386367, x, 1.298, -0.146, w * 0.897, 0.132, 0.055)
    if (!safe) {
      shape(pole, porcelain, x + 0.23 * w, 1.299, -0.095, 0.083, 0.063, 0.083, 0, 0, Math.PI * 0.5)
      box(0xaed3d9, x - 0.21 * w, 1.299, -0.112, w * 0.187, 0.055, 0.021)
    }
  }
}

export function bookseller({ box }, u, length, rand) {
  const count = Math.max(1, Math.min(safe ? 2 : 5, Math.floor(length / 0.333)))
  const w = length / count
  for (let j = 0; j < (safe ? 1 : 2); j++) {
    const y = 0.722 + j * 0.39,
      v = -0.193 - j * 0.284
    box(0x724929, u, y, v - 0.097, length, 0.049, 0.361)
    for (let k = 0; k < count; k++) {
      const x = u + (k - (count - 1) * 0.5) * w
      const cover = covers[Math.floor(rand() * covers.length)]
      const h = 0.216 + rand() * 0.11
      const width = h * 0.738
      box(cover, x, y + 0.025 + h / 2, v, width, h, 0.052, 0, 0, -0.188)
      box(porcelain, x, y + 0.041 + h * 0.647, v + 0.025, width * 0.73, h * 0.144, 0.015, 0, 0, -0.188)
      if (!mobile) {
        box(cover, x, y + 0.062 + h * 0.213, v + 0.063, width * 0.54, h * 0.257, 0.014)
        box(ink, x, y + 0.046 + h * 0.456, v + 0.039, width * 0.46, 0.013, 0.012)
      }
    }
  }
}
