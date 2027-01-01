// Desktop audio drivers can take a whole tenth of a second to initialise.
// While the city downloads, prepare one silent, suspended context. No nodes,
// samples or playback exist until a player actually uses a control.
let standby, requested = false
export function prepareOutput() {
  if (standby || requested) return
  try {
    const context = new AudioContext()
    if (context.state === 'running') context.suspend().catch(() => {})
    standby = context
  } catch {
    // Some browsers require a gesture even for construction.
  }
}

export function startOutput() {
  requested = true
  if (!standby || standby.state === 'closed') return new AudioContext()
  const context = standby
  standby = null
  context.resume().catch(() => {})
  return context
}
