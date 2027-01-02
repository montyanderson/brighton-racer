// Short metal plates sit on longer, more flexible sheets. After a hit,
// sample the new outer surface across the width and height of the plate.
// Do this only for the struck end and only on the editable vehicle.
const samples = 15
const x = new Float32Array(samples),
  y = new Float32Array(samples),
  z = new Float32Array(samples)
const depth = new Float32Array(samples)
const row = new Float32Array(5)

function reseat(stamp, panels, dir) {
  const positions = stamp.attributes.position
  const p = positions.array
  // Four corners of the label are in PlaneGeometry order.
  let left = Infinity,
    right = -Infinity,
    low = Infinity,
    high = -Infinity,
    minZ = Infinity
  for (let i = 0; i < samples; i++) {
    const u = (i % 5) / 4,
      v = Math.floor(i / 5) / 2
    const a = (1 - u) * (1 - v),
      b = u * (1 - v),
      c = v * (1 - u),
      d = u * v
    x[i] = p[0] * a + p[3] * b + p[6] * c + p[9] * d
    y[i] = p[1] * a + p[4] * b + p[7] * c + p[10] * d
    z[i] = dir * (p[2] * a + p[5] * b + p[8] * c + p[11] * d)
    left = Math.min(left, x[i])
    right = Math.max(right, x[i])
    low = Math.min(low, y[i])
    high = Math.max(high, y[i])
    minZ = Math.min(minZ, z[i])
  }
  depth.fill(-Infinity)
  // A bent corner can recede 44 cm. Its neighbours can't move further
  // out than their starting position or below their original lower edge.
  for (const [geo] of panels) {
    if (geo === stamp) continue
    const a = geo.attributes.position.array,
      indices = geo.index.array
    for (const sec of geo.userData.sections) {
      if (
        sec.low > high ||
        sec.left > right + 0.21 ||
        sec.right < left - 0.21 ||
        (dir > 0 ? sec.back : -sec.front) < minZ - 0.012
      )
        continue
      for (let j = sec.first; j < sec.last; j += 3) {
        const i0 = indices[j] * 3,
          i1 = indices[j + 1] * 3,
          i2 = indices[j + 2] * 3
        const x0 = a[i0],
          x1 = a[i1],
          x2 = a[i2]
        if (Math.min(x0, x1, x2) > right || Math.max(x0, x1, x2) < left) continue
        const y0 = a[i0 + 1],
          y1 = a[i1 + 1],
          y2 = a[i2 + 1]
        if (Math.min(y0, y1, y2) > high || Math.max(y0, y1, y2) < low) continue
        const a1 = x1 - x0,
          b1 = y1 - y0,
          a2 = x2 - x0,
          b2 = y2 - y0
        const det = a1 * b2 - a2 * b1
        if (Math.abs(det) < 0.0000001) continue
        const z0 = a[i0 + 2],
          z1 = a[i1 + 2] - z0,
          z2 = a[i2 + 2] - z0
        for (let k = 0; k < samples; k++) {
          const dx = x[k] - x0,
            dy = y[k] - y0
          const u = (dx * b2 - dy * a2) / det
          if (u < -0.0001 || u > 1.0001) continue
          const v = (dy * a1 - dx * b1) / det
          if (v < -0.0001 || u + v > 1.0001) continue
          depth[k] = Math.max(depth[k], dir * (z0 + u * z1 + v * z2))
        }
      }
    }
  }
  // The two short edges can tip independently. Keep the strip between
  // them straight while clearing the highest point of the folded metal.
  for (let i = 0; i < 5; i++) {
    let lift = 0
    for (let j = i; j < samples; j += 5) lift = Math.max(lift, depth[j] - z[j] + 0.007)
    row[i] = Math.min(lift, 0.39)
  }
  let rise = 0
  for (let i = 1; i < 4; i++) rise = Math.max(rise, row[i] - row[0] - ((row[4] - row[0]) * i) / 4)
  if (row[0] + row[4] + rise < 0.0004) return
  p[2] = z[0] * dir + (row[0] + rise) * dir
  p[8] = z[10] * dir + (row[0] + rise) * dir
  p[5] = z[4] * dir + (row[4] + rise) * dir
  p[11] = z[14] * dir + (row[4] + rise) * dir
  positions.needsUpdate = true
}

export function bumperTrim(panels, length) {
  const badges = []
  for (const [geo, base] of panels) {
    if (!geo.attributes.uv || base.length !== 12) continue
    const { front, back, left, right } = geo.userData.sections[0]
    if (back - front > 0.032 || Math.abs(front) < length * 0.764 || right - left > 0.625) continue
    badges.push({ geo, dir: Math.sign(front) })
  }
  return (z) => {
    if (Math.abs(z) < length * 0.39) return
    const side = Math.sign(z)
    for (const b of badges) if (side === b.dir) reseat(b.geo, panels, side)
  }
}
