import { models, bounds } from '../worker/vehicles.mjs'
// Gear spacing in m/s, exhaust pitch, loose-ground penalty and throttle taper.
// The speed taper only reduces engine torque. Gravity and collisions still
// affect a vehicle beyond that speed.
const profiles = new Map()
function tune(names, pitch, spacing = 10, loose = 1, fade = Infinity, electric = false) {
  for (const id of names.split(' ')) profiles.set(models[id], { pitch, spacing, loose, fade, electric })
}
tune('unit', 0.93, 9.03)
tune('response', 0.828, 10.93, 0.64)
tune('pursuit', 1.12, 13.814)
tune('medic', 0.755, 8.715, 1, 46.6)
tune('regent', 0.836, 12.02)
tune('forge', 0.694, 13.105)
tune('manta', 1.241, 13.345)
tune('sakura', 1.329, 8.609)
tune('float', 0.65, 18, 1, 15, true)
tune('electric bubble', 1, 45, 1, Infinity, true)
tune('piccolo', 1.6, 8)
tune('dart', 1.43, 12)
tune('kest', 1.25, 9, 0.29)
tune('rocker', 0.754, 12)
tune('rocket', 1.53, 34, 1, 31)
tune('shingle', 1.35, 8, 0.28, 35)
tune('breaker', 0.642, 12, 0.151, 49)
tune('badger buggy trail rover', 0.904, 10.5, 0.434)
tune('windsor suv truck', 0.896, 9.5, 0.72)
tune('voyager bus tender', 0.677, 7.36, 1, 30)
tune('hauler van camper minibus', 0.811, 8.936)
tune('pilot kingfisher sovereign muscle hammer', 0.812, 13)
tune('pebble hollingbury', 1.13, 8.264)
tune('osprey meteor nightjar horizon', 1.094, 13.7)
tune('skiff wasp', 1.16, 9.713)
tune('comet vector single', 1.249, 12.7)
tune('tempest', 1.313, 14.7)
tune('pulse', 0.923, 46, 1, Infinity, true)
tune('riviera', 1.159, 12.22)
tune('tempestgt', 1.367, 12.391)
tune('suzume', 1.281, 10.616)
tune('cinder', 1.33, 9.07)
tune('forest', 1.219, 9.46, 0.292)
tune('albion', 1.245, 11.641)
tune('cavalier', 0.554, 5.714, 1, 15)
tune('brook', 0.656, 10.232)
tune('anvil', 0.736, 10.86)
tune('skylark belmont', 0.831, 12.611)
tune('cherry', 1.346, 8.231)
tune('mullet', 0.727, 11.44)
tune('kite', 1.061, 10.469)
tune('swift', 1.122, 32, 1, 34, true)
tune('rank', 0.996, 9.613)
tune('brunswick', 0.929, 12.334)
tune('roam', 1.031, 8.76, 0.294)
tune('ridge', 0.753, 11.796, 0.511)
tune('spice parcel', 0.85, 8.92)
tune('broom', 1.217, 16, 0.823, 16, true)
tune('hopper', 0.566, 28, 1, 28, true)
tune('sandcat', 1.316, 10.61, 0.163)
tune('juggernaut', 0.617, 13.217)
tune('fuse', 1.044, 17.38)
tune('adur', 1.271, 13.688)
tune('duke', 1.047, 10.336, 1, 52)
tune('monarch', 0.795, 11.36, 1.06, 55.3)
tune('selsey', 1.12, 9.83, 0.994, 42.8)
tune('fulmar', 1.5, 76, 0.996, Infinity, true)
tune('coombe', 1.214, 9.778, 0.411, 65.4)
tune('howler', 0.762, 13.153)
tune('stanmer', 0.826, 7.835, 0.18, 42.4)
tune('porter', 0.891, 7.57, 1.03, 30.5)
tune('dodger', 1.31, 27, 0.876, 21.7, true)
tune('southdown', 0.628, 7.345, 1.167, 29.3)
tune('pelican', 1.404, 21.2, 1.23, 11.74, true)
tune('longshore', 0.571, 5.92, 0.314, 16.7)
tune('skipper', 0.951, 11.021, 0.557, 54.2)
tune('meridian', 1.295, 14.56)
tune('razorbill', 1.382, 13.69)
tune('flux', 1.074, 42, 1, Infinity, true)
tune('arrow', 1.268, 10.094)
tune('marlin', 1.184, 11.266)
tune('dixon', 0.932, 10.827)
tune('ambassador', 0.773, 12.699)
tune('wellington', 0.644, 8.41, 1, 32)
tune('martlet', 1.241, 9.819)
tune('crane', 0.938, 11.361)
tune('hound', 0.817, 12.079)
tune('giro', 1.136, 36, 1, 39.72, true)
tune('whippet', 1.299, 9.814, 0.253)
tune('shepherd', 0.747, 9.273, 0.384)
tune('lookout', 1.339, 7.602, 0.168, 32)
tune('pantech', 0.712, 7.384, 0.981, 37)
tune('solent', 1.285, 10.776)
tune('fenn', 1.326, 8.824, 1, 54)
tune('sable', 0.991, 13.942)
tune('lark', 1.395, 9.211, 0.215, 59.2)
tune('morrow', 1.309, 13.65)
tune('ray', 1.089, 74, 1, Infinity, true)
tune('krait', 1.583, 15.368)
tune('caldera', 0.877, 12.193)
const stock = { pitch: 1, spacing: 10, loose: 1, fade: Infinity, electric: false }
// Dry braking force is limited by both the tyres and the brake hardware.
// Power and aero are separate. A torquey van can leave the line well but
// needs far more power to push its frontal area through the air at speed.
const track = new Set(
  'lark morrow ray krait adur fulmar coombe track whippet meridian razorbill arrow single comet vector meteor horizon skiff tempestgt albion forest nightjar sakura rally'.split(
    ' ',
  ),
)
const classic = new Set(
  'solent fenn sable monarch duke howler southdown marlin dixon ambassador wellington retro heron fin coach pearl trident halcyon crown pilot sovereign kingfisher pebble cavalier brook anvil skylark cherry belmont mullet kite split woodie'.split(
    ' ',
  ),
)
const clamp = (n, lo, hi) => Math.max(lo, Math.min(n, hi))
for (const [name, spec] of Object.entries(models)) {
  if (!spec.power) continue
  const tune = profiles.get(spec) ?? { ...stock }
  const { mass, h, w } = bounds(spec)
  const sport = track.has(name),
    vintage = classic.has(name)
  const grip = clamp(spec.grip, 0.74, 1.29)
  const heavy = Math.max(0, mass - 1)
  const service = spec.bus ? 0.8 : vintage ? 0.886 : sport ? 1.124 : spec.bike ? 0.935 : 1
  tune.brakes = clamp((15.6 * service * (0.44 + 0.56 * grip)) / (1 + 0.094 * heavy), 9.25, 20.4)
  tune.drag =
    0.00375 *
    clamp(
      (spec.bike ? 1.117 : 1 + (h - 1.442) * 0.243 + (w - 1) * 0.327) *
        (tune.electric ? 0.946 : vintage ? 1.069 : sport ? 0.921 : 1),
      0.77,
      1.49,
    )
  tune.launch = clamp(
    ((tune.electric ? 1.08 : spec.bike ? 0.964 : sport ? 0.926 : vintage ? 0.676 : 0.813) *
      (0.624 + 0.376 * grip)) /
      (1 + 0.056 * heavy),
    0.53,
    1.11,
  )
  // The starter sets the approach speed for the station roof, stunt
  // ramps and timing gates. Preserve its original dry launch and drag.
  if (name === 'gt') {
    tune.drag = 0.00375
    tune.launch = 1
  }
  profiles.set(spec, tune)
}
export function driveProfile(spec) {
  return profiles.get(spec) || stock
}
