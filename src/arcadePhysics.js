// All three games run in cabinet metres. Resolution and frame rate
// change the viewing angle, never a catch, the shelf speed or the prizes.
export const radius = 0.079
export const lip = -0.092
export const maxDrops = 12
export const medals = [4, 8, 12]
const tau = 2 * Math.PI
const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
const smooth = (t) => t * t * (3 - 2 * t)
const turn = (t) => smooth(clamp(t, 0, 1))
const mix = (x, y, t) => x + (y - x) * t

function cranePile() {
  const toys = []
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 6; j++) {
      if (j === 0 && i === 3) continue
      const id = (j + 2 * i + Math.floor(j / 3)) % 3
      const x = -0.907 + j * 0.362 + (i % 2 ? 0.041 : -0.028)
      const z = -1.339 + i * 0.337 + Math.sin(i * 3 + j) * 0.036
      toys.push({ id, x, z, y: 1.041, angle: Math.sin(i + j * 9) * 0.538, homeX: x, homeZ: z })
    }
  return toys
}
function dropGrab(q, t, h, clear) {
  // The gripper stops just above the bed. A target is retained only
  // between the padded fingertips at closure.
  q.gy = h - 0.746 * turn(t / 0.544) + 0.746 * turn((t - 0.819) / 0.557)
  q.fingers = 1 - turn((t - 0.529) / 0.26) + turn((t - 2.039) / 0.262)
  if (t < 0.743) return
  if (q.held === undefined) {
    q.hit = null
    q.held = null
    let best = 0.171
    for (const toy of q.pieces) {
      if (toy.gone) continue
      const d = Math.hypot(toy.x - q.x, toy.z - q.z)
      if (d < best) {
        best = d
        q.held = toy
      }
    }
    if (q.held) q.offset = [q.held.x - q.x, q.held.z - q.z]
  }
  const carry = turn((t - 1.36) / 0.673),
    back = turn((t - 2.404) / 0.529)
  if (q.held) {
    q.gx = mix(mix(q.x, -0.951, carry), 0, back)
    q.gz = mix(mix(q.z, -0.283, carry), -0.813, back)
    const toy = q.held
    if (t <= 2.138) {
      toy.x = q.gx + q.offset[0] * (1 - carry * 0.954) + Math.sin(carry * tau) * 0.032
      toy.z = q.gz + q.offset[1] * (1 - carry * 0.954)
      toy.y = q.gy - 0.193
    } else if (!toy.gone) {
      toy.y = h - 0.193 - 6.92 * (t - 2.138) ** 2
      if (toy.y < 0.436) {
        toy.gone = true
        q.score++
        q.prize = toy.id
        q.hit = toy.id
        q.event = 'win'
      }
    }
  } else if (t > 1.186) {
    q.event = 'miss'
    clear()
  }
  if (t > 2.954) {
    q.x = 0
    q.z = -0.813
    if (q.pieces.every((p) => p.gone)) q.pieces = cranePile()
    clear()
  }
}
export function shoal(t) {
  const ducks = []
  for (let i = 0; i < 13; i++) {
    const inner = i >= 9
    const a = inner ? 0.292 - ((i - 9) * tau) / 4 - t * 0.847 : (i * tau) / 9 + t * 0.581
    const x = (inner ? 0.554 : 1.289) * Math.sin(a)
    const z = -1.206 + (inner ? 0.356 : 0.814) * Math.cos(a)
    ducks.push({
      id: 6 + ((i * 7 + Math.floor(i / 5)) % 3),
      x,
      z,
      y: 0.968 + 0.021 * Math.sin(5 * t + i),
      angle: Math.atan2(Math.cos(a) * 1.56, -Math.sin(a)) + (inner ? Math.PI : 0),
    })
  }
  return ducks
}
function cast(q, t, h, clear) {
  q.gy = h - 0.884 * turn(t / 0.417) + 0.884 * turn((t - 0.591) / 0.551)
  if (t < 0.402) return
  if (q.held === undefined) {
    q.hit = null
    q.held = null
    let best = 0.197
    for (const toy of q.pieces) {
      const d = Math.hypot(toy.x - q.x, toy.z - q.z)
      if (d < best) {
        q.held = toy
        best = d
      }
    }
  }
  if (q.held) {
    q.held.x = q.x
    q.held.z = q.z
    q.held.y = q.gy - 0.217
    q.held.angle = mix(q.held.angle, 0, turn((t - 0.41) / 0.656))
    if (q.hit === null && t > 1.024) {
      q.prize = q.held.id
      q.hit = q.held.id
      q.event = 'win'
      q.score++
    }
    if (t > 1.304) q.held.y = Math.max(-0.15, q.gy - 0.217 - 6.22 * (t - 1.304) ** 2)
  } else if (t > 1.056) {
    q.event = 'miss'
    clear()
  }
  if (t > 1.878) clear()
}

