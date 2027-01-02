import { floatHull } from './planing.js'
import { inRun, runway } from './jumps.js'
import { crossings } from './junctions.js'
import { pass, tryPassing, giveWay } from './passing.js'
import { onStrip } from './rivals.js'
import { bikeLean } from './balance.js'
import { followTruck, constrainTow } from './towing.js'
import { solveTraffic, dimensions } from './contacts.js'
import { followSurface, resetChassis } from './chassis.js'
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const angleGap = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b))
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const damp = (v, goal, k, dt) => goal + (v - goal) * Math.exp(-k * dt)

function advance(t, dt, active, walker, bus, launch, view, priority, racing) {
  let desired = 0,
    turn = 0
  const s = Math.sin(t.angle),
    c = Math.cos(t.angle)
  const v = t.vx * s - t.vz * c
  if (t.hit > 0) {
    t.hit = Math.max(0, t.hit - dt)
    t.angle += t.spin * dt
    t.spin *= Math.exp(-2.7 * dt)
    t.vx *= Math.exp(-1.7 * dt)
    t.vz *= Math.exp(-1.7 * dt)
  } else if (!t.air && !t.manual) {
    if (t.police || t.rival) {
      desired = t.desired
      turn = t.turn
    } else if (t.lane && t.speed) {
      const lane = t.lane
      const here = lane.at(t.progress, (t.here ??= {}))
      const along = (t.x - here.x) * here.dx + (t.z - here.z) * here.dz
      const step = t.progress + clamp(along, -1, 1)
      t.progress = lane.loop
        ? step < 0
          ? step + lane.length
          : step >= lane.length
            ? step - lane.length
            : step
        : clamp(step, 0, lane.length)
      const point = lane.at(t.progress + Math.max(3.17, v * 0.783), (t.ahead ??= {}))
      if (t.checkGap > 0) t.checkGap -= dt
      const passing = pass(t, point)
      const yielding =
        !passing && (priority || t.pullIn) ? giveWay(t, priority, point, dt, active, bus, view) : Infinity
      turn = angleGap(Math.atan2(point.x - t.x, t.z - point.z), t.angle)
      desired = Math.min(
        t.speed / (1 + 0.94 * Math.abs(turn)),
        yielding,
        lane.loop ? here.limit : Math.max(0, lane.length - t.progress - 0.35),
      )
      if (passing) desired = Math.min(desired, 5.09)
      else if (t.allowed != null) desired = Math.min(desired, t.allowed)
      if (!lane.loop && t.progress > lane.length - 0.6) t.finished = true
      const nose = bus(t) ? 4.66 : (dimensions(t)?.halfLength ?? 2.31)
      // Brake for occupied space, including stopped cars and cross traffic.
      // Never overwrite a shove with the nominal route velocity.
      const sight = Math.max(21, 13 + (v * v) / 10.4)
      for (const o of active) {
        if (
          o === t ||
          o === passing ||
          Math.abs(t.x - o.x) > sight ||
          Math.abs(t.z - o.z) > sight ||
          Math.abs(t.y - o.y) > 2.4
        )
          continue
        const dx = o.x - t.x,
          dz = o.z - t.z
        const gap = dx * s - dz * c
        if (gap <= 0 || gap > sight) continue
        const f = Math.abs(Math.sin(t.angle - o.angle)),
          l = bus(o) ? 4.66 : (dimensions(o)?.halfLength ?? 2.31)
        let cross = Math.abs(dx * c + dz * s)
        // A car on the far side of a bend can be well outside the line
        // of sight down the bonnet but directly in our lane. Brake early
        // at motorway speeds, using distance along the intended path.
        if (v > 11 && gap > 6 && cross < gap * 0.58) {
          // At a slip road the lead car is still in a different lane.
          // Predict its lateral offset when the bumpers would meet.
          const closing = v - o.vx * s + o.vz * c
          if (closing > 1.5 && f < 0.31) {
            const time = Math.min(3.4, Math.max(0, (gap - l - nose) / closing))
            cross = Math.min(cross, Math.abs((dx + o.vx * time) * c + (dz + o.vz * time) * s))
          }
          const ahead = lane.at(t.progress + gap, (t.brakingPoint ??= {}))
          cross = Math.min(cross, Math.hypot(o.x - ahead.x, o.z - ahead.z))
        }
        if (cross > (v > 11 ? 2.39 : 1.96) + f * (l - 0.44)) continue
        if (t.lane.loop && gap > 5.25 && gap <= 21) tryPassing(t, o, active, walker, bus, view)
        const free = gap - nose - l * Math.abs(Math.cos(t.angle - o.angle)) - f - 1.25
        const leader = o.vx * s - o.vz * c
        if (v > 11)
          desired = Math.min(desired, Math.sqrt(Math.max(0, 10.5 * (free - 2.66)) + Math.max(0, leader) ** 2))
        desired = Math.min(desired, Math.max(0, free * 0.83 + Math.max(0, leader) * 0.72))
      }
      // An impact can turn a driver sideways across a narrow street.
      // Back out only when the rear is clear, then steer into the lane.
      const skew = Math.abs(turn) > 0.81
      t.stall = skew && Math.abs(v) < 0.86 && !t.back ? (t.stall || 0) + dt : 0
      if (t.stall > 0.97) {
        t.stall = 0
        t.back = 0.78
      }
      if (t.back > 0) {
        const clear = !active.some(
          (o) => o !== t && Math.hypot(o.x - t.x + s * 4.42, o.z - t.z - c * 4.42) < 3.45,
        )
        t.back = Math.max(0, t.back - dt)
        if (clear && skew) {
          desired = -2.7
          turn = Math.sign(turn) * 1.36
        } else t.back = 0
      }
      if (launch) {
        const dx = t.x - launch.x,
          dz = t.z - launch.z
        const end = launch.end ?? runway
        const along = dx * launch.s - dz * launch.c
        const lateral = dx * launch.c + dz * launch.s
        const turnIn = (s * launch.c - c * launch.s) * lateral < 0
        const facing = s * launch.s + c * launch.c
        if (
          (Math.abs(lateral) < 16 && turnIn && along > 0 && along < end) ||
          (Math.abs(lateral) < 5.62 &&
            ((facing < -0.5 && along > end && along < end + 38) ||
              (facing > 0.5 && along < 0 && along > -18)))
        )
          desired = 0
      }
      // Close Wilson Avenue at both rails while a field is using it.
      if (racing) {
        const x = 2482.14 - t.x,
          z = -927.47 - t.z
        const d = x * s - z * c
        if (d > 0 && d < 85 && Math.abs(x * c + z * s) < 14)
          desired = Math.min(desired, Math.max(0, (d - nose - 19) * 0.72))
      }
      if (walker) {
        const dx = walker.x - t.x,
          dz = walker.z - t.z,
          along = dx * s - dz * c
        if (along > 0 && Math.abs(dx * c + dz * s) < 1.62)
          desired = Math.min(desired, Math.max(0, along - nose - 2))
      }
    }
    // Drive the lamps from the same braking and steering decisions as
    // the chassis. A short hold covers the last crawl into a queue.
    t.stopLamp =
      desired < v - 0.72 || (desired < 0.16 && v >= 0 && t.lane) ? 0.28 : Math.max(0, (t.stopLamp || 0) - dt)
    if (Math.abs(turn) > 0.23 && !t.police && !t.rival && v > 1.3) {
      t.indicator = turn < 0 ? 1 : 2
      t.blinkHold = 0.79
    } else if (t.blinkHold > 0) t.blinkHold -= dt
    else t.indicator = 0
    const cap = t.police ? 2.13 : t.rival ? 2.06 : 1.25
    const limit = Math.min(cap, (Math.abs(v) + 0.48) * (t.police || t.rival ? 0.39 : 0.24))
    t.spin = damp(t.spin, clamp(turn * 3.6, -limit, limit), 7, dt)
    t.angle += t.spin * dt
    const target =
      v +
      clamp(
        desired - v,
        // Off-screen traffic follows the timetable. On admission to
        // physics it may already be behind a much slower queue.
        t.entering ? -Infinity : -dt * (t.police || t.rival ? 14 : 9),
        dt * (t.boat ? 17.5 : t.road && t.rival ? 16.3 : t.rival ? 10.15 : t.police ? 10 : 3.15),
      )
    const slip = (t.vx * c + t.vz * s) * Math.exp(-dt * 9)
    const f = Math.sin(t.angle),
      r = Math.cos(t.angle)
    t.vx = f * target + r * slip
    t.vz = -r * target + f * slip
  }
  t.entering = false
  t.x += t.vx * dt
  t.z += t.vz * dt
}

