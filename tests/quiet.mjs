// Silence this Playwright page without changing the system volume,
// the game's saved controls, or the playback clocks checked by tests.
export function muteTestPage() {
  const proto = globalThis.AudioNode?.prototype
  if (proto && !globalThis.testAudioMuted) {
    const connect = proto.connect
    const outputs = new WeakMap()
    proto.connect = function (to, ...ports) {
      // An offline graph renders into an in-memory buffer, never a speaker.
      if (
        (globalThis.OfflineAudioContext && this.context instanceof OfflineAudioContext) ||
        to !== this.context.destination
      )
        return connect.call(this, to, ...ports)
      if (!outputs.has(to)) {
        const gain = this.context.createGain()
        gain.gain.value = 0
        connect.call(gain, to)
        outputs.set(to, gain)
      }
      connect.call(this, outputs.get(to), ...ports)
      return to
    }
    globalThis.testAudioMuted = true
  }
  addEventListener(
    'play',
    (event) => {
      if (event.target instanceof HTMLMediaElement) event.target.muted = true
    },
    true,
  )
}
