// Local time trials only. One recording per route, at most 48 KiB of
// samples each before encoding. Long runs shed every other sample in
// place, so parking mid-course never creates an unbounded recording.
import { roadVehicle } from '../worker/vehicles.mjs'
const step = 1 / 12
const limit = 3072
const stride = 16
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const mix = (a, b, t) => a + (b - a) * t
const turn = (a, b, t) => a + wrap(b - a) * t
const prefix = 'brighton.ghost.v1.'
export const ghostKey = (course) => prefix + course.id
const routeStamp = (course) =>
  [
    course.length,
    course.points.length,
    ...course.start.slice(0, 2),
    ...course.points.at(-1).slice(0, 2),
  ].join('/')
function pose(q, p) {
  q.x = p.x
  const bike = p.spec?.bike
  q.y = p.y + (bike ? p.nose || 0 : 0)
  q.z = p.z
  q.angle = p.angle + (p.spinTurn || 0)
  q.pitch = (p.pitch || 0) + (bike ? p.tip || 0 : 0) + (p.flip || 0)
  q.bank = (p.bank || 0) + (bike ? p.balance || 0 : 0) + (p.roll || 0)
  return q
}
function sample(tape, q) {
  const { view } = tape
  const i = tape.count++ * stride
  view.setInt32(i, Math.round(q.x * 100))
  view.setInt32(i + 4, Math.round(q.z * 100))
  view.setInt16(i + 8, Math.round(q.y * 64))
  view.setInt16(i + 10, Math.round(wrap(q.angle) * 10000))
  view.setInt16(i + 12, Math.round(wrap(q.pitch) * 10000))
  view.setInt16(i + 14, Math.round(wrap(q.bank) * 10000))
}
function frame(track, n, q) {
  const i = n * stride,
    v = track.view
  q.x = v.getInt32(i) * 0.01
  q.z = v.getInt32(i + 4) * 0.01
  q.y = v.getInt16(i + 8) / 64
  q.angle = v.getInt16(i + 10) * 0.0001
  q.pitch = v.getInt16(i + 12) * 0.0001
  q.bank = v.getInt16(i + 14) * 0.0001
  return q
}
function tween(q, a, b, t) {
  q.x = mix(a.x, b.x, t)
  q.y = mix(a.y, b.y, t)
  q.z = mix(a.z, b.z, t)
  q.angle = turn(a.angle, b.angle, t)
  q.pitch = turn(a.pitch, b.pitch, t)
  q.bank = turn(a.bank, b.bank, t)
  return q
}
export function newTrack(course, kind, p) {
  const view = new DataView(new ArrayBuffer(stride * limit))
  const tape = {
    stamp: routeStamp(course),
    kind,
    view,
    count: 0,
    time: 0,
    period: step,
    splits: [],
    a: pose({}, p),
    b: {},
    scratch: {},
  }
  sample(tape, tape.a)
  return tape
}
export function capture(tape, time, p) {
  if (!Number.isFinite(time) || time <= tape.time || time >= 3600) return
  const { a, b, scratch } = tape
  pose(b, p)
  while (tape.count * tape.period <= time) {
    if (tape.count === limit) {
      const bytes = new Uint8Array(tape.view.buffer)
      for (let i = 1; i < limit / 2; i++) bytes.copyWithin(i * stride, i * 2 * stride, (i * 2 + 1) * stride)
      tape.count /= 2
      tape.period *= 2
    }
    const t = (tape.count * tape.period - tape.time) / (time - tape.time)
    sample(tape, tween(scratch, a, b, t))
  }
  tape.a = b
  tape.b = a
  tape.time = time
}

export function encodeTrack(tape) {
  const { kind, stamp, period, time, splits } = tape
  const data = new Uint8Array(tape.view.buffer, 0, tape.count * stride)
  let bytes = ''
  for (let i = 0; i < data.length; i += 4096) bytes += String.fromCharCode(...data.subarray(i, i + 4096))
  return JSON.stringify({ kind, stamp, period, time, splits, samples: btoa(bytes) })
}
export function decodeTrack(course, raw) {
  if (typeof raw !== 'string' || !raw || raw.length > 80000) return null
  try {
    const { stamp, kind, period, time, splits, samples } = JSON.parse(raw)
    if (stamp !== routeStamp(course) || !Number.isInteger(kind)) return null
    if (course.boat ? kind !== course.boat : !roadVehicle(kind)) return null
    if (
      !Number.isFinite(time) ||
      time <= 0 ||
      time >= 3600 ||
      !Number.isFinite(period) ||
      period < step ||
      period > 2 ||
      !Number.isInteger(Math.log2(period / step))
    )
      return null
    if (
      !Array.isArray(splits) ||
      splits.length !== course.points.length - 1 ||
      splits.at(-1) !== time ||
      splits.some((x, i) => !Number.isFinite(x) || x <= (splits[i - 1] || 0))
    )
      return null
    if (typeof samples !== 'string') return null
    const data = atob(samples)
    const count = data.length / stride
    if (
      !Number.isInteger(count) ||
      count < 2 ||
      count > limit ||
      (count - 1) * period > time + 0.0001 ||
      count * period < time - 0.0001
    )
      return null
    const view = new DataView(Uint8Array.from(data, (ch) => ch.charCodeAt(0)).buffer)
    const ghost = { kind, period, time, count, splits, view, a: {}, b: {}, pose: {} }
    for (let j = 0; j < count; j++) {
      const q = frame(ghost, j, ghost.a)
      if (
        Math.abs(q.x) > 9000 ||
        Math.abs(q.z) > 7300 ||
        q.y < -40 ||
        q.y > 400 ||
        Math.max(Math.abs(q.angle), Math.abs(q.bank), Math.abs(q.pitch)) > 3.142
      )
        return null
    }
    return ghost
  } catch {
    return null
  }
}
export function playback(ghost, time) {
  if (!ghost || !Number.isFinite(time) || time > ghost.time || time < 0) return null
  const u = time / ghost.period
  const i = Math.min(Math.floor(u), ghost.count - 1)
  const a = frame(ghost, i, ghost.a)
  const b = frame(ghost, Math.min(i + 1, ghost.count - 1), ghost.b)
  return tween(ghost.pose, a, b, u - i)
}
export function loadTrack(course) {
  try {
    return decodeTrack(course, localStorage.getItem(ghostKey(course)))
  } catch {
    return null
  }
}
export function storeTrack(course, tape) {
  try {
    const current = loadTrack(course)
    if (current && current.time <= tape.time) return false
    localStorage.setItem(ghostKey(course), encodeTrack(tape))
    return true
  } catch {
    return false
  }
}
