// Return where a horizontal camera arm first meets the vehicle body.
// Work in the obstructing vehicle's rotated frame and include room for
// the near plane. A car on a bridge should leave the camera below it.
export function enterBody(x, z, ax, az, angle, bus, spec) {
  const s = Math.sin(angle),
    c = Math.cos(angle)
  const side = x * c + z * s,
    front = x * s - z * c
  const alongSide = ax * c + az * s,
    alongFront = ax * s - az * c
  const width = bus ? 1.46 : (spec?.halfWidth ?? 1.04) + 0.14,
    length = bus ? 4.94 : (spec?.halfLength ?? 2.31) + 0.25
  let t = 0,
    u = 1
  if (Math.abs(alongSide) < 1e-6) {
    if (Math.abs(side) > width) return 2
  } else {
    const a = (side - width) / alongSide,
      b = (side + width) / alongSide
    t = Math.max(t, Math.min(a, b))
    u = Math.min(u, Math.max(a, b))
  }
  if (Math.abs(alongFront) < 1e-6) {
    if (Math.abs(front) > length) return 2
  } else {
    const a = (front - length) / alongFront,
      b = (front + length) / alongFront
    t = Math.max(t, Math.min(a, b))
    u = Math.min(u, Math.max(a, b))
  }
  return t > u ? 2 : t
}
export function followCamera(state) {
  let rise = 0
  return (focus, ax, az, height, aim, boom, dt, cut) => {
    const { x, y, z } = focus
    let up = 0
    function avoid(o, spec) {
      const dx = o.x - x,
        dz = o.z - z
      if (Math.abs(dx) > 23 || Math.abs(dz) > 23 || !Number.isFinite(o.y) || o.y > y + height + 0.41) return
      const top = o.y - y + (spec?.height ?? 1.65) + 0.36
      if (top < aim + 0.18) return
      const t = enterBody(dx, dz, ax, az, o.angle ?? o.a, !!spec?.bus, spec)
      if (t > boom) return
      // Raise the lens before the closest point. A smaller pull-in keeps
      // the steepest views from looking vertically down on the driver.
      const target = aim + ((top - aim) * boom) / Math.max(0.28, t)
      up = Math.max(up, Math.min(4.23, target - height))
    }
    if (state.P.walk) avoid(state.P, state.P.spec)
    for (const t of state.nearbyCars ?? state.traffic) {
      if (!t.g.visible) continue
      avoid(t, t.rig?.spec || t.g.userData.spec)
    }
    for (const t of state.patrol) if (t.active) avoid(t, t.g.userData.spec)
    if (state.trial?.cars) for (const t of state.trial.cars) avoid(t, t.g.userData.spec)
    for (const t of state.peers?.values() || [])
      if (t.kind >= -1 && t.root?.visible) avoid(t, t.root.userData.spec)
    if (state.tram) avoid(state.tram, { bus: true, height: 2.91 })
    rise = cut ? up : up + (rise - up) * Math.exp(-dt * (up > rise ? 18 : 4.4))
    return rise
  }
}
