import { seaplaneKind } from '../worker/vehicles.mjs'
import { visiblePortraits } from './showroom.js'
import { mapMenu } from './mapMenu.js'
import { airScale, flightChart } from './flightChart.js'
import { activities, dismissPreview, previewRoute, previewPoints, fitPreview } from './activities.js'
import { stuntRamps as jumps } from './roofRuns.js'
import { listings, plazaName, studioListings } from './marketPlan.js'
import { stops } from './coast.js'
import { stores, leavingShop } from './interiors.js'
import { navigation } from './routes.js'
import { logoCard } from './frontage.js'
import { data, survey, starts, nearest } from './streets.js'
import { findPlaces } from './placeSearch.js'
import { models } from './car.js'
import { base, chart as view, resizeMap, locate, gestures, closeMap, radarLandmarks } from './atlas.js'
let mode = 'Streets',
  query = ''
const walkIn = new Set(stores)
let portraits
function directory(state) {
  portraits?.stop()
  portraits = null
  const list = el('directory')
  dismissPreview(state, mode === 'Play' ? null : draw)
  el('activityTypes').hidden = mode !== 'Play'
  list.replaceChildren()
  list.scrollTop = 0
  function item(title, detail, fn, tag = '', meter, place) {
    const button = document.createElement('button')
    const name = document.createElement('strong'),
      subtitle = document.createElement('small'),
      badge = document.createElement('b')
    name.textContent = title
    subtitle.textContent = detail
    badge.textContent = tag || '↗'
    button.append(name, subtitle, badge)
    if (meter) {
      for (let [key, value] of Object.entries(meter)) {
        const bar = document.createElement('div')
        bar.className = 'meter'
        bar.style.setProperty('--stat', value + '%')
        bar.textContent = key
        button.append(bar)
      }
    }
    if (mode === 'Places') {
      const mark = logoCard(place || title)
      if (mark) {
        button.append(mark)
        button.className = 'marked'
      }
    }
    button.onclick = () => {
      if (mode === 'Places' || mode === 'Players' || mode === 'Cars') {
        list.querySelector('[aria-current]')?.removeAttribute('aria-current')
        button.setAttribute('aria-current', 'true')
      }
      fn()
    }
    list.append(button)
    return button
  }
  el('search').hidden = mode !== 'Places' && mode !== 'Parks'
  el('findPlace').setAttribute('aria-label', 'Find a business or street')
  el('findPlace').placeholder = mode === 'Parks' ? 'Find a park or garden' : 'Find a business or street'
  el('controls').hidden = mode !== 'Controls'
  el('mapTitle').textContent = mode === 'Play' ? 'Activities' : mode
  el('count').textContent = ''
  if (list.dataset.mode !== mode) list.dataset.mode = mode
  document.querySelectorAll('#modes button').forEach((button) => {
    const selected = mode === button.textContent
    button.classList.toggle('hot', selected)
    button.setAttribute('aria-pressed', String(selected))
  })
  if (mode === 'Streets') {
    starts.forEach((entry, i) =>
      item(
        entry[3],
        [
          'Souvlaki Greekery · Prowler · Morley’s',
          'Gardens · Victoria Fountain',
          'Shopping district',
          'Shops · cafés',
          'Bar & cellar · leave your car',
          'Drive inside · hold W',
          'Drive inside · order at a kiosk',
        ][i],
        () => state.travel(i),
        String(i + 1),
      ),
    )
    item(plazaName, 'Marshalls Row · Covered market & studios', () => state.visitMarket(), '8')
    stops.forEach((s, i) => item(s[1], s[5], () => state.coast(s), i === 0 ? '9' : i === 1 ? '0' : 'Visit'))
    for (const shop of data.shops.slice(0, 4)) {
      item(shop[4], shop[7] + ' ' + shop[6] + ' · Visit on foot', () => state.visitFront(shop), 'Walk')
    }
    el('count').textContent = list.childElementCount + ' stops'
  } else if (mode === 'Play') {
    if (state.work)
      item(
        'Retry ' + state.work.route.name,
        'Restart this shift',
        () => state.startWork(state.work.route),
        'R',
      )
    if (state.trial)
      item(
        'Retry ' + state.trial.course.name,
        'Restart this event',
        () => state.startTrial(state.trial.course),
        'R',
      )
    activities(state, item, draw)
  } else if (mode === 'Parks') {
    const clean = (s) => s.toLowerCase().replace(/[’'.]/g, '')
    const results = survey.sites.filter(([title]) => clean(title).includes(clean(query)))
    el('count').textContent = results.length + ' spaces'
    el('findPlace').setAttribute('aria-label', 'Find a park or garden')
    for (const site of results) {
      const [name, x, z, , , , kind] = site
      item(
        name,
        'Visit on foot · ' + nearest(x, z).name,
        () => state.visitGarden(site),
        Math.round(Math.hypot(state.focus.x - x, state.focus.z - z)) + ' m',
      )
    }
  } else if (mode === 'Places') {
    const found = findPlaces(query, state.focus)
    el('count').textContent = found.length + (found.length === 1 ? ' place' : ' places')
    function addResult({ place, distance }) {
      const [x, z, , , name, kind, street, num] = place
      if (studioListings.includes(place)) {
        item(
          name,
          plazaName + ' · Upstairs studio directory',
          () => state.visitGarden([name, x, z, place[2], -60.82, -561.51]),
          'Walk',
          undefined,
          place,
        )
        return
      }
      if (listings.includes(place)) {
        const n = place[10]
        item(
          name,
          n ? plazaName + ' · ' + num + ' · ' + kind : 'Marshalls Row · Walk through to Ditchling Road',
          () => state.visitMarket(n),
          state.marketStops.has(n) ? 'Visited' : 'Walk',
          undefined,
          place,
        )
        return
      }
      item(
        name,
        [num, street].filter(Boolean).join(' ') +
          ' · ' +
          kind.replaceAll('_', ' ') +
          (street === 'A23' && ['Poundland', "McDonald's"].includes(name)
            ? ' · Drive in'
            : walkIn.has(place)
              ? ' · Walk in'
              : ''),
        () => {
          const r = nearest(x, z)
          state.wp =
            kind === 'landmark'
              ? {
                  x,
                  z,
                  label: name,
                }
              : {
                  x: r.x,
                  z: r.z,
                  label: name,
                }
          locate(elMap, state.focus, state.wp)
          draw(state, true)
          el('caption').textContent = name + ' · ' + street
        },
        Math.round(distance) + ' m',
        undefined,
        place,
      )
    }
    // Mount a small first page while typing. Keep the complete set
    // reachable, including less central results.
    let shown = 0
    function more() {
      const end = Math.min(found.length, shown + 60)
      while (shown < end) addResult(found[shown++])
      if (shown === found.length) return
      const next = document.createElement('button')
      next.className = 'more'
      next.textContent = 'Show more places'
      next.onclick = () => {
        const last = list.lastElementChild.previousElementSibling
        next.remove()
        more()
        last.nextElementSibling?.focus({ preventScroll: true })
      }
      list.append(next)
    }
    more()
  } else if (mode === 'Players') {
    if (!state.peers.size) {
      const empty = document.createElement('p')
      empty.textContent = state.connected
        ? 'You’re the first here. New drivers will appear on the map.'
        : 'Use the online button next to Brighton Racer to join.'
      list.append(empty)
    }
    for (const player of state.peers.values()) {
      const name = 'Driver ' + player.id.slice(0, 4).toUpperCase()
      const tag =
        player.kind === seaplaneKind
          ? 'Seaplane'
          : player.kind <= -5
            ? 'Riding'
            : player.kind === -4
              ? 'Flying'
              : player.kind === -3
                ? 'In a shop'
                : player.kind === -2
                  ? 'On foot'
                  : 'Driving'
      const overWater = player.kind === seaplaneKind && player.target?.y < -8.5
      item(
        name,
        player.target
          ? tag + ' · ' + (overWater ? 'English Channel' : nearest(player.target.x, player.target.z).name)
          : 'Joining…',
        () => {
          if (!state.peers.has(player.id) || !player.target) return
          state.wp = {
            x: player.target.x,
            z: player.target.z,
            follow: player,
            label: name,
          }
          el('caption').textContent = 'Following ' + name
          locate(elMap, state.focus, state.wp)
          draw(state, true)
        },
        'Follow',
      )
    }
  } else if (mode === 'Cars') {
    portraits = visiblePortraits(list, state)
    const available = Object.values(models).filter((s) => s.power)
    available.sort((a, b) => Number(b.name === state.vehicle) - Number(a.name === state.vehicle))
    for (const spec of available) {
      const active = spec.name === state.vehicle
      const owned = state.traffic.find((c) => c.rig?.spec === spec)
      const car =
        owned ||
        state.traffic
          .filter((c) => c.g.userData.spec === spec)
          .sort(
            (a, b) =>
              Math.hypot(a.x - state.focus.x, a.z - state.focus.z) -
              Math.hypot(b.x - state.focus.x, b.z - state.focus.z),
          )[0]
      const card = item(
        spec.name,
        active && !state.ride
          ? 'Current vehicle · Customise'
          : active
            ? 'Current vehicle'
            : owned
              ? 'Parked · select to locate'
              : 'Select to locate nearest',
        () => {
          if (active && !state.ride && !state.job) return state.openGarage()
          const pos = active ? state.P : car
          if (!pos) return
          state.wp = {
            x: pos.x,
            z: pos.z,
            label: spec.name,
            follow: pos,
          }
          locate(elMap, state.focus, state.wp)
          draw(state, true)
          el('caption').textContent = spec.name + ' marked on map'
        },
        active ? '●' : '◇',
        {
          Power: Math.round(spec.power * 85),
          Steering: Math.round(spec.steer * 87),
          Grip: Math.round(spec.grip * 83),
        },
      )
      card.classList.add('auto')
      if (active || car) portraits.add(card, active ? null : car)
      if (active) card.setAttribute('aria-current', 'true')
    }
    el('count').textContent = list.childElementCount + ' vehicles'
  }
  if (!el('search').hidden && !list.childElementCount) {
    const empty = document.createElement('p')
    empty.textContent = 'No matches. Try a shorter name.'
    list.append(empty)
  }
}
export function setupMap(state) {
  document.body.classList.add('brighton')
  el('mapSide').onanimationend = () => el('mapSide').classList.remove('entering')
  mapMenu((name) => {
    if (mode === name) return
    el('findPlace').value = query = ''
    mode = name
    directory(state)
    el('mapSide').classList.add('entering')
  })
  el('findPlace').oninput = (e) => {
    query = e.target.value
    directory(state)
  }
  window.addEventListener('resize', fitPreview)
  gestures(elMap, state, draw, () => dismissPreview(state))
  el('mini').onclick = () => state.action('KeyM', true)
  el('mini').onkeydown = (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
      e.stopPropagation()
      e.preventDefault()
      el('mini').click()
    }
  }
  el('caption').textContent = 'Drag to pan · Tap a pin or street to route'
}
const elMap = document.getElementById('map')
const el = (id) => document.getElementById(id)
let timeout
export function announce(a, b) {
  let node = el('announce')
  node.firstChild.textContent = a
  node.lastChild.textContent = b
  node.style.opacity = 1
  clearTimeout(timeout)
  timeout = setTimeout(() => (node.style.opacity = 0), 2300)
}
const bars = Array.from({ length: 24 }, () => el('rpm').appendChild(document.createElement('b')))
let lit = 0
const bearings = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
const coarse = matchMedia('(pointer:coarse)')
function label(id, value) {
  const node = el(id)
  if (node.textContent !== String(value)) node.textContent = value
}
function hide(id, off) {
  const node = el(id)
  if (node.hidden !== off) node.hidden = off
}
function instruments(state) {
  const { P, keys } = state
  const cockpit = P.mode === 2 && !keys.rear
  const mode = cockpit ? 'block' : 'none'
  if (el('cockpit').style.display !== mode) el('cockpit').style.display = mode
  if (cockpit) el('bag').style.transform = 'scale(' + Math.min(1, P.bag, (2.6 - P.bag) * 10) + ')'
  label('location', state.district)
  const angle = P.walk ? state.facing : P.angle
  label('heading', bearings[Math.round((angle * 4) / Math.PI) & 7])
  hide('gauges', !!P.walk)
  if (!P.walk) {
    const mode = P.air
      ? ''
      : !P.spec.boat && P.powerSlide > 0.4
        ? 'Drift'
        : P.stopping && P.speed > 1
          ? 'Brake'
          : keys.boost && keys.w && !keys.s && !keys.brake
            ? 'Boost'
            : ''
    label('driveMode', mode)
    label('speed', Math.round(P.speed * 2.237))
    if (state.vehicle) label('vehicle', state.vehicle)
    label('gear', P.gear)
    const fault = state.hot ? state.mechanical : state.tyreHelp || state.mechanical
    const attention = fault || P.damage > 6
    const n = el('damage')
    if (attention) {
      const help = coarse.matches ? ' · R' : state.work ? '  ·  R to retry' : '  ·  R to repair'
      label('damage', Math.floor(P.damage) + '% damage' + help + (fault ? '\n' + fault : ''))
      const heat = state.coolant ?? -1
      if (n.dataset.level !== String(heat)) {
        n.dataset.level = String(heat)
        n.style.setProperty('--temp', Math.max(0, heat) + '%')
      }
      n.classList.toggle('hot', !!state.hot)
    } else if (n.textContent) n.textContent = ''
    const revs = Math.min(bars.length, Math.max(0, Math.ceil(P.rpm * bars.length)))
    while (lit < revs) bars[lit++].classList.add('lit')
    while (lit > revs) bars[--lit].classList.remove('lit')
  }
  hide('heat', !P.heat)
  if (!P.heat) return
  const stars = el('wanted')
  if (stars.childElementCount !== state.patrol.length) {
    stars.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8L15 8.5L22 9.2L16.7 14.2L18.2 21.6L12 17.8L5.8 21.6L7.3 14.2L2 9.2L9 8.5Z"/></svg>'.repeat(
        state.patrol.length,
      )
  }
  if (stars.dataset.level !== String(P.heat)) {
    stars.dataset.level = P.heat
    stars.setAttribute('aria-label', 'Wanted level ' + P.heat + ' of ' + state.patrol.length)
    for (let i = 0; i < stars.children.length; i++) stars.children[i].classList.toggle('active', i < P.heat)
  }
  const status = P.custody > 0 ? 'arrest' : P.timer < 8 + 2 * P.heat ? 'evading' : 'pursuit'
  if (el('heat').dataset.status !== status) el('heat').dataset.status = status
  const fraction = status === 'arrest' ? P.custody / 3 : P.timer / (8 + 2 * P.heat)
  const ratio = String(Math.round(Math.max(0, Math.min(1, fraction)) * 100) / 100)
  if (el('escape').dataset.ratio !== ratio) {
    el('escape').dataset.ratio = ratio
    el('escape').firstElementChild.style.transform = 'scaleX(' + ratio + ')'
  }
  label(
    'charge',
    status === 'arrest'
      ? 'Move! Arrest in ' + (3 - P.custody).toFixed(1) + ' s'
      : status === 'evading'
        ? 'Losing patrol · ' + Math.ceil(P.timer) + ' s'
        : P.charge,
  )
}

