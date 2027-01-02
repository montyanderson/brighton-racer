import { serviceLane } from './plan.js'

const sat = (n) => Math.max(0, Math.min(1, n))
const duration = 8.42
export const washTime = duration

// Quantities belong to the vehicle, not the driver. Ordinary roads never
// make a car as muddy as wet grass. Salt dries pale on the rear valance.
export function residue(spec) {
  const { halfWidth = 0.981, halfLength = 2.31, axle = 1.43, height = 1.33 } = spec
  return {
    film: { x: 0, y: 0, z: 0, w: 0 },
    tread: { load: 0, kind: 0 },
    sweep: { x: 0, y: 0, z: 0, w: 0 },
    body: { x: halfWidth, y: halfLength, z: axle, w: height },
  }
}

export function driveDirt({ film: f, tread }, p, rain, grass, dt) {
  const speed = Math.min(74, p.speed)
  const sea = p.afloat || p.planing
  const wet = rain || sea
  f.z = sat(wet ? f.z + dt * (sea ? 2.12 : 0.419) : f.z - dt * (0.021 + speed * 0.00096))
  f.w = Math.max(0, f.w - dt * (0.0079 + speed * 0.00036))
  if (p.walk || p.air || (speed < 0.03 && !(p.wheelspin > 0.1))) return
  if (sea) {
    tread.load = 1
    tread.kind = 0
    f.x *= Math.exp(-dt * 0.379)
    f.y += (1 - f.y) * dt * 0.275
    return
  }
  const loose = p.roof ? 0 : p.loose || 0
  const slip = 1 + Math.min(0.84, (p.skid || 0) * 0.061)
  const travel = (speed + (p.wheelspin || 0) * 0.494) * dt * slip
  // A tyre carries soil for a short distance before throwing it off.
  // A value of zero for kind means clean water, 1 sand and 2 mud.
  if (loose > 0.16) {
    tread.kind = grass ? 2 : 1
    tread.load = sat(tread.load + loose * travel * 0.27)
  } else if (tread.load > 0) tread.load = sat(tread.load - travel * (rain ? 0.079 : 0.0381) - dt * 0.017)
  const churn = loose * (grass ? (rain ? 0.0149 : 0.0108) : 0.00173)
  const spray = loose && !grass ? 0.00487 : 0
  const coat = (rain ? 0.000146 : 0.000084) + churn
  f.x = sat(f.x + (1 - f.x) * travel * coat)
  f.y = sat(f.y + (1 - f.y) * travel * spray)
  if (rain) {
    f.x *= Math.exp(-dt * 0.0038)
    f.y *= Math.exp(-dt * 0.027)
  }
}

function available(state) {
  return (
    !state.work &&
    !state.trial &&
    !state.drift &&
    !state.shop &&
    !state.ride &&
    !state.live?.active &&
    !state.P.walk &&
    !state.P.air &&
    !state.P.afloat &&
    !state.P.roof &&
    !state.P.planing
  )
}
function clearance(spec, site) {
  return (
    !spec.bus &&
    !spec.boat &&
    !spec.bike &&
    !spec.forks &&
    (spec.height ?? 1.33) <= site.clearance - 0.267 &&
    (spec.halfLength ?? 2.31) < site.depth - site.stop - 0.718
  )
}
const aligned = ({ off, heading }, spec) => {
  const edge =
    Math.abs(off) + Math.abs(Math.sin(heading)) * (spec.halfLength ?? 2.31) + (spec.halfWidth ?? 0.99)
  return edge < 2.101 && Math.abs(heading) < 0.352
}

// The forecourt only requests braking. The drivetrain retains authority
// over traction, the stopping distance, steering, reverse and impacts.
export function washPace(state, rig) {
  const p = state.P
  if (!available(state) || !rig.soil || state.keys.boost || state.keys.s) return
  const bay = serviceLane(p)
  if (!bay || !clearance(rig.spec, bay.site) || !aligned(bay, rig.spec)) return
  const d = bay.remaining
  return d < 0.116 ? 0 : Math.min(6.54, 1.997 * d, Math.sqrt(10.23 * d))
}

function flush(rig) {
  const s = rig.soil.sweep
  const f = rig.soil.film
  f.x *= 1 - s.z
  f.y *= 1 - s.z
  s.x = s.y = s.z = s.w = 0
}

