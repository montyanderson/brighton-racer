import { models } from '../worker/vehicles.mjs'

// Mechanical horn voices. The attack is a short rise in pressure and
// pitch, with a raspier set of harmonics on the pre-war cars and trucks.
const twin = { hz: [397, 503], attack: 0.016, fall: 0.019, sag: 0.006 }
const heavy = { hz: [165, 221], attack: 0.047, fall: 0.064, sag: 0.036 }
const compact = { hz: [446], attack: 0.012, fall: 0.018, sag: 0.01 }
const bike = { hz: [494], attack: 0.008, fall: 0.015, sag: 0.022 }
const marine = { hz: [248, 256], attack: 0.042, fall: 0.052, sag: 0.017 }
const veteran = { hz: [346], attack: 0.112, fall: 0.066, sag: 0.246 }
const early = new Set(
  [models.cavalier, models.brook, models.ambassador, models.wellington].map((m) => m.slot),
)
export function hornVoice(spec) {
  if (spec?.boat) return spec.jet ? compact : marine
  if (spec?.bike || spec?.quad) return bike
  if (early.has(spec?.slot)) return veteran
  if (spec?.bus || spec?.mass > 1.9) return heavy
  return spec?.mass < 0.871 || spec?.height < 1.19 ? compact : twin
}

const waves = new WeakMap()
export function playHorn(ctx, output, spec, volume = 1, pan = 0, limit = 1.28) {
  const voice = hornVoice(spec)
  let wave = waves.get(ctx)
  if (!wave) {
    wave = ctx.createPeriodicWave(
      new Float32Array(10),
      Float32Array.of(0, 1, 0.692, 0.778, 0.403, 0.299, 0.177, 0.132, 0.094, 0.05),
    )
    waves.set(ctx, wave)
  }
  const t = ctx.currentTime
  const envelope = ctx.createGain(),
    amp = envelope.gain
  const peak = (0.148 * volume) / Math.sqrt(voice.hz.length)
  amp.setValueAtTime(0, t)
  amp.linearRampToValueAtTime(peak, t + voice.attack)
  amp.setTargetAtTime(peak * 0.862, t + voice.attack, 0.053)
  amp.setTargetAtTime(0, t + limit, voice.fall)
  if (pan && ctx.createStereoPanner) {
    const stereo = ctx.createStereoPanner()
    stereo.pan.value = pan
    envelope.connect(stereo).connect(output)
  } else envelope.connect(output)
  const nodes = voice.hz.map((frequency, i) => {
    const o = ctx.createOscillator()
    o.setPeriodicWave(wave)
    o.frequency.setValueAtTime(frequency * (1 - voice.sag), t)
    o.frequency.exponentialRampToValueAtTime(frequency * (1 + voice.sag * 0.059), t + voice.attack)
    o.frequency.setTargetAtTime(frequency, t + voice.attack, 0.071)
    o.connect(envelope)
    o.start(t + i * 0.011)
    o.stop(t + limit + voice.fall * 6)
    return o
  })
  // Always schedule a stop up front. Releasing the key just shortens it,
  // even if a keyup is lost while changing windows.
  return () => {
    const end = Math.max(ctx.currentTime, t + 0.14)
    if (end >= t + limit) return
    amp.cancelScheduledValues(end)
    amp.setTargetAtTime(0, end, voice.fall)
    for (const o of nodes) o.frequency.setTargetAtTime(o.frequency.value * (1 - voice.sag), end, voice.fall)
  }
}
