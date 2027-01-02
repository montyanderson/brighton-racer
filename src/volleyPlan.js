import { edgeAngle, edgePoint, sandLevel, sandCentre } from './piazzaPlan.js'
import { point, local } from './esplanadePlan.js'

// The Brighton site follows OSM ways 794493585–90. The Hove sports
// ground is fitted to the former green west of the promenade pavilion.
// Along u is the line of play. Across v is the direction of the net.
function site(id, name, x, z, a, y, l, w, rows, hove, lines = hove ? [0] : [-12.17, 12.17]) {
  const field = {
    id: 'beachSports',
    code: id,
    name,
    x,
    z,
    a,
    y,
    l,
    w: Math.max(l, w) * 2,
    half: w,
    courts: [],
    hove,
  }
  for (const u of lines)
    for (const v of rows) {
      const [x, z] = point(field, u, v)
      field.courts.push({ x, z, a, y, u, v, hove, name, number: field.courts.length + 1 })
    }
  return field
}
export const yellowave = site(
  'volley',
  'Yellowave Brighton',
  899.22,
  1040.36,
  0.337,
  -2.597,
  24.43,
  18.02,
  [-12.32, 0, 12.32],
  false,
)
export const hoveBeach = site(
  'hove-volley',
  'Yellowave Hove',
  -3568.88,
  52.31,
  0.097 - Math.PI / 2,
  -3.057,
  19.71,
  19.63,
  [-12.3, 0, 12.3],
  true,
)
// The free sand courts at the foot of the Pump Room stairs, way 96648767.
const westSand = site(
  'pier-volley',
  'West Pier volleyball',
  ...edgePoint(sandCentre, 17.14),
  edgeAngle - Math.PI / 2,
  sandLevel,
  9.52,
  20.34,
  [-12.6, 0, 12.6],
  false,
  [0],
)
westSand.steps = []
westSand.public = true
export const clubs = [yellowave, hoveBeach, westSand]
export const clubhouse = { id: 'yellowCafe', x: 936.04, z: 1047.37, a: 0.897, y: -2.582, w: 32 }
export const beachHouse = { id: 'beachHouse', x: 926.04, z: 1061.2, a: -0.194, y: -2.63, w: 24 }
export const hoveCafe = { id: 'yellowHove', x: -3540.3, z: 82.78, a: 0.113, y: -3.119, w: 26 }
export const clubSites = [...clubs, clubhouse, beachHouse, hoveCafe]
export const matches = clubs.map((s, i) => [
  s.code,
  s.name,
  ...point(s.courts[1], -8.76, 0),
  s.a + Math.PI / 2,
  s.public
    ? 'Free sand courts · Beach doubles'
    : (i ? 'Hove Beach Park · Championship' : 'Madeira Drive · Club') + ' doubles',
])
export const beachVisits = [
  [
    'yellowave',
    'Yellowave Beach Café',
    ...point(clubhouse, -6.481, 9.427),
    clubhouse.a + 0.873,
    'Madeira Drive · Courts and club deck',
  ],
  ['yellowave-hove', 'Yellowave Hove Café', -3538.8, 93.48, -0.153, 'Hove Beach Park · On the promenade'],
]
const replacements = new Set(['940.4,1060.6', '933.2,1056.5', '-3550.2,77.7'])
export const volleyBuilding = ([x, z]) =>
  ((z > 1033 && z < 1069 && x > 910 && x < 955) || (x < -3522 && x > -3560 && z > 70 && z < 90)) &&
  replacements.has(x + ',' + z)
export const volleyShop = (name) => name === 'Yellowave Beach Cafe' || name === 'Yellowave Hove'

export function volleyAt({ x, z }) {
  const west = x > -875 && x < -818 && z > 583 && z < 628
  if (
    !west &&
    !((x > 864 && x < 950 && z > 1009 && z < 1071) || (x > -3596 && x < -3540 && z > 27 && z < 79))
  )
    return
  const f = west ? westSand : x < 0 ? hoveBeach : yellowave
  const [u, v] = local(f, x, z)
  if (Math.abs(u) > f.l - 0.24 || Math.abs(v) > f.half - 0.27) return
  let best = Infinity,
    court
  for (const q of f.courts) {
    const d = (q.u - u) ** 2 + (q.v - v) ** 2
    if (d < best) {
      best = d
      court = q
    }
  }
  return court
}