// A parked player still sees approaching friends and patrols. Only moving
// the vehicle or camera needs a new radar image on every rendered frame.
let radarX = Infinity,
  radarZ = Infinity,
  radarYaw = Infinity,
  radarTime = -Infinity,
  radarDirection = Infinity,
  roadScale = 1.55
function radar(state) {
  const { focus, camAngle, time, P } = state
  const angle = P.walk ? state.facing : P.angle
  if (
    !state.wp &&
    !state.ride &&
    !state.trial &&
    !state.drift &&
    !P.heat &&
    time >= radarTime &&
    time - radarTime < 0.095 &&
    Math.abs(radarX - focus.x) < 0.06 &&
    Math.abs(radarZ - focus.z) < 0.06 &&
    Math.abs(camAngle - radarYaw) < 0.00055 &&
    Math.abs(angle - radarDirection) < 0.001
  )
    return
  // Give fast drivers a longer view down the next street. Ease between
  // scales over the same cached map, without repainting the whole city.
  const dt = Math.max(0, time - radarTime)
  const target = P.walk ? 1.68 : 1.55 - 0.35 * Math.min(1, Math.max(0, (P.speed - 9) / 34))
  roadScale += (target - roadScale) * (1 - Math.exp(-dt * 3.5))
  radarTime = time
  radarX = focus.x
  radarZ = focus.z
  radarYaw = camAngle
  radarDirection = angle
  draw(state, false)
}
const commands = [
  ['W A S D', 'Drive / walk'],
  ['Shift', 'Boost / sprint'],
  ['Space', 'Handbrake'],
  ['W + Space', 'Steer to drift'],
  ['Z · X · B', 'Roll / flip / 360 on a jump'],
  ['F', 'Exit / enter / steal'],
  ['E', 'Enter shop / interact'],
  ['G', 'Garage · Customise car'],
  ['C · Q', 'Camera / look back'],
  ['P', 'Photo mode'],
  ['Drag', 'Look around'],
  ['N', 'Cycle time of day'],
  ['T', 'Toggle rain'],
  ['K', 'Horn · Hold for a long blast'],
  ['I', 'Main beam · Dip headlights'],
  [', · .', 'Indicate left / right'],
  ['U', 'Hazard lights'],
  ['O', 'Raise or lower convertible roof'],
  ['O · [ / ]', 'Lift or unload · Adjust forks'],
  ['H', 'Hide or show HUD'],
  ['R', 'Repair & recover'],
  ['M · Esc', 'Map / pause'],
  ['← →', 'Switch map sections'],
  ['↑ ↓', 'Browse destinations'],
  ['/', 'Find a place on the map'],
]
el('controls').innerHTML = commands.map(([k, v]) => '<div>' + v + '<kbd>' + k + '</kbd></div>').join('')
export function draw(state, big) {
  const { P, camAngle, focus, patrol, wp } = state
  if (big && mode === 'Players') {
    const signature = Array.from(state.peers.values(), (p) => p.id + p.kind).join()
    if (el('directory').dataset.players !== signature) {
      const offset = el('directory').scrollTop
      directory(state)
      el('directory').scrollTop = offset
      el('directory').dataset.players = signature
    }
  }
  if (big && wp?.follow?.target) {
    wp.x = wp.follow.target.x
    wp.z = wp.follow.target.z
  }
  const flight = state.ride?.flight
  const afloat = !big && !P.walk && P.afloat
  const canvas = el(big ? 'map' : 'mini')
  if (big) resizeMap(canvas)
  const g = canvas.getContext('2d'),
    scale = big
      ? view.scale * view.dpr
      : flight
        ? flight.chartScale || airScale
        : state.drift
          ? Math.min(4.82, 148 / state.drift.course.r)
          : afloat
            ? 0.463
            : roadScale,
    a = big ? 0 : camAngle,
    // Let drivers see further up the road. Keep walking and specialist
    // displays centred, especially the gates on the flight chart.
    lead = big || flight || state.drift || afloat || P.walk || state.ride ? 0 : 31,
    x = big ? view.x : focus.x + (Math.sin(a) * lead) / scale,
    z = big ? view.z : focus.z - (Math.cos(a) * lead) / scale
  g.resetTransform()
  g.fillStyle = '#192630'
  g.fillRect(0, 0, canvas.width, canvas.height)
  g.translate(canvas.width / 2, canvas.height / 2)
  g.scale(scale, scale)
  g.rotate(-a)
  g.translate(-x, -z)
  const dot = (c, x, z, r) => {
    g.beginPath()
    g.arc(x, z, r, 0, Math.PI * 2)
    g.fillStyle = c
    g.fill()
  }
  base(g, big, x, z, big ? previewPoints() : null, flight ? 5632 : afloat ? 1940 : 762)
  if (big && previewRoute(g)) return
  if (!big && !flight && !afloat && !state.drift) {
    for (const c of state.nearbyCars ?? state.traffic) {
      if (!c.occupied || !c.g.visible) continue
      dot('#12202ac9', c.x, c.z, 3.4)
      dot('#ffffffe0', c.x, c.z, 2.1)
    }
    if (!wp && !state.trial && !state.work) radarLandmarks(g, x, z, a, scale, lead)
  }
  g.lineJoin = 'round'
  g.lineWidth = big ? 6 : 4
  g.strokeStyle = '#e8c489'
  if (wp) {
    const path = flight ? [] : navigation(focus, wp)
    g.beginPath()
    g.moveTo(focus.x, focus.z)
    for (const n of path) g.lineTo(n.x, n.z)
    g.lineTo(wp.x, wp.z)
    g.lineWidth = big ? 6 / view.scale : 15 / scale
    g.strokeStyle = '#241f16'
    g.stroke()
    g.lineWidth = big ? 3.4 / view.scale : 10 / scale
    g.strokeStyle = '#ffce43'
    g.stroke()
    g.strokeStyle = '#e8c489'
  }
  const marker = (X, Z, c, r) => {
    if (!big) {
      const dx = X - x,
        dz = Z - z,
        d = Math.max(
          1,
          (Math.abs(dx * Math.cos(a) + dz * Math.sin(a)) * scale) / (canvas.width / 2 - 17),
          (Math.abs(dz * Math.cos(a) - dx * Math.sin(a)) * scale) / (canvas.height / 2 - 17),
        )
      X = x + dx / d
      Z = z + dz / d
      r = Math.min(15, r * 1.55) / scale
    } else r = (c === '#ffce43' ? 7 : 5) / view.scale
    const border = big ? 2 / view.scale : 4 / scale
    dot('#0b131d', X, Z, r + border)
    dot(c, X, Z, r)
    if (c === '#ffce43') dot('#241d0e', X, Z, r * 0.39)
  }
  if (state.drift) {
    const { course, index } = state.drift
    g.beginPath()
    g.arc(course.x, course.z, course.r, 0, Math.PI * 2)
    g.fillStyle = '#c2cedd32'
    g.fill()
    g.strokeStyle = '#ffce43'
    g.lineWidth = 3.1 / scale
    g.stroke()
    const [x, z, r] = course.flags[index]
    for (let j = 0; j < course.flags.length; j++) {
      if (j !== index) dot('#f1efe8', course.flags[j][0], course.flags[j][1], 3.25 / scale)
    }
    g.beginPath()
    g.moveTo(x - Math.sin(r) * 5.3, z + Math.cos(r) * 5.3)
    g.lineTo(x + Math.sin(r) * 5.3, z - Math.cos(r) * 5.3)
    g.strokeStyle = '#ffc635'
    g.lineWidth = 7.66 / scale
    g.stroke()
    dot('#ffdb64', x, z, 7 / scale)
  }
  if (state.trial) {
    const { course, index } = state.trial
    for (const t of state.trial.cars || []) marker(t.x, t.z, '#ee83fa', 7)
    const ghost = state.trial.ghost
    if (ghost) marker(ghost.x, ghost.z, '#8ff7dd', 6)
    g.beginPath()
    g.moveTo(focus.x, focus.z)
    for (const [u, v] of course.points.slice(index)) g.lineTo(u, v)
    g.lineWidth = 3.4 / scale
    g.strokeStyle = '#ffcd41'
    g.stroke()
    marker(...course.points[index], '#ffce43', 8)
  }
  if (flight) flightChart(g, flight, scale, a, !big, marker)
  if (big || !flight)
    for (const j of jumps) {
      if (!big && ((j.high && !state.P.roof && !state.P.air) || Math.hypot(j.x - x, j.z - z) > 120)) continue
      const r = big ? 6 / view.scale : 5.5
      g.save()
      g.translate(j.x, j.z)
      g.rotate(a)
      dot('#152535', 0, 0, r * 1.4)
      g.strokeStyle = '#ffc354'
      g.lineWidth = r * 0.39
      for (const dy of [-0.1, 0.56]) {
        g.beginPath()
        g.moveTo(-r * 0.72, r * dy)
        g.lineTo(0, r * (dy - 0.57))
        g.lineTo(r * 0.72, r * dy)
        g.stroke()
      }
      g.restore()
    }
  for (let p of patrol) if (p.active) marker(p.g.position.x, p.g.position.z, '#ff314d', 6)
  if (wp) marker(wp.x, wp.z, '#ffce43', big ? 15 : 12)
  for (const player of state.peers.values()) {
    const pos = big ? player.target : player
    if (!player.target) continue
    marker(pos.x, pos.z, '#5ef4d1', big ? Math.max(14, 10 / scale) : 9)
    if (big) {
      g.font = '800 ' + 12 / view.scale + 'px Barlow'
      g.fillStyle = '#abffef'
      g.textAlign = 'center'
      g.fillText(player.id.slice(0, 4).toUpperCase(), pos.x, pos.z - 12 / view.scale)
    }
  }
  if (P.walk && (big || !flight)) marker(P.x, P.z, '#fff', 7)
  g.translate(focus.x, focus.z)
  g.rotate(P.walk ? state.facing : P.angle)
  if (big) g.scale(0.86 / view.scale, 0.86 / view.scale)
  else {
    const s = (flight ? 1.731 : 2.04) / scale
    g.scale(s, s)
    // A short view cone lets the arrow still show the vehicle heading
    // while looking to the side or using the rear camera.
    g.save()
    g.rotate(a - (P.walk ? state.facing : P.angle))
    g.beginPath()
    g.moveTo(0, 0)
    g.arc(0, 0, 44, -2.17, -0.97)
    g.closePath()
    g.fillStyle = '#fff7ce35'
    g.fill()
    g.restore()
    g.beginPath()
    g.arc(0, 0, 18.6, 0, Math.PI * 2)
    g.fillStyle = '#091119df'
    g.fill()
    g.strokeStyle = '#fffbedbf'
    g.lineWidth = 1.45
    g.stroke()
  }
  g.beginPath()
  if (flight?.p.plane) {
    g.moveTo(-2, -15)
    g.lineTo(2, -15)
    g.lineTo(3, -4)
    g.lineTo(14, 2)
    g.lineTo(14, 5)
    g.lineTo(2, 2)
    g.lineTo(2, 9)
    g.lineTo(6, 12)
    g.lineTo(6, 14)
    g.lineTo(-6, 14)
    g.lineTo(-6, 12)
    g.lineTo(-2, 9)
    g.lineTo(-2, 2)
    g.lineTo(-14, 5)
    g.lineTo(-14, 2)
    g.lineTo(-3, -4)
  } else {
    g.moveTo(0, -16)
    g.lineTo(11.7, 11)
    g.lineTo(0, 6)
    g.lineTo(-11.7, 11)
  }
  g.closePath()
  g.fillStyle = big ? '#fffbed' : '#ffcf46'
  g.strokeStyle = '#061820'
  g.lineWidth = 3.3
  g.stroke()
  g.fill()
  if (!big) {
    g.resetTransform()
    g.fillStyle = '#fff'
    g.font = '800 26px Barlow'
    g.textAlign = 'center'
    const d = Math.min(223 / (Math.abs(Math.sin(a)) || 0.001), 137 / (Math.abs(Math.cos(a)) || 0.001)),
      X = 250 - Math.sin(a) * d,
      Y = 164 - Math.cos(a) * d
    dot('#fffcf0dc', X, Y, 21)
    dot('#101c24', X, Y, 18.8)
    g.fillStyle = '#fff'
    g.fillText('N', X, Y + 9)
  }
}
export function menu(state) {
  el('pause').hidden = !state.paused
  el('hud').inert = state.paused
  if (!state.paused) {
    portraits?.stop()
    portraits = null
    closeMap(elMap)
    return dismissPreview(state)
  }
  locate(elMap, state.focus, state.wp)
  el('caption').textContent = state.wp
    ? state.wp.label || 'Waypoint'
    : 'Drag to pan · Tap a pin or street to route'
  directory(state)
  if (!previewPoints()) draw(state, true)
  if (!coarse.matches) el('modes').querySelector('.hot').focus({ preventScroll: true })
}
export function hud(state) {
  const { P, moved, focus } = state
  if (state.wp?.follow) {
    state.wp.x = state.wp.follow.x
    state.wp.z = state.wp.follow.z
  }
  if (document.body.classList.contains('cinematic')) {
    if (state.wp && !state.ride?.flight) navigation(focus, state.wp)
    return
  }
  radar(state)
  const wp = state.wp,
    sign = el('turn')
  const routePoint = !P.walk && wp?.path?.find((q) => Math.hypot(q.x - P.x, q.z - P.z) > 12)
  const wrongWay =
    routePoint &&
    (routePoint.x - P.x) * Math.sin(P.angle) - (routePoint.z - P.z) * Math.cos(P.angle) <
      -0.58 * Math.hypot(routePoint.x - P.x, routePoint.z - P.z)
  const turn = wp?.turn
  hide('turn', !!P.walk || (!turn && !wrongWay))
  if (!sign.hidden) {
    const metres = wrongWay ? 0 : Math.max(0, wp.remaining - turn.remaining)
    sign.classList.toggle('left', !wrongWay && !turn.right)
    const glyph = wrongWay
      ? 'M5 24V10A8 8 0 0 1 21 10V21M16 16L21 21L26 16'
      : 'M5 24V13Q5 8 10 8H23M17 2L23 8L17 14'
    const path = sign.querySelector('path')
    if (path.getAttribute('d') !== glyph) path.setAttribute('d', glyph)
    const distance = wrongWay ? 'Turn around' : metres < 5 ? 'Now' : 5 * Math.round(metres / 5) + ' m'
    const road = wrongWay ? state.district : turn.road
    const b = sign.querySelector('b'),
      label = sign.querySelector('small')
    if (b.textContent !== distance) b.textContent = distance
    if (label.textContent !== road) label.textContent = road
  }
  instruments(state)
  const d = state.wp ? Math.round(Math.hypot(state.wp.x - focus.x, state.wp.z - focus.z)) : 0
  const { job, target } = state
  let help = P.walk
    ? job
      ? '<strong>' +
        (job.tyre ? job.label + ' tyre' : job.spec.name) +
        '</strong> <progress max="1" value="' +
        (job.elapsed / (job.approach + job.duration)).toFixed(2) +
        '"></progress>'
      : target
        ? '<kbd>F</kbd> ' + target.label + ' ' + target.spec.name
        : moved
          ? ''
          : 'Walk up to a car to get in'
    : !moved
      ? coarse.matches
        ? ''
        : '<kbd>WASD</kbd> Drive <kbd>F</kbd> Exit <kbd>M</kbd> Map'
      : d
        ? '◆ &nbsp; ' + d + ' m'
        : ''
  if (!P.walk && P.spec?.bike && !state.trial && !state.work && !state.drift && !d && !P.afloat && !moved) {
    help = coarse.matches
      ? 'Hold ↑ and Boost for a wheelie'
      : '<kbd>W + Shift</kbd> Wheelie <kbd>F</kbd> Dismount'
  }
  let hint
  if (state.drift) {
    const msg = state.drift.started
      ? 'Slide through gold gates  ·  E  Leave'
      : coarse.matches
        ? 'Hold ↑, tap Drift, then steer'
        : 'Hold W + Space, then steer  ·  E  Leave'
    hint = msg
  } else if (state.work) {
    const msg = state.work.hint || state.work.route.name
    hint = msg
  } else if (state.forkHelp && !P.walk) {
    hint = state.forkHelp
  } else if (state.serviceHelp) {
    hint = state.serviceHelp
  } else if (state.railHelp) {
    hint = state.railHelp
  } else if (!P.walk && P.air > 0.14) {
    hint = 'Airborne  ·  ' + Math.round(Math.hypot(P.x - P.takeoffX, P.z - P.takeoffZ)) + ' m'
  } else if (!P.walk && P.spec?.bike && P.stunt > 1 && !P.afloat) {
    hint = 'Wheelie  ·  ' + P.stunt.toFixed(1) + ' m'
  } else if (!P.walk && state.stunt?.until > state.time) {
    hint =
      (state.stunt.rooftop ? 'Roof landing  ' : state.stunt.record ? 'New best  ' : 'Jump  ') +
      state.stunt.metres.toFixed(1) +
      ' m  ·  ' +
      state.stunt.seconds.toFixed(2) +
      ' s' +
      (state.stunt.record ? '' : '  ·  Best ' + state.best.toFixed(1) + ' m')
  } else if (!P.walk && P.roof) {
    hint = P.speed < 2.9 ? 'Rooftop  ·  F  Get out' : 'Rooftop'
  } else if (!P.walk && P.spec?.bike && state.wheelie?.until > state.time && !P.afloat && !state.trial) {
    const r = state.wheelie
    hint =
      (r.record ? 'New best  ·  ' : 'Wheelie  ·  ') +
      r.m.toFixed(1) +
      ' m  ·  ' +
      r.time.toFixed(2) +
      ' s' +
      (r.record ? '' : '  ·  Best ' + r.best.toFixed(1) + ' m')
  } else if (state.trial) {
    const { index, course } = state.trial
    const [x, z] = course.points[index]
    hint =
      course.name +
      '  ·  ' +
      Math.round(Math.hypot(x - P.x, z - P.z)) +
      ' m' +
      (state.trial.live ? '  ·  E  Leave' : '')
  } else if (!P.walk && P.afloat) {
    hint = P.spec.jet
      ? 'E  Speedboat   ·   C  View   ·   F  Car'
      : P.spec.boat
        ? 'E  Return to car   ·   C  View'
        : P.spec.amphibious
          ? 'Propellers engaged  ·  Drive ashore  ·  E  Jet ski'
          : 'E  Jet ski   ·   Drive to shore or recover'
  } else if (state.trader) {
    hint = 'E  ' + state.trader.name + '  ·  Unit ' + state.trader.n + '  ·  ' + state.trader.kind
  } else if (state.inMarket && !state.target && !state.job && !state.door) {
    hint =
      focus.y > 3.95
        ? 'Studios   ·   Stairs at either end'
        : P.walk
          ? 'C  View   ·   E  Visit a counter   ·   M  Find a trader'
          : 'F  Get out   ·   Visit the market'
  } else if (!P.walk && Math.hypot(P.x - starts[4][0], P.z - starts[4][1]) < 6) {
    hint = 'F  Get out  ·  Walk to the Black Dove and press E'
  } else if (state.entrance) {
    hint = 'Drive toward ' + state.entrance[4] + '  ·  E  Enter by car'
  } else if (state.door && !job) {
    const line =
      (leavingShop(state.door) ? 'E  Leave ' : 'E  Enter ') +
      state.door[4] +
      (target ? '   ·   F  ' + target.label + ' ' + target.spec.name : '')
    hint = line
  } else if (P.walk && state.district === 'Gardner Street' && !target && !job && !d) {
    hint = 'Walk up to a shop  ·  E  Enter'
  } else if (d && !target && !job) {
    const dest = state.wp.label || state.wp.name || 'Waypoint'
    const line = '◆  ' + dest + '  ·  ' + (state.wp.remaining ?? d) + ' m'
    hint = line
  }
  if (hint !== undefined) label('help', hint)
  else if (el('help').innerHTML !== help) el('help').innerHTML = help
}
