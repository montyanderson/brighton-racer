// Mapped centre line of Madeira Drive. The lower road lies below the top
// promenade. A coarse terrain tile otherwise tilts the whole street sideways.
const drive = [
  [217.7, 787.9],
  [261.4, 800.9],
  [492.4, 873.1],
  [615.4, 914],
  [659, 927],
  [710.8, 943.6],
  [729.9, 949.1],
  [857.4, 988.1],
  [905.5, 1003.2],
  [1031.5, 1040.2],
  [1069, 1053.8],
  [1097.3, 1063.5],
  [1128.7, 1075.3],
  [1211.1, 1103],
  [1430, 1170],
]
export function lowerRoad(x) {
  const i = Math.max(
    1,
    drive.findIndex((p) => p[0] >= x),
  )
  const [a, u] = drive[i - 1],
    [b, v] = drive[i]
  return u + ((v - u) * (x - a)) / (b - a)
}
export function levelMadeira(xs, zs, h) {
  for (let i = 0; i < xs.length; i++) {
    const x = xs[i]
    if (x < 245 || x > 1340) continue
    const z = lowerRoad(x)
    for (let j = 0; j < zs.length; j++) {
      const d = zs[j] - z
      if (d < -28 || d > 18) continue
      const mix = Math.min(1, (x - 245) / 95, (1340 - x) / 102, (d + 28) / 14, (18 - d) / 11)
      const idx = j * xs.length + i
      h[idx] += (-1.02 + 0.127 * Math.sin(x * 0.013) - h[idx]) * mix
    }
  }
}
