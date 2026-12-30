import { runIn } from './turfPlan.js'
import { boxWidth, riders, margin } from './horsePlan.js'
import { tempo } from './stride.js'
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const clamp = (v, l, h) => Math.max(l, Math.min(h, v))
const bias = (a, b, d) => a + clamp(b - a, -d, d)
const ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-dt * k))
export const jumpTime = 0.863

// The ground sampler is supplied by the city so the same simulation runs
// against a measured racecourse, a flat test fixture or the street network.
function pose(p, floor, dt) {
  const s = Math.sin(p.angle),
    c = Math.cos(p.angle)
  const h = floor(p.x, p.z, p.ground)
  const rise = floor(p.x + 0.72 * s, p.z - 0.72 * c, h) - floor(p.x - 0.72 * s, p.z + 0.72 * c, h)
  const cross = floor(p.x + 0.41 * c, p.z + 0.41 * s, h) - floor(p.x - 0.41 * c, p.z - 0.41 * s, h)
  const slope = clamp(Math.atan(rise / 1.44), -0.46, 0.46)
  p.ground = h
  p.slope = ease(p.slope, slope, 15, dt)
  p.camber = ease(p.camber, clamp(Math.atan(cross / 0.82), -0.38, 0.38), 15, dt)
  p.y = h + p.lift
  p.pitch = p.slope + 0.268 * Math.sin(2 * Math.PI * p.arc)
  p.bank = p.camber - 0.108 * p.lean
}
function starter(plan, box, style, human, floor) {
  const s = -plan.length
  const rail = plan.length ? (box - 3.5) * boxWidth : 0
  const [x, z, angle] = plan.length ? runIn(s, rail) : plan.start
  const p = {
    x,
    z,
    angle,
    style,
    box,
    human,
    s,
    rail,
    target: rail,
    speed: 0,
    side: 0,
    lean: 0,
    finish: 0,
    brake: 0,
    effort: 0,
    reserve: 1,
    tired: false,
    kick: false,
    draft: false,
    boxed: false,
    contact: 0,
    stride: 0,
    lift: 0,
    arc: 0,
    cool: 0,
    next: 0,
    cleared: 0,
    missed: 0,
    lag: 0,
    camber: 0,
    slope: 0,
    phase: (box * 0.302) % 1,
    reaction: human ? 0 : 0.044 + ((box * 13) % 7) * 0.045,
    // Styles can be swapped at the stalls. Strength belongs to the
    // opponent, not the silk colour, so all player choices are equal.
    pace: [15.91, 16.24, 15.72, 15.83, 16.092, 15.82, 16.18, 15.95][box],
    charge: [168, 195, 247, 215, 142, 217, 257, 178][box] * (0.811 + plan.length / 6022),
    think: 0,
  }
  pose(p, floor, 1)
  return p
}
export function lineUp(plan, style, floor) {
  const race = !!plan.length
  const box = race ? 3 : 0
  const field = Array.from({ length: race ? riders : 1 }, (_, i) =>
    starter(plan, i, (style + i + riders - box) % riders, i === box, floor),
  )
  const p = field[box]
  return {
    plan,
    field,
    p,
    race,
    view: 0,
    stage: race ? 'ready' : 'riding',
    time: 0,
    after: 0,
    rank: 1,
    order: field.slice(),
    newJump: false,
    notice: '',
    hintTime: 0,
  }
}
export function changeSilks(run, dir) {
  const p = run.p
  const style = (p.style + dir + riders) % riders
  const other = run.field.find((o) => o.style === style)
  if (other) other.style = p.style
  p.style = style
  return style
}
function tell(run, msg, time = 1) {
  run.notice = msg
  run.hintTime = time
}
function canter(run, p, wants, dt) {
  if (p.reserve <= 0.0001) p.tired = true
  if (p.reserve > 0.24) p.tired = false
  // Alternating between sustained racing speed, an expensive kick and
  // taking cover lets the player choose a break or save a finish.
  p.kick = wants && !p.tired && p.speed > 3.6 && p.lag <= 0
  const free = !run.race
  const gain = free ? 0.119 : p.draft ? 0.033 : p.speed < 12 ? 0.023 : 0.0076
  const cost = free ? 0.064 : 1 / (11 + run.plan.length * 0.0031)
  p.reserve = clamp(p.reserve + dt * (p.kick ? -cost : gain), 0, 1)
  p.effort = ease(p.effort, p.kick ? 1 : 0, 7.2, dt)
}
function look(run, p) {
  let draft = false,
    boxed = false
  for (const q of run.field) {
    const d = q.s - p.s
    if (d < 0.1 || d > 13) continue
    const side = Math.abs(q.rail - p.rail)
    if (side < 1.03 && d < 3.47) boxed = true
    if (side < 1.32 && d > 2.4) draft = true
  }
  p.draft = draft
  p.boxed = boxed
}
// AI considers a set of passing lines. It checks horses both ahead and
// approaching from the rear, committing to a gap before changing line.
function decide(run, p, dt, width) {
  p.think -= dt
  if (p.think > 0) return
  p.think = 0.37 + 0.061 * ((p.box * 5) % 7)
  const curve = wrap(runIn(p.s + 31)[2] - runIn(p.s)[2])
  const inside = clamp(curve * 42, -width * 0.73, width * 0.73)
  let value = -Infinity
  for (const step of [0, 1, -1, 2, -2, 3, -3]) {
    const lane = clamp(p.rail + step * 1.45, -width, width)
    let score = -(
      Math.abs(lane - inside) * 0.178 +
      Math.abs(step) * 0.481 +
      Math.abs(p.target - lane) * 0.172
    )
    for (const q of run.field) {
      if (q === p) continue
      const d = q.s - p.s
      if (d < -6 || d > 15) continue
      const near = Math.abs(q.rail - lane)
      if (d > 3.89 && near < 1.11) score += 0.836
      if (near < 1.32 && d > 0 && d < 7 && q.speed < p.speed + 0.6) score -= 6.86 - d * 0.47
      if (Math.abs(d) < 3.56 && (near < 1.41 || (q.rail - lane) * (q.rail - p.rail) < 0)) score -= 31
    }
    if (score > value) {
      value = score
      p.target = lane
    }
  }
}
function leap(run, p, go, dt) {
  if (p.arc >= 1) p.arc = 0
  if (go && p.cool <= 0 && p.speed > 2.1) {
    p.arc = 0.001
    p.cool = 1.312
    if (p.human && !run.race) tell(run, 'Clear the rails', 0.63)
  }
  p.cool = Math.max(0, p.cool - dt)
  if (p.arc) p.arc = Math.min(1, p.arc + dt / jumpTime)
  p.lift = p.arc * (1 - p.arc) * 4 * clamp(0.58 + 0.039 * p.speed, 0.71, 1.34)
}
function legs(p, dt) {
  p.lag = Math.max(0, p.lag - dt)
  p.contact = Math.max(0, p.contact - dt)
  if (p.speed > 0.03) p.stride += (Math.min(1, p.speed) * dt) / tempo(p.speed)
  p.phase = (p.box * 0.302 + p.stride) % 1
}
function gallop(run, p, keys, dt) {
  const done = !!p.finish,
    human = p.human
  const dist = p.s + run.plan.length
  const width = margin(p.s) - 0.952
  const racing = !done && run.time >= p.reaction
  const take = racing && (human ? keys.w || keys.boost : true)
  look(run, p)
  if (!human && dist > 4 && !done) decide(run, p, dt, width)
  const turn = human ? (keys.d ? 1 : 0) - (keys.a ? 1 : 0) : clamp((p.target - p.rail) * 1.12, -0.814, 0.814)
  const dir = dist > 3.84 && !done ? turn : 0
  const hold = human && keys.s && !done
  const sprint = human
    ? keys.boost
    : p.s > -p.charge || (p.box % 3 === 0 && p.s < -451 && dist > 48 && dist < 108)
  canter(run, p, !!(sprint && racing && !hold), dt)
  const fence = run.plan.hurdles[p.next]
  const cue = fence - p.s
  const jump = human
    ? run.newJump
    : cue < p.speed * (0.39 + Math.sin(p.box * 3.2 + p.next) * 0.114) && cue > 0
  leap(run, p, jump && racing, dt)
  const aim = human ? 16.226 : p.pace + 0.147 * Math.sin(0.58 * run.time + p.box)
  const top =
    aim + p.effort * (human ? 3.62 : 2.502) + (p.draft ? 0.264 : 0) - (p.tired ? 0.733 : 0) - p.slope * 11.58
  const target = hold ? 0 : done ? 0 : take ? (p.lag ? 8.8 : top) : 0
  const rate = hold
    ? 8.2
    : done
      ? 5.79
      : target === 0
        ? 3.31
        : target > p.speed
          ? 5.55 - 0.171 * p.speed
          : 4.15
  p.speed = bias(p.speed, target, rate * dt)
  p.side = ease(p.side, p.speed < 1 ? 0 : dir * (p.lift > 0.1 ? 0.83 : 3.9), 6.562, dt)
  p.rail += p.side * dt
  if (Math.abs(p.rail) > width) {
    p.rail = clamp(p.rail, -width, width)
    if (p.side * p.rail > 0) {
      p.side = 0
      p.speed = Math.max(0, p.speed - 6.32 * dt)
      if (human) tell(run, 'Move off the rail', 0.83)
    }
  }
  // Compensate for a shorter inside arc round both bends.
  const curvature = wrap(runIn(p.s + 6)[2] - runIn(p.s - 6)[2]) / 12
  const rateOfTravel = Math.sqrt(Math.max(0, p.speed * p.speed - p.side * p.side))
  p.before = p.s
  p.s += (rateOfTravel * dt) / clamp(1 - curvature * p.rail, 0.851, 1.153)
  if (p.s >= fence) {
    if (p.lift > 0.62) {
      p.cleared++
      if (human) tell(run, 'Clear  ·  ' + p.cleared + ' / ' + run.plan.hurdles.length)
    } else {
      p.missed++
      p.lag = 1.315
      p.speed *= 0.542
      if (human) tell(run, 'Clipped the brush', 1.6)
    }
    p.next++
  }
  p.lean = ease(p.lean, clamp(curvature * 52 + p.side * 0.225, -1, 1), 4, dt)
  legs(p, dt)
}

