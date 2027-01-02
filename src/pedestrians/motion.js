import { clip, tau } from './pattern.js'
import { cuts } from './wardrobe.js'

const thigh = 0.435,
  shank = 0.432,
  sole = 0.074
const maxReach = thigh + shank - 0.0005
const arc = (x, y) => Math.atan2(Math.sin(x - y), Math.cos(x - y))
const limit = (value, extent) => Math.min(extent, Math.max(-extent, value))

// Stance time gets shorter at speed. Both planted and returning feet have
// the same velocity at toe-off and heel-strike, including partway uphill.
export function walkCycle({ hips, chest, head, limbs }, phase, outfit) {
  const { seed, height } = outfit
  const cut = cuts[outfit.index]
  const pace = 0.948 + (seed % 97) * 0.001
  const breathe = 1.46 + (seed % 11) * 0.044
  let weight = 0,
    run = 0,
    age = (seed % 3157) / 117
  function animate(distance, dt, slope = 0, bank = 0) {
    const speed = distance / Math.max(dt, 0.00001)
    const lerp = 1 - Math.exp(-dt * 14)
    weight += (clip(speed / 0.87) - weight) * lerp
    run += (clip((speed - 1.87) / 2.97) - run) * lerp
    const stride = pace * (0.646 + run * 0.402),
      stance = 0.5 - 0.145 * run
    age += dt
    phase = (phase + (distance * Math.PI) / (height * stride)) % tau
    const sway = Math.sin(phase) * weight,
      swing = Math.cos(phase) * weight
    const breath = Math.sin(age * breathe)
    let y =
      0.918 +
      breath * 0.0019 +
      weight * (-0.036 - 0.035 * Math.cos(phase * 2) + run * 0.027 * Math.sin(phase * 2))
    hips.position.x = -sway * 0.021 + (1 - weight) * 0.013 * Math.sin(0.79 * age)
    for (const l of limbs) {
      const u = (phase / tau + (l.s > 0 ? 0.5 : 0)) % 1
      const v = Math.max(0, (u - stance) / (1 - stance)) * Math.PI
      const rise = Math.sin(v)
      const z =
        (u <= stance ? 2 * u - stance : stance * Math.cos(v) + ((1 - stance) * Math.sin(2 * v)) / Math.PI) *
        weight *
        stride
      l.plant = z
      l.raise = rise * rise * weight
      l.level =
        sole + z * slope + 0.102 * l.s * bank + l.raise * (0.104 + 0.169 * run) * (1 + 0.29 * Math.cos(v))
      // If the forward pavement drops away, let the pelvis come down
      // enough to maintain contact before solving both knees.
      y = Math.min(y, l.level + Math.sqrt(maxReach * maxReach - z * z))
    }
    hips.position.y = y
    chest.rotation.set(
      -0.043 * weight - 0.184 * run + 0.01 * breath + 0.128 * slope * weight,
      0.125 * swing,
      -sway * 0.035 + 0.012 * breath,
    )
    head.rotation.set(
      -chest.rotation.x * 0.755 - 0.012 * breath,
      -chest.rotation.y * 0.746,
      -0.45 * chest.rotation.z,
    )
    for (const l of limbs) {
      const { s, hip, knee, foot, shoulder, elbow, plant: z, level, raise } = l
      const down = y - level
      const bend = Math.acos(limit((down * down + z * z - thigh ** 2 - shank ** 2) / (2 * thigh * shank), 1))
      const a = Math.atan2(-z, down) + Math.atan2(shank * Math.sin(bend), thigh + shank * Math.cos(bend))
      hip.rotation.set(a, 0, -hips.position.x / Math.max(0.42, down))
      knee.rotation.x = -bend
      foot.rotation.set(
        bend - a - Math.atan(slope) - raise * (0.312 + run * 0.41),
        -s * 0.045,
        Math.atan(bank) - hip.rotation.z,
      )
      const clearance = cut.bag && s > 0 ? 0.148 : cut.coat === 'puff' || cut.pack ? 0.059 : 0.012
      shoulder.rotation.set(
        (z / stride) * (0.768 + 0.947 * run) - 0.12 - run * 0.374 + 0.034 * sway,
        0.042 * s * swing,
        s * (0.098 + clearance + 0.034 * swing - 0.032 * weight),
      )
      elbow.rotation.set(
        0.237 + 0.77 * run + 0.117 * weight - 0.143 * s * swing + 0.029 * breath,
        0,
        -0.053 * s,
      )
    }
    outfit.clock = age
    outfit.run = run
  }
  animate(0, 0)
  return animate
}

