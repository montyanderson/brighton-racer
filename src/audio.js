let ctx, bus, motor, slide, hit
let muted = false
async function load(name) {
  // iOS may cancel in-flight sounds when leaving a page. A missing
  // sound should never bring down the game or the other two samples.
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const raw = await fetch('./audio/' + name + '.wav')
      if (raw.ok) return await ctx.decodeAudioData(await raw.arrayBuffer())
    } catch {
      /* Network or decoding interrupted. */
    }
    if (document.hidden || attempt) return
    await new Promise((resolve) => setTimeout(resolve, 650))
  }
}
function play(buf, loop = false) {
  const s = ctx.createBufferSource(),
    g = ctx.createGain()
  s.buffer = buf
  s.loop = loop
  g.gain.value = 0
  s.connect(g).connect(bus)
  s.start()
  return { s, g: g.gain }
}
export function start() {
  if (ctx) {
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {})
    return
  }
  try {
    ctx = new AudioContext()
  } catch {
    return
  }
  bus = ctx.createGain()
  bus.gain.value = muted ? 0 : 1
  bus.connect(ctx.destination)
  load('motor').then((b) => {
    if (!b) return
    motor = play(b, true)
    motor.s.loopStart = 1.25
    motor.s.loopEnd = 3.55
  })
  load('slide').then((b) => {
    if (!b) return
    slide = play(b, true)
    slide.s.loopStart = 0.18
    slide.s.loopEnd = 2.32
  })
  load('hit').then((b) => (hit = b))
}
export function mute() {
  muted = !muted
  if (bus) bus.gain.value = muted ? 0 : 1
  return muted
}
export function impact(k) {
  if (hit && !muted) play(hit).g.value = Math.min(0.72, k * 0.025)
}
export function update(rpm, gas, skid, quiet, state, shoreDistance) {
  if (!ctx) return
  let t = ctx.currentTime
  ambience(state, shoreDistance, t)
  if (motor) {
    motor.s.playbackRate.setTargetAtTime(0.8 + rpm * 3.2, t, 0.075)
    motor.g.setTargetAtTime(quiet ? 0 : gas ? 0.67 : 0.19, t, 0.06)
  }
  if (slide) slide.g.setTargetAtTime(quiet ? 0 : Math.min(0.32, skid * 0.036), t, 0.06)
}

// Mechanical rail noise and door warning, routed through the game's mute bus.
let rolling
export function railSound(speed, doors = false) {
  if (!ctx) return
  if (doors) {
    const beep = ctx.createOscillator(),
      vol = ctx.createGain()
    beep.frequency.value = 935
    beep.connect(vol).connect(bus)
    const t = ctx.currentTime
    vol.gain.value = 0
    for (let j = 0; j < 3; j++) {
      const a = t + j * 0.225
      vol.gain.setTargetAtTime(0.044, a, 0.005)
      vol.gain.setTargetAtTime(0, a + 0.122, 0.012)
    }
    beep.start()
    beep.stop(t + 0.8)
  }
  if (!speed) {
    if (rolling) {
      rolling.g.setTargetAtTime(0, ctx.currentTime, 0.05)
      rolling.s.stop(ctx.currentTime + 0.3)
      rolling = null
    }
    return
  }
  if (!rolling) {
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate),
      data = buf.getChannelData(0)
    let n = 0
    for (let i = 0; i < data.length; i++) {
      n = 0.969 * n + 0.031 * (Math.random() * 2 - 1)
      const u = (i / ctx.sampleRate) % 0.5
      data[i] = n * (1 + 2 * Math.exp(-u * 41) + Math.exp(-Math.abs(u - 0.12) * 58))
    }
    rolling = play(buf, true)
  }
  rolling.s.playbackRate.value = 0.38 + speed * 1.24
  rolling.g.setTargetAtTime(speed * 0.47, ctx.currentTime, 0.06)
}

// Both the distant breakers and the tyre spray use this short, filtered
// noise loop. Start it on demand and route everything through the mute bus.
let wash,
  siren,
  lastSplash = -1
function breakers() {
  if (wash) return wash
  const buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
  const data = buf.getChannelData(0)
  let low = 0,
    rumble = 0
  for (let i = 0; i < data.length; i++) {
    low += 0.165 * (Math.random() * 2 - 1 - low)
    rumble += 0.012 * (low - rumble)
    data[i] = (low - rumble) * Math.min(1, i / 137, (data.length - 1 - i) / 137)
  }
  wash = play(buf, true)
  return wash
}
export function splash(speed) {
  if (!ctx || muted || speed < 3 || ctx.currentTime - lastSplash < 0.86) return
  const t = ctx.currentTime
  lastSplash = t
  const { s, g } = play(breakers().s.buffer)
  const peak = Math.min(0.69, speed * 0.027)
  s.playbackRate.setValueAtTime(1.72, t)
  s.playbackRate.exponentialRampToValueAtTime(0.51, t + 1.31)
  g.setValueAtTime(0, t)
  g.linearRampToValueAtTime(peak, t + 0.047)
  g.setTargetAtTime(0, t + 0.116, 0.237)
  s.stop(t + 1.42)
}
function ambience(state, distance, t) {
  const p = state?.focus
  const wet = state?.P.afloat && !state.P.walk
  const shore = p && Number.isFinite(distance) ? Math.min(1, Math.max(0, 1 + distance / 84)) : 0
  if (shore || wash) {
    const spray = wet ? Math.min(0.21, state.P.speed * 0.012) : 0
    const sea = breakers()
    sea.g.setTargetAtTime(
      shore * (0.086 + 0.031 * Math.sin(t * 1.61) + 0.015 * Math.sin(t * 2.28)) + spray,
      t,
      0.21,
    )
    sea.s.playbackRate.setTargetAtTime(0.61 + spray * 3, t, 0.25)
  }
  let range = 100
  if (p && state.P.heat && !state.ride) {
    for (const t of state.patrol) if (t.active) range = Math.min(range, Math.hypot(t.x - p.x, t.z - p.z))
  }
  if (range < 100 && !siren) {
    const alarm = ctx.createOscillator(),
      level = ctx.createGain()
    alarm.type = 'triangle'
    level.gain.value = 0
    alarm.connect(level).connect(bus)
    siren = { alarm, gain: level.gain }
    alarm.start()
  }
  if (siren) {
    if (range < 100) siren.alarm.frequency.setTargetAtTime(873 + 318 * Math.sin(t * 6.88), t, 0.033)
    siren.gain.setTargetAtTime(0.075 * (1 - range / 100) ** 2, t, 0.14)
  }
}
