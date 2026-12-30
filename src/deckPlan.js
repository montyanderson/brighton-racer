// OSM way 234578346. u runs along the long wall towards the shops.
// Split floors are numbered 1–9. The laser surface over the upper car
// deck is about 11.2 m above the apron. Half levels are 1.4 m apart.
export const angle = 0.26472,
  c = Math.cos(angle),
  s = Math.sin(angle)
export const parkPoint = (u, v) => [1995.3 + c * u - s * v, 1434.3 + s * u + c * v]
export const parkLocal = (x, z) => [(x - 1995.3) * c + (z - 1434.3) * s, -(x - 1995.3) * s + (z - 1434.3) * c]
export const parkingHeight = (n) => -7.79 + 1.4 * (n - 1)
export const rampX = [34, 198],
  halfRamp = 8.76
export const low = 15.6,
  high = 31.4
export const walkLink = [
  [231, 32],
  [236.6, 32],
  [236.6, 42.7],
  [241, 47.3],
  [262.7, 47.9],
  [286.5, 48.3],
]
export function insideDeck(x, z, pad = 0) {
  if (x < 1979 - pad || x > 2225 + pad || z < 1430 - pad || z > 1544 + pad) return false
  const [u, v] = parkLocal(x, z)
  return u >= -pad && u <= 233 + pad && v >= -pad && v <= 47 + pad
}
export function rampPosition(u) {
  for (const x of rampX) if (Math.abs(x - u) <= halfRamp) return x
  return 0
}
const clamp = (t) => Math.min(1, Math.max(0, t))
// The crossing half of each ramp and the flat road beside it share
// the same floor function. This also supplies the chase camera ceiling.
function storey(u, v, n) {
  if (u < 17.2) return n % 2 === 1 ? parkingHeight(n) : undefined
  const ramp = rampPosition(u)
  if (ramp && v >= low && v <= high) {
    const t = (v - low) / (high - low)
    if (ramp === 34) {
      if (n === 1 && v <= low) return parkingHeight(1)
      if (n % 2 === 0) return parkingHeight(n + 1 - t)
    } else {
      if (n === 9 && v <= low) return parkingHeight(9)
      if (n % 2 === 1 && n < 9) return parkingHeight(n + t)
    }
    return
  }
  if (v < 23.5 === (n % 2 === 1)) return parkingHeight(n)
}
function footOver(u, v) {
  if (u < 231 || v < 27 || v > 55) return
  if (u <= 242.7 && v < 36) return parkingHeight(6)
  for (let i = 1; i < walkLink.length; i++) {
    const [x, z] = walkLink[i - 1],
      [X, Z] = walkLink[i]
    const dx = X - x,
      dz = Z - z
    const t = clamp(((u - x) * dx + (v - z) * dz) / (dx * dx + dz * dz))
    if ((u - x - dx * t) ** 2 + (v - z - dz * t) ** 2 < 1.92 ** 2)
      return parkingHeight(6) - 0.41 * clamp((u - 242) / 44)
  }
  // Steps down to the waterfront, with a landing on the bridge.
  if (u >= 282.4 && u <= 286.5 && v > 28 && v < 47.6) return -7.42 + 6.24 * clamp((v - 29) / 17.3)
}
function layer(x, z, prior, above) {
  if (x < 1979 || x > 2276 || z < 1430 || z > 1567) return
  const [u, v] = parkLocal(x, z)
  if (u < -0.11 || v < -0.11 || u > 288.5) return
  const gate = prior ?? -7.79
  if (u > 233.08) {
    const deck = footOver(u, v)
    if (deck != null && (above ? deck > gate + 1.1 : deck < gate + 0.94)) return deck
    return
  }
  if (v > 47.08) {
    if (Math.abs(u - 164.2) < 5.2 && v < 59 && !above) return parkingHeight(1 + clamp((59 - v) / 11.95))
    return
  }
  let height
  for (let n = 1; n <= 9; n++) {
    const y = storey(u, v, n)
    if (y == null) continue
    if (above) {
      if (y > gate + 1.05) return y
    } else if (y < gate + 0.86) height = y
  }
  if (above) return
  // Never put a driver between the bottom deck and the terrain.
  return height ?? parkingHeight(v > 23.5 && u >= 17.2 ? 2 : 1)
}
export const parkingFloor = (x, z, y) => layer(x, z, y, false)
export const parkingCeiling = (x, z, y) => layer(x, z, y, true)
export function parkingGrade(xs, zs, values) {
  for (let j = 0; j < zs.length; j++) {
    const z = zs[j]
    if (z < 1414 || z > 1567) continue
    for (let i = 0; i < xs.length; i++) {
      const x = xs[i]
      if (x < 1955 || x > 2255) continue
      const [u, v] = parkLocal(x, z)
      const margin = Math.min(u, 233 - u, v, 47 - v)
      if (margin < -13) continue
      const k = j * xs.length + i
      values[k] += clamp((margin + 13) / 10) * (-7.936 - values[k])
    }
  }
}
export const parkingStops = [
  ['marina-road', 'Marina Way', 2051.96, 1319.4, -2.679, 'Viaduct · Keep right for the roof'],
  ['multistorey', 'Marina car park', ...parkPoint(9, 45), angle, 'Street entrance · Follow the arrows'],
  ['rooftop', 'Marina rooftop', ...parkPoint(27, 10), Math.PI / 2 + angle, 'Level 9 · Views over Black Rock'],
  ['flyover', 'Lewes Road Flyover', 2824.9, -3771.83, -2.24, 'Southbound · Falmer'],
]
export function climbPoints() {
  const result = []
  function at(u, v, n) {
    result.push([...parkPoint(u, v), parkingHeight(n)])
  }
  at(49, 9.92, 1)
  for (let n = 1; n <= 9; n++) {
    const east = n % 2 === 1
    const v = east ? 9.92 : 37.08
    for (const u of east ? [93, 142, 183] : [142, 93, 49]) at(u, v, n)
    if (n === 9) break
    const x = east ? 198 : 34
    at(x + (east ? -3.5 : 3.5), east ? 12.33 : 34.67, n)
    at(x, 23.5, n + 0.5)
    at(x + (east ? -3.5 : 3.5), east ? 34.67 : 12.33, n + 1)
    at(x + (east ? -15 : 15), east ? 37.08 : 9.92, n + 1)
  }
  return result
}
export const coastalGates = [
  [2099, 1252],
  [2080, 1267],
  [2065, 1291],
  [2054, 1315],
  [2036.5, 1349],
  [2026.5, 1386],
  [2027, 1405],
  [2035, 1420],
  [2055, 1433],
  [2108, 1448],
  [2154, 1460],
  [2209, 1474],
]
