// Optional, independent download. A slow connection, a newly added model or
// a stale tab can always use the original geometry builder instead.
let loading, fleet
export function loadTrafficShells() {
  return (loading ??= import('./trafficShells.json').then(
    (module) => {
      fleet = module.default
    },
    () => {},
  ))
}

// Signed differences, in groups of five bits with a continuation bit. Each
// axis predicts the same axis on the previous vertex. Positions keep sub-millimetre
// precision, while the indices and trim colours are lossless.
export const units = 2048
export const digits = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const lookup = new Uint8Array(128).fill(255)
for (let i = 0; i < digits.length; i++) lookup[digits.charCodeAt(i)] = i

export function readPart(text, colours) {
  let cursor = 0
  function read() {
    let n = 0, shift = 0, code
    do {
      code = lookup[text.charCodeAt(cursor++)]
      if (!(code < 64) || (shift === 30 && code > 3)) throw Error('Bad traffic geometry code')
      n |= (code & 31) << shift
      shift += 5
    } while (code & 32)
    return (n >>> 1) ^ -(n & 1)
  }
  const vertices = read()
  const indices = read()
  if (vertices < 3 || vertices > 65535 || indices < 3 || indices % 3 ||
      vertices * (colours ? 6 : 3) + indices > text.length - cursor)
    throw Error('Bad traffic geometry size')
  const position = new Float32Array(vertices * 3)
  const index = new Uint16Array(indices)
  const color = colours ? new Uint8Array(vertices * 3) : null
  for (let j = 0; j < position.length; j++)
    position[j] = read() / units + (j < 3 ? 0 : position[j - 3])
  for (let j = 0; j < index.length; j++) {
    const v = read() + (j ? index[j - 1] : 0)
    if (v < 0 || v >= vertices) throw Error('Bad traffic vertex index')
    index[j] = v
  }
  if (color)
    for (let j = 0; j < color.length; j++)
      color[j] = read() + (j < 3 ? 0 : color[j - 3])
  if (cursor !== text.length) throw Error('Trailing traffic geometry data')
  return { position, index, color }
}

export function trafficShell(type) {
  return fleet?.[type]
}
