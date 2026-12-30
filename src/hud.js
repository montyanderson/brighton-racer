import { airScale, flightChart } from './flightChart.js'
import { activities, dismissPreview, previewRoute, previewPoints, fitPreview } from './activities.js'
import { jumps } from './jumps.js'
import { listings, plazaName } from './marketPlan.js'
import { stops } from './coast.js'
import { stores } from './interiors.js'
import { navigation } from './routes.js'
import { logoCard } from './frontage.js'
import { data, survey, starts, nearest, outer, shops } from './streets.js'
import { transit } from './streetlife.js'
import { models } from './car.js'
import { base, chart as view, resizeMap, locate, gestures } from './atlas.js'
let mode = 'Streets',
  query = ''
// Search uses the same frontage objects as the enter/leave system. Keep
// the original points for businesses that do not have a mapped frontage.
const districtPlaces = outer.shops.slice()
outer.fronts.forEach(([index], j) => {
  districtPlaces[index] = shops.outer[j]
})
const walkIn = new Set(stores)
let roadIndex
function directory(state) {
  const list = el('directory')
  dismissPreview(state, mode === 'Play' ? null : draw)
  el('activityTypes').hidden = mode !== 'Play'
  list.replaceChildren()
  list.scrollTop = 0
  function item(title, detail, fn, tag = '', meter) {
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
      const mark = logoCard(title)
      if (mark) {
        button.append(mark)
        button.className = 'marked'
      }
    }
    button.onclick = fn
    list.append(button)
    return button
  }
  el('search').hidden = mode !== 'Places' && mode !== 'Parks'
  el('findPlace').setAttribute('aria-label', 'Find a business or street')
  el('findPlace').placeholder = mode === 'Parks' ? 'Find a park or garden' : 'Find a business or street'
  el('controls').hidden = mode !== 'Controls'
  el('mapTitle').textContent = mode
  document.querySelectorAll('#modes button').forEach((b) => b.classList.toggle('hot', mode === b.textContent))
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
    const sights = [
      ...survey.sites.map(([name, x, z]) => [name, nearest(x, z).name, x, z]),
      ...stops.map(([, name, x, z, , label]) => [name, label, x, z]),
    ].map(([name, street, x, z]) => [x, z, 0, 0, name, 'landmark', street, '', x, z])
    const normalize = (s) =>
      s
        .toLowerCase()
        .replace(/[’'.]/g, '')
        .replace(/jamess/g, 'james')
        .replace(/old stine/g, 'old steine')
        .replace(/gardener/g, 'gardner')
    const term = normalize(query)
    if (term) {
      if (!roadIndex) {
        roadIndex = new Map()
        for (const [name, , pts] of data.roads) {
          if (!name) continue
          const [x, z] = pts[Math.floor(pts.length / 2)]
          if (!roadIndex.has(name))
            roadIndex.set(name, [x, z, 0, 0, name, 'street', 'Brighton & Hove', '', x, z])
        }
      }
      sights.push(...roadIndex.values())
      for (const [kind, x, z, name] of transit) {
        if (kind === 'rail' && ['Brighton Station', 'Hove Station'].includes(name)) continue
        sights.push([
          x,
          z,
          0,
          0,
          name,
          kind === 'rail' ? 'station' : 'bus stop',
          nearest(x, z).name,
          '',
          x,
          z,
        ])
      }
    }
    const results = [...listings, ...data.shops, ...districtPlaces, ...sights].filter((p) =>
      normalize([p[4], p[5], p[6], p[7]].join(' ')).includes(term),
    )
    const found = [],
      seen = new Map()
    for (const p of results) {
      const key = normalize(p[4])
      const group = seen.get(key) || []
      if (group.some((t) => Math.hypot(t[0] - p[0], t[1] - p[1]) < 18)) continue
      group.push(p)
      seen.set(key, group)
      found.push(p)
    }
    const dist = (p) => Math.hypot(p[8] - state.focus.x, p[9] - state.focus.z)
    const score = (p) => (term && !normalize(p[4]).startsWith(term) ? 1 : 0)
    found.sort((a, b) => score(a) - score(b) || dist(a) - dist(b))
    el('count').textContent = found.length + ' places'
    for (let place of found.slice(0, 250)) {
      const [x, z, , , name, kind, street, num] = place
      if (listings.includes(place)) {
        const n = place[10]
        item(
          name,
          n ? plazaName + ' · ' + num + ' · ' + kind : 'Marshalls Row · Walk through to Ditchling Road',
          () => state.visitMarket(n),
          state.marketStops.has(n) ? 'Visited' : 'Walk',
        )
        continue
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
        Math.round(dist(place)) + ' m',
      )
    }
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
        player.kind === -4
          ? 'Flying'
          : player.kind === -3
            ? 'In a shop'
            : player.kind === -2
              ? 'On foot'
              : 'Driving'
      item(
        name,
        player.target ? tag + ' · ' + nearest(player.target.x, player.target.z).name : 'Joining…',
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
    for (const spec of Object.values(models).filter((s) => s.power)) {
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
      if (active || car) card.append(state.portrait(active ? null : car))
    }
  }
}
export function setupMap(state) {
  document.body.classList.add('brighton')
  const panel = document.querySelector('#pause section>div')
  panel.querySelector('h1').id = 'mapTitle'
  panel.querySelector('.legend').remove()
  panel.querySelector('h2').remove()
  const nav = document.createElement('div')
  nav.id = 'modes'
  for (let name of ['Streets', 'Play', 'Places', 'Parks', 'Cars', 'Players', 'Controls']) {
    let btn = document.createElement('button')
    btn.textContent = name
    btn.onclick = () => {
      if (mode !== name) el('findPlace').value = query = ''
      mode = name
      directory(state)
    }
    nav.append(btn)
  }
  panel.querySelector('h1').after(nav)
  nav.insertAdjacentHTML(
    'afterend',
    '<div id="activityTypes" role="group" aria-label="Activity type" hidden></div><div id="search"><input id="findPlace" placeholder="Find a business or street" type="search" aria-label="Find a business or street"><small id="count"></small></div><div id="directory"></div>',
  )
  el('findPlace').oninput = (e) => {
    query = e.target.value
    directory(state)
  }
  el('map').width = el('map').height = 1200
  const article = document.createElement('article')
  el('map').replaceWith(article)
  article.append(elMap)
  article.insertAdjacentHTML(
    'beforeend',
    '<div id="caption">Click the map to mark a destination</div><small class="attribution">© OpenStreetMap contributors · ODbL</small><small class="credit"></small>',
  )
  window.addEventListener('resize', fitPreview)
  gestures(elMap, state, draw, () => dismissPreview(state))
  el('mini').onclick = () => state.action('KeyM', true)
  el('caption').textContent = 'Drag to pan · Tap a pin or street to route'
  article.querySelector('.credit').textContent =
    'Brighton · LiDAR © Environment Agency 2022 · Open Market trader map © Brighton Open Market'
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
for (let i = 0; i < 24; i++)
  el('rpm')
    .appendChild(document.createElement('b'))
    .style.setProperty('--deg', -125 + (i * 250) / 23 + 'deg')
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
  ['Drag', 'Look around'],
  ['N', 'Cycle time of day'],
  ['T', 'Toggle rain'],
  ['H', 'Hide or show HUD'],
  ['R', 'Repair & recover'],
  ['M · Esc', 'Map / pause'],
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
        ? airScale
        : state.drift
          ? Math.min(4.82, 148 / state.drift.course.r)
          : afloat
            ? 0.463
            : 1.55,
    a = big ? 0 : camAngle,
    x = big ? view.x : focus.x,
    z = big ? view.z : focus.z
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
  base(g, big, x, z, big ? previewPoints() : null, flight ? 5632 : afloat ? 1940 : 628)
  if (big && previewRoute(g)) return
  if (!big && !flight)
    for (const c of state.nearbyCars ?? state.traffic) if (c.g.visible) dot('#f6f6f9', c.x, c.z, 3)
  g.lineJoin = 'round'
  g.lineWidth = big ? 6 : 4
  g.strokeStyle = '#e8c489'
  if (wp) {
    const path = flight ? [] : navigation(focus, wp)
    g.beginPath()
    g.moveTo(focus.x, focus.z)
    for (const n of path) g.lineTo(n.x, n.z)
    g.lineTo(wp.x, wp.z)
    g.lineWidth = big ? 6 / view.scale : 11
    g.strokeStyle = '#241f16'
    g.stroke()
    g.lineWidth = big ? 3.4 / view.scale : 7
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
    } else r = (c === '#ffce43' ? 7 : 5) / view.scale
    if (afloat || (!big && flight)) r *= 1.55 / scale
    dot('#14182a', X, Z, r + (big ? 2 / view.scale : flight ? 4 / scale : 2))
    dot(c, X, Z, r)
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
      if (!big && Math.hypot(j.x - x, j.z - z) > 120) continue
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
    const s = (flight ? 1.731 : 2.4335) / scale
    g.scale(s, s)
  }
  g.beginPath()
  g.moveTo(0, -14)
  g.lineTo(10, 10)
  g.lineTo(0, 6)
  g.lineTo(-10, 10)
  g.closePath()
  g.fillStyle = '#fff'
  g.strokeStyle = '#101321'
  g.lineWidth = 4
  g.stroke()
  g.fill()
  if (!big) {
    g.resetTransform()
    g.fillStyle = '#fff'
    g.font = '800 25px Barlow'
    g.textAlign = 'center'
    const d = Math.min(223 / (Math.abs(Math.sin(a)) || 0.001), 137 / (Math.abs(Math.cos(a)) || 0.001)),
      X = 250 - Math.sin(a) * d,
      Y = 164 - Math.cos(a) * d
    dot('#151b29df', X, Y, 19)
    g.fillStyle = '#fff'
    g.fillText('N', X, Y + 9)
  }
}
export function menu(state) {
  el('pause').hidden = !state.paused
  if (!state.paused) return dismissPreview(state)
  locate(elMap, state.focus, state.wp)
  el('caption').textContent = state.wp
    ? state.wp.label || 'Waypoint'
    : 'Drag to pan · Tap a pin or street to route'
  directory(state)
  draw(state, true)
}
export function hud(state) {
  const { P, moved, keys, focus } = state
  if (state.wp?.follow) {
    state.wp.x = state.wp.follow.x
    state.wp.z = state.wp.follow.z
  }
  draw(state, false)
  const wp = state.wp,
    sign = el('turn')
  const routePoint = !P.walk && wp?.path?.find((q) => Math.hypot(q.x - P.x, q.z - P.z) > 12)
  const wrongWay =
    routePoint &&
    (routePoint.x - P.x) * Math.sin(P.angle) - (routePoint.z - P.z) * Math.cos(P.angle) <
      -0.58 * Math.hypot(routePoint.x - P.x, routePoint.z - P.z)
  const turn = wp?.turn
  sign.hidden = P.walk || (!turn && !wrongWay)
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
  el('cockpit').style.display = P.mode === 2 && !keys.rear ? 'block' : 'none'
  el('bag').style.transform = 'scale(' + Math.min(1, P.bag, (2.6 - P.bag) * 10) + ')'
  el('location').textContent = state.district
  el('gauges').hidden = P.walk
  const speed = String(Math.round(P.speed * 2.237)).padStart(3, '0')
  if (el('speed').dataset.shown !== speed) {
    el('speed').dataset.shown = speed
    el('speed').innerHTML = speed.replace(/^0{1,2}/, '<em>$&</em>')
  }
  if (state.vehicle && el('vehicle').textContent !== state.vehicle) el('vehicle').textContent = state.vehicle
  el('gear').textContent = P.gear
  const heat = el('heat')
  heat.textContent = '★'.repeat(P.heat)
  heat.dataset.status = !P.heat
    ? ''
    : P.custody > 0
      ? 'Move!  ·  Arrest in ' + (3 - P.custody).toFixed(1) + ' s'
      : P.timer < 8 + 2 * P.heat
        ? 'Losing patrol  ·  ' + Math.ceil(P.timer) + ' s'
        : P.charge
  el('damage').textContent = P.damage > 6 ? 'DAMAGE  ' + Math.floor(P.damage) + '%   ·   R TO REPAIR' : ''
  Array.from(el('rpm').children).forEach(
    (b, i) => (b.style.background = i < P.rpm * 24 ? (i > 19 ? '#ff5940' : '#ffce43') : '#ffffff45'),
  )
  const d = state.wp ? Math.round(Math.hypot(state.wp.x - focus.x, state.wp.z - focus.z)) : 0
  const { job, target } = state
  let help = P.walk
    ? job
      ? '<strong>' +
        job.spec.name +
        '</strong> <progress max="1" value="' +
        (job.elapsed / (job.approach + job.duration)).toFixed(2) +
        '"></progress>'
      : target
        ? '<kbd>F</kbd> ' + target.label + ' ' + target.spec.name
        : moved
          ? ''
          : 'Walk up to a car to get in'
    : !moved
      ? matchMedia('(pointer:coarse)').matches
        ? ''
        : '<kbd>WASD</kbd> Drive <kbd>F</kbd> Exit <kbd>M</kbd> Map'
      : d
        ? '◆ &nbsp; ' + d + ' m'
        : ''
  if (!P.walk && P.spec?.bike && !state.trial && !state.work && !state.drift && !d && !P.afloat && !moved) {
    help = matchMedia('(pointer:coarse)').matches
      ? 'Hold ↑ and Boost for a wheelie'
      : '<kbd>W + Shift</kbd> Wheelie <kbd>F</kbd> Dismount'
  }
  if (state.drift) {
    const msg = state.drift.started
      ? 'Slide through gold gates  ·  E  Leave'
      : matchMedia('(pointer:coarse)').matches
        ? 'Hold ↑, tap Drift, then steer'
        : 'Hold W + Space, then steer  ·  E  Leave'
    if (el('help').textContent !== msg) el('help').textContent = msg
  } else if (state.work) {
    const msg = state.work.hint || state.work.route.name
    if (el('help').textContent !== msg) el('help').textContent = msg
  } else if (state.serviceHelp) {
    if (el('help').textContent !== state.serviceHelp) el('help').textContent = state.serviceHelp
  } else if (state.railHelp) {
    if (el('help').textContent !== state.railHelp) el('help').textContent = state.railHelp
  } else if (!P.walk && P.air > 0.14) {
    el('help').textContent =
      'Airborne  ·  ' + Math.round(Math.hypot(P.x - P.takeoffX, P.z - P.takeoffZ)) + ' m'
  } else if (!P.walk && P.spec?.bike && P.stunt > 1 && !P.afloat) {
    el('help').textContent = 'Wheelie  ·  ' + P.stunt.toFixed(1) + ' m'
  } else if (!P.walk && state.stunt?.until > state.time) {
    el('help').textContent =
      (state.stunt.record ? 'New best  ' : 'Jump  ') +
      state.stunt.metres.toFixed(1) +
      ' m  ·  ' +
      state.stunt.seconds.toFixed(2) +
      ' s' +
      (state.stunt.record ? '' : '  ·  Best ' + state.best.toFixed(1) + ' m')
  } else if (!P.walk && P.spec?.bike && state.wheelie?.until > state.time && !P.afloat && !state.trial) {
    const r = state.wheelie
    el('help').textContent =
      (r.record ? 'New best  ·  ' : 'Wheelie  ·  ') +
      r.m.toFixed(1) +
      ' m  ·  ' +
      r.time.toFixed(2) +
      ' s' +
      (r.record ? '' : '  ·  Best ' + r.best.toFixed(1) + ' m')
  } else if (state.trial) {
    const { index, course } = state.trial
    const [x, z] = course.points[index]
    el('help').textContent =
      course.name +
      '  ·  ' +
      Math.round(Math.hypot(x - P.x, z - P.z)) +
      ' m' +
      (state.trial.live ? '  ·  E  Leave' : '')
  } else if (!P.walk && P.afloat) {
    el('help').textContent = P.spec.jet
      ? 'E  Speedboat   ·   C  View   ·   F  Car'
      : P.spec.boat
        ? 'E  Return to car   ·   C  View'
        : 'E  Jet ski   ·   Drive to shore or recover'
  } else if (state.trader) {
    el('help').textContent =
      'E  ' + state.trader.name + '  ·  Unit ' + state.trader.n + '  ·  ' + state.trader.kind
  } else if (state.inMarket && !state.target && !state.job && !state.door) {
    el('help').textContent =
      focus.y > 3.95
        ? 'Studios   ·   Stairs at either end'
        : P.walk
          ? 'C  View   ·   E  Visit a counter   ·   M  Find a trader'
          : 'F  Get out   ·   Visit the market'
  } else if (!P.walk && Math.hypot(P.x - starts[4][0], P.z - starts[4][1]) < 6) {
    el('help').textContent = 'F  Get out  ·  Walk to the Black Dove and press E'
  } else if (state.entrance) {
    el('help').textContent = 'Drive toward ' + state.entrance[4] + '  ·  E  Enter by car'
  } else if (state.door && !job) {
    const line =
      'E  Enter ' + state.door[4] + (target ? '   ·   F  ' + target.label + ' ' + target.spec.name : '')
    if (el('help').textContent !== line) el('help').textContent = line
  } else if (P.walk && state.district === 'Gardner Street' && !target && !job && !d) {
    el('help').textContent = 'Walk up to a shop  ·  E  Enter'
  } else if (d && !target && !job) {
    const dest = state.wp.label || state.wp.name || 'Waypoint'
    const line = '◆  ' + dest + '  ·  ' + (state.wp.remaining ?? d) + ' m'
    if (el('help').textContent !== line) el('help').textContent = line
  } else if (el('help').innerHTML !== help) el('help').innerHTML = help
}