// Shared by the renderer and contact solver. Each stair runs along u
// or v, measured outwards from the deck edge to the surveyed shingle.
const stairs = (site, along, u, v, w, n, rise, sign = 1) => ({
  site,
  along,
  u,
  v,
  w,
  n,
  rise,
  sign,
  step: 0.337,
})
yellowave.steps = [
  stairs(yellowave, false, 0, -yellowave.half, 4.05, 1, 0.139, -1),
  stairs(yellowave, true, yellowave.l, 6.01, 3.405, 3, 0.16),
  stairs(yellowave, true, yellowave.l, -5.35, 3.402, 3, 0.159),
]
hoveBeach.steps = [
  stairs(hoveBeach, false, -9.88, hoveBeach.half, 4.073, 3, 0.153),
  stairs(hoveBeach, false, 10.61, hoveBeach.half, 3.747, 4, 0.151),
]
clubhouse.steps = [
  stairs(clubhouse, false, -3.88, 10.33, 3.726, 3, 0.177),
  stairs(clubhouse, false, 1.942, 10.33, 3.81, 3, 0.176),
  stairs(clubhouse, false, -11.981, -2.48, 2.199, 2, 0.148, -1),
  stairs(clubhouse, false, 13.613, -2.48, 2.227, 3, 0.149, -1),
]
beachHouse.steps = [stairs(beachHouse, false, 0, -2.06, 3.274, 3, 0.154, -1)]
hoveCafe.steps = [
  stairs(hoveCafe, false, 0, 4.11, 2.53, 2, 0.163),
  stairs(hoveCafe, false, 0, -4.11, 2.59, 1, 0.137, -1),
]
function stairsFloor(site, x, z) {
  const [u, v] = local(site, x, z)
  for (const s of site.steps) {
    const du = u - s.u,
      dv = v - s.v
    const d = (s.along ? du : dv) * s.sign
    if (d > 0 && d <= s.step * s.n && Math.abs(s.along ? dv : du) <= s.w / 2)
      return site.y - s.rise * Math.ceil(d / s.step)
  }
}

function platform(site, x, z, w, d) {
  const [u, v] = local(site, x, z)
  return Math.abs(u) <= w && Math.abs(v) <= d
}
export function sportsFloor(x, z) {
  if (x > -875 && x < -818 && z > 583 && z < 628 && platform(westSand, x, z, westSand.l, westSand.half))
    return sandLevel
  if (x > 865 && x < 953 && z > 1008 && z < 1071) {
    if (platform(yellowave, x, z, yellowave.l, yellowave.half)) return yellowave.y

    if (platform(beachHouse, x, z, 9.52, 2.07)) return beachHouse.y
    if (x > 919 && x < 950 && z > 1031 && z < 1063) {
      const [u, v] = local(clubhouse, x, z)
      const f = (v + 2.48) / 7.34
      if (f >= 0 && f <= 1 && u >= -14.72 + 4.62 * f && u <= 16.36 - 3.34 * f) return clubhouse.y
      if (u >= -8.215 && u < 6.427 && v > 4.86 && v < 10.33) return clubhouse.y
    }
    return stairsFloor(yellowave, x, z) ?? stairsFloor(clubhouse, x, z) ?? stairsFloor(beachHouse, x, z)
  } else if (x < -3522 && x > -3595 && z > 23 && z < 96) {
    if (platform(hoveBeach, x, z, hoveBeach.l, hoveBeach.half)) return hoveBeach.y
    if (platform(hoveCafe, x, z, 10.58, 4.11)) return hoveCafe.y
    return stairsFloor(hoveBeach, x, z) ?? stairsFloor(hoveCafe, x, z)
  }
}
export function boundaries(field) {
  if (field.public) return []
  const { l, half: w, hove } = field
  // Walk or drive through the two access points. Ball-stop fencing runs
  // behind the base lines and the retaining wall is lower on the long side.
  const lines = []
  const fence = (x, z, X, Z, h = 3.9) => lines.push({ x, z, X, Z, h })
  if (hove) {
    fence(-l, -w, l, -w, 3.1)
    fence(-l, -w, -l, w)
    fence(l, -w, l, w)
    fence(-l, w, -12.03, w, 2.05)
    fence(-7.73, w, 8.67, w, 2.05)
    fence(12.54, w, l, w, 2.05)
  } else {
    fence(-l, -w, -l, w)
    fence(-l, -w, -2.06, -w, 2.38)
    fence(2.06, -w, l, -w, 2.38)
    fence(-l, w, l, w, 2.43)
    fence(l, -w, l, -7.12)
    fence(l, -3.58, l, 4.25)
    fence(l, 7.77, l, w)
  }
  return lines
}
