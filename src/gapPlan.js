// Ovingdean Gap. The switchback on OSM way 971109905 crosses the
// cliff profile. Both the rails and the player's feet use these landings.
export const gap = { id: 'gapSteps', x: 4551.9, z: 2207.7, w: 48, a: 0 }
export const kiosk = { id: 'undercliffCafe', x: 4515.13, z: 2202.15, w: 25, a: 0.483 }
export const huts = { id: 'gapHuts', x: 4573.15, z: 2232.6, w: 25, a: 0.625 }
export const hub = { id: 'beaconHub', x: 5112.83, z: 2375.57, a: -0.002, w: 26 }
export const hill = { id: 'hill', x: 5107, z: 2250, w: 258, a: 0 }
export const mill = { id: 'windmill', x: 5107.8, z: 2259.7, w: 26, a: 1.026, level: 1 }
export const veterans = { id: 'veterans', x: 4718.5, z: 2024.4, w: 146, a: Math.PI / 2, level: 1, extent: 72 }
export const chapel = { id: 'chapel', x: 4673, z: 2027, w: 18, a: 0 }

export function replacedEast([x, z]) {
  return (
    (x === 5103.8 && z === 2371.7) ||
    (x === 4505.7 && z === 2194.7) ||
    (x === 4564.8 && z === 2223.8) ||
    (x === 4718.6 && z === 1986.6) ||
    (x === 4664.9 && z === 2021.9)
  )
}

export function gapFurniture([k, x, z]) {
  return x >= 4539 && x < 4561 && z > 2193 && z < 2223 && ['bench', 'waste_basket', 'path'].includes(k)
}

// Staircases have level turns. Leave enough width to turn at each one.
// [x, z, level, number of risers up to the next landing]
const decks = [
  [4560.6, 2187.7, 13.41, 0],
  [4558.2, 2194.9, 12.7, 12],
  [4555.3, 2201, 10.65, 0],
  [4554.4, 2203.1, 10.65, 13],
  [4551.9, 2207.7, 8.34, 0],
  [4544.6, 2204.9, 8.34, 0],
  [4543.2, 2207.5, 8.34, 30],
  [4551.4, 2212.5, 3.07, 22],
  [4556.9, 2216.5, -0.86, 15],
  [4555, 2220.4, -3.49, 0],
  [4551.8, 2226.1, -3.49, 0],
]
export const stairHalf = 1.236
export const gapPath = decks.slice(0, -1).map(([x, z, y, count], i) => {
  const [X, Z, Y] = decks[i + 1]
  const length = Math.hypot(X - x, Z - z),
    c = (X - x) / length,
    s = (Z - z) / length
  // Leave a flat apron where the direction changes sharply.
  const start = i === 6 || i === 8 ? 1.04 : i === 7 ? 0.38 : 0
  const end = i === 7 || i === 3 ? 1.06 : i === 6 ? 0.38 : 0
  const tread = (length - start - end) / (count + 1)
  function height(at) {
    const t = Math.max(0, Math.min(1, at / length))
    return count
      ? y + ((Y - y) * Math.max(0, Math.min(count, Math.floor((at - start) / tread)))) / count
      : y + (Y - y) * t
  }
  return { x, z, y, X, Z, Y, c, s, length, count, height, start, end, tread }
})
// Miter both sides so the handrail closes at the exact corner.
export const railPath = decks.map(([x, z, y], i) => {
  const a = gapPath[i - 1] || gapPath[0],
    b = gapPath[i] || gapPath.at(-1)
  const t = stairHalf / (1 + a.c * b.c + a.s * b.s)
  return { x, z, y, dx: -(a.s + b.s) * t, dz: (a.c + b.c) * t }
})
export function gapFloor(x, z, prior) {
  if (x < 4541 || x > 4563 || z < 2186 || z > 2225) return
  let best = 1.52 * 1.52,
    level
  for (const f of gapPath) {
    const cross = -(x - f.x) * f.s + (z - f.z) * f.c
    if (Math.abs(cross) > 1.52) continue
    const u = (x - f.x) * f.c + (z - f.z) * f.s
    const t = Math.max(0, Math.min(f.length, u))
    const d = cross * cross + (t - u) ** 2
    if (d > best) continue
    const y = f.height(t)
    if (prior != null && Math.abs(y - prior) > 1.22) continue
    best = d
    level = y + 0.013
  }
  return level
}

export function atHatch(p) {
  if (p.x < 4517 || p.x > 4524 || p.y > -2.35 || p.y < -4.08) return false
  const dx = p.x - kiosk.x,
    dz = p.z - kiosk.z,
    c = Math.cos(kiosk.a),
    s = Math.sin(kiosk.a)
  const u = c * dx + s * dz,
    v = c * dz - s * dx
  return u > 5.31 && u < 10.42 && v > 2.62 && v < 5.87
}
