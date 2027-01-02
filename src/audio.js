import { playHorn } from './horn.js'
import { driveProfile } from './drives.js'
import { startOutput } from './audioOutput.js'
let ctx, bus, motor, slide, hit, inverter
// A continuous motor whine for single-speed vehicles. Both components
// follow wheel speed, including wheelspin when the car is almost stationary.
function electricDrive() {
  const volume = ctx.createGain()
  volume.gain.value = 0
  volume.connect(bus)
  const partials = [1, 2.026].map((multiple, index) => {
    const node = ctx.createOscillator(),
      level = ctx.createGain()
    node.type = index ? 'sine' : 'triangle'
    level.gain.value = index ? 0.16 : 1
    node.connect(level).connect(volume)
    node.start()
    return { node, multiple }
  })
  return (t, rpm, pitch, gas, silent) => {
    for (const { node, multiple } of partials)
      node.frequency.setTargetAtTime(multiple * pitch * (87 + 639 * rpm), t, 0.08)
    volume.gain.setTargetAtTime(silent ? 0 : Math.min(0.054, rpm * 0.295) * (gas ? 1 : 0.38), t, 0.056)
  }
}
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
    ctx = startOutput()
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
export function toot(spec, level = 1, pan = 0, duration) {
  if (!ctx || muted || !level || document.hidden) return
  return playHorn(ctx, bus, spec, level, pan, duration)
}
export function impact(k) {
  if (hit && !muted) play(hit).g.value = Math.min(0.72, k * 0.025)
}
// Short mechanical sounds share the master mute and never create a context.
// Folded rubber taps once per revolution, with a little grit as the rim wears.
const wheelSamples = new Map()
function wheelSample(kind) {
  if (wheelSamples.has(kind)) return wheelSamples.get(kind)
  const burst = kind === 'air',
    nut = kind === 'nut'
  const length = burst ? 0.81 : nut ? 0.084 : 0.119
  const sample = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate)
  const a = sample.getChannelData(0)
  let last = 0,
    low = 0
  for (let i = 0; i < a.length; i++) {
    const t = i / ctx.sampleRate
    const n = Math.random() - 0.5
    low = low * 0.891 + 0.109 * n
    const grit = n - last
    last = n
    const air =
      (0.314 * grit + 0.598 * low) * Math.exp(-5.5 * t) +
      Math.exp(-32 * t) * Math.sin(t * (902 - 947 * t)) * 0.416
    const tap = nut
      ? Math.exp(-78 * t) * (0.426 * grit + 0.44 * Math.sin(t * 9510) + 0.184 * Math.sin(t * 19549))
      : Math.exp(-53 * t) * (0.867 * Math.sin(t * (820 - 1113 * t)) + 0.479 * low + 0.105 * grit)
    a[i] = (burst ? air : tap) * Math.min(1, t / 0.0019, (length - t) / 0.014)
  }
  wheelSamples.set(kind, sample)
  return sample
}
export function tyreBurst() {
  if (!ctx || muted || document.hidden) return
  play(wheelSample('air')).g.value = 0.213
}
let folded,
  ratchet = -1
