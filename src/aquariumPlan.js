// Coordinates from the pavilion to the ticket court, aligned on OSM
// 1159776082. Absolute levels use the game's sea datum. The EA surface
// grid shows an intermediate landing at -4 m and a flat court at -6 m.
export const court = { id: 'ticketCourt', x: -33.29, z: 733.88, a: Math.atan2(1.83, 19.36), w: 76 }
const c = Math.cos(court.a),
  s = Math.sin(court.a)
export const landingY = -3.957
export const stairY = -1.48
export const courtY = -6.035
export const kiosk = [24.415, 1.147]
export const flights = [
  [0, 6.66, stairY, landingY, 15],
  [10.71, 17.84, landingY, courtY, 13],
]
export function courtLocal(x, z) {
  const X = x - court.x,
    Z = z - court.z
  return [X * c + Z * s, Z * c - X * s]
}
export function courtPoint(x, z) {
  return [court.x + x * c - z * s, court.z + x * s + z * c]
}

export function stairHeight(u) {
  if (u <= 0) return stairY
  if (u < 6.66) return stairY + ((landingY - stairY) * u) / 6.66
  if (u <= 10.71) return landingY
  if (u < 17.84) return landingY + ((courtY - landingY) * (u - 10.71)) / 7.13
  return courtY
}

// The tread tops straddle this continuous surface. Keeping the walker's
// eye on the slope avoids a camera jolt at every riser.
export function courtFloor(x, z) {
  if (x < -37 || x > 0 || z < 724 || z > 750) return
  const [u, v] = courtLocal(x, z)
  if (u < -0.74 || u > 30.28) return
  if (v >= -3.03 && v <= 4.16 && u <= 17.84) return stairHeight(u) + 0.031
  if (u >= 17.08 && v >= -7.46 && v <= 9.23) return courtY + 0.023
}
export function atTickets(x, z) {
  if (x < -10 || x > 0 || z < 728 || z > 747) return false
  const [u, v] = courtLocal(x, z)
  return u > 26.21 && u < 30.33 && v > -5.92 && v < 5.66
}

// Drop the *existing* ground and draped paving under the steps and forecourt.
// The small overlap is hidden inside the stone retaining walls.
export function excavation(x, z, y) {
  const [u, v] = courtLocal(x, z)
  if (u < -0.23 || u > 31.34) return y
  if (u > 16.25 && v > -8.25 && v < 10.07) return courtY - 0.564
  if (v > -3.99 && v < 5.07) return stairHeight(u) - 0.57
  return y
}
