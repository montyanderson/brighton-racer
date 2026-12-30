export const lidoCentre = [6581.3, 2748, 0.254]
const [X, Z, A] = lidoCentre,
  c = Math.cos(A),
  s = Math.sin(A)
export function inPool(x, z) {
  if (Math.abs(x - X) > 36 || z < Z - 1 || z > Z + 34) return false
  const u = (x - X) * c + (z - Z) * s + 1.9
  const v = (z - Z) * c - (x - X) * s
  return Math.abs(u) < 20 && v > 7 + 0.009 * u * u && v < 24
}
export function levelLido(xs, zs, h) {
  for (let i = 0; i < xs.length; i++) {
    const x = xs[i] - X
    if (Math.abs(x) > 73) continue
    for (let j = 0; j < zs.length; j++) {
      const z = zs[j] - Z
      if (Math.abs(z) > 78) continue
      const d = Math.max(0, Math.abs(x * c + z * s + 2) - 42, Math.abs(z * c - x * s - 6) - 37)
      if (d >= 22) continue
      const k = i + j * xs.length
      h[k] += (4.74 - h[k]) * (1 - d / 22)
    }
  }
}
