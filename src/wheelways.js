// Bake the tyre bands and gutter depth of nearby road segments into two
// channels. All samples are fixed to the world grid so the pattern cannot
// slide under the wheels as the origin advances. Distances are in metres.
export function wheelways(bytes, edge, span, x, z, roads) {
  bytes.fill(0)
  const scale = edge / span
  const west = x - span * 0.5
  const north = z - span * 0.5
  for (const r of roads) {
    const { width, length, c, s } = r
    if (width < 2.69 || length < 0.05) continue
    const radius = width * 0.5
    const margin = radius + 0.7
    const i0 = Math.max(0, Math.floor((Math.min(r.x, r.X) - margin - west) * scale))
    const i1 = Math.min(edge, Math.ceil((Math.max(r.x, r.X) + margin - west) * scale))
    const j0 = Math.max(0, Math.floor((Math.min(r.z, r.Z) - margin - north) * scale))
    const j1 = Math.min(edge, Math.ceil((Math.max(r.z, r.Z) + margin - north) * scale))
    if (i0 >= i1 || j0 >= j1) continue
    const lanes = width > 13.2 ? 4 : width >= 5.47 ? 2 : 1
    const lane = Math.min(3.66, width / lanes)
    const middle = lane * ((lanes - 1) * 0.5)
    const start = west + (i0 + 0.5) / scale - r.x
    for (let j = j0; j < j1; j++) {
      const dz = north + (j + 0.5) / scale - r.z
      let u = c * start + s * dz
      let v = c * dz - s * start
      let k = (j * edge + i0) * 2
      for (let i = i0; i < i1; i++, k += 2, u += c / scale, v -= s / scale) {
        const end = Math.max(-u, u - length, 0)
        if (end > margin || Math.abs(v) > margin) continue
        const dist = end > 0 ? Math.sqrt(end * end + v * v) : Math.abs(v)
        if (dist > margin) continue
        // Taking the deepest interior keeps the gutter out of a crossing.
        const inner = Math.min(1, (radius + 0.7 - dist) / 1.81)
        bytes[k + 1] = Math.max(bytes[k + 1], Math.round(255 * inner))
        if (end > 1.15) continue
        const centre = lanes === 4 && dist < lane ? lane * 0.5 : middle
        const side = (Math.abs(dist - centre) - 0.784) / 0.61
        const wear = Math.max(0, 1 - side * side)
        bytes[k] = Math.max(bytes[k], Math.round(255 * wear * wear * (1 - end / 1.15)))
      }
    }
  }
}
