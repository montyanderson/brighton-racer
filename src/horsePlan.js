// Original events on the surveyed running line. Brighton has a flat
// course. The removable brush hurdles belong to just one arcade event.
import { runIn, railLine, begin } from './turfPlan.js'
export const racers = [
  'Amber Tide',
  'Chapel Red',
  'Sea Mist',
  'Little Blue',
  'Midnight Bell',
  'Rose Walk',
  'Kingfisher',
  'Night Ferry',
]
export const silks = ['#ffc32e', '#e64250', '#19947a', '#326acc', '#854fbf', '#e9e0cb', '#399bd9', '#2c3f66']
export const riders = 8,
  boxWidth = 1.627
export const margin = (s) =>
  railLine[Math.max(0, Math.min(railLine.length - 1, Math.round((s - begin) / 4)))].w
export const hack = runIn(-104, 3)
const card = [
  ['ride', 'Ride out', 'Take your horse anywhere in Brighton', 0],
  ['golden-furlong', 'Golden Furlong', 'Five furlongs · Flat sprint', 1006],
  ['brighton-mile', 'Brighton Mile', 'One mile · Break from the pack', 1609],
  ['race-hill-cup', 'Race Hill Cup', 'Twelve furlongs · Endurance', 2412],
  ['brush-run', 'Downs Hurdles', 'Jump six brush fences', 1207, [-1051, -859, -647, -423, -241, -104]],
]
export const meetings = card.map(([id, name, info, length, hurdles = []]) => ({
  id,
  name,
  info,
  length,
  hurdles,
  start: length ? runIn(-length) : hack,
  points: length
    ? [
        runIn(-length),
        ...railLine.filter((p) => p.distance > -length && p.distance <= 0).map((p) => [p.x, p.z]),
      ]
    : [hack.slice(0, 2)],
}))
export const stable = [meetings[0].id, meetings[0].name, ...hack, 'Ride a racehorse from Race Hill']
export const onMount = (f) =>
  Math.hypot(f.x - hack[0], f.z - hack[1]) < 13 ||
  Math.hypot(f.x - 1571, f.z + 287) < 26 ||
  Math.hypot(f.x - 1593.7, f.z + 261.15) < 9
export function season(plan, finish, won) {
  const key = 'brighton.turf.v1.' + plan.id
  let best = 0,
    first = false
  try {
    const value = JSON.parse(localStorage.getItem(key))
    if (Number.isFinite(value?.best) && value.best > 0) best = value.best
    first = value?.first === true
  } catch {}
  const pb = !!finish && (!best || finish < best)
  if (pb) best = finish
  if (won) first = true
  if (finish)
    try {
      localStorage.setItem(key, JSON.stringify({ best, first }))
    } catch {}
  return { best, first, pb }
}
export function selection(style) {
  const key = 'brighton.silks.v1'
  try {
    if (style != null) localStorage.setItem(key, String(style))
    const n = Number(localStorage.getItem(key))
    return Number.isInteger(n) && n >= 0 && n < riders ? n : 0
  } catch {
    return style ?? 0
  }
}
export function watch(time) {
  const tick = Math.max(0, Math.floor(time * 100 + 0.0001))
  return (
    Math.floor(tick / 6000) +
    ':' +
    String(Math.floor(tick / 100) % 60).padStart(2, '0') +
    '.' +
    String(tick % 100).padStart(2, '0')
  )
}
export const rank = (n) => n + (['', 'st', 'nd', 'rd'][n] || 'th')
