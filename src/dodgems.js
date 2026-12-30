// A separate, small rink in local pier coordinates. Round rubber buffers
// bounce away from each other even when the drivers turn on the spot.
const clamp = (t, a, b) => Math.max(a, Math.min(b, t))
const radius = 0.94
const seats = [
  [0, 7, 0],
  [0, 1.15, Math.PI],
  [-3.15, 4, 0.6],
  [3.18, 0, -0.46],
  [-3, -4.4, 2.83],
  [2, -7.24, -2.81],
]
export function rink(sound) {
  const bodies = seats.map(() => ({}))
  let time, score
  function reset() {
    score = time = 0
    seats.forEach(([x, z, a], i) =>
      Object.assign(bodies[i], { x, z, a, vx: 0, vz: 0, w: 0, bounce: 0, cool: 0 }),
    )
  }
  function edges(t) {
    for (const [key, v, max] of [
      ['x', 'vx', 5.91 - radius],
      ['z', 'vz', 10.67 - radius],
    ]) {
      if (Math.abs(t[key]) <= max) continue
      const sign = Math.sign(t[key])
      t[key] = max * sign
      if (t[v] * sign <= 0) continue
      if (t === bodies[0]) sound?.(Math.abs(t[v]))
      t[v] *= -0.68
      t.bounce = 0.18
    }
  }
  function step(keys, dt) {
    time += dt
    for (let i = 0; i < bodies.length; i++) {
      const t = bodies[i]
      let steer, throttle
      if (!i) {
        steer = +!!keys.d - !!keys.a
        throttle = keys.brake ? 0 : keys.w ? 1 : keys.s ? -0.78 : 0
      } else {
        const other = bodies[(Math.floor(time / 3.08) + i * 3) % (bodies.length - 1)]
        const aim = i % 2 || other === t ? bodies[0] : other
        const angle = Math.atan2(aim.x - t.x, t.z - aim.z) - t.a
        const turn = Math.atan2(Math.sin(angle), Math.cos(angle))
        steer = clamp(turn * 1.65, -1, 1)
        throttle = (0.73 + 0.13 * Math.sin(2.55 * i + time)) / (1 + 0.59 * Math.abs(turn))
      }
      t.bounce = Math.max(0, t.bounce - dt)
      t.cool = Math.max(0, t.cool - dt)
      t.w += (steer * 2.81 - t.w) * (1 - Math.exp(-dt * 7))
      t.a += dt * t.w
      const power = t.bounce ? 0 : throttle * 6.2
      const gain = 1 - Math.exp(-dt * (t.bounce ? 0.82 : !i && keys.brake ? 9 : 2.8))
      t.vx += (power * Math.sin(t.a) - t.vx) * gain
      t.vz += (-power * Math.cos(t.a) - t.vz) * gain
      t.x += t.vx * dt
      t.z += t.vz * dt
      edges(t)
    }
    for (let n = 0; n < 5; n++)
      for (let i = 0; i < bodies.length; i++)
        for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i],
            b = bodies[j]
          const dx = b.x - a.x,
            dz = b.z - a.z,
            d = Math.hypot(dx, dz)
          if (d >= radius * 2) continue
          const x = d ? dx / d : 1,
            z = d ? dz / d : 0,
            move = radius - d * 0.5 + 0.0003
          a.x -= move * x
          a.z -= move * z
          b.x += move * x
          b.z += move * z
          edges(a)
          edges(b)
          const ours = a.vx * x + a.vz * z,
            closing = ours - b.vx * x - b.vz * z
          if (closing <= 0) continue
          const kick = 0.925 * closing
          a.vx -= kick * x
          a.vz -= kick * z
          b.vx += kick * x
          b.vz += kick * z
          if (closing > 1.1) {
            a.bounce = b.bounce = 0.21
            const torque = kick * (x * Math.cos(a.a) + z * Math.sin(a.a)) * 0.28
            a.w -= torque
            b.w += torque
            if (i === 0) {
              if (ours > 1.35 && !b.cool) {
                score += closing >= 6 ? 100 : 50
                b.cool = 0.82
              }
              sound?.(kick * 1.4)
            }
          }
        }
  }
  reset()
  return {
    bodies,
    reset,
    step,
    get score() {
      return score
    },
  }
}
