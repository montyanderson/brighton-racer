import { planted } from './growingPlan.js'
import { survey } from './streets.js'
export function contains(pts, x, z) {
  let hit = false
  for (let j = 0, i = pts.length - 1; j < pts.length; i = j++) {
    const [a, b] = pts[i],
      [c, d] = pts[j]
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) hit = !hit
  }
  return hit
}
const sites = survey.sites.map(([name, , , , , , , pts]) => {
  const xs = pts.map((p) => p[0]),
    zs = pts.map((p) => p[1])
  return {
    name,
    pts,
    x: Math.min(...xs),
    X: Math.max(...xs),
    z: Math.min(...zs),
    Z: Math.max(...zs),
  }
})
export function gardenName(x, z) {
  for (const s of sites)
    if (x >= s.x && x <= s.X && z >= s.z && z <= s.Z && contains(s.pts, x, z)) return s.name
  return planted(x, z, contains)
}
export function gardenHeight(x, z) {
  return gardenName(x, z) ? 0.155 : 0
}
