import { gates, gateMedal, speedRecord } from './speedPlan.js'
import { machines, collection, count } from './arcadePlan.js'
import { heats, result as slip } from './strip.js'
import { meetings, season, watch } from './horsePlan.js'
import { flights, flightRecord, clock } from './flightPlan.js'
import { carBallStart } from './marinePlan.js'
import { swim } from './lanesPlan.js'
import { terraceStops, concordeStart } from './terracePlan.js'
import { bikeStarts } from './balance.js'
import { driftCourses, priorDrift } from './drift.js'
import { shootStart } from './beachCourt.js'
import { matches } from './volleyPlan.js'
import { bowlStart, golfStart } from './leisurePlan.js'
import { deliveries } from './freight/plan.js'
import { dispatches } from './interceptPlan.js'
import { garageRuns } from './garageRuns.js'
import { shifts, priorShift, pounds } from './workPlan.js'
import { aquariumGate, zipGate, approach, landing } from './esplanadePlan.js'
import { excursions } from './excursionPlan.js'
import { races } from './rivals.js'
import { targets, badgeCount } from './tricks.js'
import { standing } from './trialMedals.js'
import { courses, launchPads, formatTime, record } from './trials.js'
import { fairStops } from './fairground.js'
import { stops } from './coast.js'
import { chart, locate, resizeMap } from './atlas.js'

const types = [
  'All',
  'Races',
  'Shifts',
  'Timed',
  'Rides',
  'Jumps',
  'Drives',
  'Games',
  'Air',
  'Turf',
  'Drag',
  'Speed',
]
const symbols = [
  '',
  'M5 21V4l5-1 5 2 5-1v10l-5 1-5-2-5 1M10 3v10M15 5v10M6 9l4-1 5 2 5-1',
  'M3 7h18v13H3zM9 7V4h6v3M3 11q9 5 18 0M12 13v3',
  'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM9 2h6M12 2v4M12 14l4-4M17 8l2-3',
  'M20 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM6 22l6-12 6 12M4 10h16M12 2v8M6 5l12 10M6 15 18 5',
  'M2 20h20l-4-7-8 5zM4 12 14 3M7 3h7v7',
  'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM4 10q8-2 16 0M4 11q6 1 7 9M20 11q-6 1-7 9M11 12h2',
  'M7 6h10q3 0 4 6l1 5c.2 3-3 3-7-1H9c-4 4-7 4-7 1l1-5q1-6 4-6ZM6 11h4M8 9v4M16 12h.1M18 10h.1',
  'M12 3q2 0 2 3v3l7 5v2l-7-2v4l2 2v1l-4-1-4 1v-1l2-2v-4l-7 2v-2l7-5V6q0-3 2-3Z',
  'M6 21c5-5 6-9 2-9L4 14 2 10l8-6 5 1 2-3 1 6 4 13Z M10 8h1M17 9l1 7',
  'M2 6h7l6 6-6 6H2M13 6h3l6 6-6 6h-3M3 12h5',
  'M2 18a10 10 0 1 1 20 0H2Zm9-4 5-5M5 12l2 1m5-8v2m6 6 1-1',
]
const marks = [
  '',
  '#ffd148',
  '#6af3d3',
  '#ff9a65',
  '#ffadb1',
  '#acceff',
  '#fff8de',
  '#a3ccff',
  '#6ce4ec',
  '#a2ef94',
  '#ff9666',
  '#f7d76e',
]
const drives = new Set([
  'wizard',
  'marina-wash',
  'racecourse',
  'grandstand',
  'hospital',
  'emergency',
  'sussex-eye',
  'walk',
  'sea',
  'skipper',
  'jet-ski',
  'speedboat',
  'pier-drive',
  'arcade-drive',
  'clock',
  'palace',
  'palm-court',
  'victorias',
  'cliff-jump',
  'undercliff-drive',
  'coffee',
  'windmill',
  'gap',
  'amex',
  'pitch',
  'skate',
  'lagoon-park',
  'west-arm',
  'east-arm',
  'marina',
  'marina-road',
  'multistorey',
  'rooftop',
  'flyover',
  'boulevard',
  'drive-thru',
  'yacht-club',
  'dawn',
  'sunset',
])
const el = (id) => document.getElementById(id)
const distance = (n) => (n < 1000 ? n + '\u00a0m' : (n / 1000).toFixed(2) + '\u00a0km')
const pin =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 10c0 4.4-7 11-7 11S5 14.4 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>'
let current = null,
  job = 0
