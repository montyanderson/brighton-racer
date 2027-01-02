// Road segments are fixed after the survey loads. The existing 32 m
// lookup cells contain every lane that could cross a tile, including a
// wide apron of neighbouring streets. Only a few can be the closest one.
function distance2(r, x, z) {
  const t = Math.min(r.length, Math.max(0, (x - r.x) * r.c + (z - r.z) * r.s))
  const a = r.x + t * r.c - x,
    b = r.z + t * r.s - z
  return a * a + b * b
}
function shortlist(roads, x, z) {
  if (roads.length < 5) return roads
  let best = Infinity
  for (const r of roads) best = Math.min(best, distance2(r, x, z))
  // For any point in this 8 m square each distance differs from the
  // centre value by at most half a diagonal. A segment further away
  // than the best plus a full diagonal can never win, even at a corner.
  const reach = Math.sqrt(best) + 8 * Math.SQRT2 + 0.00001
  const result = []
  for (const r of roads) if (distance2(r, x, z) <= reach * reach) result.push(r)
  return result
}

export function roadEdgeIndex(localRoads) {
  // Cache the candidate list only. The closest point, winning segment and
  // pavement boundary are still evaluated for every individual contact.
  // Direct replacement bounds memory while touring the whole city.
  const cache = new Array(4096)
  function nearby(x, z) {
    const i = Math.floor(x / 8),
      j = Math.floor(z / 8)
    const key = (Math.imul(i, 101) ^ Math.imul(j, 607)) & 4095
    const entry = cache[key]
    if (entry && entry.i === i && entry.j === j) return entry.roads
    const roads = shortlist(localRoads(x, z), 8 * i + 4, 8 * j + 4)
    cache[key] = { i, j, roads }
    return roads
  }
  // A tyre needs a signed margin, without allocating an address, heading
  // and centreline point. Keep the original ordering at exact ties.
  function margin(x, z) {
    let best = Infinity,
      width = 0
    const roads = nearby(x, z)
    for (let i = 0; i < roads.length; i++) {
      const r = roads[i],
        d = distance2(r, x, z)
      if (d < best) {
        best = d
        width = r.width || 0
      }
    }
    return Math.sqrt(best) - width * 0.5
  }
  return { nearby, margin }
}
