import { bounds } from '../worker/vehicles.mjs'
import { stuntRamps as jumps } from './roofRuns.js'

export const moves = [
  { key: 'KeyZ', name: 'Barrel roll', short: 'Roll', axis: 'roll', minimum: 0.576, points: 650 },
  { key: 'KeyX', name: 'Backflip', short: 'Flip', axis: 'flip', minimum: 0.722, points: 850 },
  { key: 'KeyB', name: '360', short: '360', axis: 'spin', minimum: 0.625, points: 700 },
]
// Distances in metres, set from boosted stock-car runs at the individual
// sites. A short deck and a jump over open water have very different arcs.
export const targets = [
  60, 52, 52, 44, 48, 44, 53, 52, 43, 52, 58, 63, 49, 55, 52, 47, 50, 59, 73, 23, 43, 44, 44, 43, 52, 80,
]
const tau = Math.PI * 2
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const badgeCount = (n) => (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1)
export function rampAt(p, approach = false) {
  const from = approach ? p.roof : p.departed
  if (from && !from.ramp?.high) return -1
  for (let i = 0; i < jumps.length; i++) {
    const j = jumps[i],
      dx = p.x - j.x,
      dz = p.z - j.z
    if (j.high ? from?.ramp !== j : from) continue
    if (Math.abs(dx) > 104 || Math.abs(dz) > 104) continue
    const u = dx * j.c + dz * j.s
    const v = dx * j.s - dz * j.c
    if (approach) {
      if (Math.abs(u) > 5.04 || Math.abs(v) > 98) continue
      const facing = Math.cos(p.angle - j.angle)
      if (Math.abs(facing) > 0.783 && v * facing <= 5) return i
    } else if (Math.abs(u) < 3.385 && Math.abs(v) < 7.51) return i
  }
  return -1
}
// Estimate the first contact along the live trajectory, including steep
// roads and water below a cliff edge. Recalculate only when a trick is
// requested. Horizontal movement and gravity stay with the normal solver.
function flightWindow(p, surface) {
  const spacetime = 0.056
  let previous = p.y - p.ground
  const heights = [previous]
  for (let i = 1; i <= 52; i++) {
    const t = spacetime * i
    const y = p.y + t * (p.vy - 7.5 * t)
    const clearance = y - surface(p.x + p.vx * t, p.z + p.vz * t)
    heights.push(clearance)
    if (clearance <= 0) {
      return { end: t - spacetime * clamp(clearance / (clearance - previous), 0, 1), heights, spacetime }
    }
    previous = clearance
  }
  return { end: 52 * spacetime, heights, spacetime }
}
// A brief acceleration, constant angular momentum, then a catch before
// the tyres return to the road. The centre of mass follows the same arc.
export function rotation(t) {
  const f = 0.179
  const x = clamp(t, 0, 1)
  const a = Math.min(x, 1 - x)
  const displacement = (a < f ? (a * a) / (2 * f) : a - f * 0.5) / (1 - f)
  return tau * (x < 0.5 ? displacement : 1 - displacement)
}
function fits(spec, move, begin, duration, path) {
  const half = spec.h * 0.5
  const reach = move.axis === 'roll' ? spec.w : move.axis === 'flip' ? spec.l : 0
  for (let i = 1; i < 20; i++) {
    const f = i / 20
    const u = (begin + duration * f) / path.spacetime
    const index = Math.floor(u)
    const y = path.heights[index] + (path.heights[index + 1] - path.heights[index]) * (u - index)
    const angle = rotation(f)
    const extra = Math.abs(Math.sin(angle)) * reach + (Math.abs(Math.cos(angle)) - 1) * half
    if (!Number.isFinite(y) || y < Math.max(0, extra) + 0.069) return false
  }
  return true
}
export function planTricks(p, queue, surface) {
  if (!p.air || p.vy < -10 || !queue.length) return []
  const path = flightWindow(p, surface)
  const body = bounds(p.spec)
  const rest = clamp(0.093 - p.air, 0, 0.093)
  const free = path.end - rest - 0.114
  const n = Math.min(queue.length, 3)
  for (let count = n; count > 0; count--) {
    const items = queue.slice(0, count)
    const minimum = items.reduce((sum, item) => sum + item.minimum, 0)
    if (minimum > free) continue
    const stretch = Math.min(1.76, free / minimum)
    let time = rest + Math.max(0, free - stretch * minimum) * 0.315
    const result = []
    for (const move of items) {
      const duration = stretch * move.minimum
      if (!fits(body, move, time, duration, path)) break
      const start = p.air + time
      result.push({ move, start, end: start + duration, duration })
      time += duration
    }
    if (result.length === count) return result
  }
  return []
}
export function trickResult(attempt, metres, clean) {
  const moves = attempt.finished
  const index = attempt.index
  const combo = moves.length
  const value = moves.reduce((sum, m, i) => sum + m.points * (1 + i * 0.48), 0)
  const score = Math.round((clean ? 1 : 0.24) * (metres * 10 + value))
  const earned =
    clean && index >= 0 && metres > 8 ? 1 + (metres >= targets[index] ? 2 : 0) + (combo ? 4 : 0) : 0
  const names = moves.map((m) => m.name).join(' + ')
  return {
    index,
    clean,
    combo,
    score,
    metres,
    earned,
    names,
    short:
      combo < 2
        ? names
        : moves.every((m) => m === moves[0])
          ? combo + '× ' + moves[0].name
          : moves.map((m) => m.short).join(' + '),
  }
}

