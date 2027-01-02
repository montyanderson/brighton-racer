import { channelCircuit } from './westPierPlan.js'
import { restoreLook, materials, encode } from './finish.js'
import { newMeeting, accelerate, score, trigger, heats } from './strip.js'
import { timingPanel } from './timingPanel.js'
import { paddock } from './paddock.js'
import { climbPoints, coastalGates } from './deckPlan.js'
import { trialPace } from './trialPace.js'
import { startBox, cornerGuide } from '../worker/courses.mjs'
import { buoy } from './buoys.js'
import { seaTimes, surfCourse } from './oceanPlan.js'
import { watercraft } from './powerboats.js'
import { arms } from './harbourPlan.js'
import { turfDash } from './turfPlan.js'
import { trafficCar, catalogue } from './car.js'
import { rivalStart, runRivals, passedGate } from './rivals.js'
import { start as shore, rows as walk, step as spacing } from './cliffPlan.js'
import * as T from 'three'
import { canvas, group, mesh, pole, cube } from './art.js'
import { data, outer, polyline } from './streets.js'
import { drivingSurface } from './surface.js'
import { doubleJump, stuntRamps as jumps } from './roofRuns.js'
import { pierRamp, runUp } from './jumps.js'
import { pierPoint } from './pierPlan.js'

const road = (name) => data.lanes.find((row) => row[2] === name)[1]
const clifftop = outer.roads.find(
  ([name, , p]) => name === 'Marine Drive' && p[0][0] < 3700 && p.at(-1)[0] > 4300,
)[2]
const line = (pts, from, interval, trim = 18) => {
  const l = polyline(pts),
    q = []
  for (let i = from; i < l.length - trim - interval * 0.45; i += interval) q.push(l.at(i, {}))
  q.push(l.at(l.length - trim, {}))
  return q.map(({ x, z }) => [x, z])
}
export const courses = [
  ['cliff-run', 'Clifftop sprint', 'Marine Drive · Jump the crest', line(clifftop, 38, 115), 8.2],
  ['james-run', 'Up St James’s', 'Old Steine to Kemp Town', line(road("St James's Street"), 83, 66), 7],
  ['coast-run', 'Madeira mile', 'Under the arches to the marina', line(road('Madeira Drive'), 32, 118), 9],
  ['hove-run', 'Kingsway dash', 'Kingsway · Seafront jump', line(road('Kingsway'), 49, 102), 9],
  [
    'racehill',
    'Race Hill descent',
    'Freshfield Road · Technical bends',
    line(road('Freshfield Road'), 33, 76),
    7.5,
  ],
  [
    'pier-run',
    'Pier slalom',
    'Thread the gates to the fairground',
    [
      // Clear the end of the Winter Garden, including the long chase
      // camera on the bus. Both wheels and camera start in the east aisle.
      [3.021, 172.25],
      [3.025, 192],
      [3.14, 211],
      [-1.32, 229],
      [-2.314, 248],
      [-11.65, 264.7],
      [-15.27, 279],
      [-15.47, 293],
      [-11.76, 307.6],
      [-4.71, 321],
      [-4.36, 341],
      [-4.41, 357],
      [0, 390],
      [0, 424],
      [0, 446],
    ].map((p) => pierPoint(...p)),
    4.9,
  ],
  [
    'promenade-run',
    'Undercliff dash',
    'White cliffs to Ovingdean',
    walk.flatMap(([z], i) => (i >= 70 && i <= 366 && i % 15 === 0 ? [[shore + i * spacing, z]] : [])),
    4.6,
  ],
  [
    'breakwater',
    'Breakwater run',
    'Mind the sea wall · Eastern arm',
    [[2974.8, 1703.14], ...arms[1].slice(2, -1), [2079, 1852]],
    4.1,
  ],
  ['channel-run', 'Channel circuit', 'Palace Pier to the West Pier and back', channelCircuit, 32],
  [
    'beacon-run',
    'Beacon Hill rally',
    'Downland · Climb past the windmill',
    [
      [5122, 2417],
      [5128, 2381],
      [5122.7, 2352],
      [5110, 2314],
      [5096, 2271],
      [5081, 2221],
      [5068, 2178],
      [5063, 2149],
      [5046, 2130],
      [4992, 2115],
      [4944, 2102],
      [4890, 2085],
      [4848, 2074],
      [4820, 2067],
      [4805, 2076],
      [4807, 2101],
      [4821, 2132],
      [4846, 2160],
      [4882, 2186],
      [4929, 2225],
      [4993, 2274],
      [5036, 2307],
      [5082, 2334],
      [5116, 2350],
      [5129, 2373],
      [5123, 2408],
    ],
    9.45,
  ],
  ...seaTimes,
  surfCourse,
  ['deck-dash', 'Nine floors up', 'Marina car park · Climb the ramps to the roof', climbPoints(), 4.38],
  ['turf-dash', 'Four furlongs', 'Brighton Racecourse · Slalom on grass', turfDash, 4.14],
  ['viaduct-run', 'Marina descent', 'Black Rock · Over the viaduct to the harbour', coastalGates, 6.38],
].map(([id, name, detail, points, r, boat]) => ({
  id,
  boat,
  amphibious: id === 'surf-run',
  name,
  detail,
  points,
  r,
  // Keep spectators off the line for the full run, including fast
  // approach to the finish. Offshore events never close shore paths.
  stewards: !boat && id !== 'channel-run',
  ...cornerGuide(points, r),
  start: [points[0][0], points[0][1], Math.atan2(points[1][0] - points[0][0], points[0][1] - points[1][1])],
  length: Math.round(
    points.reduce((l, [x, z], i) => (i ? l + Math.hypot(x - points[i - 1][0], z - points[i - 1][1]) : 0), 0),
  ),
}))
export const launchPads = jumps.map((j, i) => [
  j.roof ? 'jump-' + j.roof : i === 0 ? 'jump' : j.name === 'West Breakwater' ? 'marina-jump' : 'jump-' + i,
  j.name + (j.roof ? ' roof jump' : ' jump'),
  ...runUp(j),
  j.high
    ? 'Queen’s Road · Land on the train shed'
    : doubleJump(j)
      ? 'Two roofs · Keep accelerating'
      : j.roof
        ? 'Brake when you reach the roof'
        : j.name === 'West Breakwater'
          ? 'Launch into the outer harbour'
          : 'Hold boost to launch',
])
launchPads[jumps.indexOf(pierRamp)] = [
  'pier-jump',
  'Palace Pier jump',
  ...runUp(pierRamp, -23).slice(0, 2),
  0.092,
  'Launch towards the shore',
]
export function formatTime(t) {
  const cs = Math.floor(t * 100)
  return (
    Math.floor(cs / 6000) +
    ':' +
    String(Math.floor(cs / 100) % 60).padStart(2, '0') +
    '.' +
    String(cs % 100).padStart(2, '0')
  )
}
function scoreKey(course) {
  return 'brighton.trial.v1.' + course.id
}
export function record(course) {
  try {
    const n = Number(localStorage.getItem(scoreKey(course)))
    return Number.isFinite(n) && n > 0 ? n : 0
  } catch {
    return 0
  }
}

