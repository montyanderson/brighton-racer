import cover from './skyCover.js'
const sky = Uint8Array.from(cover.join(''), (c) => parseInt(c, 16))
// Accelerated local solar time. One Brighton day every 36 minutes. The
// clock uses the same epoch on every client, including after tab sleep.
export const phases = ['day', 'sunset', 'night', 'dawn', 'cycle']
export const names = ['Day', 'Sunset', 'Night', 'Dawn', 'Rolling day']
export const dayLength = 36 * 60000
const fixed = { day: 15.2, sunset: 17.76, night: 21.83, dawn: 5.93 }
const tau = Math.PI * 2
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
export function advance(mode) {
  return mode === 'cycle' ? 'day' : phases[(phases.indexOf(mode) + 1) % (phases.length - 1)]
}
export function hourAt(name, ms) {
  if (name !== 'cycle') return fixed[name]
  return ((((ms % dayLength) + dayLength) % dayLength) * 24) / dayLength
}
export function displayTime(minute) {
  const hours = Math.floor(minute / 60)
  return String(hours).padStart(2, '0') + ':' + String(minute % 60).padStart(2, '0')
}
// The CPU and skyUV in clouds.glsl follow the same direction through the
// same panorama. Filtered, wrapping coverage avoids sudden light changes.
export function transmission(ray, wind) {
  const y = ray.y
  const x = wind.x * ray.x - wind.y * ray.z + wind.z * y
  const z = wind.y * ray.x + wind.x * ray.z + wind.w * y
  const u = (0.5 + (Math.atan2(z, x) + 1.7) / tau) * 128 - 0.5
  const v = Math.max(0, Math.min(30.999, (0.5 - Math.atan2(y, Math.hypot(x, z)) / Math.PI) * 64 - 0.5))
  const i = Math.floor(u),
    j = Math.floor(v),
    dx = u - i,
    dy = v - j
  const a = j * 128 + (i & 127),
    b = j * 128 + ((i + 1) & 127)
  const density =
    ((1 - dx) * sky[a] + dx * sky[b]) * (1 - dy) + ((1 - dx) * sky[a + 128] + dx * sky[b + 128]) * dy
  return 1 - 0.437 * smooth(0.5, 14.8, density)
}

// A stylised spring arc over the Channel. Cross-fade the directional light
// through twilight, but keep individual sun/moon positions on the sky.
export function readSky(hour, out) {
  const angle = ((hour - 12) * tau) / 24,
    lunar = angle - Math.PI - 0.4
  const altitude = 0.645 * Math.cos(angle) + 0.09
  out.sunHeight = altitude
  out.moonHeight = 0.535 * Math.cos(lunar) + 0.075
  out.sunAngle = -1.247 * Math.sin(angle)
  out.moonAngle = -1.247 * Math.sin(lunar)
  out.dusk = 1 - smooth(0.14, 0.49, altitude)
  out.night = 1 - smooth(-0.194, 0.058, altitude)
  out.dawn = out.dusk * (1 - out.night) * smooth(-0.22, 0.27, out.sunAngle)
  out.wind = (hour * tau) / 24
  out.stars = ((hour - 22) * tau) / 24 + 1.545
  return out
}
export function dissolve(out, from, t) {
  const f = t * t * (3 - 2 * t)
  for (const key of ['sunHeight', 'moonHeight', 'sunAngle', 'moonAngle', 'dusk', 'night', 'dawn']) {
    out[key] = from[key] + (out[key] - from[key]) * f
  }
  const w = out.wind - from.wind
  out.wind = from.wind + (w - tau * Math.round(w / tau)) * f
  const angle = out.stars - from.stars
  out.stars = from.stars + (angle - tau * Math.round(angle / tau)) * f
  return out
}
