import { mobile } from './device.js'
import { gridWidth, gridSpan, headUniforms } from './movingLight.js'

// Mirror the fitting across the road under the vehicle, then intersect
// the sight line with that plane. The second half of the local light tile
// samples at five times the road density and shares its integer origin.
// This avoids searching for individual lamps in every road fragment.
const n = gridWidth
const span = gridSpan / 5
const ppm = n / span
const first = (n + 1) * n * 4
const pixels = headUniforms.vehicleMap.value.image.data
const centre = headUniforms.vehicleOrigin.value
export function clearImages(wet) {
  if (wet) pixels.fill(0, first)
}
export function image(o, angle, point, camera, r, g, b, value) {
  if (value < 0.047) return
  const x = camera.x - point.x,
    z = camera.z - point.z
  const q = x * x + z * z
  if (q > 35 ** 2 || q < 0.81) return
  const s = Math.sin(angle),
    c = Math.cos(angle)
  const pitch = o.groundPitch ?? o.pitch ?? 0,
    bank = o.groundBank ?? o.bank ?? 0
  const a = s * pitch + c * bank,
    d = -c * pitch + s * bank
  const base = o.ground ?? o.y
  const lens = point.y - base - (point.x - o.x) * a - (point.z - o.z) * d
  const eye = camera.y - base - (camera.x - o.x) * a - (camera.z - o.z) * d
  if (lens < 0.046 || eye < 0.13 || lens > 2.69) return
  const t = lens / (lens + eye)
  const range = Math.sqrt(q)
  const u = x / range,
    v = z / range
  const X = (point.x + t * x - centre.x) * ppm + n * 0.5 - 0.5
  const Z = (point.z + t * z - centre.z) * ppm + n * 0.5 - 0.5
  const width = ppm * Math.min(0.82, 0.112 + 0.023 * range)
  const length = width * (2.86 + Math.min(3.3, 0.376 * range))
  const padX = (Math.abs(u) * length + width) * 2.16,
    padZ = (Math.abs(v) * length + width) * 2.16
  const before = Math.max(0, Math.floor(X - padX)),
    after = Math.min(n - 1, Math.ceil(X + padX))
  if (after < before) return
  const gain = Math.min(676, 419 * value) * Math.min(1, (1225 - q) / 488)
  const height = 128 + 8 * (base - centre.y)
  const end = Math.min(n - 1, Math.ceil(Z + padZ))
  for (let j = Math.max(0, Math.floor(Z - padZ)); j <= end; j++) {
    const dz = j - Z
    for (let i = before; i <= after; i++) {
      const dx = i - X
      const across = (dx * v - dz * u) / width
      if (Math.abs(across) > 2.32) continue
      let along = (dx * u + dz * v) / length
      if (along > 0) along *= 0.7
      const denom = 1 + across * across + along * along
      const energy = gain / (denom * denom)
      const h = Math.max(Math.abs(i + 0.5 - n * 0.5), Math.abs(j + 0.5 - n * 0.5))
      const intensity = energy * Math.min(1, (n * 0.5 - h) * 0.103)
      if (intensity < 2) continue
      const k = first + 4 * (j * n + i)
      pixels[k] = Math.min(255, pixels[k] + intensity * r)
      pixels[k + 1] = Math.min(255, pixels[k + 1] + intensity * g)
      pixels[k + 2] = Math.min(255, pixels[k + 2] + intensity * b)
      pixels[k + 3] = Math.max(1, Math.min(255, Math.round(height)))
    }
  }
}
export function wetLights(s) {
  s.fragmentShader = s.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
 if(wetSky>.1 && drivePower>.0) {
    vec3 o=litPosition-vehicleOrigin;
    vec2 uv=o.xz/${span.toFixed(4)}+.5;
    if(max(abs(uv.x-.5),abs(uv.y-.5))<.494) {
      uv.y=(uv.y*lampEdge+lampEdge+1.)/(lampEdge*2.+1.);
      vec4 streak=texture2D(vehicleMap,uv);
      float alpha=1.-smoothstep(.64,2.13,abs(o.y-(255.*streak.a-128.)*.125));
      float broken=.173+.827*smoothstep(.027,.168,grit);
      outgoingLight+=streak.rgb*broken*alpha*(.091+.544*pool)*${mobile ? '.732' : '1.13'}*(1.-verge);
    }
 }
 #include <opaque_fragment>
 `,
  )
}