export function rollingTyre(state, wear, r) {
  if (!ctx) return
  const { P, job } = state
  const level = wear?.flat[wear.worst] || 0
  const running =
    level > 0.53 &&
    P.speed > 1.31 &&
    !P.air &&
    !P.walk &&
    !P.afloat &&
    !state.paused &&
    !state.ride &&
    !muted &&
    !document.hidden
  if (running) {
    folded ??= play(wheelSample('tap'), true)
    const frequency = P.speed / (Math.PI * 2 * r)
    folded.s.playbackRate.setTargetAtTime(Math.min(3.4, 0.119 * frequency), ctx.currentTime, 0.027)
    const strength = Math.min(1, P.speed / 9) * (level - 0.53) * (0.227 + 0.07 * wear.abrasion[wear.worst])
    folded.g.setTargetAtTime(strength, ctx.currentTime, 0.034)
  } else if (folded) {
    folded.g.setTargetAtTime(0, ctx.currentTime, 0.012)
    folded.s.stop(ctx.currentTime + 0.075)
    folded = null
  }
  if (job?.tyre) {
    const stage = (job.elapsed - job.approach) / job.duration
    const step = Math.floor(stage * 25)
    if (
      !muted &&
      step !== ratchet &&
      ((stage > 0.218 && stage < 0.401) || (stage > 0.622 && stage < 0.773))
    ) {
      const click = play(wheelSample('nut'))
      click.s.playbackRate.value = 0.812 + 0.12 * (step % 3)
      click.g.value = 0.128
    }
    ratchet = step
  } else ratchet = -1
}
export function update(rpm, gas, skid, quiet, state, shoreDistance) {
  if (!ctx) return
  let t = ctx.currentTime
  if (!state && folded) {
    folded.s.stop()
    folded = null
  }
  ambience(state, shoreDistance, t)
  const craft = state?.ride?.flight?.p
  rotorNoise(craft?.plane ? null : craft, t)
  propeller(craft?.plane ? craft : null, t)
  const spec = state?.P?.spec
  const { electric, pitch: ratio } = driveProfile(spec)
  if (electric) inverter ??= electricDrive()
  inverter?.(t, rpm, ratio, gas, !electric || quiet)
  if (motor) {
    const bike = spec?.bike || spec?.quad
    motor.s.playbackRate.setTargetAtTime((0.8 + rpm * 3.2) * ratio, t, bike ? 0.047 : 0.075)
    motor.g.setTargetAtTime(quiet || electric ? 0 : gas ? 0.67 : 0.19, t, 0.06)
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
let nozzle,
  wash,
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
  const hull = state?.ride?.flight?.p.plane ? state.ride.flight.p : state?.P
  const wet = hull?.afloat && !hull.walk
  const shore = p && Number.isFinite(distance) ? Math.min(1, Math.max(0, 1 + distance / 84)) : 0
  if (shore || wash) {
    const spray = wet ? Math.min(0.21, hull.speed * 0.012) : 0
    const sea = breakers()
    sea.g.setTargetAtTime(
      shore * (0.086 + 0.031 * Math.sin(t * 1.61) + 0.015 * Math.sin(t * 2.28)) + spray,
      t,
      0.21,
    )
    sea.s.playbackRate.setTargetAtTime(0.61 + spray * 3, t, 0.25)
  }
  const pump = state?.work?.spray
  if (pump?.jet && !nozzle) {
    const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = buf.getChannelData(0)
    let n = 0
    for (let i = 0; i < data.length; i++) {
      const u = Math.random() * 2 - 1
      n += 0.23 * (u - n)
      data[i] = n + u * 0.331
    }
    nozzle = play(buf, true)
  }
  if (nozzle) {
    nozzle.g.setTargetAtTime(pump?.jet ? 0.269 * pump.pressure : 0, t, 0.061)
    nozzle.s.playbackRate.setTargetAtTime(0.72 + 0.476 * (pump?.pressure || 0), t, 0.103)
  }
  const responding =
    (state?.work?.route.fire && !pump && state.P.speed > 1.61) ||
    (state?.beacons && state.P.spec?.blues && !state.ride && !state.P.walk && !state.work?.progress)
  let range = responding ? 49 : 100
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
    if (range < 100)
      siren.alarm.frequency.setTargetAtTime(
        responding ? (t % 1 > 0.5 ? 524 : 692) : 873 + 318 * Math.sin(t * 6.88),
        t,
        0.033,
      )
    siren.gain.setTargetAtTime(0.075 * (1 - range / 100) ** 2, t, 0.14)
  }
}

// A short pin rattle and the ball rolling over boards, routed through
// the same mute control. Generate the small impact buffers on first use.
let clatter, rumble
export function laneSound(velocity, contact = 0) {
  if (!ctx || muted) {
    if (rumble) rumble.g.value = 0
    return
  }
  const t = ctx.currentTime
  if (velocity > 0 && !rumble) {
    const track = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.72), ctx.sampleRate)
    const data = track.getChannelData(0)
    let v = 0
    for (let i = 0; i < data.length; i++) {
      v = v * 0.981 + 0.019 * (Math.random() * 2 - 1)
      data[i] = v * (1.63 + Math.exp(-((i / ctx.sampleRate) % 0.12) * 116))
    }
    rumble = play(track, true)
  }
  if (rumble) {
    rumble.g.setTargetAtTime(0.017 * velocity, t, 0.063)
    rumble.s.playbackRate.setTargetAtTime(0.33 + velocity * 0.125, t, 0.06)
  }
  if (contact < 0.42) return
  if (!clatter) {
    clatter = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.21), ctx.sampleRate)
    const data = clatter.getChannelData(0)
    for (let i = 0; i < data.length; i++) {
      const u = i / ctx.sampleRate
      data[i] =
        (0.34 * Math.sin(3100 * u) + 0.21 * Math.sin(5589 * u) + 0.094 * Math.sin(9032 * u)) *
          Math.exp(-u * 42) +
        (Math.random() - 0.5) * 1.14 * Math.exp(-u * 131)
    }
  }
  const sound = play(clatter)
  sound.s.playbackRate.value = 0.57 + Math.random() * 0.71
  sound.g.value = Math.min(0.48, contact * 0.12)
}

