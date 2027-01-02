import data from './seaCycle.json' with { type: 'json' }

// In map metres, from the A259 to Duke's Mound. OSM ways 924768183,
// 937338210 and 924768174, with the service entrances left open.
const { path, bollards } = data
export const crossings = new Set([41.6, 104.41, 170.52, 282.61, 735.14, 883.16, 950.83])
export const cyclePosts = bollards
const directions = path.slice(1).map(([x, z], i) => {
  const dx = x - path[i][0],
    dz = z - path[i][1]
  const len = Math.hypot(dx, dz)
  return { c: dx / len, s: dz / len, len }
})
const mitres = path.map(([x, z], i) => {
  const a = directions[i - 1] ?? directions[i]
  const b = directions[i] ?? a
  const q = 1 + a.c * b.c + a.s * b.s
  return { x, z, nx: -(a.s + b.s) / q, nz: (a.c + b.c) / q }
})

export function seaCycleways(visit) {
  let distance = 0
  for (let i = 0; i < directions.length; i++) {
    const { c, s, len } = directions[i],
      n = Math.ceil(len / 44)
    const p = mitres[i],
      q = mitres[i + 1]
    let left = p
    for (let j = 1; j <= n; j++) {
      const t = j / n
      const right = j === n ? q : { x: p.x + c * t * len, z: p.z + s * t * len, nx: -s, nz: c }
      visit({ left, right, len: len / n, c, s, distance, cross: j === n && crossings.has(q.x) })
      left = right
      distance += len / n
    }
  }
  return distance
}

// The coarser district collection clipped long spans and used red paint
// on this route. Only suppress the segments the survey replaces.
export function oldSeaCycle(x, z, X, Z) {
  if (x < -67 || x > 1112 || z < 750 || z > 1071) return false
  const near = (u, v) => path.some(([px, pz]) => Math.abs(px - u) < 0.11 && Math.abs(pz - v) < 0.11)
  return near(x, z) && near(X, Z)
}