export function motorPool(state, nearLimit, bus, road, wall, impact, expose, view, seaLevel) {
  const { traffic, patrol, P } = state
  let active = [],
    next = 0,
    epoch = -1
  // Off-screen vehicles advance in larger steps, without mesh or wheel work.
  function collect(focus) {
    active = [P]
    const arriving = []
    const course = state.trial?.course ?? state.drift?.course ?? state.work?.chase?.course
    const delivery = state.work?.route?.clearance
    const racing = state.ride?.riding?.race
    for (const t of traffic) {
      const range2 = (t.x - focus.x) ** 2 + (t.z - focus.z) ** 2
      const closed =
        !t.rig &&
        ((racing && (t.x - 2482.14) ** 2 + (t.z + 927.47) ** 2 < 17 ** 2) ||
          (course && onStrip(course, t)) ||
          (delivery && onStrip(delivery, t, t.lane ? 4.25 : 2.36)) ||
          (state.launch && t.lane && !t.hit && inRun(state.launch, t)) ||
          (t.detour && range2 < 65 ** 2))
      if (closed && !t.detour) {
        t.hit = t.spin = t.air = 0
        t.ground = undefined
      }
      t.detour = !!closed
      const close =
        !closed &&
        range2 < nearLimit ** 2 &&
        (!t.carPark || t.hit > 0 || (range2 < 116 ** 2 && Math.abs(focus.y - t.y) < 2.2))
      const dt = Math.min(0.5, state.time - (t.seenAt ?? state.time))
      t.seenAt = state.time
      if (!close && t.lane && t.speed && !t.hit) {
        t.progress += dt * t.speed
        t.passing = null
        t.pullIn = 0
        if (t.lane.loop) {
          if (t.progress >= t.lane.length) t.progress %= t.lane.length
        } else if (t.progress >= t.lane.length || t.finished) {
          if (distance(focus, t.lane.at(0, {})) < nearLimit + 18) {
            t.finished = true
            t.progress = t.lane.length
          } else {
            t.finished = false
            t.progress = 0
          }
        }
        const q = t.lane.at(t.progress, (t.here ??= {}))
        t.x = q.x
        t.z = q.z
        t.angle = t.lane.loop ? (q.heading ?? Math.atan2(q.dx, -q.dz)) : Math.atan2(q.dx, -q.dz)
        const speed = t.lane.loop ? Math.min(q.limit, t.speed) : t.speed
        t.vx = q.dx * speed
        t.vz = q.dz * speed
        t.spin = 0
        t.ground = undefined
      }
      // Two off-screen lanes can feed the same queue. Let existing cars
      // keep their places before admitting a new one at the stream edge.
      if (close && t.lane?.loop && !t.hit && !t.physical) {
        arriving.push(t)
        continue
      }
      t.physical = close
      expose(t, close, close ? Math.sqrt(range2) : 0)
      if (close || (t.hit > 0 && !closed)) active.push(t)
    }
    for (const t of arriving) {
      const taken = active.some((o) => {
        const dx = t.x - o.x,
          dz = t.z - o.z
        if (Math.abs(dx) > 13 || Math.abs(dz) > 13) return false
        const range =
          (bus(t) ? 4.69 : (dimensions(t)?.halfLength ?? 2.39)) +
          (bus(o) ? 4.69 : (dimensions(o)?.halfLength ?? 2.39)) +
          2.18
        if (dx * dx + dz * dz >= range * range) return false
        const opening = Math.abs(dx * Math.cos(t.angle) + dz * Math.sin(t.angle))
        return (
          opening <
          (bus(o) || bus(t) ? 2.74 : 2.31) + Math.abs(Math.sin(t.angle - o.angle)) * (bus(o) ? 3.6 : 1.58)
        )
      })
      if (taken) {
        // Try again on the following update. No overlap, jump forward
        // through stopped traffic, or push on arrival.
        expose(t, false)
        continue
      }
      t.entering = true
      t.physical = true
      expose(t, true, distance(t, focus))
      active.push(t)
    }
    // Walkers and the player should only consider nearby, physical cars.
    // Reuse this selection until the next time the traffic streams in.
    state.nearbyCars = active.slice(1)
    crossings(active, bus)
    next = state.time + 0.22
    epoch = state.epoch
  }
  function project(t) {
    wall(t, 1, t === P && !P.walk)
  }
  function render(t) {
    t.g.position.set(t.x, t.y, t.z)
    t.g.rotation.set(t.pitch, -t.angle, t.bank + (t.hit > 0 ? Math.sin(t.hit * 17) * 0.05 * t.hit : 0), 'YXZ')
    if (t.occupied && t.g.userData?.spec?.bike)
      t.g.rotation.z += bikeLean(t.spin, Math.hypot(t.vx, t.vz), t.bank, 0.54)
    if (t.rig) {
      const shadow = t.rig.shadowMesh
      shadow.position.set(t.x, t.ground + 0.035, t.z)
      shadow.rotation.set(t.groundPitch, -t.angle, t.groundBank, 'YXZ')
      for (const m of t.rig.bags) m.scale.setScalar(0.001)
    }
  }
  let currentCar
  const surface = (x, z) => road(x, z, currentCar)
  return function tick(dt, focus, lastStep = true) {
    if (epoch !== state.epoch || state.time >= next) collect(focus)
    if (state.launch && (P.walk || distance(state.launch, focus) > (state.launch.end ?? runway) - 36))
      state.launch = null
    const cars = active.slice()
    const priority =
      !P.walk &&
      !state.ride &&
      ((state.beacons && P.spec?.blues) || state.work?.route.fire) &&
      !state.work?.progress &&
      !state.work?.spray
        ? P
        : null
    const tow = state.tow
    let couple
    if (tow) {
      const visible = tow.hooked || distance(focus, tow) < nearLimit
      tow.g.visible = tow.rig.shadowMesh.visible = visible
      if (visible) {
        tow.anchored = !tow.hooked
        tow.tractor = tow.hooked || tow.winch ? P : null
        followTruck(P, tow, road, dt)
        cars.push(tow)
        if (tow.hooked) {
          let x = P.x,
            z = P.z
          couple = () => {
            tow.x += P.x - x
            tow.z += P.z - z
            project(tow)
            constrainTow(P, tow)
            x = P.x
            z = P.z
            project(P)
            tow.x += P.x - x
            tow.z += P.z - z
            x = P.x
            z = P.z
          }
          couple()
        }
      }
    }
    const field = state.trial?.cars ?? state.work?.chase?.cars
    if (field)
      for (const t of field) {
        t.g.visible = distance(focus, t) < nearLimit
        cars.push(t)
      }
    for (const t of patrol)
      if (t.active) {
        t.g.visible = distance(focus, t) < nearLimit
        cars.push(t)
      }
    for (const t of cars) {
      if (t === P || t === tow) continue
      const moving =
        t.hit > 0 || t.speed || t.rival || t.police || t.air || Math.abs(t.vx) + Math.abs(t.vz) > 0.01
      if (t.ground == null) {
        resetChassis(t)
        t.y = road(t.x, t.z, t, true)
        project(t)
      } else if (!moving && !t.shifted) continue
      t.shifted = false
      const mounted = state.ride?.riding
      const walker = P.walk && (!state.ride || (mounted && !mounted.race)) ? focus : null
      advance(t, dt, cars, walker, bus, state.launch, view, priority, mounted?.race)
      project(t)
      if (t.boat) {
        floatHull(t, t.g.userData.spec, seaLevel, dt)
        t.bank +=
          clamp(-t.spin * Math.hypot(t.vx, t.vz) * (t.boat === 41 ? 0.009 : 0.0061), -0.326, 0.326) * dt * 9
      } else {
        currentCar = t
        followSurface(t, bus(t), surface, dt)
      }
    }
    const tram = state.tram
    if (tram && distance(tram, focus) < nearLimit) cars.push(tram)
    solveTraffic(
      cars,
      bus,
      impact,
      (t) => {
        if (t.train || t === tow) return
        project(t)
        t.shifted = true
      },
      couple,
    )
    // Keep each collision substep, but write the model and shadow only once per displayed frame.
    if (lastStep) for (const t of cars) if (t !== P && t !== tow && !t.train && t.g.visible) render(t)
  }
}

