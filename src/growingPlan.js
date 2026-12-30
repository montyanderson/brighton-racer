// Extra open land and small structures omitted by the main building import.
import plan from './openSpace.json' with { type: 'json' }
export const growing = plan
const sheds = new Set(plan.remove.map(([x, z]) => Math.round(x * 10) * 200000 + Math.round(z * 10)))
export function gardenShed([x, z]) {
  return sheds.has(Math.round(x * 10) * 200000 + Math.round(z * 10))
}

const offset = (x, z) => Math.floor(x / 128) * 1024 + Math.floor(z / 128)
const zones = new Map()
for (const [name, pts] of plan.names) {
  const xs = pts.map((p) => p[0]),
    zs = pts.map((p) => p[1])
  for (let x = Math.floor(Math.min(...xs) / 128); x <= Math.floor(Math.max(...xs) / 128); x++)
    for (let z = Math.floor(Math.min(...zs) / 128); z <= Math.floor(Math.max(...zs) / 128); z++) {
      const k = x * 1024 + z
      if (!zones.has(k)) zones.set(k, [])
      zones.get(k).push([name, pts])
    }
}
export function planted(x, z, contains) {
  const rows = zones.get(offset(x, z))
  if (rows) for (const [name, pts] of rows) if (contains(pts, x, z)) return name
  return ''
}

export function planting(at) {
  for (const kind of ['sheds', 'beds', 'fruit'])
    for (const row of plan[kind]) {
      const tile = at(row[0], row[1])
      ;(tile[kind] ??= []).push(row)
    }
  for (const [type, p] of plan.edges) {
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        [X, Z] = p[i]
      const n = Math.ceil(Math.hypot(X - x, Z - z) / 48)
      for (let j = 0; j < n; j++) {
        const u = x + ((X - x) * j) / n,
          v = z + ((Z - z) * j) / n
        at(u, v).features.push([type, u, v, x + ((X - x) * (j + 1)) / n, z + ((Z - z) * (j + 1)) / n])
      }
    }
  }
}
