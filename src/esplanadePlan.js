// East from the aquarium. Points and the cable centreline follow the
// OpenStreetMap footprints, in metres in the same grid as the roads.
import { courtFloor, atTickets } from './aquariumPlan.js'
export const aquariumGate = [
  'aquarium',
  'SEA LIFE Brighton',
  -44.61,
  732.83,
  1.654,
  'Victorian Arcade · Ocean tunnel',
]
export const aquariumDoor = [-36.16, 733.54, 1.639, 5.23, aquariumGate[1], 'aquarium', 'Marine Parade', '']
export function atAquarium(p) {
  return (Math.abs(p.z - 733.4) < 3.41 && p.x > -46 && p.x < -33) || atTickets(p.x, p.z)
}
export const zipGate = ['zip', 'Brighton Zip', 73.9, 782.37, 2.73, 'Race a second rider above Madeira Drive']
export const approach = { x: 85, z: 804.5 }
export const landing = { x: 367.7, z: 870.2 }
export const bearing = Math.atan2(landing.z - approach.z, landing.x - approach.x)
export const span = Math.hypot(landing.x - approach.x, landing.z - approach.z)
export const deck = { x: 79.53, z: 788.51, a: 0.143 }
export const deckY = -2.37
export const cableY = (t) => 26.47 - 24.18 * t - 23.4 * t * (1 - t)
export function cable(t, side) {
  return [
    approach.x + (landing.x - approach.x) * t - Math.sin(bearing) * side,
    approach.z + (landing.z - approach.z) * t + Math.cos(bearing) * side,
  ]
}
export function onParade(x, z) {
  return x > -64 && x < 195 && z >= 720 + Math.max(0, x + 42) * 0.142 && z <= 771 + 0.139 * x
}

export function point(site, u, d) {
  return [
    site.x + u * Math.cos(site.a) - d * Math.sin(site.a),
    site.z + u * Math.sin(site.a) + d * Math.cos(site.a),
  ]
}
export function local(site, x, z) {
  const c = Math.cos(site.a),
    s = Math.sin(site.a)
  return [(x - site.x) * c + (z - site.z) * s, (z - site.z) * c - (x - site.x) * s]
}
export function zipAt({ x, z }) {
  if (x < 62 || x > 95 || z < 775 || z > 811) return
  const [u, d] = local(deck, x, z)
  if ((Math.abs(u) < 12.8 && d >= -7.3 && d < 4.3) || (Math.abs(u - 7.3) < 3.9 && d > 10 && d < 18.5))
    return zipGate
}
export function esplanadeHeight(x, z) {
  if (x < 0) return courtFloor(x, z)
  if (x > 122 && x < 157 && z > 795 && z < 816) {
    const [u, d] = local(shoreSites[3], x, z)
    if (u > 7 && u < 39.45 && d > 1.3 && d < 11.77) return -3.045
  }
  if (x < 62 || x > 94 || z < 785 || z > 811) return
  const [u, d] = local(deck, x, z)
  if (Math.abs(u) <= 13.12 && d >= -0.25 && d <= 19.74) return deckY + 0.01
}
export const zipSites = [
  { id: 'zipDeck', ...deck, w: 27 },
  { id: 'tower', ...approach, a: bearing, w: 22, level: true },
  { id: 'cables', x: (landing.x + approach.x) / 2, z: (landing.z + approach.z) / 2, a: bearing, w: span },
  { id: 'ship', ...landing, a: bearing, w: 21 },
]
export const shoreSites = [
  { id: 'seaLife', x: -34.85, z: 733.62, a: 0.068, w: 43 },
  { id: 'terraces', x: 55.9, z: 754.8, a: 0.1296, w: 208 },
  { id: 'volksClub', x: 179.8, z: 763.8, a: 0.3175, w: 142 },
  { id: 'pirates', x: 116.8, z: 795.2, a: 0.126, w: 58 },
  { id: 'anchor', x: 345.9, z: 841.5, a: 0.312, w: 45 },
]
const custom = new Set([
  '24.3,750.4',
  '122.6,797.9',
  '368.3,874.3',
  '254.3,787.9',
  '92.5,790.4',
  '346.9,843.8',
  '351.8,806.9',
])
export const replacesFootprint = ([x, z]) =>
  x > -60 && x < 400 && z > 714 && z < 888 && custom.has(x + ',' + z)
const facias = new Set([
  'Brighton Zip Line',
  'Cecconi',
  'Daltons',
  'Pirate Golf',
  'The Gym Group',
  'Terraces',
  'Brighton Aquarium',
  'Sea Life Centre',
  'Seaside Fish & Chips',
  'OFF THE HOOK - Fish and Chips',
  'Volks',
])
export const replacesShop = ([x, z, , , name]) => x > -45 && x < 290 && z > 709 && z < 824 && facias.has(name)

// A low point close to the brake gives the cable an almost level runout.
// Match both riders to that same tangent even at a low display frame rate.
export function trolley() {
  return { distance: 0, speed: 0, time: 0, trim: 0, lean: 0, finish: 0, stopped: false }
}
export const finish = span - 17
export function roll(t, dt, down, steer, brake = false) {
  if (t.stopped) return
  const steps = Math.max(1, Math.ceil(dt * 120))
  const h = dt / steps
  for (let i = 0; i < steps; i++) {
    const d = t.distance
    t.trim += (down - t.trim) * (1 - Math.exp(-h * 4))
    t.lean += (steer - t.lean) * (1 - Math.exp(-h * 5))
    const slope = (47.58 - (46.8 * d) / span) / span
    const drag = 0.00265 - t.trim * 0.00175 + Math.abs(t.lean) * 0.00035
    const acceleration =
      (9.81 * slope) / Math.hypot(1, slope) - 0.054 - drag * t.speed ** 2 - (brake ? 1.35 : 0)
    // Braking magnets take over on the last 17 m, after the timing beam.
    const change = t.finish ? (-t.speed * t.speed) / (2 * Math.max(0.09, span - 0.72 - d)) : acceleration
    t.speed = Math.max(t.finish ? 0.42 : 1.85, t.speed + h * change)
    t.distance += t.speed * h
    if (!t.finish && t.distance >= finish) t.finish = t.time + (finish - d) / t.speed
    t.time += h
    if (t.distance >= span - 0.78) {
      t.distance = span - 0.78
      t.stopped = true
      t.speed = 0
      break
    }
  }
}
