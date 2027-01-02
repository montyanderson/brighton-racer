// With a fixed front axle the rear wheels steer opposite to the turn.
// Compute Ackermann angles separately so the inside tyre takes a tighter
// path than the outside tyre. Positive input means a right turn.
export function rack(spec, steer, speed) {
  const limit = spec.boom ? 0.671 : 0.89
  return Math.tan((steer * limit) / (1 + 0.013 * speed * speed)) / (spec.axle * 2)
}

export function rearWheel(spec, steer, speed, side) {
  const curve = rack(spec, steer, speed)
  return Math.atan2(spec.axle * 2 * curve, 1 - side * spec.track * curve)
}

export function forkYaw(spec, steer, fwd, grip, load, raised) {
  const speed = Math.abs(fwd)
  const rate = fwd * rack(spec, steer, speed)
  // Lifting a heavy pallet moves the centre of gravity towards the
  // front axle. Leave room for rear swing and ease the high-speed rack.
  const limit = (Math.min(1.67, 10.4 / (speed + 0.1)) * Math.sqrt(grip)) / (1 + load * (0.19 + raised * 0.38))
  return Math.max(-limit, Math.min(limit, rate))
}
