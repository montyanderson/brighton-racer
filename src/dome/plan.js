// Local X runs uphill along Church Street towards New Road. Z points
// out into the street. Keep this module independent of WebGL for the
// building index, collision tests and the offline directory.
export const theatre = {
  id: 'dome',
  x: -194.4,
  z: 267.2,
  a: Math.PI + 0.405,
  ax: -222.6,
  az: 328.4,
  h: 10.02,
  w: 123,
  level: true,
  extent: 86,
  tint: 0xe3cdab,
}
const c = Math.cos(theatre.a),
  s = Math.sin(theatre.a)
export const churchPoint = (u, v) => [theatre.x + c * u - s * v, theatre.z + s * u + c * v]
export const onChurch = (x, z) => [
  (x - theatre.x) * c + (z - theatre.z) * s,
  (z - theatre.z) * c - (x - theatre.x) * s,
]
export const pair = [-1, 1]
export const drum = { x: -6.595, z: -47.17, r: 12.33, eaves: 9.72, rise: 8.97 }
export const entrance = 10.64,
  gap = 2.075,
  stalls = 0.607
export const copper = [-15.97, 2.59]
export const rail = -56.54,
  balcony = 15.262
export const porch = [-53.012, -48.56, -54.58, -46.13, 4.63]
export const columns = [-54.03, -51.575, -49.135, -46.68]
export const horseshoe = (t, r = balcony) => [drum.x + r * Math.sin(t), drum.z + r * Math.cos(t)]
export const boxes = [0.238, 2.164]
export const stageEnds = pair.map((i) => horseshoe(i * boxes[1]))
export function galleryEdge(side, n = 18) {
  return Array.from({ length: n + 1 }, (_, i) =>
    horseshoe(side * (boxes[0] + ((boxes[1] - boxes[0]) * i) / n)),
  )
}
export const octagon = [
  [19.37, -53.79],
  [1.8, -67.37],
  [-14.98, -67.67],
  [-26.39, -55.32],
  [-26.97, -37.31],
]
export const stock = [
  [-61.63, -14],
  [-61.7, 0.94],
  [-20.52, 0],
  [-20.52, -14],
  [-23.32, -14],
  [-23.32, -37.31],
  [-26.97, -37.31],
  [-26.39, -55.32],
  [-48.56, -55.57],
  [-48.56, -17.79],
  [-55.22, -17.79],
  [-55.22, -14],
]
// A rectangular bracket, in metres. These are also used by the skyline.
export const volumes = {
  exchange: [19.37, 38.29, -53.79, -0.205, 9.42],
  studio: [37.75, 58.35, -48.63, -33.47, 10.12],
  terrace: [37.75, 56.77, -54.18, -48.63, 6.67],
  lobby: [38.29, 53.075, -4.44, -0.119, 7.53],
}
const plot = new Map([
  [-222.6, 'hall'],
  [-177.9, 'museum'],
  [-265.8, 'studio'],
  [-231.7, 'lobby'],
  [-230.2, 'exchange'],
])
// Several streets share first X values. Use both surveyed coordinates.
const starts = { hall: 328.4, museum: 289.5, studio: 289.5, lobby: 255.9, exchange: 252.2 }
export function domePlot([x, z]) {
  const key = plot.get(x)
  return key && starts[key] === z ? key : undefined
}
const venue = (name, u, v, w, rot = 0) => [name, ...churchPoint(u, v), theatre.a - rot, w]
export const theatreDoors = [
  venue('The Brighton Dome', entrance, 0.15, gap * 2),
  venue('Brighton Museum & Art Gallery', -50.694, -50.366, 3.9, -Math.PI / 2),
  venue('The Corn Exchange', 46.614, 0.03, 5.21),
  venue('Brighton Dome Studio Theatre', 58.42, -35.25, 2.647, Math.PI / 2),
  venue('Brighton Dome Cafe Bar', entrance, 0.26, 0),
]
export const theatreNames = new Set(theatreDoors.map((r) => r[0]))
const view = (id, name, x, z, u, v, tilt, blurb) => [
  id,
  name,
  ...churchPoint(x, z),
  theatre.a + Math.atan2(u - x, z - v),
  blurb,
  tilt,
]
export const theatreViews = [
  view('showtime', 'Showtime', drum.x, -37.21, drum.x, rail, 0, 'Dome Concert Hall · Stage lights'),
  view('dome', 'Brighton Dome', 21.63, 9.239, 9.86, 0.016, -0.226, 'Church Street · Enter under the gold D'),
  view('corn-exchange', 'Corn Exchange', 33.08, 9.92, 24.77, 0, -0.31, 'Church Street · The great window'),
  view(
    'brighton-museum',
    'Brighton Museum',
    -57.24,
    -68.419,
    -46.74,
    -54.4,
    -0.206,
    'Pavilion Gardens · Art gallery',
  ),
  view(
    'studio-theatre',
    'Studio Theatre',
    64.25,
    -56.09,
    57.2,
    -46.09,
    -0.269,
    'New Road · Studio Theatre & café',
  ),
  view(
    'dome-gardens',
    'Dome gardens',
    12.31,
    -86.93,
    -4.55,
    -67.1,
    -0.218,
    'Pavilion Gardens · Royal Stables',
  ),
]
export const theatreTilts = new Map(theatreViews.map((t) => [t[0], t[6]]))
export const insideTheatre = (x, z) => x > -283 && x < -125 && z > 231 && z < 361
export function domePlace(x, z) {
  if (!insideTheatre(x, z)) return
  const [u, v] = onChurch(x, z)
  if (v < -68.7 || v > 3.5) return
  if (u < -23.42 && u > -63 && v > -56.78) return 'Brighton Museum & Art Gallery'
  if (u > 38.6 && u < 61 && v > -55.79 && v < -33.43) return 'Brighton Dome Studio Theatre'
  if ((u > 18.4 && u < 38.6 && v > -54.9) || (u >= 38.6 && u < 53.22 && v >= -5.12)) return 'Corn Exchange'
  if (u > -19.61 && u < 14.76 && v < -29.48) return 'Dome Concert Hall'
  if (u > -20 && u < 16.99 && v < -13.33) return 'Brighton Dome · Foyer'
  if (Math.abs(u - entrance) < 3.82) return 'Brighton Dome'
}
export function domeFloor(x, z, relief) {
  if (!insideTheatre(x, z)) return
  const [u, v] = onChurch(x, z)
  if (v > 1 || v < rail - 0.5 || u < -22.56 || u > 14.36) return
  if (v > -13.9 && Math.abs(u - entrance) > gap + 0.105) return
  if (v < -29.074 && v > -32.31 && Math.abs(u - drum.x) > 3.632 && u > 0) return
  const base = relief(theatre.x, theatre.z)
  return base + stalls - Math.max(0, Math.min(1, (v + 2.62) / 3.62)) * 0.266
}
export function domeCeiling(x, z, y, relief, approach = false) {
  if (!insideTheatre(x, z) || y > 12.16) return
  const [u, v] = onChurch(x, z)
  let h
  if (u >= porch[0] && u <= porch[1] && v > porch[2] && v < porch[3]) h = 3.928
  else if (u > -22.58 && u < 14.399 && v > rail - 0.8 && v < 0.232) {
    if (v > -13.9 && Math.abs(u - entrance) > gap + 0.33) return
    h = v > -13.94 ? 4.95 : v > -31.63 ? 7.78 : 8.32
  } else if (approach && y < 6.1 && Math.abs(u - entrance) < gap + 2 && v >= 0.232 && v < 6.6)
    h = 4.95 + (v - 0.232) ** 2 * 0.106
  else return
  const ceiling = relief(theatre.x, theatre.z) + h
  return y > ceiling ? undefined : ceiling
}
export function domeLimit(x, z, y, eye, relief) {
  if (x < -300 || x > -111 || z < 212 || z > 381) return
  const here = domeCeiling(x, z, y, relief, true),
    there = domeCeiling(eye.x, eye.z, y, relief, true)
  return here == null ? there : there == null ? here : Math.min(here, there)
}
