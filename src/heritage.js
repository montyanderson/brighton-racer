import { brandLabel } from './frontage.js'
import * as T from 'three'
import { mobile } from './device.js'
import { pole } from './art.js'
import { brass, cream, iron, sides, drum, needle, lantern, dome } from './siteKit.js'
const honey = 0xe9d0a3,
  shadow = 0x756049,
  glass = 0x304347,
  patina = 0x72a992
const outline = [
  [0.69, 0],
  [0.77, 0.058],
  [0.841, 0.149],
  [0.976, 0.351],
  [1, 0.497],
  [0.962, 0.656],
  [0.84, 0.772],
  [0.631, 0.877],
  [0.337, 0.994],
  [0.182, 1.06],
  [0, 1.27],
]
const onion = new T.LatheGeometry(
  outline.map((p) => new T.Vector2(...p)),
  mobile ? 28 : 64,
)
const oct = new T.CylinderGeometry(0.5, 0.5, 1, 8)

function minaret({ put }, x, z, y, scale = 1) {
  put(oct, honey, x, y - 4 * scale, z, 0.73 * scale, 8 * scale, 0.73 * scale)
  for (let i = 0; i < 3; i++) {
    const size = (i === 1 ? 1.485 : 1.132) * scale
    put(oct, i === 1 ? shadow : cream, x, y + scale * (i - 1) * 1.21, z, size, 0.218, size)
  }
  put(oct, glass, x, y + scale * 0.65, z, 0.631 * scale, 1.24 * scale, 0.631 * scale)
  for (const s of sides)
    put(
      pole,
      cream,
      x + s * 0.298 * scale,
      y + 0.65 * scale,
      z + 0.186 * scale,
      0.101 * scale,
      1.23 * scale,
      0.1 * scale,
    )
  put(onion, honey, x, y + 1.31 * scale, z, 0.598 * scale, 0.857 * scale, 0.598 * scale)
  put(needle, brass, x, y + 2.804 * scale, z, 0.127, 0.995 * scale, 0.127)
}
export function concertHall(kit) {
  const { b, put, window } = kit
  const tan = 0xd4bf93
  put(drum, tan, 0, 11.15, -33, 35.4, 4.87, 35.4)
  put(dome, patina, 0, 13.5, -33, 36, 23.94, 36)
  put(drum, 0x548475, 0, 13.69, -33, 36.49, 0.439, 36.49)
  put(lantern, patina, 0, 26.42, -33, 5.68, 5.17, 5.68)
  put(needle, brass, 0, 30.23, -33, 0.719, 4.028, 0.719)
  b(tan, 0, 5.63, 0, 41.3, 11.85, 0.688)
  for (let k = -6; k <= 6; k++) {
    const x = k * 3.087
    if (Math.abs(k) > 1) window(x, 1.39, 0.373, 1.78, 5.86, cream, true)
    b(0xb69a76, x + 1.487, 5.81, 0.581, 0.386, 11.6, 0.653)
    for (let i = -1; i <= 1; i++) {
      b(tan, x + i * 0.906, 11.886, 0.263, 0.726, 1.34, 0.826)
      put(needle, tan, x + i * 0.906, 12.895, 0.263, 0.863, 0.967, 0.853)
    }
  }
  b(iron, 0, 2.69, 0.532, 8.4, 5.596, 0.51)
  b(
    brandLabel('Brighton Dome', 'BRIGHTON DOME', '#1d2d39', '#f7dda5', 'bold 76px Georgia', 1024, 124),
    0,
    5.901,
    0.854,
    9.537,
    1.13,
    0.221,
  )
  for (const x of [-18.173, -5.035, 5.035, 18.173]) {
    put(oct, tan, x, 6.09, 0.659, 1.814, 12.4, 1.849)
    minaret(kit, x, 0.662, 14.119, 0.893)
  }
}
