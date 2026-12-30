import {
  entries,
  strip,
  thrust,
  opponent,
  pass,
  needle,
  shift,
  launch,
  startBook,
  top,
  inBand,
} from './clutch.js'
import { models } from '../worker/vehicles.mjs'

// A measured straight along the slight bend of Madeira Drive, sharing the
// head-to-head start. Use the same timing plane for both lanes. The extra
// section is closed to traffic until both cars have room to stop.
const x = 261.4,
  z = 800.9,
  bearing = Math.atan2(383.38, -121.86)
const s = Math.sin(bearing),
  c = Math.cos(bearing)
export const grid = 1.65
export const mark = (m, side = 0) => [x + s * m + c * side, z - c * m + s * side, bearing]
export const along = (p) => (p.x - x) * s - (p.z - z) * c
export const lateral = (p) => (p.x - x) * c + (p.z - z) * s
const line = mark(0)
const points = [line.slice(0, 2), mark(strip).slice(0, 2)]
const closed = [mark(-25), mark(strip + 292)]
export const heats = entries.map((plan) => ({
  id: plan.id,
  name: plan.name,
  detail: models[plan.model].name + ' vs ' + models[plan.rival].name,
  points,
  closed,
  grid,
  r: 9.28,
  road: true,
  line,
  start: mark(0, grid),
  length: strip,
  plan,
}))
export function result(plan, t, place) {
  const key = 'brighton.madeira.v1.' + plan.id
  let best = 0,
    won = false,
    clean = false
  try {
    const v = JSON.parse(window.localStorage.getItem(key))
    if (v?.best > 0 && Number.isFinite(v.best)) best = v.best
    won = v?.won === true
    clean = v?.clean === true
  } catch {}
  const improved = !!t?.finish && (!best || best > t.finish)
  if (t?.finish) {
    won ||= place === 1
    clean ||= place === 1 && t.perfect === plan.gears.length - 1 && t.launch >= 0
    if (improved) best = t.finish
    try {
      window.localStorage.setItem(key, JSON.stringify({ best, won, clean }))
    } catch {}
  }
  return { best, won, clean, improved }
}
export function newMeeting(plan) {
  const book = startBook(plan)
  book.board = entries.map((p) => result(p))
  return book
}
export function trigger(book, speed) {
  const { stage, time, me } = book
  if (stage === 'ready') {
    book.stage = 'lights'
    // Vary the pause before the green lamp so reaction time matters.
    book.delay = 1.71 + Math.random() * 0.51
    book.time = -book.delay
  } else if (stage === 'lights' || stage === 'go') {
    if (me.launch === null) launch(me, time)
    else if (time >= 0) shift(me, speed)
  }
}
export function lamp({ stage, time, delay }) {
  if (stage === 'ready') return 0
  if (time >= 0) return 4
  return time + delay < 0.53 ? 1 : time + delay < 1.06 ? 2 : 3
}
function wheel(body, t, side, time, dt, isPlayer) {
  const forward = body.vx * s - body.vz * c
  const velocity = Math.max(0, forward)
  const at = (isPlayer ? thrust : opponent)(t, time, velocity, dt)
  const speed = time < 0 || t.launch === null ? 0 : Math.max(0, velocity + dt * at)
  // The arcade steering assist chases a lane, never a fixed position.
  // Keep lateral momentum after a contact and steer back progressively.
  const slip = body.vx * c + body.vz * s
  const aim = Math.min(4, speed * 0.18)
  const towards = Math.max(-aim, Math.min(aim, (side - lateral(body)) * 1.91))
  const cross = towards + (slip - towards) * Math.exp(-8 * dt)
  const delta = bearing + Math.atan2(cross, Math.max(8, speed)) - body.angle
  const yaw = Math.atan2(Math.sin(delta), Math.cos(delta)) * 9
  body.angle += yaw * dt
  body.vx = s * speed + c * cross
  body.vz = -c * speed + s * cross
  if (!isPlayer) {
    body.spin = yaw
    return
  }
  const staged = time < 0
  const launchSpin = time >= 0 && t.launch !== null && speed < 5 && at > 1
  const rev = staged
    ? 0.624 + 0.085 * Math.sin(time * 15)
    : t.launch === null
      ? 0.247
      : t.finish
        ? 0.156
        : Math.max(0.187, needle(t, speed))
  body.steer = Math.max(-0.43, Math.min(0.43, yaw * 0.3))
  body.yaw = yaw
  body.gear = t.gear + 1
  body.stopping = staged || !!t.finish
  body.rpm += (rev - body.rpm) * (1 - Math.exp(-dt * 18))
  body.dive += ((staged ? 0 : at * 0.00142) - body.dive) * (1 - Math.exp(-11 * dt))
  body.wheelspin = launchSpin ? 14 : 0
  body.spinDist += body.wheelspin * dt
  body.skid = launchSpin ? 6 : 0
}
export function accelerate(run, p, dt) {
  const { book, cars } = run
  if (book.stage === 'timeout') {
    p.vx = p.vz = cars[0].vx = cars[0].vz = 0
    p.speed = 0
    return
  }
  if (book.stage === 'ready') {
    p.vx = p.vz = cars[0].vx = cars[0].vz = 0
    return
  }
  book.time += dt
  if (book.time >= 0 && book.stage === 'lights') book.stage = 'go'
  run.rolling = book.time >= 0
  run.time = Math.max(0, book.time)
  wheel(p, book.me, grid, book.time, dt, true)
  if (!cars[0].hit) wheel(cars[0], book.other, -grid, book.time, dt, false)
}
export function score(run, p, dt) {
  const { book, cars } = run
  if (book.time <= 0 || book.stage === 'timeout') return
  const { me, other, time, plan } = book
  const opponent = cars[0]
  pass(me, along(p), Math.hypot(p.vx, p.vz), time, dt)
  pass(other, along(opponent), Math.hypot(opponent.vx, opponent.vz), time, dt)
  if (time > 0.99 && me.launch === null) launch(me, time)
  if (!me.finish && time > 37) {
    book.stage = 'timeout'
    return
  }
  if (!me.finish || book.place) return
  book.place = !other.finish || me.finish < other.finish ? 1 : 2
  book.stage = 'result'
  book.board[plan.i] = result(plan, me, book.place)
  return { id: plan.id, place: book.place, time: me.finish }
}
export function reading(book, v) {
  const { me, stage } = book
  const rate = needle(me, v)
  const flat = top(me)
  return {
    rate,
    flat,
    green: stage === 'go' && (me.launch === null || (!flat && inBand(rate) && me.limit < 0.118)),
  }
}
