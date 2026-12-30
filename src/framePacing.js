// Phase-lock a frame cap to the display clock. Waiting at least 31 ms
// after each accepted callback produces 25 fps on a 75 Hz screen, and
// can miss a whole refresh if a 60 Hz callback arrives slightly early.
export function framePacer() {
  let due = 0,
    previous = 0
  return (now, last, hz = 30) => {
    if (!hz) {
      previous = 0
      return true
    }
    const period = 1000 / hz
    const wake = previous && previous < hz
    if (last === null || wake) due = now
    else if (hz !== previous) due = last + period
    previous = hz
    if (now < due - 3 || (!wake && last !== null && now - last < 18)) return false
    // Preserve the fractional remainder across refreshes. Drop old
    // deadlines after a stall, so we never chase them with a burst.
    due = (now - due > period - 2 ? now : due) + period
    return true
  }
}

function parked(state) {
  const { P, keys, peers } = state
  if (
    P.speed > 0.04 ||
    P.vx * P.vx + P.vz * P.vz > 0.0016 ||
    P.walk ||
    P.afloat ||
    P.air ||
    P.heat ||
    P.shake > 0.001 ||
    state.trial ||
    state.work ||
    state.drift ||
    state.job ||
    state.ride ||
    state.beacons ||
    state.shop ||
    state.live?.busy
  )
    return false
  for (const button in keys) if (keys[button]) return false
  // A parked driver may be watching a friend. Test the newest network
  // position, even on a frame where interpolation hasn't run yet.
  if (peers?.size) {
    for (const p of peers.values()) {
      const to = p.target
      if (!to || (to.x - P.x) ** 2 + (to.z - P.z) ** 2 > 145 ** 2) continue
      if ((to.x - p.x) ** 2 + (to.z - p.z) ** 2 + (to.y - p.y) ** 2 > 0.0004) return false
    }
  }
  return true
}

// Keep multiplayer and street life running when the car has been left
// parked. A single key, touch, impact or camera gesture wakes the next
// frame, without applying that input retroactively across a long pause.
export function drivingClock() {
  const ready = framePacer()
  let since = null,
    resting = false,
    epoch
  return {
    wake() {
      since = null
    },
    step(now, last, state, limited, looking) {
      if (last === null || looking || state.epoch !== epoch || !parked(state)) since = null
      else since ??= now
      epoch = state.epoch
      const idle = since !== null && now - since >= 8000
      const rate = idle ? (limited ? 15 : 20) : limited ? 30 : 0
      if (!ready(now, last, rate)) return null
      const elapsed = last === null ? 1 / 60 : Math.max(0, (now - last) * 0.001)
      const dt = Math.min(elapsed, resting && !idle ? 1 / 30 : 0.08)
      resting = idle
      return dt
    },
  }
}
