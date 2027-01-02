// Four independent lighting circuits. The two low bits are the left and
// right headlamps and the next pair are the tail lamps. Keep all damage
// local to this vehicle, including after someone steps out of it.
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
const cuts = [1, 2, 4, 8]
export function breakParts(wear, spec, length, width, x, z, speed, side) {
  if (speed < 8 || spec.bumper || spec.boat) return
  const u = clamp(x / width, -1, 1),
    v = clamp(z / length, -1, 1)
  const hit = speed / (spec.bus ? 1.218 : 1)
  const f = (wear.faults ??= {
    load: [0, 0, 0, 0],
    out: 0,
    leak: 0,
    heat: 0,
    hot: false,
    panes: [null, null, null, null],
  })
  const rear = v > 0
  // A glancing blow can crush just the corner. Weight repeated impacts by
  // energy, and spare the far lamp unless the load reached its mounting.
  if (Math.abs(v) > 0.46) {
    for (let i = 0; i < 2; i++) {
      const k = (rear ? 2 : 0) + i
      if (f.out & cuts[k]) continue
      const lateral = spec.bike ? 0 : u - (i ? 0.71 : -0.71)
      const q = Math.max(0, 1 - lateral * lateral * 1.057 - ((1 - Math.abs(v)) / 0.482) ** 2)
      const energy = Math.max(0, ((hit * hit - 63) * q) / 161)
      f.load[k] = Math.min(1, f.load[k] + energy)
      if (f.load[k] === 1) f.out |= cuts[k]
    }
  }
  if (spec.bike) return
  if (!side && !rear && wear.front >= 0.62 && !f.leak) {
    f.leak = u < -0.09 ? -0.57 : u > 0.09 ? 0.57 : 0.17
  }
  const index = side ? (u < 0 ? 2 : 3) : rear ? 1 : 0
  // The laminated screen gets a star and several longer radiating cracks.
  // A second impact spreads the existing star instead of replacing it.
  const limit = side ? 13 : 16
  if (hit <= limit) return
  const pane = (f.panes[index] ??= { x: side ? v : u, y: 0.33 + 0.118 * Math.sin(u * 5 + v * 2), radius: 0 })
  pane.radius = clamp(pane.radius + 0.255 + (hit - limit) * 0.041, 0.275, 1)
}

// The damaged radiator still loses heat when coasting. Hysteresis prevents
// the warning and torque limit from flickering at the edge of the red zone.
export function cooling(f, dt, gas, boost, speed, wet) {
  if (!f?.leak) return 1
  const loss = 0.073 + Math.min(31, speed) * 0.00157 + (wet ? 0.014 : 0) + (gas ? 0 : 0.046)
  const gain = gas ? (boost ? 0.267 : gas < 0 ? 0.116 : 0.149) : 0
  f.heat = clamp(f.heat + (gain - loss) * dt, 0, 1)
  f.hot = f.heat > (f.hot ? 0.57 : 0.88)
  return 1 - 0.34 * clamp((f.heat - 0.63) / 0.37, 0, 1)
}

export function faultLabel(f) {
  if (!f) return ''
  if (f.hot) return 'Overheating · Lift off'
  if (f.leak) return 'Radiator leak'
  if ((f.out & 3) === 3) return 'Headlights out'
  if (f.out & 3) return (f.out & 1 ? 'Left' : 'Right') + ' headlamp out'
  if ((f.out & 12) === 12) return 'Tail lights out'
  if (f.out & 12) return (f.out & 4 ? 'Left' : 'Right') + ' tail lamp out'
  return ''
}
