// Share the streaming districts' house lists with the atlas. Repainting a
// 628 m radar tile should visit the surrounding streets, not the whole city.
export const districtSize = 192
const cell = (x) => Math.floor(x / districtSize)
export const districtKey = (i, j) => i * 1000 + j

export function buildingGrid(buildings, packed) {
  const grid = new Map()
  function at(i, j) {
    const key = districtKey(i, j)
    let block = grid.get(key)
    if (!block) grid.set(key, (block = { i, j, houses: [] }))
    return block
  }
  for (const [i, j, text] of packed) at(i, j).packed = text
  for (const [index, b] of buildings.entries()) {
    const [x, z] = b[2][0]
    at(cell(x), cell(z)).houses.push([index, b])
  }
  return grid
}

export function* nearbyFootprints(grid, x, z, radius) {
  const lastX = cell(x + radius),
    lastZ = cell(z + radius)
  for (let i = cell(x - radius); i <= lastX; i++) {
    for (let j = cell(z - radius); j <= lastZ; j++) {
      const block = grid.get(districtKey(i, j))
      if (!block) continue
      for (const [, [, , pts]] of block.houses) {
        if (Math.abs(pts[0][0] - x) <= radius && Math.abs(pts[0][1] - z) <= radius) yield pts
      }
      // Phone builds leave the outer districts compressed until needed.
      if (block.packed) for (const [, [, , pts]] of JSON.parse(block.packed)) yield pts
    }
  }
}

// Polylines and parks can cross several districts. Index their whole
// extent and preserve the survey order so that label priority, road
// crossings and overlapping land polygons stay the same.
const atlasCell = (n) => Math.floor(n / (districtSize * 2))
export function mapLayer(rows, box) {
  const bounds = rows.map(box)
  const buckets = new Map(),
    large = []
  for (let id = 0; id < rows.length; id++) {
    const [a, b, c, d] = bounds[id].map(atlasCell)
    if ((c - a + 1) * (d - b + 1) > 64) {
      large.push(id)
      continue
    }
    for (let i = a; i <= c; i++)
      for (let j = b; j <= d; j++) {
        const key = districtKey(i, j)
        if (!buckets.has(key)) buckets.set(key, [])
        buckets.get(key).push(id)
      }
  }
  return (x, z, w, h) => {
    const near = (id) => {
      const [a, b, c, d] = bounds[id]
      return a < x + w && c > x - w && b < z + h && d > z - h
    }
    const l = atlasCell(x - w),
      r = atlasCell(x + w),
      t = atlasCell(z - h),
      b = atlasCell(z + h)
    // For a whole-city route a single linear scan is cheaper.
    if ((r - l + 1) * (b - t + 1) > 64) return rows.filter((_, id) => near(id))
    const ids = new Set(large)
    for (let i = l; i <= r; i++)
      for (let j = t; j <= b; j++) {
        const group = buckets.get(districtKey(i, j))
        if (group) for (const id of group) ids.add(id)
      }
    return Array.from(ids)
      .filter(near)
      .sort((a, b) => a - b)
      .map((i) => rows[i])
  }
}
