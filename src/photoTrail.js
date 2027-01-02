import { Vector3 } from 'three'

// Per-site radius around an existing map stop, then an x/y/z landmark
// on the rendered building. The two positions have different purposes.
// A street name alone cannot tell whether the photographer faces the pier.
const frames = [
  [
    'beach-huts',
    'Hove beach huts',
    31,
    -3277.1,
    -2.76,
    125.66,
    'Look east along the doors on the promenade.',
  ],
  ['bandstand', 'The Bandstand', 17, -1358.87, 2.66, 434.13, 'Frame the ironwork from King’s Road.'],
  ['west-pier', 'West Pier', 60, -1161, -2.03, 801, 'From the beach, look out to the iron skeleton.'],
  ['grand', 'The Grand', 32, -836.29, 14.84, 542.78, 'Face the balconies from across King’s Road.'],
  [
    'station',
    'Brighton Station',
    26,
    -405.1,
    37.88,
    -264.59,
    'Look for the station sign at the top of Queen’s Road.',
  ],
  [
    'peters',
    'St Peter’s Church',
    36,
    37.65,
    21.73,
    -208.71,
    'Face the tower from the south end of the square.',
  ],
  ['pavilion', 'Royal Pavilion', 41, -140.87, 11.91, 432.95, 'Frame the central dome above the garden pond.'],
  ['pier', 'Palace Pier', 24, -67.75, 5.33, 788.1, 'Look up towards the clock over the entrance.'],
  ['roedean', 'Roedean School', 23, 3564.52, 54.83, 1539.44, 'Centre the clock tower in the courtyard.'],
  [
    'coffee',
    'The Undercliff Café',
    11,
    4522.43,
    -1.51,
    2207.42,
    'Find the serving hatch on the Undercliff Walk.',
  ],
  [
    'windmill',
    'Rottingdean Windmill',
    38,
    5105.39,
    49.64,
    2261.13,
    'Line up the sails above the field on Beacon Hill.',
  ],
  ['lido', 'Saltdean Lido', 42, 6581.3, 9.4, 2748, 'Face the curved glass from across the lawn.'],
]

// Camera framing is checked in world units. A portrait and a wide lens both
// have to put the same real point in frame, close to the suggested viewpoint.
export function photoSpot(spots, origin) {
  let selected = null,
    best = Infinity
  for (const goal of spots) {
    const dx = origin.x - goal.x,
      dz = origin.z - goal.z
    const d2 = dx * dx + dz * dz
    if (d2 > goal.radius * goal.radius || d2 >= best || Math.abs(goal.aim.y - origin.y) > 31) continue
    best = d2
    selected = goal
  }
  return selected
}
export function composeSubject(camera, goal) {
  const local = goal.aim.clone().applyMatrix4(camera.matrixWorldInverse)
  const projection = goal.aim.clone().project(camera)
  const outside = local.z >= -camera.near || local.z <= -camera.far
  const x = Math.abs(projection.x) / 0.788,
    y = Math.abs(projection.y) / 0.8
  if (!outside && Math.max(x, y) <= 1) return 'ready'
  if (outside || x >= y) return local.x < 0 ? 'left' : 'right'
  return local.y > 0 ? 'up' : 'down'
}

export function photoSpots(stops) {
  return frames.map(([id, label, radius, x, y, z, brief], i) => {
    const start = stops.find((s) => s[0] === id)
    return {
      id,
      label,
      number: String(i + 1).padStart(2, '0'),
      x: start[2],
      z: start[3],
      radius,
      aim: new Vector3(x, y, z),
      brief,
    }
  })
}
