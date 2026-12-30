// The 105.6 x 67.1 m court in places.json fixes the centre and bearing.
export const falmer = { id: 'stadium', x: 3652.2, z: -3934.9, a: Math.PI - 2.6113, w: 205 }
const c = Math.cos(falmer.a),
  s = Math.sin(falmer.a)
export const stadiumPoint = (x, z) => [falmer.x + x * c - z * s, falmer.z + x * s + z * c]
export function onPitch(x, z) {
  x -= falmer.x
  z -= falmer.z
  return (
    Math.abs(x) < 75 && Math.abs(z) < 75 && Math.abs(x * c + z * s) < 52.8 && Math.abs(z * c - x * s) < 33.55
  )
}
export function gradeStadium(xs, zs, heights) {
  // Level the pitch and concourses by changing the actual terrain vertices.
  // Attenuate the adjustment beyond the retaining walls of the stands.
  for (let i = 0; i < xs.length; i++) {
    const x = xs[i] - falmer.x
    if (Math.abs(x) > 192) continue
    for (let j = 0; j < zs.length; j++) {
      const z = zs[j] - falmer.z
      if (Math.abs(z) > 192) continue
      const d = Math.max(0, Math.abs(x * c + z * s) - 92, Math.abs(z * c - x * s) - 83)
      if (d >= 55) continue
      const k = i + j * xs.length
      heights[k] += (67.6 - heights[k]) * (1 - d / 55)
    }
  }
}
