import { mixedCar, colours, cabId, electricIds } from './vehicleMix.js'
import packed from './kerbs.json' with { type: 'json' }

// The two tags describe the road segment and the signed use of that
// segment's kerb. The last pair are start and end distances in decimetres.
// No absolute coordinates or extra survey objects needed on the phone.
const raw = atob(packed.runs)
const word = (i) => raw.charCodeAt(i) + 256 * raw.charCodeAt(i + 1)
const byte = (i) => (raw.charCodeAt(i) << 24) >> 24
const tables = new WeakMap()
export function kerbIndex(roads) {
  if (tables.has(roads)) return tables.get(roads)
  const start = new Uint32Array(roads.length + 1)
  let id = 0,
    pos = 0
  for (let i = 0; i < roads.length; i++) {
    start[i] = pos
    id += roads[i][2].length - 1
    while (pos < raw.length && word(pos) < id) pos += 7
  }
  start[roads.length] = pos
  if (id !== packed.segments || pos !== raw.length)
    throw Error('Roads changed. Rebuild src/kerbs.json with ops/kerbs.py.')
  const table = {
    has: (i) => start[i + 1] > start[i],
    // Store only the numeric record offsets on the district. Once
    // the district is loaded, recover its exact position from the street.
    each(visit) {
      let base = 0
      for (let i = 0; i < roads.length; i++) {
        const pts = roads[i][2]
        for (let offset = start[i]; offset < start[i + 1]; offset += 7) {
          visit(i, word(offset) - base, offset)
        }
        base += pts.length - 1
      }
    },
    frame(i, j, offset) {
      const road = roads[i]
      const [x, z] = road[2][j],
        [X, Z] = road[2][j + 1]
      const d = Math.hypot(X - x, Z - z)
      const code = byte(offset + 2),
        side = Math.sign(code)
      const from = word(offset + 3) * 0.1,
        to = Math.min(d, word(offset + 5) * 0.1)
      const c = (X - x) / d,
        s = (Z - z) / d,
        t = (to + from) * 0.5
      // Approach on the left. Local U points along the road in
      // the direction of travel. V is positive towards the centre line.
      return {
        x: x + c * t,
        z: z + s * t,
        c: -side * c,
        s: -side * s,
        edge: road[1] * 0.5,
        len: to - from,
        kind: Math.abs(code),
        side,
        start: from < 0.06 && j > 0,
        end: d - to < 0.06 && j + 2 < road[2].length,
      }
    },
  }
  tables.set(roads, table)
  return table
}

export function kerbPoint(f, u, inset) {
  const v = inset - f.edge
  return [f.x + u * f.c - v * f.s, f.z + u * f.s + v * f.c]
}

const eligible = (k) => k === 6 || k === 7 || k === 9 || k === 12 || k === 13
function opposite(offset, from, to, side) {
  const segment = word(offset)
  for (let i = offset - 7; i >= 0 && word(i) === segment; i -= 7) {
    if (byte(i + 2) * side >= 0 || !eligible(Math.abs(byte(i + 2)))) continue
    if (word(i + 3) < to && word(i + 5) > from) return true
  }
  return false
}
export function bays(f, offset, accept) {
  if (!eligible(f.kind) || f.edge < 3.04 || f.len < 5.52) return
  const count = Math.max(1, Math.floor(f.len / 6.35))
  const inset = f.kind === 9 ? 1.24 : 1.027
  for (let j = 0; j < count; j++) {
    const seed = Math.imul(offset + j * 703, 2654435761) >>> 0
    if ((seed >>> 8) % 100 < (f.kind === 7 ? 73 : f.kind === 6 ? 32 : 44)) continue
    const u = f.len * ((j + 0.5) / count - 0.5)
    // A pair of two-metre vehicles on a narrow street must leave the
    // player a passage. Give one side priority where two bays overlap.
    if (f.edge < 3.766 && f.side > 0) {
      const d = word(offset + 3) + (f.len * 0.5 - u) * 10
      if (opposite(offset, d - 29, d + 29, f.side)) continue
    }
    const model =
      f.kind === 9 ? cabId : f.kind === 13 ? electricIds[seed % electricIds.length] : mixedCar(seed)
    const [x, z] = kerbPoint(f, u, inset)
    const tint = f.kind === 9 ? 0 : colours[(seed >>> 15) % colours.length]
    accept({ x, z, tint, dx: f.c, dz: f.s, offset: f.edge - inset, model, mark: f.kind })
  }
}
