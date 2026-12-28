let ctx, bus, motor, slide, hit
let muted = false
async function load(name) {
  const raw = await fetch('./audio/' + name + '.wav')
  return ctx.decodeAudioData(await raw.arrayBuffer())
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
    if (ctx.state === 'suspended') ctx.resume()
    return
  }
  ctx = new AudioContext()
  bus = ctx.createGain()
  bus.connect(ctx.destination)
  load('motor').then((b) => {
    motor = play(b, true)
    motor.s.loopStart = 1.25
    motor.s.loopEnd = 3.55
  })
  load('slide').then((b) => {
    slide = play(b, true)
    slide.s.loopStart = 0.18
    slide.s.loopEnd = 2.32
  })
  load('hit').then((b) => (hit = b))
}
export function mute() {
  muted = !muted
  bus.gain.value = muted ? 0 : 1
  return muted
}
export function impact(k) {
  if (hit && !muted) play(hit).g.value = Math.min(0.72, k * 0.025)
}
export function update(rpm, gas, skid, quiet) {
  if (!ctx) return
  let t = ctx.currentTime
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