// One compact, local result per named ramp. Each of the three objectives
// can be earned in a different run, in either direction and in any car.
const scoreKey = 'brighton.ramps.v1'
export function readBadges() {
  let saved
  try {
    saved = JSON.parse(window.localStorage.getItem(scoreKey) || '{}')
  } catch {}
  return jumps.map(({ name }) => {
    const v = saved?.[name]
    return {
      badges: Number.isInteger(v?.badges) ? v.badges & 7 : 0,
      gap: Number.isFinite(v?.gap) ? clamp(v.gap, 0, 1500) : 0,
      best: Number.isFinite(v?.best) ? clamp(v.best, 0, 1500) : 0,
      score: Number.isInteger(v?.score) ? clamp(v.score, 0, 99999) : 0,
    }
  })
}
export function recordResult(book, result) {
  const last = book[result.transfer ?? result.index]
  if (!last) return 0
  let earned = 0
  if (result.transfer != null) {
    if (!result.clean || !result.linked || result.metres <= last.gap) return 0
    last.gap = result.metres
    result.record = true
  } else {
    if (!result.earned) return 0
    earned = result.earned & ~last.badges
    last.badges |= result.earned
    last.best = Math.max(last.best, result.metres)
    last.score = Math.max(last.score, result.score)
  }
  try {
    const values = Object.fromEntries(jumps.map(({ name }, i) => [name, book[i]]))
    window.localStorage.setItem(scoreKey, JSON.stringify(values))
  } catch {}
  return earned
}
export function totalBadges(book) {
  let count = 0
  for (const row of book) count += badgeCount(row.badges)
  return count
}