export function attend(p, focus, dt, rain = false, { head, limbs } = p) {
  const { outfit, g } = p
  const t = outfit.clock,
    seed = outfit.seed
  const a = g.rotation.y
  const dx = g.position.x - focus.x,
    dz = g.position.z - focus.z
  const distance = dx * dx + dz * dz
  const near = distance < 169 && Math.abs((focus.y ?? g.position.y) - g.position.y) < 3.5
  const offset = near ? arc(Math.atan2(dx, dz), a) : 0
  const watch = near && !p.fall ? clip((2.11 - Math.abs(offset)) * 2) * clip((169 - distance) * 0.012) : 0
  const beat = t * (0.782 + (seed % 11) * 0.027)
  const glance = Math.sin(0.637 * beat) * 0.421 * clip(4 * Math.cos(beat) - 1.5)
  const desired = glance + (limit(offset, 0.901) - glance) * watch
  const lerp = 1 - Math.exp(-dt * 6.47)
  outfit.turn += (desired - outfit.turn) * lerp
  const period = 2.8 + (seed % 41) * 0.055
  const lid = t % period
  outfit.blink = clip(1 - Math.abs(lid - 0.088) / 0.086)
  head.rotation.y += outfit.turn
  head.rotation.x += 0.027 * Math.sin(t * 0.877) - watch * 0.073
  head.rotation.z += 0.034 * Math.sin(beat * 1.239) - outfit.turn * 0.076
  const pick = (seed >>> 10) % 100
  const wet = (seed >>> 20) % 10
  const carry = (p.carry =
    p.fall || outfit.run > 0.67 || cuts[outfit.index].uniform
      ? 0
      : rain && wet < 6
        ? 1
        : pick < 17
          ? 2
          : pick < 32
            ? 3
            : !rain && pick < 49
              ? 4
              : 0)
  if (carry) {
    const { shoulder, elbow } = limbs[0]
    if (carry === 1) {
      shoulder.rotation.set(0.32, 0, -0.105)
      elbow.rotation.set(1.99, 0, 0.395)
      head.rotation.x -= 0.041
    } else if (carry === 2) {
      const sway = 0.412 * shoulder.rotation.x
      shoulder.rotation.set(sway - 0.047, 0, -0.242)
      elbow.rotation.set(0.115 - 0.316 * sway, 0, 0)
    } else if (carry === 3) {
      shoulder.rotation.set(0.308, 0, -0.161)
      elbow.rotation.set(1.517, 0, 0.274)
    } else {
      const read = clip((0.538 + Math.sin(beat)) * 0.82) * (1 - watch)
      shoulder.rotation.set(0.42 * shoulder.rotation.x + 0.347 * read, 0, -0.161)
      elbow.rotation.set(0.32 + 1.767 * read, 0, 0.341 * read)
      head.rotation.x -= 0.413 * read
      head.rotation.y += 0.263 * read
    }
  }
  const f = p.fall?.bend || 0
  if (f)
    for (const l of limbs) {
      l.shoulder.rotation.z += l.s * 0.828 * f
      l.knee.rotation.x -= f * (l.s > 0 ? 0.4 : 0.12)
      l.hip.rotation.z += l.s * f * 0.19
      l.elbow.rotation.x += f * 0.42
    }
}
