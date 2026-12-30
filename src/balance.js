// Pull off directly from the Play menu. Test rides stay temporary until
// saved through the garage. Each begins on a different piece of tarmac.
export const bikeStarts = [
  ['bike', 'Madeira wheelies', 285.458, 806.896, 1.874, 'Dart RR  ·  Along Madeira Drive', 'dart'],
  ['scooter', 'Kemp Town scooter', -8.46, 577.222, 1.74, 'Piccolo 150  ·  Up St James’s Street', 'piccolo'],
  ['scrambler', 'Race Hill scramble', 1443.6, -232.4, -1.715, 'Kestrel MX  ·  Down Freshfield Road', 'kest'],
  [
    'cruiser',
    'Kingsway cruise',
    -2058.7,
    255.217,
    1.78,
    'Rocker 1200  ·  East along Hove seafront',
    'rocker',
  ],
]
// Steering is clockwise looking down, so the top of a bike leans towards
// positive X on right turns. Keep the contact frame separate from the rider
// frame: the ground level used by ramps, the sea and collisions stays put.
const clamp = (a, lo, hi) => Math.min(hi, Math.max(lo, a))
export function resetBalance(p) {
  p.wheelie = p.balance = p.tip = p.nose = p.stunt = p.stuntTime = 0
}

export function bikeLean(yaw, speed, bank, limit = 0.83) {
  return clamp(-Math.atan((yaw * speed) / 12.8) - bank * 0.89, -limit, limit)
}

export function balance(p, keys, dt, finish) {
  const { spec } = p
  if (!spec.bike) return
  if (p.tip == null) resetBalance(p)
  const v = p.vx * Math.sin(p.angle) - p.vz * Math.cos(p.angle)
  const rolling = p.walk || p.afloat || p.air > 0 || p.stopping || p.bag > 0
  const up = !rolling && keys.w && keys.boost && !keys.s && !keys.brake && v > 1 && p.skid < 2.7
  const spin = clamp(1 - Math.abs(p.yaw) * 0.81, 0, 1)
  const torque = up ? clamp((v - 1) * 0.18, 0, 1) * clamp((45 - v) * 0.14, 0, 1) : 0
  const aim = spec.rise * spin * torque
  p.wheelie += (aim - p.wheelie) * (1 - Math.exp(-dt * (aim > p.wheelie ? 5.6 : 8.1)))
  if (p.wheelie < 0.001) p.wheelie = 0
  const lean = p.walk ? 0 : p.air ? p.balance * 0.83 : bikeLean(p.yaw, v, p.bank, 0.82 - p.wheelie * 0.34)
  p.balance += (lean - p.balance) * (1 - Math.exp(-dt * 8.6))
  p.tip = p.wheelie
  // Keep the rear tyre on the asphalt as it rotates around its own axle.
  p.nose = spec.axle * Math.sin(p.tip) + spec.radius * (1 - Math.cos(p.tip))
  if (!rolling && p.wheelie > 0.233 && v > 3) {
    p.stunt += v * dt
    p.stuntTime += dt
  } else if (p.stunt) {
    if (p.stunt >= 4) finish?.(p.stunt, p.stuntTime)
    p.stunt = p.stuntTime = 0
  }
}