export function timeTrials(scene, state, announce, carId) {
  const pace = trialPace(scene, state, formatTime, start)
  const rivals = [],
    fleets = new Map()
  let timing, meet
  const roadCars = new Map()
  const ring = group(scene)
  const amber = new T.MeshBasicMaterial({ color: 0xffc12b })
  const check = new T.MeshBasicMaterial({
    map: canvas(512, 64, (g) => {
      g.fillStyle = '#101827'
      g.fillRect(0, 0, 512, 64)
      g.fillStyle = 'white'
      for (let i = 0; i < 32; i++)
        for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(i * 16, j * 16, 16, 16)
    }),
  })
  const guide = new T.MeshBasicMaterial({
    color: 0xffb721,
    depthWrite: false,
    transparent: true,
    opacity: 0.13,
    side: T.DoubleSide,
  })
  const banner = mesh(ring, cube, check, 0, 5.4, 0, 1, 1.1, 0.14, false)
  const veil = mesh(ring, new T.PlaneGeometry(), guide, 0, 2.28, 0, 1, 4.56, 1, false)
  const flags = []
  for (const side of [-1, 1]) {
    const post = group(ring)
    const lane = group(post),
      marine = group(post)
    const sleeve = mesh(lane, pole, amber, 0, 2.27, 0, 0.105, 4.54, 0.105, false)
    for (let j = 0; j < 3; j++)
      for (const sign of [-1, 1]) {
        const bar = mesh(
          lane,
          cube,
          amber,
          -side * 0.39,
          1.97 + j * 0.92 + sign * 0.246,
          0,
          0.735,
          0.179,
          0.18,
          false,
        )
        bar.rotation.z = sign * side * 0.735
      }
    flags.push({ side, post, sleeve, lane, marine })
  }
  const indicator = group(ring)
  for (const side of [-1, 1]) {
    const m = mesh(indicator, cube, amber, side * 0.377, 0.265, 0, 1.061, 0.215, 0.21, false)
    m.rotation.z = side * 0.625
  }
  const hud = document.querySelector('#race')
  const signal = document.createElement('div')
  signal.id = 'raceNote'
  signal.hidden = true
  hud.append(signal)
  const time = hud.querySelector('b'),
    count = hud.querySelector('span')
  function clear() {
    pace.clear()
    if (state.trial?.book) {
      timing.hide()
      meet.hide()
    }
    if (state.trial?.cars) {
      for (const t of state.trial.cars) t.g.visible = false
      state.epoch++
    }
    ring.visible = false
    hud.hidden = signal.hidden = true
    hud.classList.remove('distance')
    state.trial = null
  }
  function gate() {
    const { course, index } = state.trial
    const [x, z] = course.points[index],
      [a, b] = course.points[index - 1]
    const y =
      course.id === 'deck-dash'
        ? course.points[index][2]
        : course.boat
          ? -9.16
          : drivingSurface(x, z, state.time, false)
    const wet = course.boat || (course.amphibious && y < -9)
    ring.scale.y = course.id === 'deck-dash' ? 0.48 : 1
    ring.position.set(x, wet ? -9.16 : y, z)
    ring.rotation.y = -Math.atan2(x - a, b - z)
    const last = index === course.points.length - 1
    const w = course.r * (wet ? 0.978 : 0.87)
    banner.visible = last
    banner.scale.x = w * 2
    veil.scale.x = w * 2
    indicator.visible = !last
    flags.forEach((flag) => {
      const { post, side, sleeve, lane, marine } = flag
      marine.visible = !!wet
      lane.visible = !marine.visible
      if (wet) flag.bob ??= buoy(marine, side)
      post.position.x = side * w
      sleeve.scale.y = last ? 6.46 : 4.54
    })
    count.textContent = index + ' / ' + (course.points.length - 1)
  }
  function start(course, live = null) {
    if (state.job) return
    const box = live ? startBox(course, live.slot) : course.start
    state.coast(['trial', course.name, ...box])
    const { P } = state
    if (course.boat) state.launchBoat(course.boat)
    if (course.amphibious) state.lendSkipper()
    state.trial = {
      course,
      live,
      index: 1,
      time: 0,
      rolling: false,
      prior: record(course),
      lastX: P.x,
      lastZ: P.z,
    }
    if (course.plan) {
      const { plan } = course
      const book = (state.trial.book = newMeeting(plan))
      const model = catalogue.find((v) => v.type === plan.model)
      if (P.spec !== model.spec)
        state.replaceVehicle(restoreLook(trafficCar(scene, model.id, false, true)), false)
      if (!roadCars.has(plan.rival)) {
        const rival = trafficCar(scene, catalogue.find((v) => v.type === plan.rival).id)
        if (plan.model === plan.rival)
          materials(rival).apply(encode({ paint: 0x0c604e, finish: 0, rim: 0, tint: 0, stripe: 0 }))
        roadCars.set(plan.rival, rival)
      }
      const g = roadCars.get(plan.rival)
      g.visible = true
      const t = { ...rivalStart({ ...course, pace: 0 }, 0), g, manual: true }
      t.y = drivingSurface(t.x, t.z, state.time, false)
      state.trial.cars = [t]
      state.trial.place = 1
      timing ??= timingPanel(state)
      meet ??= paddock(scene)
      document.querySelector('#announce').style.opacity = 0
      timing.show(book, course)
      meet.show()
      return
    }
    if (course.opponents && !live) {
      const cars = (state.trial.cars = [])
      for (let i = 0; i < course.opponents; i++) {
        let g
        if (course.boat) {
          const key = course.boat * 4 + i
          if (!fleets.has(key)) {
            const boat = watercraft(course.boat, i + 1)
            scene.add(boat)
            fleets.set(key, boat)
          }
          g = fleets.get(key)
        } else if (course.id === 'whitehawk') {
          const type = ['buggy', 'breaker', 'trail'][i]
          g = rivals[i + 3] ??= trafficCar(scene, catalogue.find((q) => q.type === type).id)
        } else g = rivals[i] ??= trafficCar(scene, [17, 6, 3][i])
        g.visible = true
        const t = { g, ...rivalStart(course, i) }
        t.y = drivingSurface(t.x, t.z, state.time, false)
        cars.push(t)
      }
      state.trial.place = 1 + cars.filter((t) => t.index > 1 || Math.hypot(t.x - P.x, t.z - P.z) > 6).length
    }
    if (!live && courses.some((c) => c.id === course.id)) pace.begin(state.trial, course.boat ?? carId())
    ring.visible = true
    hud.hidden = false
    signal.hidden = true
    signal.classList.remove('brake')
    hud.classList.toggle('distance', !!course.road || !!course.boat || !!state.trial.pace)
    time.textContent = 'Ready'
    gate()
    if (live) document.querySelector('#announce').style.opacity = 0
    else announce(course.name, 'Accelerate to start  ·  E to quit')
  }
  // Predict the next gate immediately between network samples. Only the
  // Worker can award it or record the finish. A miss restores the flag.
  function followGrid(run, p) {
    const { live, course } = run
    run.place = live.place
    const t = live.seconds()
    if (t < 0) return
    run.rolling = true
    run.time = live.me.finish ? live.me.finish / 1000 : t
    if (live.me.finish) return
    const i = run.index,
      confirmed = live.me.index
    if (confirmed >= i) {
      run.prediction = null
      run.index = confirmed
    } else if (t - run.prediction > 0.975) {
      run.index = confirmed
      run.prediction = null
      run.lastX = p.x
      run.lastZ = p.z
    }
    if (run.index < course.points.length - 1 && passedGate(run, p, course)) run.prediction ??= t
    if (run.index !== i) gate()
  }
  function step(dt) {
    const run = state.trial
    if (!run) return
    const { P, keys } = state
    if (P.walk || state.shop || state.ride) return clear()
    if (run.live) return followGrid(run, P)
    if (run.book) {
      const result = score(run, P, dt)
      if (result) state.result = result
      return
    }
    if (!run.rolling && (keys.w || keys.s || P.speed > 1.25)) {
      run.rolling = true
      if (run.pace) document.querySelector('#announce').style.opacity = 0
    }
    if (!run.rolling) return
    run.time += dt
    if (run.cars) runRivals(run, P, dt)
    if (run.time >= 3600) return clear()
    if (run.pace) pace.sample(run)
    if (run.course.id === 'deck-dash' && Math.abs(run.course.points[run.index][2] - P.y) > 1.14) {
      run.lastX = P.x
      run.lastZ = P.z
      return
    }
    if (!passedGate(run, P, run.course)) return
    if (run.pace) pace.split(run)
    if (run.index < run.course.points.length) return gate()
    const best = !run.prior || run.time < run.prior
    if (best)
      try {
        localStorage.setItem(scoreKey(run.course), String(run.time))
      } catch {}
    if (run.pace) {
      clear()
      pace.end(run, best)
      return
    }
    if (run.cars) {
      const place = run.cars.filter((t) => t.finish && t.finish <= run.time).length + 1
      const title = ['Victory', 'Second place', 'Third place', 'Fourth place'][place - 1]
      state.result = { id: run.course.id, place, time: run.time }
      announce(title, run.course.name + '  ·  ' + formatTime(run.time) + (best ? '  ·  Personal best' : ''))
      if (place === 1)
        try {
          localStorage.setItem('brighton.won.v1.' + run.course.id, '1')
        } catch {}
    } else
      announce(
        formatTime(run.time),
        best ? 'Personal best  ·  ' + run.course.name : 'Best  ' + formatTime(run.prior),
      )
    clear()
  }
  // Give the player a braking reference before a blind turn. Distance
  // follows the gates, so a bend across the block never appears early.
  function readAhead({ course, index }) {
    const { points, turns, remaining } = course
    const [x, z] = points[index]
    const { P } = state
    const d = Math.hypot(x - P.x, z - P.z)
    const gap = remaining[index] + d
    hud.style.setProperty('--travel', Math.max(0, Math.min(1, 1 - gap / course.length)).toFixed(4))
    const active = Math.atan2(x - P.x, P.z - z) - P.angle
    const angle = Math.atan2(Math.sin(active), Math.cos(active))
    let label = '',
      warning = false
    if (Math.abs(angle) > 1.93 && P.speed > 1.2) {
      label = 'Turn back   ·   ' + Math.round(d) + ' m'
      warning = true
    } else {
      for (let i = index; i < points.length; i++) {
        const dist = gap - remaining[i]
        if (dist > Math.max(80, P.speed * 4.1)) break
        if (i === points.length - 1) {
          label = 'Finish    ' + Math.ceil(dist) + ' m'
          break
        }
        if (Math.abs(turns[i]) < 0.46) continue
        const left = turns[i] < 0,
          tight = Math.abs(turns[i]) > 0.94
        const alert = course.speeds[i]
        warning = P.speed > Math.sqrt(alert * alert + Math.max(0, dist - course.r - 4) * 16)
        label =
          (left ? (tight ? '↰  Left' : '↖  Bear left') : tight ? '↱  Right' : '↗  Bear right') +
          '   ' +
          Math.ceil(dist) +
          ' m' +
          (warning ? '   ·   Brake' : '')
        break
      }
    }
    signal.hidden = !label
    signal.classList.toggle('brake', warning)
    if (signal.textContent !== label) signal.textContent = label
  }
  function draw(rain) {
    const run = state.trial
    pace.draw(run)
    if (!run) return
    if (run.book) {
      meet.draw(run.book, state.P, state.time)
      timing.draw(run.book, state.P, run.cars[0])
      return
    }
    let scale = 1
    if (run.course.boat || (run.course.amphibious && ring.position.y === -9.16)) {
      const { x, z } = ring.position
      const { P } = state
      const distance = Math.hypot(P.x - x, P.z - z)
      scale = Math.min(10, 1.1 + distance * 0.016)
      const a = ring.rotation.y
      for (const flag of flags) {
        const offset = flag.post.position.x
        flag.bob(x + Math.cos(a) * offset, z - Math.sin(a) * offset, state.time, rain)
      }
    }
    indicator.scale.setScalar(scale)
    if (run.rolling) time.textContent = formatTime(run.time)
    if (run.pace && run.rolling) readAhead(run)
    if (run.cars || run.live) {
      const { course, index, place } = run
      if (course.road || course.boat) readAhead(run)
      const progress =
        course.laps === 1
          ? index + ' / ' + course.gates
          : 'Lap ' + Math.ceil(index / course.gates) + ' / ' + course.laps
      const line =
        place +
        ['', 'st', 'nd', 'rd', 'th'][place] +
        (run.live ? ' / ' + run.live.rows.length : '') +
        '  ·  ' +
        progress
      if (count.textContent !== line) count.textContent = line
    }
    if (
      (run.course.boat || run.course.amphibious) &&
      (!run.pace || run.rolling) &&
      !signal.classList.contains('brake')
    ) {
      const { P } = state
      const dx = ring.position.x - P.x,
        dz = P.z - ring.position.z
      const delta = Math.atan2(dx, dz) - P.angle
      const offset = Math.atan2(Math.sin(delta), Math.cos(delta))
      const distant = Math.hypot(dx, dz) > 180
      if (Math.abs(offset) > 0.566 || distant || (!run.cars && !run.live)) {
        const back = Math.abs(offset) > 1.93
        const text = back
          ? 'Turn back'
          : Math.abs(offset) < 0.167
            ? '↑   Straight'
            : offset < 0
              ? '↖  Steer left'
              : '↗  Steer right'
        signal.hidden = false
        if (signal.textContent !== text) signal.textContent = text
      }
    }
    indicator.position.y = 3.417 + scale * 1.384 + Math.sin(state.time * 3.72) * 0.211
  }
  function trackCamera(camera) {
    const { P, trial } = state
    const { book, course, cars } = trial
    const v = cars[0]
    const dx = v.x - P.x,
      dz = v.z - P.z
    const a = course.line[2],
      s = Math.sin(a),
      c = Math.cos(a)
    const gap = Math.max(-4.8, Math.min(4.8, dx * s - dz * c))
    const wide = innerWidth < innerHeight
    // A low, moving three-quarter view from the seaward side. Keep the
    // lens in the track so no banner can pass between it and the cars.
    const u = book.stage === 'ready' ? 0 : Math.max(0, book.time)
    const distance = (wide ? 7.83 : 4.34) + 1.46 * Math.cos(u * 0.69)
    const shift = 2.78
    const height = (wide ? 2.427 : 1.137) + 0.624 * (1 - Math.cos(u * 0.804))
    camera.position.set(P.x + s * distance + c * shift, P.y + height, P.z - c * distance + s * shift)
    camera.lookAt(P.x - c * 1.246 + s * gap * 0.337, P.y + 0.651, P.z - s * 1.246 - c * gap * 0.337)
    camera.fov = wide ? 77 : 56
  }
  function key(code) {
    const { book } = state.trial
    if (code === 'KeyF') return true
    if (!['Space', 'KeyW', 'ArrowUp', 'Enter'].includes(code)) return false
    if (book.place && book.time - book.me.finish < 0.412) return true
    if (book.place || book.stage === 'timeout') {
      start(book.place === 1 ? heats[(book.plan.i + 1) % heats.length] : state.trial.course)
    } else trigger(book, state.P.speed)
    return true
  }
  clear()
  return {
    step,
    start,
    clear,
    draw,
    key,
    trackCamera,
    paceKey: pace.key,
    accelerate: (dt) => accelerate(state.trial, state.P, dt),
  }
}