// Project neighbouring bodies apart in the moving frame of the course.
// Prevent lateral passing through a rival and check the nose-to-tail gap.
function contact(field) {
  for (let pass = 0; pass < 3; pass++)
    for (let i = 0; i < field.length - 1; i++) {
      const a = field[i]
      for (let j = i + 1; j < field.length; j++) {
        const b = field[j]
        const dx = b.rail - a.rail,
          dz = b.s - a.s
        const side = 1.035 - Math.abs(dx),
          front = 2.823 - Math.abs(dz)
        if (front <= 0 || side <= 0) continue
        if (side < 0.613 * front) {
          const sign = dx < 0 ? -1 : 1
          const limitA = margin(a.s) - 0.877,
            limitB = margin(b.s) - 0.877
          a.rail = clamp(a.rail - sign * side * 0.5, -limitA, limitA)
          b.rail = clamp(a.rail + sign * 1.035, -limitB, limitB)
          a.rail = b.rail - sign * 1.035
          if (sign * a.side > 0) a.side = 0
          if (sign * b.side < 0) b.side = 0
        } else {
          const [p, q] = dz >= 0 ? [a, b] : [b, a]
          p.speed = Math.min(p.speed, q.speed)
          p.s = q.s - 2.823
          p.contact = 0.75
        }
      }
    }
}
function movePack(run, keys, dt) {
  for (const p of run.field) gallop(run, p, keys, dt)
  contact(run.field)
  for (const p of run.field) {
    if (!p.finish && p.s >= 0)
      p.finish = run.time + dt * clamp(-p.before / Math.max(p.s - p.before, 0.0001), 0, 1)
    const [x, z, a] = runIn(p.s, p.rail)
    p.angle = wrap(
      p.angle + wrap(a + Math.atan2(p.side, Math.max(6, p.speed)) - p.angle) * (1 - Math.exp(-dt * 9.8)),
    )
    p.x = x
    p.z = z
  }
}
function roam(run, keys, dt, floor, collide) {
  const p = run.p
  const steer = (keys.d ? 1 : 0) - (keys.a ? 1 : 0)
  canter(run, p, keys.boost && !keys.s, dt)
  const target = keys.s ? 0 : keys.boost ? 13.875 + 4.414 * p.effort : keys.w ? 8.48 : 0
  p.speed = bias(p.speed, target, dt * (keys.s ? 10.619 : target ? 5.23 : 3.57))
  leap(run, p, run.newJump, dt)
  const sharp = clamp(p.speed * 0.099, 0, 1)
  p.side = ease(p.side, steer, 9.71, dt)
  p.angle = wrap(p.angle + p.side * (1.972 - 0.923 * sharp) * dt * (p.arc ? 0.39 : 1))
  p.lean = ease(p.lean, p.side * sharp, 6.29, dt)
  const distance = p.speed * dt
  const x = p.x,
    z = p.z
  const s = Math.sin(p.angle),
    c = Math.cos(p.angle)
  p.x += distance * s
  p.z -= distance * c
  if (collide) collide(p, s, c)
  const next = floor(p.x, p.z, p.ground)
  if (next < -6 || Math.abs(next - p.ground) > 1.06) {
    p.x = x
    p.z = z
    p.speed = 0
    tell(run, next < -6 ? 'Turn back from deep water' : 'Find a gentler slope')
  } else {
    const along = (p.x - x) * s - (p.z - z) * c
    if (distance > 0.001 && along < distance * 0.38) p.speed *= 0.443
    p.ground = next
    p.s += Math.max(0, along)
  }
  legs(p, dt)
}
export function advanceRide(run, keys, dt, floor, collide) {
  const before = run.stage
  if (before === 'ready') {
    if (!keys.w && !keys.boost) return
    run.stage = 'racing'
    run.time = 0
  }
  const count = Math.max(1, Math.ceil(dt * 72))
  const step = dt / count
  for (let i = 0; i < count; i++) {
    if (run.race) movePack(run, keys, step)
    else roam(run, keys, step, floor, collide)
    run.time += step
    run.newJump = false
    run.hintTime -= step
  }
  for (const p of run.field) pose(p, floor, dt)
  if (!run.race) return
  run.order.sort((a, b) => (a.finish ? (b.finish ? a.finish - b.finish : -1) : b.finish ? 1 : b.s - a.s))
  run.rank = run.order.indexOf(run.p) + 1
  if (run.p.finish) {
    run.stage = 'finished'
    run.after += dt
  }
}
