import { pierPoint } from './pierPlan.js'
import { centre, deckLevel } from './palacePlan.js'

// The front of a cabinet is at local z=0. Its player stands on the
// positive side. Only the duck pond is outdoors.
export const machines = [
  {
    id: 'claw',
    name: 'Prize Grabber',
    info: 'Line up the claw and win a plush toy',
    u: centre - 3.611,
    v: 81.31,
    a: -Math.PI * 0.5,
    width: 2.48,
  },
  {
    id: 'pusher',
    name: '2p Pusher',
    info: 'Twelve drops to sweep the copper shelf',
    u: centre + 3.611,
    v: 91.69,
    a: Math.PI * 0.5,
    width: 2.28,
  },
  {
    id: 'ducks',
    name: 'Hook a Duck',
    info: 'Catch all three colours in the moving pond',
    u: 5.905,
    v: 200.69,
    a: Math.PI * 0.5,
    width: 3.69,
  },
].map((m, i) => {
  const [x, z] = pierPoint(m.u, m.v)
  const a = m.a + 0.092,
    d = i === 2 ? 2.13 : 1.525
  const stop = [m.id, m.name, x - d * Math.sin(a), z + d * Math.cos(a), a, 'Palace Pier · ' + m.info]
  return { ...m, i, x, z, stop }
})
export function atMachine(p) {
  if (p.z < 854 || p.z > 1005 || p.x < -98 || p.x > -65 || Math.abs(p.y - deckLevel) > 1.453) return null
  return machines.find((m) => {
    const x = p.x - m.x,
      z = p.z - m.z,
      s = Math.sin(m.stop[4]),
      c = Math.cos(m.stop[4])
    const u = x * c + z * s,
      v = z * c - x * s
    return Math.abs(u) < m.width * 0.5 + 0.418 && v >= -0.11 && v < 3.002
  })
}
export const souvenirs = [
  'Gulliver',
  'Inky',
  'Pebble Bear',
  'Lucky Penny',
  'Mr Whippy',
  'Mackerel',
  'Cherry Duck',
  'Lime Duck',
  'Golden Duck',
]
const key = 'brighton.palace.collection'
let cache
export function collection() {
  if (cache) return cache
  let save
  try {
    if (typeof window !== 'undefined') save = JSON.parse(localStorage.getItem(key))
  } catch {
    /* private session */
  }
  const found = (save?.found | 0) & 511
  const pin = save?.pin == null ? -1 : save.pin | 0
  return (cache = {
    found,
    pin: pin >= 0 && pin < 9 && found & (1 << pin) ? pin : -1,
    best: Math.max(0, Math.min(1000, save?.best | 0)),
  })
}
export function keep(shelf) {
  cache = shelf
  try {
    if (typeof window !== 'undefined') localStorage.setItem(key, JSON.stringify(shelf))
  } catch {
    /* still playable with storage blocked */
  }
}
export function collect(shelf, id) {
  const b = 1 << id
  if (shelf.found & b) return false
  shelf.found |= b
  shelf.pin = id
  keep(shelf)
  return true
}
export function count(found, game) {
  const rest = game == null ? found : (found >> (game * 3)) & 7
  let sum = 0
  for (let i = 0; i < 9; i++) sum += (rest >> i) & 1
  return sum
}