export function dismissPreview(state, draw) {
  clearTimeout(job)
  const was = current
  if (was) was.row.classList.remove('peek')
  current = null
  if (was && draw && state.paused) {
    locate(el('map'), state.focus, state.wp)
    el('caption').textContent = state.wp?.label || 'Drag to pan · Tap a pin or street to route'
    draw(state, true)
  }
}
function show(state, card, draw) {
  if (!state.paused || state.garage || card.row.hidden || !card.row.isConnected) return
  dismissPreview(state)
  current = card
  fitPreview()
  card.row.classList.add('peek')
  el('caption').textContent = card.name + '   ·   ' + card.info
  draw(state, true)
}
export function previewPoints() {
  return current?.points
}
export function fitPreview() {
  if (!current) return
  const map = el('map')
  resizeMap(map)
  const points = current.points
  const u = points.map((q) => q[0]),
    v = points.map((q) => q[1])
  const west = Math.min(...u),
    north = Math.min(...v)
  const w = Math.max(...u) - west,
    h = Math.max(...v) - north
  chart.scale = Math.max(
    0.006,
    Math.min(
      1.87,
      Math.min(map.clientWidth * 0.72, Math.max(60, map.clientWidth - 98)) / (w + 105),
      Math.min(map.clientHeight * 0.691, Math.max(60, map.clientHeight - 74)) / (h + 105),
    ),
  )
  chart.x = west + w * 0.5 + 23 / chart.scale
  chart.z = north + h * 0.5
}
export function previewRoute(g) {
  if (!current) return false
  const { points, colour, stops } = current
  const s = chart.scale
  g.save()
  g.lineJoin = 'round'
  g.lineCap = 'round'
  g.beginPath()
  for (const [x, z] of points) g.lineTo(x, z)
  g.strokeStyle = '#06151fe6'
  g.lineWidth = 8 / s
  g.stroke()
  g.strokeStyle = colour
  g.lineWidth = 4 / s
  g.stroke()
  function point([x, z], r, c) {
    g.beginPath()
    g.arc(x, z, r / s, 0, Math.PI * 2)
    g.fillStyle = c
    g.fill()
    g.strokeStyle = '#081621'
    g.lineWidth = 2.4 / s
    g.stroke()
  }
  if (stops) for (const q of stops) point([q.x, q.z], 4.9, '#fffff3')
  const [x, z] = points[0]
  const [endX, endZ] = points.at(-1)
  const loop = Math.hypot(x - endX, z - endZ) * s < 32
  if (!loop) point(points.at(-1), 7.8, '#fffff3')
  point(points[0], 9.1, colour)
  point(points[0], 2.55, '#121c26')
  // An upright chequered flag stays legible at city and street zoom.
  if (points.length > 1) {
    g.translate(endX, endZ)
    g.scale(1 / s, 1 / s)
    g.fillStyle = '#101e2a'
    g.fillRect(-1.4, -31, 2.8, 24)
    g.fillRect(-1.4, -31, 19.8, 14.4)
    g.fillStyle = '#fffaf1'
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++) {
        if ((i + j) % 2 === 0) g.fillRect(i * 4.2, -29.8 + j * 4, 4.3, 4.05)
      }
  }
  g.restore()
  return true
}
export function activities(state, item, draw) {
  const bar = el('activityTypes'),
    rows = []
  bar.replaceChildren()
  const make = (type, title, info, action, badge, points, stops) => {
    const button = item(title, info, action, badge)
    button.insertAdjacentHTML(
      'afterbegin',
      '<svg class="eventSymbol" viewBox="0 0 24 24" aria-hidden="true"><path d="' +
        symbols[type] +
        '"/></svg>',
    )
    const row = document.createElement('div'),
      peek = document.createElement('button')
    button.replaceWith(row)
    row.className = 'eventRow'
    row.style.setProperty('--cat', marks[type])
    row.append(button, peek)
    peek.setAttribute('aria-label', 'Preview ' + title + ' on map')
    peek.className = 'eventPin'
    peek.title = 'Preview on map'
    peek.innerHTML = pin
    const entry = { row, name: title, info, points, type, colour: marks[type], stops }
    rows.push(entry)
    peek.onclick = () => show(state, entry, draw)
    button.onfocus = () => show(state, entry, draw)
    row.onpointerenter = (e) => {
      if (e.pointerType !== 'mouse') return
      clearTimeout(job)
      job = setTimeout(() => show(state, entry, draw), 132)
    }
    row.onpointerleave = () => clearTimeout(job)
    return row
  }
  for (const c of races) {
    const best = record(c)
    let won = false
    try {
      won = localStorage.getItem('brighton.won.v1.' + c.id) === '1'
    } catch {}
    make(
      1,
      c.name,
      c.detail + ' · ' + distance(c.length) + (best ? ' · ' + formatTime(best) : ''),
      () => state.startTrial(c),
      won ? 'Won' : 'Race',
      c.points,
    )
  }
  for (const c of heats) {
    const last = slip(c.plan)
    make(
      10,
      c.name,
      c.detail + (last.best ? ' · ' + last.best.toFixed(3) + ' s' : ''),
      () => state.startTrial(c),
      last.clean ? 'Gold' : last.won ? 'Won' : 'Drag',
      c.points,
    )
  }
  for (const gate of gates) {
    const best = speedRecord(gate)
    make(
      11,
      gate.name,
      gate.road + ' · ' + gate.goal + ' mph gold' + (best ? ' · Best ' + best.toFixed(1) : ''),
      () => state.startSpeed(gate),
      gateMedal(best, gate.goal) || 'Speed',
      gate.points,
    )
  }
  for (const route of deliveries) {
    const best = priorShift(route)
    make(2, route.name, route.info, () => state.startWork(route), best ? pounds(best) : 'Lift', route.points)
  }
  for (const route of [...shifts, ...garageRuns, ...dispatches]) {
    const best = priorShift(route)
    make(
      2,
      route.name,
      route.intercept || route.site ? route.info : route.info + ' · ' + route.legs.length + '\u00a0stops',
      () => state.startWork(route),
      best ? pounds(best) : route.site ? 'Repair' : route.intercept ? 'Chase' : 'Shift',
      route.legs.flatMap((leg) => leg.path.map((p) => [p.x, p.z])),
      route.legs,
    )
  }
  for (const c of courses) {
    const best = record(c)
    const { medal, next, target } = standing(c, best)
    const goal = next + ' ' + formatTime(target)
    const row = make(
      3,
      c.name,
      goal + ' · ' + distance(c.length) + ' · ' + c.detail,
      () => state.startTrial(c),
      medal || (best ? 'Best' : 'Timed'),
      c.points,
    )
    if (best) {
      row.dataset.medal = medal
      const score = document.createElement('time')
      score.textContent = formatTime(best)
      row.querySelector('b').append(score)
    }
  }
  make(4, zipGate[1], zipGate[5], () => state.coast(zipGate), 'Ride', [
    [approach.x, approach.z],
    [landing.x, landing.z],
  ])
  for (const s of [terraceStops[0], ...excursions, ...fairStops])
    make(4, s[1], s[5], () => state.coast(s), 'Ride', [s.slice(2, 4)])
  for (const [index, s] of launchPads.entries()) {
    const mark = state.jumpBook[index]
    const info =
      (mark.best ? 'Best ' + mark.best.toFixed(1) + ' m' : s[5]) + ' · Target ' + targets[index] + ' m'
    make(5, s[1], info, () => state.coast(s), mark.badges ? badgeCount(mark.badges) + '/3 ★' : 'Jump', [
      s.slice(2, 4),
    ])
  }
  for (const s of stops)
    if (drives.has(s[0])) make(6, s[1], s[5], () => state.coast(s), 'Visit', [s.slice(2, 4)])
  for (const s of bikeStarts) make(6, s[1], s[5], () => state.coast(s), 'Ride', [s.slice(2, 4)])
  make(7, carBallStart[1], carBallStart[5], () => state.coast(carBallStart), 'Cup', [
    carBallStart.slice(2, 4),
  ])
  make(7, aquariumGate[1], aquariumGate[5], () => state.coast(aquariumGate), 'Explore', [
    aquariumGate.slice(2, 4),
  ])
  make(7, concordeStart[1], concordeStart[5], () => state.coast(concordeStart), 'Visit', [
    concordeStart.slice(2, 4),
  ])
  make(7, swim[1], swim[5], () => state.coast(swim), 'Swim', [swim.slice(2, 4)])
  make(7, bowlStart[1], bowlStart[5], () => state.coast(bowlStart), 'Bowl', [bowlStart.slice(2, 4)])
  make(7, shootStart[1], shootStart[5], () => state.coast(shootStart), 'Hoops', [shootStart.slice(2, 4)])
  for (const stop of matches) make(7, stop[1], stop[5], () => state.coast(stop), 'Volley', [stop.slice(2, 4)])
  make(7, golfStart[1], golfStart[5], () => state.coast(golfStart), 'Putt', [golfStart.slice(2, 4)])
  for (const m of machines)
    make(7, m.name, m.stop[5], () => state.coast(m.stop), count(collection().found, m.i) + '/3', [
      m.stop.slice(2, 4),
    ])
  for (const c of driftCourses) {
    const best = priorDrift(c)
    make(
      7,
      c.name,
      'Drift · 45 s · Gold at ' + c.target + ' pts',
      () => state.startDrift(c),
      best ? best + ' pts' : 'Drift',
      c.flags.map(([x, z]) => [x, z]),
    )
  }
  for (const f of flights) {
    const best = flightRecord(f)
    make(
      8,
      f.name,
      f.info + (f.distance ? ' · ' + distance(Math.round(f.distance)) : ''),
      () => state.startFlight(f),
      best ? clock(best) : f.mode === 'rescue' ? 'Rescue' : f.mode === 'free' ? 'Fly' : 'Timed',
      f.points,
    )
  }
  for (const plan of meetings) {
    const result = season(plan)
    make(
      9,
      plan.name,
      plan.info + (result.first ? ' · Won' : ''),
      () => state.startRide(plan),
      result.best ? watch(result.best) : plan.length ? 'Race' : 'Ride',
      plan.points,
    )
  }
  function filter(k) {
    for (let i = 0; i < bar.children.length; i++)
      bar.children[i].setAttribute('aria-pressed', String(i === k))
    for (const r of rows) r.row.hidden = !!k && r.type !== k
    el('count').textContent = bar.children[k].title
    el('directory').scrollTop = 0
    const first = rows.find((r) => !r.row.hidden)
    if (first) show(state, first, draw)
  }
  for (const [i, name] of types.entries()) {
    const button = document.createElement('button')
    button.textContent = name
    button.style.setProperty('--cat', marks[i] || 'var(--mint)')
    button.title = (i ? rows.filter((r) => r.type === i) : rows).length + ' activities'
    button.onclick = () => filter(i)
    bar.append(button)
  }
  filter(0)
}
