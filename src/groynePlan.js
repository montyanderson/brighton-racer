// Local offsets in metres along the outlines of East Street and Albion
// in pier.json. +U faces east, +V goes out into the Channel. Each section
// stores distance, left edge, right edge and paving height. The seaward
// tips have a lower apron which is separate from the promenade.
function walk(id, name, x, z, a, sections, apron) {
  return { id, name, x, z, s: Math.sin(a), c: Math.cos(a), angle: a, sections, apron }
}
export const eastStreet = walk(
  'east-groyne',
  'East Street Groyne',
  -248.05,
  785.2,
  0.346,
  [
    [0, -3.51, 3.51, -3.685],
    [3, -3.51, 3.48, -4.048],
    [16.14, -3.48, 3.35, -4.212],
    [41, -4.018, 3.094, -4.415],
    [52.25, -4.28, 2.914, -4.523],
    [56.21, -4.01, 2.863, -4.55],
    [58.18, -3.858, 2.85, -4.55],
    [60.54, -3.491, 2.407, -4.55],
    [61.59, -3.128, 1.924, -4.55],
    [62.49, -2.408, 1.251, -4.55],
    [63.02, -1.45, 0.377, -4.55],
    [63.28, -0.93, -0.233, -4.55],
  ],
  [
    [57.38, -3.988, 2.866, -7.287],
    [60.65, -3.7, 2.6, -7.287],
    [62.26, -3.44, 2.29, -7.287],
    [63.22, -2.88, 1.792, -7.287],
    [64.3, -1.91, 0.91, -7.287],
    [65.48, -0.71, -0.54, -7.287],
  ],
)
export const albion = walk(
  'albion-groyne',
  'Albion Groyne',
  -94.5,
  778.25,
  0.116,
  [
    [0, -5.14, 5.14, -2.581],
    [5, -5.175, 5.072, -2.675],
    [15, -5.25, 4.938, -2.854],
    [35.55, -5.405, 4.65, -3.084],
    [54, -5.32, 4.961, -3.371],
    [70.13, -5.22, 5.229, -3.526],
    [73.9, -5.107, 5.286, -3.593],
    [74.94, -5.074, 5.31, -3.612],
    [76.87, -5.016, 2.94, -3.612],
    [78.38, -4.971, 1.68, -3.612],
    [81.42, -4.88, 1.1, -3.612],
    [82.69, -4.55, 0.517, -3.612],
    [83.47, -3.74, -0.41, -3.612],
    [84.054, -2.598, -1.527, -3.612],
  ],
  [
    [78.38, -4.971, 1.68, -6.76],
    [84.07, -4.8, 1.627, -6.76],
    [85.66, -4.033, 1.61, -6.76],
    [87.15, -3.01, 1.6, -6.76],
    [88.824, -1.325, 0.61, -6.76],
    [89.56, -0.19, -0.04, -6.76],
  ],
)
export const stoneWalks = [eastStreet, albion]
// The narrow outline below Medina Terrace is a sea wall, with a
// concrete top and metal handrails. It has a pedestrian arrival.
export const medina = walk(
  'medina',
  'Medina Terrace Groyne',
  -2761.9,
  250.4,
  0.1595,
  [
    [0, -1.41, 1.41, -7.02],
    [5, -1.439, 1.416, -7.267],
    [60, -1.554, 1.398, -7.686],
    [72.81, -1.58, 1.3, -7.818],
  ],
  [],
)
export const seaWalks = [...stoneWalks, medina]
export const promenadePoint = (g, u, v) => [g.x + g.c * u - g.s * v, g.z + g.s * u + g.c * v]
export const groyneArrivals = stoneWalks.map((g) => [
  g.id,
  g.name,
  ...promenadePoint(g, -0.17, 8.9),
  Math.PI + g.angle,
  'Flint promenade · Drive out to the end',
])

// Called for wheel contacts as well as the pedestrian ground plane.
// Limit the search to short lengths of central beach and Hove.
export function groyneHeight(x, z) {
  let g
  if (z >= 777 && z <= 869 && x >= -276 && x <= -88) g = x < -220 ? eastStreet : albion
  else if (x >= -2776 && x < -2759 && z > 249 && z < 324) g = medina
  else return
  const dx = x - g.x,
    dz = z - g.z,
    u = dx * g.c + dz * g.s
  if (Math.abs(u) > 5.46) return
  const v = dz * g.c - dx * g.s
  if (v < 0) return
  const y = sectionAt(g.sections, u, v)
  if (y != null) return y
  if (v > 56 && g.apron.length) return sectionAt(g.apron, u, v)
}
function sectionAt(rows, u, v) {
  if (v < rows[0][0]) return
  for (let i = 1; i < rows.length; i++) {
    const b = rows[i]
    if (v > b[0]) continue
    const a = rows[i - 1]
    const k = (v - a[0]) / (b[0] - a[0])
    if (u >= a[1] + (b[1] - a[1]) * k && u <= a[2] + (b[2] - a[2]) * k) return a[3] + (b[3] - a[3]) * k
    return
  }
}
export function groyneName(x, z, y) {
  const top = groyneHeight(x, z)
  return top != null && Math.abs(y - top) < 1.5
    ? (x < -2500 ? medina : x < -220 ? eastStreet : albion).name
    : undefined
}
