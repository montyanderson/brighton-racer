import assert from 'node:assert/strict'
import { digits, units } from '../src/trafficShells.js'

export function pack(part) {
  const { position, index, color } = part
  let out = ''
  function put(delta) {
    let n = (delta << 1) ^ (delta >> 31)
    while (n >= 32) {
      out += digits[32 + (n & 31)]
      n >>>= 5
    }
    out += digits[n]
  }
  assert(position.length % 3 === 0 && position.length / 3 < 65536)
  put(position.length / 3)
  put(-index.length)
  const quantized = Int32Array.from(position, (x) => Math.round(x * units))
  // Group by axis so repeated elevations in the body compress together.
  for (let axis = 0; axis < 3; axis++)
    for (let i = axis; i < quantized.length; i += 3) put(quantized[i] - (i < 3 ? 0 : quantized[i - 3]))
  // buildShell assigns vertex numbers in order of first use. A zero
  // distance introduces a vertex. Most neighbours are within three
  // places, so two such distances can share one of the 16 pair codes.
  let next = 0,
    pending = -1
  function single(d) {
    out += digits[16 + Math.min(47, d)]
    if (d >= 47) put(d - 47)
  }
  for (const v of index) {
    const d = next - v
    assert(d >= 0 && v >= 0 && v < position.length / 3)
    if (!d) next++
    if (pending >= 0) {
      if (d < 4) {
        out += digits[pending * 4 + d]
        pending = -1
        continue
      }
      single(pending)
      pending = -1
    }
    if (d < 4) pending = d
    else single(d)
  }
  if (pending >= 0) single(pending)
  assert.equal(next, position.length / 3)
  if (color) {
    assert.equal(color.length, position.length)
    for (let start = 0; start < color.length; ) {
      let stop = start + 3
      while (
        stop < color.length &&
        color[stop] === color[start] &&
        color[stop + 1] === color[start + 1] &&
        color[stop + 2] === color[start + 2]
      )
        stop += 3
      put((stop - start) / 3)
      for (let j = 0; j < 3; j++) put(color[start + j] - (start ? color[start - 3 + j] : 0))
      start = stop
    }
  }
  return out
}
