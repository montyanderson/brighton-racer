// Phase-lock the low-power cap to a 30 Hz timeline. Waiting at least 31 ms
// after *each* accepted callback produces 25 fps on a 75 Hz screen, and
// can miss a whole refresh if a 60 Hz callback arrives slightly early.
export function framePacer() {
  const period = 1000 / 30
  let due = 0
  return (now, last) => {
    if (last === null) due = now
    if (now < due - 3 || (last !== null && now - last < 18)) return false
    // Preserve the fractional remainder across refreshes. Drop old
    // deadlines after a stall, so we never chase them with a burst.
    due = (now - due > period - 2 ? now : due) + period
    return true
  }
}
