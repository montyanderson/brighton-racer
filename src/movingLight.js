import { DataTexture, LinearFilter, Vector3 } from 'three'
import { mobile, safe } from './device.js'
import { beamScreen } from './beamScreen.js'

const n = safe ? 80 : mobile ? 96 : 160
const density = mobile ? 1.125 : 1.625
const reach = n / (2 * density)
const pixels = new Uint8Array(n * (n * 2 + 1) * 4)
const lampMap = new DataTexture(pixels, n, n * 2 + 1)
lampMap.minFilter = lampMap.magFilter = LinearFilter
const centre = new Vector3()
export const headUniforms = {
  vehicleMap: { value: lampMap },
  vehicleOrigin: { value: centre },
  drivePower: { value: 0 },
}
const square = (x) => x * x

// One RGBA tile for the local pool of moving light. It moves by whole
// texels so the road doesn't shimmer as the camera travels. White, red
// and amber share a height channel. The centre row is the beam depth strip.
export function movingLight(sampleWalls) {
  const screen = beamScreen(n, pixels, sampleWalls)
  let limit, active
  function start(focus, eye, axis, amp, main, economy) {
    active = amp > 0.0001
    headUniforms.drivePower.value = amp
    if (!active) return
    limit = safe ? 5 : mobile || economy ? 9 : 24
    centre.set(
      Math.round(focus.x * density) / density,
      Math.round(focus.y),
      Math.round(focus.z * density) / density,
    )
    pixels.fill(0, 0, n * n * 4)
    screen.clear(eye, axis, focus.y, main)
  }
  function end() {
    if (active) lampMap.needsUpdate = true
  }
  function car(x, z) {
    if (!active || limit <= 0 || Math.abs(x - centre.x) >= reach + 1 || Math.abs(z - centre.z) >= reach + 1)
      return false
    limit--
    return true
  }
  // Stamp a tapered patch in the vehicle's frame. The height term rejects
  // headlights from a road underneath a bridge or a different car park deck.
  function cast(x, y, z, s, c, pitch, side, run, spread, gain, channel) {
    x = (x - centre.x) * density + n * 0.5 - 0.5
    z = (z - centre.z) * density + n * 0.5 - 0.5
    const u = run * density * s,
      v = -run * density * c
    const pad = (side + spread * run) * density
    const i0 = Math.max(0, Math.floor(x + Math.min(0, u) - pad)),
      i1 = Math.min(n - 1, Math.ceil(x + Math.max(0, u) + pad))
    const j0 = Math.max(0, Math.floor(z + Math.min(0, v) - pad)),
      j1 = Math.min(n - 1, Math.ceil(z + Math.max(0, v) + pad))
    const bright = channel === 0 && run > 10
    for (let j = j0; j <= j1; j++) {
      const dz = (j - z) / density
      for (let i = i0; i <= i1; i++) {
        const dx = (i - x) / density
        const f = dx * s - dz * c
        if (f < 0 || f > run) continue
        const b = Math.abs(dx * c + dz * s)
        const r = side + spread * f
        if (b > r) continue
        const spot = bright
          ? (Math.min(1, f * 0.56) * square(1 - square(f / run))) / (1 + 0.012 * f * f)
          : square(1 - f / run)
        const value = gain * spot * square(1 - square(b / r))
        const k = (j * n + i) * 4
        if (value < 1) continue
        if (value > Math.max(pixels[k], pixels[k + 1], pixels[k + 2]))
          pixels[k + 3] = Math.max(1, Math.min(255, Math.round(128 + 6 * (y - centre.y + pitch * f))))
        pixels[k + channel] = Math.min(255, pixels[k + channel] + value)
      }
    }
  }
  return { start, end, car, cast, block: screen.block }
}
export const gridWidth = n
export const gridSpan = 2 * reach
