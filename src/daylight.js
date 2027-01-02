import * as T from 'three'
import { phases, names, hourAt, displayTime, readSky, dissolve, transmission } from './skyClock.js'
export { phases, names }

// Shared by the sky, windows, water, road lighting and the car's headlights.
// No second set of textures or additional shadow maps for evening driving.
export const evening = {
  sunRay: { value: new T.Vector3() },
  moonRay: { value: new T.Vector3() },
  dawn: { value: 0 },
  sidereal: { value: 0 },
  wind: { value: new T.Vector4(1, 0, 0, 0) },
  sunlight: { value: 1 },
  dusk: { value: 0 },
  night: { value: 0 },
  lamps: { value: 0 },
  flightRange: { value: 0 },
  wetSky: { value: 0 },
  panorama: { value: null },
  solar: { value: new T.Vector3(-69, 53, 39).normalize() },
}
const key = 'brighton.sky'
function startMode() {
  const query = new URLSearchParams(location.search).get('light')
  if (phases.includes(query)) return query
  const start = new URLSearchParams(location.search).get('start')
  if (start === 'sunset' || start === 'dawn') return start
  try {
    const last = localStorage.getItem(key)
    if (phases.includes(last)) return last
  } catch {}
  return phases[0]
}
function direction(vector, angle, y) {
  const r = Math.sqrt(1 - y * y)
  vector.set(Math.sin(angle) * r, y, Math.cos(angle) * r)
}

export function daylight(scene, sun, hemi, skydome) {
  const { dusk, dawn, night, solar, sunRay, moonRay, lamps, wetSky } = evening
  let mode = startMode(),
    elapsed = 1,
    showStars,
    lastMinute = -1,
    cloudTime = 0
  const clock = document.getElementById('solarClock')
  const sample = readSky(hourAt(mode, Date.now()), {}),
    from = { ...sample }
  const current = new T.Color(),
    gold = new T.Color(),
    moon = new T.Color()
  const paint = (color, a, b, c) => color.set(a).lerp(gold.set(b), dusk.value).lerp(moon.set(c), night.value)
  function select(name, save = true) {
    if (!phases.includes(name) || mode === name) return
    mode = name
    Object.assign(from, sample)
    elapsed = 0
    if (!save) return
    try {
      localStorage.setItem(key, name)
    } catch {}
  }
  function update(dt, rain, pod, far, expanse = 0, flying = false, now = Date.now()) {
    evening.flightRange.value = flying ? far : 0
    const rolling = mode === 'cycle'
    const hour = hourAt(mode, now)
    const minute = rolling ? Math.floor(hour * 60) : -1
    if (clock && minute !== lastMinute) {
      if (minute >= 0) clock.textContent = displayTime(minute)
      clock.hidden = !rolling
      lastMinute = minute
    }
    readSky(hour, sample)
    cloudTime = (cloudTime + Math.min(0.2, dt) * (rain ? 0.0036 : 0.00161)) % (2 * Math.PI)
    if (!rolling) sample.wind = cloudTime
    if (elapsed < 1) {
      elapsed = Math.min(1, elapsed + dt * 1.28)
      dissolve(sample, from, elapsed)
    }
    const n = (night.value = sample.night)
    const d = (dusk.value = sample.dusk)
    const a = (dawn.value = sample.dawn)
    const l = (lamps.value = d * (0.35 + 0.65 * n))
    evening.sidereal.value = sample.stars
    wetSky.value = rain ? 1 : 0
    const w = sample.wind
    evening.wind.value.set(Math.cos(w), Math.sin(w), 0.295 * Math.sin(3 * w), 0.19 * Math.sin(4 * w))
    direction(sunRay.value, sample.sunAngle, sample.sunHeight)
    direction(moonRay.value, sample.moonAngle, sample.moonHeight)
    solar.value.copy(sunRay.value).lerp(moonRay.value, n)
    solar.value.y = Math.max(0.062, solar.value.y)
    solar.value.normalize()
    const daylight = 1 - n
    const light = (evening.sunlight.value =
      1 - (1 - transmission(sunRay.value, evening.wind.value)) * daylight * (1 - wetSky.value))
    showStars?.()
    paint(sun.color, rain ? 0xdbebff : 0xffe3ba, 0xff9f56, 0x9abafe)
    if (a > 0) sun.color.lerp(current.set(0xffad79), a)
    const horizon = T.MathUtils.smoothstep(sample.sunHeight, -0.07, 0.122)
    sun.intensity =
      (rain ? 0.51 : 4.21) * (1 - d) +
      (rain ? 0.43 : 3.31) * d * (1 - n) * (0.18 + 0.82 * horizon) +
      (rain ? 0.104 : 0.412) * n
    sun.intensity *= light
    paint(hemi.color, 0xbfd9ff, 0xa6c4ff, 0xa9c4ff)
    paint(hemi.groundColor, 0xffdfc7, 0xe99576, 0x786e91)
    hemi.intensity = (rain ? 1.75 : 1.36) * (1 - d) + 1.02 * d * (1 - n) + 0.312 * n
    hemi.intensity += 0.346 * (1 - light)
    scene.environmentIntensity = 0.83 - 0.326 * d - 0.438 * n
    paint(scene.fog.color, rain ? 0x9ba9b9 : flying ? 0xbacddc : 0xc9d7df, 0xf39968, 0x304364)
    if (a > 0) {
      scene.fog.color.lerp(current.set(0xf3b29a), a)
      hemi.color.lerp(current.set(0x9fcbff), a)
      hemi.groundColor.lerp(current.set(0xf7ada1), a)
    }
    if (rain) scene.fog.color.lerp(current.set(0x869aac), 0.57 * d * (1 - n))
    scene.fog.density = pod
      ? (rain ? 2.95 : flying ? 1.825 : 2.22) / far
      : (rain ? 3.38 : 2.06 + 0.21 * l - 0.12 * expanse) / far
  }
  return {
    select,
    get mode() {
      return mode
    },
    get transitioning() {
      return elapsed < 1
    },
    get reflectionTime() {
      return mode === 'cycle' ? Math.floor(lastMinute / 10) : mode
    },
    sky(t) {
      showStars = skydome(scene, t, evening)
    },
    update,
  }
}
