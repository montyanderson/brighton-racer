// Local x points right and negative z points forward. Keep the same order as
// the four wheel hubs. A sound vehicle doesn't allocate any per-tyre state.
export const tyreNames = ['Front left', 'Rear left', 'Front right', 'Rear right']
export const wheelIndex = (x, z) => (x > 0 ? 2 : 0) + (z > 0 ? 1 : 0)

export function cutTyre(wear, index, severity) {
  const tyres = (wear.tyres ??= {
    abrasion: [0, 0, 0, 0],
    cuts: [0, 0, 0, 0],
    flat: [0, 0, 0, 0],
    count: 0,
    worst: 0,
    front: 0,
    rear: 0,
    drag: 0,
    pull: 0,
    steer: 1,
    grip: 1,
    stop: 1,
  })
  if (!tyres.cuts[index]) tyres.count++
  tyres.cuts[index] = Math.min(1, tyres.cuts[index] + severity)
  tyres.flat[index] = Math.max(tyres.flat[index], 0.035 + severity * 0.17)
  pressureForces(tyres)
}

export function tyreHit(wear, spec, bus, x, z, speed) {
  if (speed < 13 || spec.bike || spec.boat) return
  const track = bus ? 1.1 : (spec.track ?? 0.915)
  const axle = bus ? 2.58 : (spec.axle ?? 1.42)
  const radius = bus ? 0.469 : (spec.radius ?? 0.354)
  // A centred bumper strike or a hit between the axles leaves the tyres alone.
  const across = Math.abs(x) / track
  const along = Math.abs(Math.abs(z) - axle) / (radius + 0.595)
  if (Math.abs(z) < 0.343 * axle || across < 0.656 || along >= 1) return
  const overlap = Math.min(1, (across - 0.53) * 2.18) * (1 - 0.54 * along * along)
  const hit = (speed * overlap) / (bus ? 1.28 : 1)
  if (hit < 13) return
  const i = wheelIndex(x, z)
  cutTyre(wear, i, Math.min(1, 0.15 + (hit - 13) * 0.074))
  return i
}

function pressureForces(t) {
  const f = t.flat
  let worst = 0
  for (let i = 1; i < 4; i++) if (f[i] > f[worst]) worst = i
  t.worst = worst
  const front = (t.front = f[0] + f[2])
  const rear = (t.rear = f[1] + f[3])
  // Opposing wheels cancel the tug but keep the rolling resistance.
  t.pull = (f[2] - f[0]) * 0.149 + (f[3] - f[1]) * 0.073
  t.drag = (front + rear) * 0.153
  t.steer = 1 - 0.266 * front
  t.grip = 1 - 0.191 * rear - 0.107 * front
  t.stop = 1 - 0.147 * front - 0.094 * rear
}

export function deflate(t, dt, speed, onRoad = true) {
  let changed = false
  for (let i = 0; i < 4; i++) {
    if (!t.cuts[i]) continue
    if (t.flat[i] >= 1) {
      if (onRoad && speed > 5 && t.abrasion[i] < 1)
        t.abrasion[i] = Math.min(1, t.abrasion[i] + (speed * dt) / 37)
      continue
    }
    // A small cut hisses down slowly. Flexing the sidewall speeds it up.
    const k = t.cuts[i]
    t.flat[i] = Math.min(1, t.flat[i] + dt * (0.014 + 0.594 * k * k * k) * (1 + 0.035 * Math.min(48, speed)))
    changed = true
  }
  if (changed) pressureForces(t)
}
export function patchTyre(wear, i) {
  const t = wear.tyres
  if (!t?.cuts[i]) return false
  t.cuts[i] = t.flat[i] = t.abrasion[i] = 0
  if (--t.count === 0) wear.tyres = null
  else pressureForces(t)
  return true
}
export function tyreStatus(t) {
  const i = t.worst
  const fault = t.flat[i] >= 0.93 ? 'flat' : 'leak'
  return t.count > 1 ? t.count + ' punctures' : tyreNames[i] + ' ' + fault
}
