// Project each station from its OSM appliance-room wall. The open door,
// start of the route and the collision gap all share one centreline.
// In these local axes positive z leads out into the road.
export function driveBay([id, ax, az, h, w, tint, edge, A, B, at, width, depth, lintel, apron]) {
  const a = Math.atan2(B[1] - A[1], B[0] - A[0])
  const c = Math.cos(a),
    s = Math.sin(a)
  const x = A[0] + c * at,
    z = A[1] + s * at
  const toWorld = (u, v) => [x + c * u - s * v, z + s * u + c * v]
  const rect = (u, v, U, V) => [toWorld(u, v), toWorld(U, v), toWorld(U, V), toWorld(u, V)]
  const front = rect(...apron)
  const room = rect(-width / 2, -depth, width / 2, 0)
  const bay = { edge, at, width, depth, lintel, room, front, rect, toWorld, apron, c, s }
  return { id, ax, az, x, z, a, h, w, tint, bay }
}

export const [preston, hove, roedean] = [
  [
    'firePreston',
    -217.3,
    -853.9,
    12.34,
    49,
    0x987158,
    1,
    [-218, -851],
    [-211.3, -829.6],
    15.47,
    3.76,
    8.98,
    4.22,
    [-2.25, 0, 2.25, 3.31],
  ],
  [
    'fireHove',
    -3917.6,
    -1438.7,
    5.68,
    58,
    0x674f41,
    0,
    [-3917.6, -1438.7],
    [-3917.1, -1447.4],
    6.48,
    3.65,
    14.3,
    4.31,
    [-8.11, 0, 12.13, 25.94],
  ],
  [
    'fireRoedean',
    2245.3,
    1084.1,
    3.33,
    44,
    0x905d49,
    9,
    [2266, 1067],
    [2251.9, 1062.6],
    7.385,
    3.99,
    12.88,
    4.87,
    [-7.21, 0, 7.23, 12.43],
  ],
].map(driveBay)

export const halls = [preston, hove, roedean]
export const visits = [
  ['preston-fire', 'Preston Circus Fire Station', -225, -807, 0.833, 'Preston Circus · Appliance hall'],
  ['hove-fire', 'Hove Fire Station', -3899.4, -1435.6, -0.964, 'English Close · Appliance hall'],
  ['roedean-fire', 'Roedean Fire Station', 2271.3, 1045, -2.621, 'Roedean Road · Appliance hall'],
]
export function inHall(x, z) {
  if (z > -792 && z < 1033) return false
  const site = z < -1350 ? hove : z < 0 ? preston : roedean
  const dx = x - site.x,
    dz = z - site.z
  if (Math.abs(dx) > 32 || Math.abs(dz) > 32) return false
  const { width, depth, c, s, apron } = site.bay
  const u = dx * c + dz * s,
    v = dz * c - dx * s
  return v < 0 ? v >= -depth && Math.abs(u) <= width / 2 : v <= apron[3] && u >= apron[0] && u <= apron[2]
}
