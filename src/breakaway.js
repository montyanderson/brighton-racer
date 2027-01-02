// A flexible post is secured by a shear socket. Its base flexes when
// nudged. A big enough normal impulse unseats it. Once released, integrate
// the two ends of a rod (with a distance constraint) so either end
// can hit the ground, bounce, tumble and settle on the real pavement.
// The centres of the two end contacts stand "length" metres apart.
const bollard = { radius: 0.108, length: 0.911, mass: 0.032, anchor: 0.223, base: 0.21, head: 0.196 }
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const end = (x, y, z) => ({ x, y, z, dx: 0, dy: 0, dz: 0 })
function restore(p) {
  p.free = false
  p.lower = end(p.x, p.y, p.z)
  p.upper = end(p.x, p.y + p.shape.length, p.z)
  p.hit = false
  p.rest = 0
  p.age = 0
}
function rod(p) {
  const a = p.lower,
    b = p.upper
  const x = b.x - a.x,
    y = b.y - a.y,
    z = b.z - a.z
  const k = p.shape.length / Math.sqrt(x * x + y * y + z * z || 1) - 1
  const t = p.free ? 0.5 * k : 0
  a.x -= t * x
  a.y -= t * y
  a.z -= t * z
  b.x += (k - t) * x
  b.y += (k - t) * y
  b.z += (k - t) * z
}
function ground(a, h, dt) {
  const d = h - a.y
  if (d < 0) return
  a.y = h
  const bounce = -a.dy * 0.34
  if (d > 0 && a.dy < 0) a.dy = bounce > 0.44 ? bounce : 0
  const friction = Math.min(1, (dt * 6.4 + 0.21 * bounce) / Math.max(0.001, Math.hypot(a.dx, a.dz)))
  a.dx *= 1 - Math.max(0, friction)
  a.dz *= 1 - Math.max(0, friction)
}
function integrate(a, dt) {
  const drag = 1 / (1 + dt * 0.32)
  a.dx *= drag
  a.dz *= drag
  a.dy -= 9.81 * dt
  a.x += a.dx * dt
  a.y += a.dy * dt
  a.z += a.dz * dt
}
function velocity(a, x, y, z, dt) {
  a.dx = (a.x - x) / dt
  a.dy = (a.y - y) / dt
  a.dz = (a.z - z) / dt
}
function move(p, dt, floor) {
  const a = p.lower,
    b = p.upper
  const x = a.x,
    y = a.y,
    z = a.z,
    X = b.x,
    Y = b.y,
    Z = b.z
  if (p.free) integrate(a, dt)
  else {
    const decay = Math.exp(-6.68 * dt)
    b.dx = decay * (b.dx + (x - X) * dt * 114)
    b.dz = decay * (b.dz + (z - Z) * dt * 114)
    b.dy = decay * (b.dy + (y + p.shape.length - Y) * dt * 114)
  }
  integrate(b, dt)
  rod(p)
  velocity(a, x, y, z, dt)
  velocity(b, X, Y, Z, dt)
  if (p.free) {
    const h = floor(a.x, a.z) + p.shape.base,
      H = floor(b.x, b.z) + p.shape.head
    for (let k = 0; k < 3; k++) {
      if (k) rod(p)
      ground(a, h, dt)
      ground(b, H, dt)
    }
    if (
      Math.abs(a.dy) + Math.abs(b.dy) < 0.65 &&
      a.dx * a.dx + a.dz * a.dz + b.dx * b.dx + b.dz * b.dz < 0.022
    )
      p.rest += dt
    else p.rest = 0
  }
}
function hit(p, car, body, s, c, recoil) {
  const { radius, length, mass } = p.shape
  if (p.free || car.y > p.y + length - 0.06 || car.y + body.h < p.y - radius) return
  const x = p.x - car.x,
    z = p.z - car.z
  const u = x * c + z * s,
    v = x * s - z * c
  const ex = Math.abs(u) - body.w,
    ez = Math.abs(v) - body.l
  if (ex > radius || ez > radius || Math.max(0, ex) ** 2 + Math.max(0, ez) ** 2 > radius * radius) return
  const ux = Math.sign(u || 1),
    vz = Math.sign(v || 1)
  const nx = ex > ez ? ux * c : vz * s,
    nz = ex > ez ? ux * s : -vz * c
  const arm = -nx * z + nz * x
  const speed = nx * car.vx + nz * car.vz + (car.yaw || 0) * arm
  if (speed <= 0.14) return
  const impulse = speed / (1 / mass + 1 / body.mass)
  const detach = impulse > 0.135
  if (!detach && p.hit) return
  const forward = clamp(impulse / mass, 0.36, 20)
  const a = p.lower,
    b = p.upper
  if (detach) {
    a.dx = forward * nx * 0.276
    a.dz = forward * nz * 0.276
    a.dy = Math.min(3.6, forward * 0.352)
    b.dx = forward * nx * 0.82 + clamp(car.vx, -24, 24) * 0.073
    b.dz = forward * nz * 0.82 + clamp(car.vz, -24, 24) * 0.073
    b.dy = Math.min(5.98, forward * 0.265)
    p.free = true
  } else {
    b.dx = forward * nx * 1.52
    b.dz = forward * nz * 1.52
    b.dy = 0
  }
  p.age = p.remainder = 0
  p.hit = true
  if (recoil) {
    const kick = clamp((impulse / body.mass) * (detach ? 1 : 0.52), 0, speed * 0.157)
    car.vx -= kick * nx
    car.vz -= kick * nz
    const inertia = (body.l * body.l + body.w * body.w) / 3
    car.yaw = clamp((car.yaw || 0) - (arm * kick * 0.43) / inertia, -3.4, 3.4)
    recoil(p, speed, kick)
  }
  return true
}