// Fast travel is the only time a run-up may be prepared. Move incoming
// lane traffic further along its actual route before the first frame, with
// space for the driver to reach the crest. Leave owned cars and peers alone.
export function prepareRun(state, long, end = runway) {
  const { P, traffic } = state
  const c = Math.cos(P.angle),
    s = Math.sin(P.angle)
  const spans = (x, z, pad) => {
    x -= P.x
    z -= P.z
    const d = x * s - z * c
    return Math.abs(x * c + z * s) < 3.3 + pad && d > -6 - pad && d < (long ? end : 13) + pad
  }
  state.launch = long ? { x: P.x, z: P.z, s, c, end } : null
  for (const t of traffic) {
    if (t.rig || !t.lane || !spans(t.x, t.z, long ? 18 : 1)) continue
    for (let d = 9; d < t.lane.length; d += 10.4) {
      const progress = (t.progress + d) % t.lane.length
      const q = t.lane.at(progress, {})
      if (spans(q.x, q.z, long ? 22 : 7) || traffic.some((o) => o !== t && distance(o, q) < 7.9)) continue
      Object.assign(t, {
        x: q.x,
        z: q.z,
        angle: Math.atan2(q.dx, -q.dz),
        progress,
        ground: undefined,
        vx: t.speed * q.dx,
        vz: t.speed * q.dz,
        spin: 0,
        hit: 0,
        finished: false,
        passing: null,
        seenAt: state.time,
      })
      break
    }
  }
}
