// Cameras use a full 32 m street cell with 14 m of extra reach. For
// footsteps and bumpers, index only the 8 m squares actually visited.
// A bus reaches 4.65 m. Larger shapes can always use the unfiltered list.
const cells = new WeakMap()
const margin = 5
const half = 4
const extent = half + margin + 1e-6

export function contactWalls(source, x, z, reach) {
  if (source.length < 16 || reach > margin) return source
  const i = Math.floor(x / 8),
    j = Math.floor(z / 8)
  const key = (i & 3) * 4 + (j & 3)
  let slots = cells.get(source)
  if (!slots) cells.set(source, (slots = []))
  let bin = slots[key]
  if (!bin || bin.i !== i || bin.j !== j) slots[key] = bin = { i, j, count: 0, walls: [] }
  if (bin.count === source.length) return bin.walls

  // Streaming appends edges in collision order. Unloading on phones
  // replaces the source array, releasing its cached bins with it.
  const cx = i * 8 + half,
    cz = j * 8 + half
  for (; bin.count < source.length; bin.count++) {
    const w = source[bin.count]
    if (
      w.cameraOnly ||
      Math.max(w.x, w.X) < cx - extent ||
      Math.min(w.x, w.X) > cx + extent ||
      Math.max(w.z, w.Z) < cz - extent ||
      Math.min(w.z, w.Z) > cz + extent
    )
      continue
    // A long diagonal may have a huge bounding rectangle. Project the
    // whole square onto its normal before excluding it.
    const distance = Math.abs((cx - w.x) * w.s - (cz - w.z) * w.c)
    if (distance <= half * (Math.abs(w.s) + Math.abs(w.c)) + margin + 1e-6) bin.walls.push(w)
  }
  return bin.walls
}
