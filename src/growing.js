import * as T from 'three'
import { cube, pole } from './art.js'
import { safe, mobile } from './device.js'
import { relief } from './grade.js'
import { wall } from './streets.js'

const board = cube.clone()
const fruit = new T.IcosahedronGeometry(0.5, 0)
// BufferGeometry.clone shares userData. Never apply this detail
// cutoff to the source cube used by landmarks and other props.
board.userData = { range: safe ? 49 : mobile ? 83 : 131 }
fruit.userData.range = safe ? 30 : mobile ? 47 : 86
const moss = [0x486947, 0x6d8045, 0x63803c, 0x77a94b, 0x92994a]
const planks = [0x93664a, 0x64766a, 0x625444, 0x866b54, 0x406558, 0x6a7783]
const pale = 0xcccfc1,
  frame = 0x415150,
  loam = 0x74523a
const hash = (x, z) => Math.abs(Math.trunc((x * 13 + z) * 235.697))

function shed(batch, register, [x, z, a, w, d, glass]) {
  const t = hash(x, z),
    h = glass ? 1.94 : 1.852 + (t % 17) * 0.019
  const c = Math.cos(a),
    s = Math.sin(a),
    y = relief(x, z) + 0.106
  const place = (u, v) => [x + c * u - s * v, z + s * u + c * v]
  const hue = glass ? 0x62848a : planks[t % planks.length],
    trim = glass ? pale : 0x544b3e
  const { put } = batch
  function add(col, u, l, v, W, H, D, r = 0, coarse = false) {
    put(coarse ? cube : board, col, x + c * u - s * v, y + l, z + s * u + c * v, W, H, D, -a, r, 0, coarse)
  }
  // The posts reach down the hill. Keep each small hut level, including
  // the ones perched across the East Brighton allotments.
  add(hue, 0, h * 0.5 - 0.785, 0, w, h + 1.57, d, 0, true)
  add(trim, 0, 0.182, 0, w + 0.05, 0.243, d + 0.039)
  const ridge = Math.min(0.79, w * 0.235),
    pitch = Math.atan2(ridge, w * 0.5)
  for (const k of [-1, 1]) {
    if (register) {
      wall(place(-w / 2, (k * d) / 2), place(w / 2, (k * d) / 2), h + ridge + 0.41)
      wall(place((k * w) / 2, -d / 2), place((k * w) / 2, d / 2), h + ridge + 0.41)
    }
    add(
      glass ? 0x789b9d : frame,
      k * w * 0.25,
      h + ridge * 0.5,
      0,
      Math.hypot(w / 2, ridge) + 0.219,
      0.132,
      d + 0.266,
      -k * pitch,
      true,
    )
    add(trim, k * (w / 2 - 0.027), h * 0.46, d / 2 + 0.034, 0.12, h * 1.09, 0.112)
    if (glass) {
      for (let j = 0; j <= Math.ceil(d); j++) {
        const v = d * (j / Math.ceil(d) - 0.5)
        add(trim, (k * w) / 2, h * 0.5, v, 0.053, h, 0.055)
        add(
          pale,
          k * w * 0.25,
          h + ridge * 0.5 + 0.082,
          v,
          Math.hypot(w / 2, ridge) + 0.24,
          0.045,
          0.052,
          -k * pitch,
        )
      }
      add(trim, (k * w) / 2, h * 0.43, 0, 0.057, 0.059, d + 0.04)
    } else if (!safe && d > 1.7) {
      add(0x3a505a, (k * w) / 2, h * 0.636, -0.163, 0.069, 0.711, Math.min(1.93, d * 0.52))
      add(pale, k * (w / 2 + 0.034), h * 0.635, -0.163, 0.036, 0.719, 0.068)
    }
  }
  // Stepped infill under the gable. A contrasting door and fascia help
  // read individual structures from above and on foot.
  for (let j = 0; j < 3; j++)
    add(hue, 0, h + (ridge * (j + 0.5)) / 3, 0, w * (0.847 - j * 0.331), ridge * 0.355, d, 0, true)
  const door = Math.min(w * 0.83, 1.02)
  add(glass ? 0x396068 : planks[(t + 1) % planks.length], 0, h * 0.45, d / 2 + 0.054, door, h * 0.952, 0.095)
  add(trim, 0, h * 0.93, d / 2 + 0.06, door + 0.085, 0.127, 0.148)
  if (!mobile) {
    add(pale, door * 0.31, 0.894, d / 2 + 0.133, 0.099, 0.073, 0.08)
    add(trim, 0, h * 0.49, d / 2 + 0.109, door * 1.562, 0.076, 0.043, 0.893)
    if (t % 3 === 0)
      put(pole, 0x204948, x + c * (w / 2 + 0.5), y + 0.37, z + s * (w / 2 + 0.5), 0.655, 0.822, 0.655, -a)
  }
}

function plot({ put }, [x, z, a]) {
  const seed = hash(x, z),
    c = Math.cos(a),
    s = Math.sin(a)
  // Follow both local slopes so the raised beds don't hang off the hill.
  const u = relief(x + c, z + s) - relief(x - c, z - s)
  const v = relief(x - s, z + c) - relief(x + s, z - c)
  const tilt = Math.atan(u * 0.5),
    pitch = -Math.atan(v * 0.5)
  function add(geo, col, dx, dz, Y, w, h, d) {
    const X = x + dx * c - dz * s,
      Z = z + dz * c + dx * s
    put(geo, col, X, relief(X, Z) + Y, Z, w, h, d, -a, tilt, pitch, false)
  }
  const d = 3.622 + (seed % 6) * 0.199
  add(board, loam, 0, 0, 0.092, 3.594, 0.226, d)
  for (let j = 0; j < (mobile ? 2 : 4); j++) {
    const dx = (j + 0.5) * (mobile ? 1.692 : 0.841) - 1.682
    add(board, moss[(seed + j) % 5], dx, 0, 0.263, mobile ? 1.369 : 0.59, 0.151, d - 0.174)
    if (!mobile)
      for (let k = -2; k <= 2; k++) {
        const col = seed % 13 === 0 ? 0xa87474 : moss[(seed + j + k + 12) % 5]
        add(fruit, col, dx, k * 0.726, 0.41, 0.568, 0.434, 0.712)
      }
  }
  if (!safe)
    for (const k of [-1, 1]) {
      add(board, 0x8b7151, k * 1.83, 0, 0.179, 0.12, 0.227, d + 0.116)
      add(board, 0x836648, 0, k * d * 0.5, 0.169, 3.635, 0.254, 0.116)
    }
}
function orchard({ put }, [x, z]) {
  const t = hash(x, z),
    y = relief(x, z)
  const h = 4.153 + 0.647 * Math.sin(x * 13 + z * 24.05)
  for (let j = 0; j < (mobile ? 7 : 23); j++) {
    const a = j * 2.399 + t
    const k = 0.579 + 0.055 * Math.sin(j)
    const r = h * (0.349 + 0.038 * Math.cos(0.276 * j))
    put(
      fruit,
      t % 3 === 0 ? 0x873e54 : 0xcc5226,
      x + Math.cos(a) * r,
      y + k * h,
      z + Math.sin(a) * r,
      0.113,
      0.133,
      0.113,
      0,
      0,
      0,
      false,
    )
  }
}
export function allotments(block, batch) {
  if (block.sheds) for (const row of block.sheds) shed(batch, !block.registered, row)
  if (block.beds) for (const row of block.beds) plot(batch, row)
  if (block.fruit) for (const row of block.fruit) orchard(batch, row)
}
