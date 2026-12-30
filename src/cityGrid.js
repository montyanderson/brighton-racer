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
