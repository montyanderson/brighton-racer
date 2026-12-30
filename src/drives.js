import { models } from '../worker/vehicles.mjs'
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
const stock = { pitch: 1, spacing: 10, loose: 1, fade: Infinity, electric: false }
export function driveProfile(spec) {
  return profiles.get(spec) || stock
}