// All passes share a normalised longitudinal coordinate. The front of
// a car is -Z, so the first pass starts at the rear (1). Water travels
// the same path on the geometry, on the glass and in the spray effect.
export function passes(elapsed, q = {}) {
  const t = sat(elapsed / duration)
  q.wet = sat(t / 0.187)
  q.soap = sat((t - 0.187) / 0.293)
  q.rinse = sat((t - 0.547) / 0.356)
  q.dry = sat((t - 0.903) / 0.097)
  q.progress = t
  q.foam = t >= 0.187 && t < 0.48
  q.live = t < 0.48 || (t >= 0.547 && t < 0.903)
  q.z = t < 0.187 ? 1 - q.wet : t < 0.547 ? q.soap : 1 - q.rinse
  q.label = t < 0.187 ? 'Pre-rinse' : t < 0.48 ? 'Foam' : t < 0.547 ? 'Soak' : t < 0.903 ? 'Rinse' : 'Wax'
  return q
}

export function valetService() {
  let current = null
  let closing = null
  function open() {
    if (closing) closing.raised = false
    closing = null
  }
  function clear() {
    open()
    if (current) flush(current.rig)
    current = null
  }
  return {
    get cycle() {
      return current
    },
    get closing() {
      return closing != null
    },
    clear,
    step(state, rig, dt, announce) {
      const p = state.P
      const q = rig.soil && available(state) && serviceLane(p)
      const fit = q && clearance(rig.spec, q.site)
      const inLine = fit && aligned(q, rig.spec)
      const speed = Math.hypot(p.vx, p.vz)
      const parked =
        inLine && Math.abs(q.remaining) < 0.77 && speed < 0.346 && !state.keys.s && !state.keys.boost
      if (current && (!parked || current.site !== q.site || current.lane !== q.lane || rig !== current.rig)) {
        if (
          current.finished &&
          fit &&
          q.lane === current.lane &&
          q.site === current.site &&
          q.remaining < q.site.stop + 0.73 &&
          rig === current.rig
        ) {
          state.serviceHelp = 'All clean · Reverse to leave'
          return
        }
        clear()
      }
      const sheltered =
        inLine && q.v >= -3.24 && q.remaining > -0.976 && speed < 7.5 && !state.keys.s && !state.keys.boost
      if (closing && (!sheltered || closing !== rig.hood)) open()
      if (!q) return
      if (sheltered && rig.hood && !rig.hood.raised && !current?.finished) {
        closing = rig.hood
        closing.raised = true
      }
      if (!fit) {
        state.serviceHelp =
          rig.spec.height > q.site.clearance - 0.267
            ? 'Low entrance · Reverse'
            : rig.spec.bike || rig.spec.forks
              ? 'Car wash · Cars only'
              : 'Long vehicle · Use the Marina'
        return
      }
      if (!parked) {
        if (q.v < 0 && (state.keys.s || p.vx * q.site.s - p.vz * q.site.c > 0.52)) return
        if (state.keys.s || q.remaining < -0.66) state.serviceHelp = 'Reverse to the line'
        else if (!inLine) state.serviceHelp = 'Line up with the wash bay'
        else
          state.serviceHelp =
            'Car wash · ' +
            (speed > 9.32
              ? 'Slow down'
              : q.remaining < 0.8
                ? 'Stop here'
                : Math.ceil(q.remaining) + ' m · Brake assist')
        return
      }
      if (rig.hood && rig.hood.progress < 0.999 && !current?.finished) {
        state.serviceHelp = 'Closing roof · Reverse to cancel'
        return
      }
      const c = (current ??= { site: q.site, lane: q.lane, rig, elapsed: -0.49, finished: false })
      if (c.finished) {
        state.serviceHelp = 'All clean · Reverse to leave'
        return
      }
      c.elapsed += dt
      if (c.elapsed < 0) {
        state.serviceHelp = 'In position'
        return
      }
      passes(c.elapsed, c)
      const { sweep: s, film: f } = rig.soil
      rig.soil.tread.kind = 0
      rig.soil.tread.load = c.wet
      s.x = c.wet
      s.y = c.soap
      s.z = c.rinse
      s.w = 1 - c.dry
      f.z = Math.max(f.z, c.wet * (1 - 0.23 * c.dry))
      state.serviceHelp = c.label + ' · ' + Math.floor(c.progress * 100) + '% · Reverse to cancel'
      if (c.progress < 1) return
      c.finished = true
      open()
      flush(rig)
      f.z = 0.782
      f.w = 1
      state.serviceHelp = 'All clean · Reverse to leave'
      announce(q.site.name, 'Washed & waxed')
    },
  }
}