// Short, damped impacts for club, rail and cup.
export function puttSound(kind) {
  if (!ctx || muted) return
  const t = ctx.currentTime,
    cup = kind === 'cup'
  const duration = cup ? 0.205 : 0.087
  const wave = ctx.createBuffer(1, Math.round(ctx.sampleRate * duration), ctx.sampleRate)
  const d = wave.getChannelData(0)
  const frequency = cup ? 919 : kind === 'putt' ? 1247 : 566
  for (let i = 0; i < d.length; i++) {
    const u = i / ctx.sampleRate
    const env = Math.exp(-u * 89) + (cup && u > 0.062 ? 0.716 * Math.exp(-(u - 0.062) * 46) : 0)
    d[i] = env * (Math.sin(u * frequency * 6.28318) * 0.537 + 0.51 * (Math.random() * 2 - 1))
  }
  const sound = play(wave)
  sound.g.setValueAtTime(cup ? 0.37 : 0.298, t)
}

// Stream the live-room loop only while inside the venue. Feeding the
// element into the existing bus keeps mute consistent on entry, on
// return from a background tab and after a change of camera.
export function musicRoom(url) {
  if (!ctx || !bus || !ctx.createMediaElementSource) return
  const track = new Audio(url)
  track.loop = true
  track.preload = 'auto'
  const gain = ctx.createGain(),
    filter = ctx.createBiquadFilter()
  const source = ctx.createMediaElementSource(track)
  gain.gain.value = 0.36
  filter.type = 'lowpass'
  filter.frequency.value = 13700
  source.connect(filter).connect(gain).connect(bus)
  let paused = false,
    closing = false
  function update() {
    if (document.hidden || paused || closing) track.pause()
    else track.play().catch(() => {})
  }
  document.addEventListener('visibilitychange', update)
  update()
  return {
    get time() {
      return track.currentTime
    },
    get playing() {
      return !track.paused && track.readyState >= 2
    },
    mix(factor) {
      gain.gain.setTargetAtTime(0.204 + 0.174 * factor, ctx.currentTime, 0.121)
      filter.frequency.setTargetAtTime(1042 + 13907 * factor, ctx.currentTime, 0.216)
    },
    pause(on) {
      paused = on
      update()
    },
    dispose() {
      closing = true
      document.removeEventListener('visibilitychange', update)
      track.pause()
      track.removeAttribute('src')
      track.load()
      source.disconnect()
      filter.disconnect()
      gain.disconnect()
    },
  }
}

export function raceSignal(green) {
  if (!ctx || !bus || ctx.state !== 'running') return
  const t = ctx.currentTime,
    o = ctx.createOscillator(),
    g = ctx.createGain()
  o.type = 'sine'
  o.frequency.value = green ? 1040 : 520
  const end = t + (green ? 0.383 : 0.139)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(0.125, t + 0.007)
  g.gain.exponentialRampToValueAtTime(0.001, end)
  o.connect(g).connect(bus)
  o.start(t)
  o.stop(end + 0.005)
}

// Short leather transients and a referee whistle on the existing effects bus.
export function courtSound(kind) {
  if (!ctx || !bus || muted) return
  const whistle = kind === 'score' || kind === 'lost'
  const sample = ctx.createBuffer(1, Math.ceil((whistle ? 0.283 : 0.16) * ctx.sampleRate), ctx.sampleRate)
  const data = sample.getChannelData(0)
  const f = kind === 'spike' ? 113 : kind === 'serve' ? 138 : kind === 'dig' ? 155 : 202
  for (let i = 0; i < data.length; i++) {
    const t = i / ctx.sampleRate
    const noise = Math.random() * 2 - 1
    if (whistle) {
      const phase = t * 2 * Math.PI * (kind === 'score' ? 2640 : 2212) + 2.08 * Math.sin(414 * t)
      const end = kind === 'score' ? 0.239 : 0.161
      data[i] = Math.max(0, Math.min(t * 62, 1, (end - t) * 18)) * (0.38 * Math.sin(phase) + 0.117 * noise)
    } else
      data[i] =
        0.611 * noise * Math.exp(-t * 144) +
        Math.sin((f + 71 * Math.exp(-t * 46)) * t * 6.28318) * Math.exp(-t * 31)
  }
  const s = play(sample)
  s.g.setValueAtTime(whistle ? 0.143 : kind === 'toss' ? 0.093 : 0.421, ctx.currentTime)
}

