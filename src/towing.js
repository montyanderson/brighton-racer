import { hingeStop, towReach, trafficInfo, loadPosition } from '../worker/vehicles.mjs'

const gap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const clamp = (x, r) => Math.min(r, Math.max(-r, x))
const flat = () => 0

// The two tyres left on the road are the trailer's rolling constraint.
// Pull the raised front axle from the pintle. Using the previous rear
// contact instead of lerping angles also works in reverse and at low speed.
export function recoveryCar(leg, road = flat) {
  const slot = leg.load
  const spec = trafficInfo(slot).spec
  const angle = leg.angle
  const s = Math.sin(angle),
    c = Math.cos(angle)
  const x = leg.x - s * (towReach + spec.axle + 2.73) - c * leg.offset
  const z = leg.z + c * (towReach + spec.axle + 2.73) - s * leg.offset
  const y = road(x, z)
  const front = road(x + s * spec.axle, z - c * spec.axle)
  const rear = road(x - s * spec.axle, z + c * spec.axle)
  const pitch = Math.atan2(front - rear, 2 * spec.axle)
  const bank = Math.atan2(
    road(x + c * spec.track, z + s * spec.track) - road(x - c * spec.track, z - s * spec.track),
    2 * spec.track,
  )
  return {
    slot,
    spec,
    angle,
    x,
    y,
    z,
    vx: 0,
    vz: 0,
    spin: 0,
    dist: 0,
    pitch,
    bank,
    ground: y,
    groundPitch: pitch,
    groundBank: bank,
    parked: { angle, x, y, z, pitch, bank },
    hooked: false,
    hinge: 0,
    winch: 0,
  }
}
function pivot(p, t) {
  const q = loadPosition(p.x, p.z, p.angle, p.pitch || 0, t.slot, t.hinge, t.pitch)
  t.x = q.x
  t.z = q.z
  t.angle = p.angle + t.hinge
}
function roll(p, t, road, dt) {
  const { axle, track } = t.spec
  const reach = towReach * Math.cos(p.pitch || 0)
  const hx = p.x - reach * Math.sin(p.angle),
    hz = p.z + reach * Math.cos(p.angle)
  if (t.hooked && !t.snap) {
    const length = axle * Math.cos(t.pitch)
    const rx = t.x - length * Math.sin(t.angle)
    const rz = t.z + length * Math.cos(t.angle)
    t.hinge = clamp(gap(Math.atan2(hx - rx, rz - hz) - p.angle), hingeStop)
  } else t.hinge = 0
  const s = Math.sin(p.angle + t.hinge),
    c = Math.cos(p.angle + t.hinge)
  const separation = 2 * axle * Math.cos(t.pitch)
  const rx = hx - s * separation,
    rz = hz + c * separation
  const front = road(hx, hz, t)
  const left = road(rx - c * track, rz - s * track, t)
  const right = road(rx + c * track, rz + s * track, t)
  const rear = (left + right) / 2
  const high =
    front + Math.max(0.22, p.y + 0.5 - towReach * Math.sin(p.pitch || 0) - front) * (1 - (t.release || 0))
  // Both vehicles can actually leave the ground. Limit droop on the
  // spectacle lift so a big jump cannot leave a rear bumper at sea level.
  const low = Math.max(rear, high - axle * 1.46, p.air > 0 ? high - 0.55 : -Infinity)
  t.pitch = Math.asin(clamp((high - low) / (2 * axle), 0.73))
  t.bank = clamp(Math.atan2(right - left, 2 * track), 0.49)
  t.groundBank = t.bank
  t.groundPitch = clamp(Math.atan2(front - rear, separation), 0.72)
  t.ground = (rear + front) / 2
  const { x, z, angle } = t
  t.y = (high + low) / 2
  pivot(p, t)
  if (t.hooked) {
    if (t.snap || Math.hypot(t.x - x, t.z - z) > 3.1) {
      // The reset/teleport path should never generate a phantom impulse.
      t.vx = p.vx
      t.vz = p.vz
      t.spin = 0
    } else {
      t.vx = clamp((t.x - x) / dt, 74)
      t.vz = clamp((t.z - z) / dt, 74)
      t.spin = clamp(gap(t.angle - angle) / dt, 4)
      t.dist += (t.x - x) * s - (t.z - z) * c
    }
    t.snap = false
  }
}
export function followTruck(p, t, road = flat, dt = 1 / 60) {
  if (!t.hooked && !t.winch) {
    Object.assign(t, t.parked)
    t.vx = t.vz = t.spin = 0
    return
  }
  roll(p, t, road, dt)
  if (!t.hooked) {
    const u = t.winch * t.winch * (3 - 2 * t.winch)
    for (const k of ['x', 'y', 'z', 'pitch', 'bank']) t[k] = t.parked[k] + u * (t[k] - t.parked[k])
    t.angle = t.parked.angle + u * gap(t.angle - t.parked.angle)
    return
  }
  t.beforeX = t.vx
  t.beforeZ = t.vz
}
// Project any correction from traffic or masonry back onto the joint.
// A sideways push turns the trailer before it drags the rear of the truck.
// Longitudinal corrections and the remaining momentum go through the hitch.
export function constrainTow(p, t) {
  const x = t.x,
    z = t.z
  pivot(p, t)
  const c = Math.cos(t.angle),
    s = Math.sin(t.angle)
  const side = (x - t.x) * c + (z - t.z) * s
  t.hinge = clamp(t.hinge - clamp((side / t.spec.axle) * 0.55, 0.23), hingeStop)
  pivot(p, t)
  p.x += x - t.x
  p.z += z - t.z
  t.x = x
  t.z = z
  const share = t.spec.mass / (p.spec.mass + t.spec.mass)
  const vx = (t.vx - t.beforeX) * share,
    vz = (t.vz - t.beforeZ) * share
  p.vx += vx
  p.vz += vz
  p.yaw = clamp(p.yaw - (vx * Math.cos(p.angle) + vz * Math.sin(p.angle)) * 0.17, 3.2)
  t.beforeX = t.vx
  t.beforeZ = t.vz
}
export function haul(p, load, dt) {
  const s = Math.sin(p.angle),
    c = Math.cos(p.angle)
  const v = p.vx * s - p.vz * c
  const loadRatio = load.spec.mass / p.spec.mass
  const limit = v < 0 ? 6.5 - 3.9 * Math.abs(load.hinge) : 27 - 13 * Math.abs(load.hinge) - 3 * loadRatio
  const dv = clamp(v, Math.max(1.7, limit)) * Math.exp(-dt * loadRatio * 0.41) - v
  p.vx += dv * s
  p.vz -= dv * c
  p.yaw *= Math.exp(-dt * loadRatio * 0.42)
}
