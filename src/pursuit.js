// A patrol is dispatched once per offence. It must drive the rest of the
// distance. Last known positions persist through corners, but not fast travel.
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
export function police(state, nearest, blocked, announce, busted) {
  const { P, patrol, traffic } = state
  const trail = []
  let lastX,
    lastZ,
    quiet = 0,
    cooldown = 0,
    age = 0
  function clear() {
    P.heat = P.custody = P.timer = quiet = cooldown = age = 0
    P.charge = ''
    trail.length = 0
    for (const t of patrol) {
      t.active = t.g.visible = false
      t.vx = t.vz = t.spin = t.hit = 0
      t.ground = undefined
    }
  }
  function offence(charge) {
    if (cooldown > 0 && charge !== 'Vehicle theft') return
    if (!P.heat) age = 0
    cooldown = 2.35
    quiet = 0
    P.charge = charge
    P.heat = Math.min(patrol.length, P.heat + 1)
    P.timer = 8 + P.heat * 2
    announce(charge, 'Lose the patrol · Keep moving')
  }
  function dispatch(t, i, target) {
    let point
    const min = 39 + i * 12
    for (let j = trail.length - 1; j >= 0; j--) {
      const q = trail[j]
      if (dist(q, target) > min && !occupied(q)) {
        point = q
        break
      }
    }
    for (let n = 0; !point && n < 12; n++) {
      const a = P.angle + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 0.52
      const r = nearest(target.x - Math.sin(a) * min, target.z + Math.cos(a) * min, true)
      if (
        !Number.isFinite(r.x) ||
        r.width < 4.5 ||
        dist(target, r) < 30 ||
        dist(target, r) > 96 ||
        occupied(r)
      )
        continue
      point = r
    }
    if (!point) return
    const angle = Math.atan2(target.x - point.x, point.z - target.z)
    Object.assign(t, {
      x: point.x,
      z: point.z,
      angle,
      vx: 0,
      vz: 0,
      spin: 0,
      hit: 0,
      ground: undefined,
      active: true,
      stuck: 0,
      reverse: 0,
    })
    function occupied(q) {
      return traffic.some((o) => dist(o, q) < 7) || patrol.some((o) => o.active && dist(o, q) < 8)
    }
  }
  function update(target, dt) {
    cooldown -= dt
    if (!trail.length || dist(target, trail.at(-1)) > 3.1) {
      if (trail.length && dist(target, trail.at(-1)) > 20) trail.length = 0
      trail.push({ x: target.x, z: target.z })
      if (trail.length > 78) trail.shift()
    }
    const moving = P.walk ? Math.hypot(lastX - target.x, lastZ - target.z) > dt * 1.1 : P.speed > 1.65
    lastX = target.x
    lastZ = target.z
    if (!P.heat) return
    age += dt
    let seen = false,
      pinned = false
    for (let i = 0; i < P.heat; i++) {
      const t = patrol[i]
      if (!t.active && (age < 2.5 + i * 2 || (cooldown > 0 && !quiet))) dispatch(t, i, target)
      if (!t.active) continue
      const gap = dist(target, t)
      if (gap < 73 && !P.afloat && Math.abs(target.y - t.y) < 8 && !blocked(t, target)) {
        seen = true
        if (
          gap < (P.walk ? 4.9 : 6.85) &&
          !moving &&
          Math.hypot(t.vx, t.vz) < 4.5 &&
          Math.abs(target.y - t.y) < 1.8
        )
          pinned = true
      }
      t.g.flash.forEach((g, j) => (g.visible = (Math.floor(state.time * 9) + j) % 2 === 0))
      // Use the most recent reachable part of the trail, never a straight
      // shortcut through a building or a distant section of a hairpin.
      let aim = target
      if (gap > 14) {
        let best = gap
        for (let k = trail.length - 1; k >= 0; k--) {
          const d = dist(t, trail[k])
          if (d < best) {
            best = d
            aim = trail[Math.min(k + 3, trail.length - 1)]
          }
        }
      }
      const side = i === 0 ? 0 : (i === 1 ? 1 : -1) * Math.min(3.6, gap * 0.27)
      const v = P.walk ? 0 : clamp(P.vx * Math.sin(P.angle) - P.vz * Math.cos(P.angle), -4, 24)
      const lead = aim === target && i > 0 ? 0.34 * v : 0
      const x = aim.x + side * Math.cos(P.angle) + lead * Math.sin(P.angle)
      const z = aim.z + side * Math.sin(P.angle) - lead * Math.cos(P.angle)
      const range = gap - (P.walk ? 3.1 : i ? 4.55 : 5.11)
      const a = Math.atan2(x - t.x, t.z - z)
      const turn = Math.atan2(Math.sin(a - t.angle), Math.cos(a - t.angle))
      // Approach at matching speed, then brake to surround a stopped car.
      let speed = clamp(range * 1.14 + Math.max(0, v) * Math.cos(a - P.angle), 0, 25 + P.heat * 3)
      speed = Math.min(
        speed,
        Math.sqrt(Math.max(0, range) * 19) + Math.max(0, v),
        35 / (1 + Math.abs(turn) * 2.25),
      )
      if (gap < 3.1) speed = 0
      const stalled = speed > 4 && Math.hypot(t.vx, t.vz) < 0.85 && !t.hit
      t.stuck = stalled ? t.stuck + dt : 0
      if (t.stuck > 1.15) {
        t.reverse = 0.98
        t.stuck = 0
      }
      t.reverse = Math.max(0, t.reverse - dt)
      t.turn = t.reverse ? -Math.sign(turn || 1) * 1.92 : turn
      t.desired = t.reverse ? -4.2 : speed
    }
    P.custody = clamp((P.custody || 0) + (pinned ? dt : -dt * 2.5), 0, 3)
    quiet = seen ? 0 : quiet + dt
    P.timer = Math.max(0, 8 + P.heat * 2 - quiet)
    if (P.custody >= 3) {
      clear()
      busted()
    } else if (!P.timer) {
      clear()
      announce('Escaped', 'Patrol called off')
    }
  }
  clear()
  return { update, offence, clear }
}
