// Local metres at the Queen's Road entrance. Positive v faces the sea.
export const angle = 0.14,
  c = Math.cos(angle),
  s = Math.sin(angle),
  level = 30.65
export const point = (u, v) => [-396 + c * u - s * v, -279 + s * u + c * v]
export const local = (x, z) => [(x + 396) * c + (z + 279) * s, (z + 279) * c - (x + 396) * s]
export const bend = (v) => -0.00165 * Math.max(0, -v - 26) ** 2
// Hove's southern platform, with positive v running back towards Brighton.
export const hoveAngle = Math.atan(0.3) - Math.PI / 2,
  hoveLevel = 21.46
const hc = Math.cos(hoveAngle),
  hs = Math.sin(hoveAngle)
export const hovePoint = (u, v) => [-2426 + hc * u - hs * v, -984.6 + hs * u + hc * v]
export const hoveLocal = (x, z) => [(x + 2426) * hc + (z + 984.6) * hs, (z + 984.6) * hc - (x + 2426) * hs]
export function hoveDeck(x, z, ground) {
  if (Math.abs(x + 2450) > 100 || Math.abs(z + 990) > 60) return
  const [u, v] = hoveLocal(x, z)
  if (u < -11 || u > -1.75 || v < -99 || v > 47) return
  const t = Math.min(1, (u + 11) / 5, (v + 99) / 8, (47 - v) / 8)
  return hoveLevel * t + (ground(x, z) + 0.11) * (1 - t)
}
export function atStation(x, z) {
  if (x < -483 || x > -333 || z < -493 || z > -238) return false
  const [u, v] = local(x, z)
  return v >= -181 && v <= (u < 18 ? 30 : 0) && u >= -36 + bend(v) && u <= 46 + bend(v)
}
export function deck(x, z, ground) {
  if (!atStation(x, z)) return
  const [, v] = local(x, z)
  if (v <= 16) return level
  if (ground) return level + ((ground(x, z) + 0.135 - level) * (v - 16)) / 14
}
// The station is above the sloping east side of Trafalgar Street.
export function gradeStation(xs, zs, h) {
  for (const [j, z] of zs.entries())
    for (const [i, x] of xs.entries()) {
      if (x < -495 || x > -328 || z < -500 || z > -223) continue
      const [u, v] = local(x, z),
        k = j * xs.length + i
      if (v > -193 && v < 31 && u >= -43 + bend(v) && u <= 50 + bend(v)) {
        if (v < 3) h[k] = Math.min(h[k], level - 1.2)
        else if (u < 17) h[k] = Math.min(level - 0.5, Math.max(h[k], level - 0.58 - (v - 8) * 0.106))
      }
    }
}
// The walk-in corridor between the newsagent and the pretzel shop
// continues to the gate line. Spawn clear of both shop thresholds.
export const concourse = [...point(-8.1, -19.5), angle - 0.03]
export const footpaths = [
  [
    [-9, 21],
    [-9, 8],
    [-9, -8],
    [-7, -21],
    [-6, -29],
  ],
  [
    [-26, -20.2],
    [-12, -20.2],
    [1, -20.2],
    [17, -20.2],
    [29, -20.2],
  ],
  [
    [-26, -29.3],
    [-12, -29.3],
    [4, -29.3],
    [18, -29.3],
    [31, -29.3],
  ],
  ...[-28, -9, 7, 26].map((u) => [-38, -49, -64, -80, -95, -114].map((v) => [u + bend(v), v])),
].map((path) => path.map((p) => point(...p)))
