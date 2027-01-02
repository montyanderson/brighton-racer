import { seaplaneKind, collection } from '../worker/vehicles.mjs'
import * as T from 'three'
import { mobile, safe } from './device.js'

// One small single-channel field for everyone. Paint short-lived bands of
// bubbles behind moving hulls in world space, so the old wake continues
// spreading even when the helm turns, the boat stops or the camera pans.
// Sampling in the sea material keeps this attached to the moving waves.
export function wash() {
  const n = safe ? 160 : mobile ? 224 : 384
  const pixels = new Uint8Array(n * n)
  const map = new T.DataTexture(pixels, n, n, T.RedFormat)
  map.minFilter = map.magFilter = T.LinearFilter
  map.needsUpdate = true
  const frame = new T.Vector3()
  const radius = mobile ? 97 : 131
  const step = (0.5 * n) / radius
  const tracks = new Map(),
    life = 2.355
  let next = 0
  function dab(x, z, r, strength) {
    const cx = (x - frame.x) * step + n * 0.5,
      cz = (z - frame.y) * step + n * 0.5
    r = Math.max(1.5, r * step)
    const left = Math.max(0, Math.ceil(cx - r)),
      right = Math.min(n - 1, Math.floor(cx + r))
    const top = Math.max(0, Math.ceil(cz - r)),
      bottom = Math.min(n - 1, Math.floor(cz + r))
    const k = 1 / (r * r)
    for (let j = top; j <= bottom; j++) {
      const f = 1 - (j - cz) * (j - cz) * k
      for (let i = left; i <= right; i++) {
        const v = (f - (i - cx) * (i - cx) * k) * strength
        const id = j * n + i
        if (v > pixels[id]) pixels[id] = v
      }
    }
  }
  function follow(p, t, a, main = false) {
    let q = tracks.get(p)
    if (!q) {
      if (tracks.size >= (mobile ? 6 : 14)) return
      tracks.set(p, (q = []))
    }
    const prev = q.at(-1)
    let v = 0
    if (prev) {
      const d = Math.hypot(p.x - prev.x, p.z - prev.z)
      const elapsed = t - prev.t
      if (elapsed <= 0) return
      if (d > Math.max(7, elapsed * 78) || elapsed > 0.325) q.length = 0
      else v = Math.min(54, d / elapsed)
    }
    if (v < 0.5 && prev?.v === 0) q.pop()
    q.push({ x: p.x, z: p.z, t, dx: Math.cos(a), dz: Math.sin(a), v, main })
  }
  function update(p, t, state) {
    if (t < next && t > next - 0.26) return
    next = t + 1 / (mobile ? 17 : 28)
    if (p.afloat && !p.walk) follow(p, t, p.angle, true)
    if (state.trial?.course.boat) for (const b of state.trial.cars || []) follow(b, t, b.angle)
    for (const b of state.peers.values()) {
      if (
        (b.kind === 41 ||
          b.kind === 42 ||
          (b.kind === collection.skipper.slot && b.y < -9.25) ||
          (b.kind === seaplaneKind && b.y < -8.57)) &&
        Math.hypot(b.x - p.x, b.z - p.z) < radius + 12
      )
        follow(b, t, b.a)
    }
    frame.z = 0
    if (!tracks.size) return
    pixels.fill(0)
    frame.x = Math.floor(p.x * step) / step
    frame.y = Math.floor(p.z * step) / step
    for (const [b, q] of tracks) {
      while (q.length && q[0].t < t - life) q.shift()
      if (!q.length) {
        tracks.delete(b)
        continue
      }
      for (let j = 1; j < q.length; j++) {
        const begin = q[j - 1],
          end = q[j]
        if (end.v < 2.2) continue
        const age = t - end.t
        const width = 1.16 + end.v * 0.265 * age
        const spread = 0.785 + age * 1.51
        const fade = Math.min(1, end.v * 0.081) * (1 - age / life) ** 1.32
        const power = fade * (end.main ? Math.min(1, age * 6.7) : 1) * 247
        if (power < 3) continue
        frame.z = 0.5 / radius
        const count = Math.max(1, Math.ceil((end.v * (end.t - begin.t)) / spread))
        for (let i = 1; i <= count; i++) {
          const u = i / count
          const x = begin.x + (end.x - begin.x) * u,
            z = begin.z + (end.z - begin.z) * u
          dab(x + end.dx * width, z + end.dz * width, spread, power)
          dab(x - end.dx * width, z - end.dz * width, spread, power)
          dab(x, z, spread * 2.36, power * 0.521)
        }
      }
    }
    if (frame.z) map.needsUpdate = true
  }
  return { map, frame, update }
}