// A three-bladed prop and staggered cylinder pulses. One seamless
// buffer through the same mute bus as the engine and water effects.
let propLoop
function propeller(p, t) {
  if (!p && !propLoop) return
  if (!propLoop) {
    const sample = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = sample.getChannelData(0)
    let air = 0
    for (let i = 0; i < data.length; i++) {
      const rotation = (2 * Math.PI * 34 * i) / data.length
      air += 0.074 * (Math.random() * 2 - 1 - air)
      const blade = Math.sin(3 * rotation)
      const exhaust = Math.sin(4.5 * rotation + 0.41 * Math.sin(rotation))
      data[i] = 0.18 * blade + 0.23 * exhaust + 0.052 * Math.sin(9 * rotation) + air * (0.68 + 0.27 * blade)
    }
    propLoop = play(sample, true)
  }
  propLoop.g.setTargetAtTime(p ? 0.23 + p.collective * 0.29 : 0, t, 0.109)
  if (p) propLoop.s.playbackRate.setTargetAtTime(0.224 + 0.871 * p.rotor, t, 0.077)
}

// Five pressure pulses per revolution over broadband turbine and rotor
// noise. This loop follows collective and shaft speed through the mute bus.
let rotorLoop
function rotorNoise(p, t) {
  if (!p && !rotorLoop) return
  if (!rotorLoop) {
    const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate),
      out = b.getChannelData(0)
    let slow = 0,
      fast = 0
    for (let i = 0; i < out.length; i++) {
      const time = i / ctx.sampleRate,
        wind = Math.random() * 2 - 1
      const az = time * 2 * Math.PI * 5,
        pass = az * 5
      slow += 0.021 * (wind - slow)
      fast += 0.36 * (wind - fast)
      const wave = (0.5 + 0.5 * Math.sin(pass)) ** 4 * (0.82 + 0.18 * Math.sin(az))
      out[i] = Math.max(
        -0.98,
        Math.min(
          0.98,
          (slow * 2.6 + fast * 0.215) * (0.44 + wave) +
            0.186 * Math.sin(pass) * (0.86 + 0.14 * Math.sin(az)) +
            0.021 * Math.sin(az * 88.8),
        ),
      )
    }
    rotorLoop = play(b, true)
  }
  rotorLoop.g.setTargetAtTime(p ? p.rotor * (0.386 + p.collective * 0.27) : 0, t, 0.13)
  if (p) rotorLoop.s.playbackRate.setTargetAtTime(p.rotor * (0.99 + 0.04 * p.collective), t, 0.086)
}

// Short pairs of filtered impact transients, triggered by hoof contact.
// Cache the samples across races and share the master mute switch.
const hoofbeats = []
export function hoofbeat(leg, pace, volume) {
  if (!ctx || !bus || muted || ctx.state !== 'running' || volume < 0.02) return
  if (!hoofbeats[leg]) {
    const sound = ctx.createBuffer(1, Math.ceil(0.143 * ctx.sampleRate), ctx.sampleRate)
    const data = sound.getChannelData(0)
    let sand = 0
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate
      sand = sand * 0.788 + (Math.random() - 0.5) * 0.457
      const tap = Math.sin(t * (1218 + 34 * leg - 3946 * t)) * 0.541 * Math.exp(-47 * t)
      const thud = Math.sin(t * (642 + leg * 14 - 810 * t)) * 0.646 * Math.exp(-25 * t)
      const air = sand * (1.172 * Math.exp(-54 * t) + 0.29 * Math.exp(-18 * t))
      data[i] = (tap + thud + air) * Math.min(1, t / 0.0017, (0.143 - t) / 0.027) * 0.63
    }
    hoofbeats[leg] = sound
  }
  const { s, g } = play(hoofbeats[leg])
  s.playbackRate.value = 0.983 + 0.112 * Math.random() + 0.066 * pace
  g.value = volume * (0.155 + 0.193 * pace)
}

// A short solenoid thud, token rattle or prize bell. Use the same
// effects bus as the engine so the mute setting applies immediately.
const machineFX = new Map()
export function arcadeSound(kind) {
  if (!ctx || !bus || muted) return
  if (!machineFX.has(kind)) {
    const bell = kind === 'win' || kind === 'end'
    const token = kind === 'gold' || kind === 'coin'
    const duration = bell ? 0.562 : token ? 0.252 : 0.158
    const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate)
    const out = b.getChannelData(0)
    const pitch = bell ? 1052 : token ? 2243 : kind === 'drop' ? 198 : 103
    for (let j = 0; j < out.length; j++) {
      const t = j / ctx.sampleRate,
        a = t * pitch * Math.PI * 2
      const env = Math.exp(-t * (bell ? 12 : token ? 29 : 56))
      out[j] =
        env * (0.65 * Math.sin(a) + 0.221 * Math.sin(2.753 * a) + 0.1 * Math.sin(3.782 * a)) +
        (Math.random() - 0.5) * 0.64 * Math.exp(-t * 96)
    }
    machineFX.set(kind, b)
  }
  const impact = play(machineFX.get(kind))
  impact.g.value = 0.197
}
