export function bisect(poly, dist) {
  const neg = [],
    pos = []
  let a = poly.at(-1),
    f = dist(a)
  for (const b of poly) {
    const g = dist(b)
    if (f * g < 0) {
      const t = f / (f - g),
        p = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
      neg.push(p)
      pos.push(p)
    }
    if (g <= 0) neg.push(b)
    if (g >= 0) pos.push(b)
    a = b
    f = g
  }
  return [neg, pos].filter((p) => p.length >= 3)
}

// All inputs are convex (triangles at entry, then clipped polygons).
// Vertices exactly on a boundary are shared with the next piece.
export function districtParts(poly, size, emit) {
  function slice(points, axis, visit) {
    let first = Infinity,
      last = -Infinity
    for (const p of points) {
      first = Math.min(first, p[axis])
      last = Math.max(last, p[axis])
    }
    let i = Math.floor(first / size)
    while ((i + 1) * size < last) {
      const boundary = (i + 1) * size
      const [a, b] = bisect(points, (p) => p[axis] - boundary)
      if (!b) break
      visit(i++, a)
      points = b
    }
    visit(i, points)
  }
  slice(poly, 0, (i, part) => slice(part, 1, (j, p) => emit(i, j, p)))
}