export function breakaway(points, floor, draw) {
  let padding = 0.16
  const posts = points
    .map(([x, z, shape = bollard], i) => {
      padding = Math.max(padding, shape.radius)
      const p = { i, x, z, shape, y: floor(x, z) + shape.anchor }
      restore(p)
      draw(p)
      return p
    })
    .sort((a, b) => a.x - b.x)
  const awake = new Set()
  function strike(car, body, recoil) {
    const reach = body.w + body.l + padding
    const left = car.x - reach,
      right = car.x + reach
    if (right < posts[0].x || left > posts.at(-1).x) return
    let i = 0,
      max = posts.length
    while (i < max) {
      const j = (i + max) >> 1
      if (posts[j].x < left) i = j + 1
      else max = j
    }
    const angle = car.angle ?? car.a,
      s = Math.sin(angle),
      c = Math.cos(angle)
    for (; i < posts.length && posts[i].x <= right; i++) {
      const p = posts[i]
      if (Math.abs(p.z - car.z) > reach) continue
      if (hit(p, car, body, s, c, recoil)) awake.add(p)
    }
  }
  function tick(dt, focus) {
    if (!(dt > 0)) return
    for (const p of awake) {
      p.age += dt
      if (p.free ? p.age > 19 && Math.hypot(focus.x - p.x, focus.z - p.z) > 65 : p.age > 1.57) {
        restore(p)
        awake.delete(p)
      } else {
        if (p.rest > 0.25 || p.age > 6) continue
        // Resolve end contacts at the same cadence on 30–144 Hz displays.
        p.remainder = Math.min(p.remainder + dt, 1 / 12)
        while (p.remainder >= 1 / 120 && p.rest <= 0.25) {
          move(p, 1 / 120, floor)
          p.remainder -= 1 / 120
        }
      }
      draw(p)
    }
  }
  function reset() {
    for (const p of awake) {
      restore(p)
      draw(p)
    }
    awake.clear()
  }
  return { posts, awake, tick, strike, reset }
}
