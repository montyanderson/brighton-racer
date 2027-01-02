import { roofHeight } from './roofDrive.js'
import { dimensions } from './contacts.js'
// Four contact patches, in wheel build order (left front, left rear, right front, right rear).
const clamp = (x, lo, hi) => Math.max(lo, Math.min(x, hi))
export function resetChassis(p) {
  p.ground = undefined
  p.planing = false
  p.seaDist = p.retraction = 0
  p.roof = p.departed = p.eave = null
  p.vy = p.air = p.bank = p.pitch = p.spring = p.springSpeed = p.twist = p.lift = 0
  p.groundPitch = p.groundBank = 0
}

// Vertical travel is integrated independently of the drivetrain. Keep the uphill
// velocity at a convex break in grade so the chassis can leave the surface.
export function followSurface(p, bus, surface, dt, land, roofs) {
  if (p.spring == null) resetChassis(p)
  const s = Math.sin(p.angle),
    c = Math.cos(p.angle)
  const spec = dimensions(p)
  const axle = bus ? 2.58 : (spec?.axle ?? 1.43),
    track = bus ? 1.098 : (spec?.track ?? 0.923)
  const xf = s * axle,
    zf = -c * axle,
    xr = c * track,
    zr = s * track
  // Pick one supporting layer at the chassis centre. An axle hanging
  // past a parapet must not average a roof with the road ten metres below.
  let deck = roofs?.support(p, dt)
  const level = deck ? roofHeight(deck, p.x, p.z) : -Infinity
  if (deck && level < surface(p.x, p.z)) deck = null
  const lf = deck ? roofHeight(deck, p.x + xf - xr, p.z + zf - zr) : surface(p.x + xf - xr, p.z + zf - zr)
  const lr = deck ? roofHeight(deck, p.x - xf - xr, p.z - zf - zr) : surface(p.x - xf - xr, p.z - zf - zr)
  const rf = deck ? roofHeight(deck, p.x + xf + xr, p.z + zf + zr) : surface(p.x + xf + xr, p.z + zf + zr)
  const rr = deck ? roofHeight(deck, p.x - xf + xr, p.z - zf + zr) : surface(p.x - xf + xr, p.z - zf + zr)
  // A ridge can be higher than all four tyres. Purpose-built jumps use
  // the same wheel contacts on a roof as they do on the street.
  const ground = Math.max(deck && !deck.ramp ? level - 0.041 : -Infinity, (lf + lr + rf + rr) / 4)
  const pitch = Math.atan(clamp((lf + rf - lr - rr) / (4 * axle), -0.56, 0.56))
  const bank = Math.atan(clamp((rf + rr - lf - lr) / (4 * track), -0.45, 0.45))
  const previous = p.ground
  p.ground = ground
  p.groundPitch = pitch
  p.groundBank = bank
  const forward = s * p.vx - c * p.vz
  const climb = Math.tan(pitch) * forward
  if (!p.air && (previous == null || ground - previous > 2.8)) {
    p.air = p.vy = p.lift = p.springSpeed = p.spring = 0
  } else if (!p.air) {
    const rate = (ground - previous) / dt
    // Ignore kerbs, sideways slides and separation impulses.
    // At a drop (cliff edge, pier side) there is no upward ramp to
    // supply launch speed. Carry momentum through the edge under gravity.
    const drop =
      (!deck || deck !== p.roof) &&
      (previous - ground > 0.43 || (rate < -6 && rate < p.vy - 2.4 && rate < -Math.abs(forward) * 0.42))
    const crest = Math.abs(forward) > 10 && p.lift > 2.3 && p.lift - rate > 1.35 && p.lift - climb > 0.24
    if (drop || crest) {
      p.eave = null
      p.departed = p.roof
      p.air = 0.0001
      p.vy = drop && !crest ? Math.max(-3, p.vy) : p.lift
      p.takeoffX = p.x
      p.takeoffZ = p.z
    } else {
      const v = clamp(rate, Math.min(0, climb * 1.26), Math.max(0, climb * 1.26))
      p.lift += (v - p.lift) * (1 - Math.exp(-dt * (v > p.lift ? 32 : 3.7)))
      p.springSpeed += clamp((p.vy - rate) * 0.25, -0.62, 0.62)
      p.vy = clamp(rate, -13, 13)
    }
  }
  if (p.air) {
    p.air += dt
    p.y += (p.vy - 7.5 * dt) * dt
    p.vy -= 15 * dt
    p.pitch +=
      (clamp(Math.atan2(p.vy, Math.max(12, Math.abs(forward))) * Math.sign(forward), -0.34, 0.34) - p.pitch) *
      dt *
      4.8
    p.bank *= Math.exp(-dt * 2)
    p.twist = 0
    if (p.y <= ground) {
      const impact = Math.max(0, climb - p.vy)
      if (p.air > 0.21) land?.(p.air, Math.hypot(p.x - p.takeoffX, p.z - p.takeoffZ), impact, deck)
      p.springSpeed = -Math.min(3.9, impact * 0.51)
      p.air = p.vy = p.lift = 0
    }
  }
  p.roof = p.air ? null : (deck ?? null)
  if (!p.air) {
    p.departed = p.eave = null
    p.y = ground
    p.pitch = pitch
    p.bank = bank
    p.twist = clamp((lf + rr - lr - rf) * 0.25, -0.106, 0.106)
  }
  p.springSpeed += (-184 * p.spring - 13 * p.springSpeed) * dt
  p.spring = clamp(p.spring + p.springSpeed * dt, -0.115, 0.085)
}
