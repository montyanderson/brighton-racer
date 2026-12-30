// Match the painted shingle polygons. Index edges in vertical strips so a
// tyre near Hove doesn't have to test the whole coast every physics tick.
export function shingleIndex(land, infill = []) {
  const size = 32,
    cells = new Map()
  function add(points) {
    const edges = new Map()
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [a, b] = points[j],
        [c, d] = points[i]
      if (a === c) continue
      for (let k = Math.floor(Math.min(a, c) / size); k <= Math.floor(Math.max(a, c) / size); k++) {
        let group = edges.get(k)
        if (!group) {
          group = { low: Infinity, high: -Infinity, lines: [] }
          edges.set(k, group)
          if (!cells.has(k)) cells.set(k, [])
          cells.get(k).push(group)
        }
        group.low = Math.min(group.low, b, d)
        group.high = Math.max(group.high, b, d)
        group.lines.push({ a, b, c, slope: (d - b) / (c - a) })
      }
    }
  }
  for (const [kind, p] of land) if (kind === 'beach') add(p)
  for (const p of infill) add(p)
  return (x, z) => {
    const groups = cells.get(Math.floor(x / size))
    if (!groups) return false
    for (const group of groups) {
      if (z < group.low || z > group.high) continue
      let hit = false
      for (const e of group.lines) if (e.a > x !== e.c > x && z < e.b + (x - e.a) * e.slope) hit = !hit
      if (hit) return true
    }
    return false
  }
}

// Sample the same patches as the suspension, including partial contact
// across the lip of the beach. A slipway is still tarmac at sea level.
export function looseGround(p, onBeach) {
  if (p.air || p.walk || p.afloat || p.spec?.boat) return 0
  const s = Math.sin(p.angle),
    c = Math.cos(p.angle)
  const a = p.spec?.bus ? 2.58 : (p.spec?.axle ?? 1.43)
  const w = p.spec?.bus ? 1.098 : (p.spec?.track ?? 0.923)
  const x = s * a,
    z = -c * a,
    r = c * w,
    t = s * w
  return (
    0.25 *
    (Number(onBeach(p.x + x - r, p.z + z - t)) +
      Number(onBeach(p.x + x + r, p.z + z + t)) +
      Number(onBeach(p.x - x - r, p.z - z - t)) +
      Number(onBeach(p.x - x + r, p.z - z + t)))
  )
}
