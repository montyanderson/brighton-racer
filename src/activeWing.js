// A wing must clear its recess before the brake flap can rotate. Run
// the actuators in simulation time. Peers receive just the three target
// detents and reconstruct the same movement with their own render clock.
const approach = (x, target, distance) =>
  x < target ? Math.min(x + distance, target) : Math.max(x - distance, target)
export function actuate(car, detent, dt) {
  car.wing = detent
  const rise = car.wingRise || 0,
    angle = car.airBrake || 0
  car.wingRise = approach(rise, detent || angle > 0 ? 1 : 0, dt * (detent === 2 ? 5.2 : detent ? 2.4 : 1.76))
  car.airBrake = approach(angle, detent === 2 && car.wingRise > 0.38 ? 1 : 0, dt * (detent === 2 ? 4.8 : 3.8))
}
export function downforce(car, strength, forward, braking, dt) {
  // Separate engage and release speeds prevent flutter on a long slope.
  const brake = braking && forward > (car.wing === 2 ? 11.5 : 17.5)
  const cruise = forward >= (car.wing ? 21.5 : 28.5)
  actuate(car, brake ? 2 : cruise ? 1 : 0, dt)
  return strength * car.wingRise * Math.min(1.8, (Math.max(0, forward) / 48) ** 2)
}