export function aerobatics(state, surface) {
  const { P } = state
  const book = (state.jumpBook = readBadges())
  const queue = []
  let expires = 0,
    age = 0,
    requested = false
  const art = (state.airShow = { queue, result: null, ramp: -1, refused: false, fade: 0 })
  function eligible() {
    return (
      !P.walk &&
      !P.afloat &&
      !P.spec.boat &&
      !P.spec.bus &&
      !state.shop &&
      !state.ride &&
      !state.job &&
      !state.work &&
      !state.trial &&
      !state.drift &&
      !state.live?.active &&
      !state.garage
    )
  }
  function straighten() {
    P.flip = P.roll = P.spinTurn = 0
  }
  function clear() {
    state.flight = null
    art.ramp = -1
    art.result = null
    art.refused = false
    art.fade = 0
    expires = age = 0
    requested = false
    queue.length = 0
    straighten()
  }
  function key(code) {
    if (!eligible()) return false
    if (code === 'Backspace') {
      if (!queue.length) return false
      queue.pop()
      requested = queue.length > 0
      return true
    }
    const move = moves.find((m) => m.key === code)
    if (!move) return false
    art.result = null
    if (queue.length < 3) {
      queue.push(move)
      requested = true
      expires = state.time + 5.67
      art.refused = false
    }
    return true
  }
  function update(dt) {
    if (!eligible()) {
      if (P.afloat && art.result && state.time < art.result.until) {
        art.fade = Math.max(0, art.fade - dt * 2.73)
        return
      }
      if (state.flight || queue.length || art.ramp >= 0 || art.result || art.fade) clear()
      return
    }
    age -= dt
    if (!P.air) {
      if (state.flight) {
        state.flight = null
        straighten()
      }
      if (age <= 0) {
        age = 0.105
        art.ramp = rampAt(P, true)
      }
      if (art.ramp >= 0 && P.speed < 1.5 && queue.length) expires = state.time + 5.67
      if (expires <= state.time) {
        requested = false
        queue.length = 0
      }
      if (art.result && state.time > art.result.until) art.result = null
      art.fade = Math.max(0, art.fade - dt * 2.73)
      return
    }
    if (!state.flight) {
      const index = rampAt(P)
      const ramp = P.departed?.ramp
      // Driving off an unmarked edge is a free jump. Only the raised
      // ramp can start the second part of a named run.
      const transfer = ramp && !ramp.high && Math.hypot(P.x - ramp.x, P.z - ramp.z) < 4 ? ramp.index : null
      state.flight = { index, transfer, origin: P.departed?.id, finished: [], plan: [], hit: false }
      if (index >= 0) art.ramp = index
      art.refused = false
      if (P.vy > 1.8 || requested) art.result = null
    }
    const f = state.flight
    if (f.plan.length) {
      const next = f.plan[0]
      if (P.air >= next.end) {
        f.finished.push(next.move)
        f.plan.shift()
        straighten()
      }
    }
    // Buffer a key on the approach, or queue another trick while in
    // flight. A small kerb hop must not consume a buffered trick.
    if (requested && P.air > 0.016 && (P.vy > 2.91 || P.air > 0.198 || f.index >= 0) && !f.plan.length) {
      const planned = planTricks(P, queue.slice(0, 3 - f.finished.length), surface)
      f.plan = planned
      art.refused = planned.length < queue.length
      queue.length = 0
      requested = false
    }
    const trick = f.plan[0]
    if (trick) {
      const t = rotation((P.air - trick.start) / trick.duration)
      if (trick.move.axis === 'spin') P.spinTurn = t
      else P[trick.move.axis] = t
    }
    if (trick || f.finished.length) art.fade = clamp(art.fade + dt * 4.6, 0, 1)
  }
  function hit() {
    if (state.flight) state.flight.hit = true
  }
  function land(metres, deck = null) {
    const f = state.flight
    if (!f) return
    // Ignore short incidental hops on pavements or the lip before a ramp.
    const across = !!deck && f.origin != null && f.origin !== deck.id && metres > 4
    if (f.index >= 0 || f.transfer != null || across || f.finished.length || f.plan.length || art.refused) {
      const normal = !f.hit && !f.plan.length
      const high = jumps[f.index]?.high
      const goal = jumps[high ? f.index : f.transfer]?.roof
      const linked = across && (!goal || deck.finish === goal)
      const missed = !!high && !linked
      const result = trickResult(f, metres, normal && !missed)
      result.rooftop = !!deck
      result.transfer = f.transfer
      result.linked = linked
      result.missed = missed
      result.next = deck?.ramp?.index === f.index && f.index >= 0
      result.gained = recordResult(book, result)
      result.until = state.time + 4.99
      result.refused = art.refused
      art.result = result
      art.refused = false
      queue.length = 0
      requested = false
    }
    state.flight = null
    straighten()
    age = 0
  }
  clear()
  return { key, update, clear, land, hit, eligible }
}
