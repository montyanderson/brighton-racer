// One small shadow strip, shared by the two headlights. Its horizontal axis
// is the lateral slope of a ray. Filling projected intervals is much cheaper
// than raycasting a whole city per pixel or rendering another shadow pass.
export function beamScreen(n, pixels, sampleWalls) {
  const first = n * n * 4
  const step = 2.4 / (n - 1),
    half = (n - 1) / 2
  const probe = { x: 0, z: 0 },
    visited = []
  let sx, sz, level, dx, dz, active
  function edge(x, z, X, Z) {
    const a = x - sx,
      b = z - sz,
      c = X - sx,
      d = Z - sz
    let z0 = a * dx + b * dz,
      z1 = c * dx + d * dz
    if ((z0 < 0.05 && z1 < 0.05) || (z0 > 85 && z1 > 85)) return
    let u0 = b * dx - a * dz,
      u1 = d * dx - c * dz
    if (z0 < 0.05) {
      u0 += ((u1 - u0) * (0.05 - z0)) / (z1 - z0)
      z0 = 0.05
    }
    if (z1 < 0.05) {
      u1 += ((u0 - u1) * (0.05 - z1)) / (z0 - z1)
      z1 = 0.05
    }
    let lo = u0 / z0,
      hi = u1 / z1
    if (hi < lo) {
      const s = hi
      hi = lo
      lo = s
    }
    if (hi < -1.21 || lo > 1.21) return
    const start = Math.max(0, Math.ceil(half + lo / step - 0.33))
    const end = Math.min(n - 1, Math.floor(half + hi / step + 0.33))
    const det = z0 * u1 - z1 * u0,
      du = u1 - u0,
      delta = z1 - z0
    for (let i = start; i <= end; i++) {
      const depth = det / (du - delta * ((i - half) * step))
      const k = first + 4 * i
      if (depth >= 0 && 3 * depth < pixels[k]) pixels[k] = Math.ceil(3 * depth)
    }
  }
  function street(x, z) {
    probe.x = x
    probe.z = z
    const walls = sampleWalls(probe)
    if (visited.includes(walls)) return
    visited.push(walls)
    for (const w of walls) {
      const base = w.fixed ? 0 : level
      if (
        w.vehicleOnly ||
        w.cameraOnly ||
        w.h + base < level + 0.73 ||
        w.min + base > level + 1.53 ||
        level > w.capY
      )
        continue
      edge(w.x, w.z, w.X, w.Z)
    }
  }
  function clear(source, axis, ground, long) {
    pixels.fill(255, first, first + n * 4)
    active = source.w > 0
    if (!active) return
    sx = source.x
    sz = source.z
    level = ground
    const length = Math.hypot(axis.x, axis.z)
    if (length < 0.36) {
      active = false
      return
    }
    dx = axis.x / length
    dz = axis.z / length
    visited.length = 0
    street(sx + dx * 11, sz + dz * 11)
    street(sx + dx * 33, sz + dz * 33)
    if (long) street(sx + dx * 61, sz + dz * 61)
  }
  function block(x, y, z, angle, size) {
    if (!active || level > y + size.h - 0.26 || level + 1.26 < y) return
    const along = (x - sx) * dx + (z - sz) * dz
    if (along < -size.l || along > 83 || Math.abs((z - sz) * dx - (x - sx) * dz) > size.l + side(along))
      return
    const c = Math.cos(angle),
      s = Math.sin(angle)
    const X = c * size.w,
      Z = s * size.w,
      U = -s * size.l,
      V = c * size.l
    edge(x - X + U, z - Z + V, x + X + U, z + Z + V)
    edge(x - X - U, z - Z - V, x + X - U, z + Z - V)
    edge(x - X - U, z - Z - V, x - X + U, z - Z + V)
    edge(x + X - U, z + Z - V, x + X + U, z + Z + V)
  }
  function side(run) {
    return 1.68 + Math.max(0, run) * 0.47
  }
  return { clear, block }
}