const shelf = 0.873
const limit = shelf - radius
function pushPlate(t) {
  return -1.149 + 0.261 * (1 - Math.cos(t * 3.191)) * 0.5
}
function coin(x, z, id = -1) {
  return { x, z, vx: 0, vz: 0, vy: 0, id, y: 1.042, metal: id >= 0, pit: 0, angle: 0.012, r: radius }
}
function rack() {
  const pieces = []
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 5; j++) {
      const x = 0.169 * (i - 4.5) + 0.017 * (2 * (j % 2) - 1)
      const z = -0.197 - j * 0.161 + Math.sin(i + j) * 0.018
      pieces.push(coin(x, z, (i + j * 11) % 13 === 3 ? j : -1))
    }
  return pieces
}
function sweep(q, h) {
  q.slide = pushPlate(q.time)
  // A token falls down the chute onto the moving shelf, then joins
  // the contact solver. A short settling phase prevents a new token
  // teleporting into another token below it.
  for (const c of q.pieces) {
    if (c.gone) continue
    if (c.pit) {
      c.pit += h
      c.z -= h * 0.159
      c.angle = Math.min(1.29, c.angle + h * 5.47)
      c.y = 1.042 - 6.7 * c.pit * c.pit
      if (c.y < 0.629) c.gone = true
    } else if (c.y > 1.042) {
      c.vy -= h * 9.81
      c.y = Math.max(1.042, c.y + c.vy * h)
      c.z = q.slide + radius + 0.009
    } else {
      c.r = Math.min(radius, c.r + h * 0.775)
      c.x += c.vx * h
      c.z += c.vz * h
      c.vx *= 0.923
      c.vz *= 0.923
    }
  }
  for (let sub = 0; sub < 6; sub++) {
    for (let i = q.pieces.length - 1; i >= 0; i--) {
      const a = q.pieces[i]
      if (a.pit || a.y > 1.042) continue
      a.x = clamp(a.x, -limit, limit)
      if (a.z < q.slide + a.r) {
        a.z = q.slide + a.r
        a.vz = Math.max(0, a.vz)
      }
      for (let j = i - 1; j >= 0; j--) {
        const b = q.pieces[j]
        if (b.pit || b.y > 1.042) continue
        const dx = b.x - a.x
        if (Math.abs(dx) > radius * 2) continue
        const dz = b.z - a.z
        if (Math.abs(dz) > radius * 2) continue
        const d = Math.hypot(dx, dz)
        const gap = a.r + b.r - d
        if (gap < 0.00005) continue
        const nx = d === 0 ? 1 : dx / d,
          nz = d === 0 ? 0 : dz / d
        const push = gap * 0.502
        a.x -= nx * push
        a.z -= nz * push
        b.x += nx * push
        b.z += nz * push
        const speed = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz
        const impulse = gap * 0.51 - Math.min(0, speed) * 0.554
        a.vx -= nx * impulse
        a.vz -= nz * impulse
        b.vx += nx * impulse
        b.vz += nz * impulse
      }
    }
  }
  for (const c of q.pieces) {
    if (!c.pit && c.y === 1.042 && c.z > lip) {
      c.pit = 0.00001
      q.score += c.metal ? 3 : 1
      q.event = c.metal ? 'gold' : 'coin'
    }
  }
  if (q.left === 0 && q.wait < -2.44) {
    q.done = true
    q.event = 'end'
  }
}

export function gameRound(i) {
  const claw = i === 0,
    pennies = i === 1
  const xMax = [0.929, limit, 1.326][i],
    zMax = [0.574, 0, 0.863][i],
    line = [-0.813, -1, -1.206][i]
  const h = claw ? 1.981 : 2.087
  const q = {
    i,
    x: 0,
    z: line,
    xMax,
    zMax,
    line,
    gy: h,
    gx: 0,
    gz: line,
    fingers: 1,
    pieces: claw ? cranePile() : pennies ? rack() : shoal(0),
    time: 0,
    active: 0,
    wait: 0,
    slide: pushPlate(0),
    left: maxDrops,
    tries: 0,
    score: 0,
    prize: -1,
    event: '',
    done: false,
  }
  q.press = () => {
    if (q.active || q.wait > 0 || q.done || (pennies && q.left === 0)) return false
    q.tries++
    q.event = ''
    if (pennies) {
      const c = coin(q.x, q.slide + radius)
      c.y = 1.683
      c.r = 0.002
      q.pieces.push(c)
      q.wait = 0.358
      q.left--
    } else {
      q.active = 0.00001
      q.held = undefined
    }
    return true
  }
  q.aim = (x, z) => {
    if (q.active || q.done) return
    q.x = clamp(x, -xMax, xMax)
    q.z = clamp(z, line - zMax, line + zMax)
    q.gx = q.x
    q.gz = q.z
  }
  const clear = () => {
    q.active = 0
    q.gy = h
    q.gx = q.x
    q.gz = q.z
    q.held = null
    q.fingers = 1
  }
  let accumulator = 0
  const dt = 1 / 120
  q.advance = (seconds, x = 0, z = 0) => {
    accumulator += seconds
    while (accumulator + 1e-9 >= dt && !q.done) {
      accumulator -= dt
      q.time += dt
      q.wait -= dt
      if (x || z) q.aim(q.x + x * dt * (i === 2 ? 1.79 : 1.269), q.z + z * dt * 1.104)
      if (pennies) {
        sweep(q, dt)
        continue
      }
      if (!claw) {
        const flock = shoal(q.time)
        for (let j = 0; j < flock.length; j++)
          if (q.pieces[j] !== q.held) Object.assign(q.pieces[j], flock[j])
      }
      if (q.active) {
        q.active += dt
        if (claw) dropGrab(q, q.active, h, clear)
        else cast(q, q.active, h, clear)
      }
    }
  }
  return q
}
