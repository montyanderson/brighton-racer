import './liveRaces.css'
import { races, seats } from '../worker/courses.mjs'
import { trafficInfo, models, boats } from '../worker/vehicles.mjs'
import { routeCard } from './atlas.js'
import { formatTime } from './trials.js'
import { start, raceSignal } from './audio.js'
const flag =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V4l5-1 6 2 5-1v10l-5 1-6-2-5 1"/><path d="M9 3v10m6-8v10M5 9l4-1 6 2 5-1"/></svg>'
const distance = (c) => (c.length < 1000 ? c.length + ' m' : (c.length / 1000).toFixed(2) + ' km')
const vehicle = (i) =>
  i == null ? 'Getting ready' : (boats[i] || (i === 40 ? models.gt : trafficInfo(i).spec)).name
const ordinal = ['', '1st', '2nd', '3rd', '4th']
const failure = {
  gone: 'That race has already started or closed.',
  full: 'The grid is full. Choose another race.',
  slow: 'Try again in a moment.',
  wait: 'Waiting for everyone to reach the grid.',
  busy: 'You already have a place on the grid.',
  expired: 'Race closed',
  changed: 'Vehicle changed',
  reset: 'Off course',
  'false-start': 'False start',
}
function order(a, b) {
  if (a.finish || b.finish) return (a.finish || Infinity) - (b.finish || Infinity)
  if (a.retired !== b.retired) return a.retired ? 1 : -1
  return b.index - a.index || a.gap - b.gap || a.slot - b.slot
}
export function liveRaces(state, send, announce) {
  const button = document.createElement('button')
  button.id = 'liveRaces'
  button.title = 'Live races (L)'
  button.setAttribute('aria-label', 'Live races')
  button.innerHTML = flag + '<span>Race</span>'
  button.hidden = true
  document.querySelector('.top').prepend(button)
  const box = document.createElement('dialog')
  box.id = 'lineup'
  box.setAttribute('aria-labelledby', 'gridTitle')
  box.innerHTML = `<header><div><small>BRIGHTON RACER / ONLINE</small><h1 id="gridTitle"></h1></div><button data-grid="exit" aria-label="Close">×</button></header>
 <div class="raceBody">
 <div class="chooseTrack">
 <div id="openRaces"></div>
 <div class="liveLabel">Choose a course</div>
 ${races.map((c, i) => `<button data-course="${i}"><b>${c.name}</b><span>${distance(c)}</span></button>`).join('')}
 </div>
 <div class="courseInfo">
 <canvas role="img" aria-label="Course preview"></canvas>
 <div class="briefing">
 <small></small><h2></h2><p></p>
 </div>
 <div id="drivers"></div>
 <div class="matchFoot">
 <div role="status"></div>
 <div class="gridButtons"><button data-grid="copy">Copy link</button><button data-grid="start">Create race</button></div>
 </div>
 </div></div>`
  document.body.append(box)
  const light = document.createElement('div')
  light.id = 'startLights'
  light.hidden = true
  light.innerHTML = '<div><i></i><i></i><i></i></div><b></b>'
  document.getElementById('hud').append(light)
  const q = (s) => box.querySelector(s),
    cmd = (s) => q('[data-grid="' + s + '"]')
  const status = q('[role=status]'),
    copy = cmd('copy'),
    go = cmd('start'),
    list = q('#openRaces')
  const title = q('h1'),
    courseName = q('h2'),
    sub = q('.briefing p'),
    preview = q('canvas'),
    stats = q('.briefing small')
  let id,
    session,
    pending = false,
    selected = 0,
    choice = '',
    last = '',
    timer,
    timeout,
    offset = 0,
    ping = Infinity
  const link = new URLSearchParams(location.search)
  const invite = link.get('grid')
  let direct = link.get('start') === 'live'
  if (direct)
    selected = Math.max(
      0,
      races.findIndex((c) => c.id === link.get('course')),
    )
  let invited = /^[a-f0-9]{8}$/.test(invite || '') ? invite : null
  const serverTime = () => performance.now() + offset
  const sync = () => send('sync', Math.round(performance.now()))
  const canOpen = () => id && !state.garage && !state.ride && !state.shop && !state.paused && !state.job
  function show() {
    if (!box.open) {
      for (const k of Object.keys(state.keys)) state.keys[k] = false
      box.showModal()
    }
  }
  function clearTimers() {
    clearInterval(timer)
    clearTimeout(timeout)
  }
  function hide() {
    clearTimers()
    box.close()
  }
  function setTrack(course, code = '') {
    choice = code
    selected = course
    const c = races[course]
    stats.textContent = [
      distance(c),
      c.laps > 1 ? c.laps + ' laps' : c.gates + ' gates',
      '2' + (seats(c) === 2 ? '' : '–4') + ' players',
    ].join('   /   ')
    sub.textContent = c.detail
    courseName.textContent = c.name
    preview.setAttribute('aria-label', c.name + ' route')
    for (const b of box.querySelectorAll('[data-course]')) {
      const chosen = +b.dataset.course === selected && (b.dataset.invite || '') === choice
      b.setAttribute('aria-pressed', String(chosen))
    }
    if (!session) {
      go.textContent = choice ? 'Join race' : 'Create race'
      go.disabled = pending
      status.textContent = choice
        ? 'Joining takes you to the starting line.'
        : 'Open to everyone online. Share the link once you’re on the grid.'
    }
    routeCard(preview, c)
  }
  new ResizeObserver(() => {
    if (box.open) routeCard(preview, races[selected])
  }).observe(preview)
  function browse() {
    if (!canOpen() || session || box.open) return
    start()
    state.epoch++
    box.dataset.screen = 'browse'
    title.textContent = 'Live races'
    list.replaceChildren()
    delete list.dataset.items
    copy.hidden = true
    go.hidden = false
    show()
    setTrack(selected)
    send('list')
    sync()
    timer = setInterval(() => {
      send('list')
      sync()
    }, 3400)
  }
  function showOpen(events) {
    if (!box.open || session || pending) return
    const content = events.length
      ? '<div class="liveLabel">Open races</div>' +
        events
          .map(
            ([code, i, n]) =>
              `<button data-invite="${code}" data-course="${i}"><b>${races[i].name}</b><span>${n}/${seats(races[i])} · Join</span></button>`,
          )
          .join('')
      : ''
    if (list.dataset.items !== content) {
      list.innerHTML = content
      list.dataset.items = content
      setTrack(selected, choice)
    }
    const pick = invited || choice
    if (pick) {
      const grid = events.find(([code]) => code === pick)
      if (!grid) {
        setTrack(selected)
        status.textContent = failure.gone
      } else if (invited) setTrack(grid[1], pick)
      invited = null
    }
  }

  function ranking(g) {
    const finished = !!g.me.finish
    const host = g.rows[0].id === id
    const rows = finished ? g.ranked : g.rows
    const screen = finished ? 'results' : 'grid'
    if (!box.open || box.dataset.screen !== screen) {
      clearTimers()
      box.dataset.screen = screen
      show()
      setTrack(g.course, g.code)
    }
    const c = races[g.course]
    title.textContent = finished ? ordinal[g.place] + ' place' : 'Starting grid'
    copy.hidden = finished
    go.hidden = !finished && !host
    go.disabled = !finished && (rows.length < 2 || rows.some((r) => !r.ready))
    go.textContent = finished ? 'Rematch' : 'Start race'
    sub.textContent = finished
      ? 'Your time   ' + formatTime(g.me.finish / 1000)
      : rows.length + ' / ' + seats(c) + ' on the grid'
    q('#drivers').innerHTML = rows
      .map((r, i) => {
        const desc = r.retired
          ? 'Retired'
          : r.finish
            ? formatTime(r.finish / 1000)
            : finished
              ? 'Racing'
              : r.ready
                ? 'Ready'
                : 'Joining…'
        return `<div class="${r.id === id ? 'self' : ''}"><small>${finished ? i + 1 : r.slot + 1}</small><strong>${r.id === id ? 'You' : 'Driver ' + r.id.slice(0, 4).toUpperCase()}</strong><span>${vehicle(r.car)}</span><b>${desc}</b></div>`
      })
      .join('')
    status.textContent = finished
      ? rows.some((r) => !r.finish && !r.retired)
        ? 'Waiting for the other drivers to finish.'
        : 'Race complete. Close to return to freeplay.'
      : !host
        ? 'The host will start the race.'
        : rows.length < 2
          ? 'Waiting for another player. Copy the link to invite a friend.'
          : 'Everyone can see the shared countdown.'
  }
  function leave(note = '', notify = true) {
    const active = !!session
    if ((active || pending) && notify) send('leave')
    pending = false
    session = null
    last = ''
    light.hidden = true
    hide()
    if (active) {
      state.stopTrial()
      state.epoch++
      announce(note || 'Race ended', 'Free roam')
    }
  }
  function receive(g) {
    if (session && pending && session.me.finish && g.code !== session.code) {
      session = null
      last = ''
    }
    if (!session) {
      if (!pending) return
      pending = false
      clearTimers()
      const me = g.rows.find((r) => r.id === id)
      if (!me) return
      const live = {
        ...g,
        slot: me.slot,
        me,
        seconds: () => (session?.go ? (serverTime() - session.go) / 1000 : -Infinity),
      }
      state.startTrial(races[g.course], live)
      session = live
      sync()
    }
    if (g.code !== session.code) return
    const ranked = g.rows.slice().sort(order)
    const me = g.rows.find((r) => r.id === id)
    if (!me) return leave('Race closed', false)
    Object.assign(session, g, { ranked, me, place: ranked.indexOf(me) + 1 })
    if (!g.go || me.finish) ranking(session)
    else if (box.open) {
      hide()
      sync()
    }
  }
  function message(op, now, payload) {
    if (op === 'sync') {
      const t = performance.now(),
        ms = t - payload
      if (ms < ping + 1) {
        ping = ms
        offset = now - (payload + t) * 0.5
      }
    } else if (op === 'list') showOpen(payload)
    else if (op === 'grid') {
      if (!Number.isFinite(ping)) offset = now - performance.now()
      receive(payload)
    } else if (op === 'out') {
      if (session) leave(failure[payload], false)
    } else if (op === 'grid-error') {
      pending = false
      clearTimeout(timeout)
      go.disabled = false
      status.textContent = failure[payload] || 'Could not open this race.'
    }
  }
  function enter() {
    if (pending) return
    start()
    if (session) {
      if (!session.me.finish) {
        send('start')
        return
      }
    }
    pending = true
    go.disabled = true
    status.textContent = 'Joining the grid…'
    sync()
    if (session) send('again')
    else if (choice) send('join', choice)
    else send('create', selected)
    timeout = setTimeout(() => {
      pending = false
      send('leave')
      go.disabled = false
      status.textContent = 'The grid didn’t respond. Try again.'
    }, 8900)
  }
  async function share() {
    if (!session) return
    const url = new URL('/', location.origin)
    url.searchParams.set('grid', session.code)
    try {
      await navigator.clipboard.writeText(url.href)
      status.textContent = 'Link copied. Send it to a friend before starting.'
    } catch {
      const field = document.createElement('input')
      field.readOnly = true
      field.value = url.href
      field.setAttribute('aria-label', 'Race link')
      status.replaceChildren(field)
      field.focus()
      field.select()
    }
  }
  button.onclick = () => {
    button.blur()
    browse()
  }
  cmd('exit').onclick = () => leave()
  box.oncancel = (e) => {
    e.preventDefault()
    leave()
  }
  go.onclick = enter
  copy.onclick = share
  q('.chooseTrack').onclick = (e) => {
    const b = e.target.closest('[data-course]')
    if (b && !pending) setTrack(+b.dataset.course, b.dataset.invite || '')
  }
  function update() {
    button.hidden = !canOpen() || !!session || !!state.work || !!state.trial || !!state.drift
    if (!session) return
    const t = session.seconds()
    if (!Number.isFinite(t) || t > 1.07) {
      light.hidden = true
      return
    }
    const n = t < 0 ? Math.ceil(-t) : 0
    if (n === last) return
    last = n
    light.hidden = false
    light.dataset.step = n
    light.querySelector('b').textContent = n > 3 ? 'READY' : n || 'GO'
    if (n <= 3) raceSignal(n === 0)
  }
  function input(k, down) {
    if (!down) return false
    if (box.open) return true
    if (k === 'KeyL' && !button.hidden) {
      browse()
      return true
    }
    if (!session) return false
    if (k === 'KeyE' || k === 'Escape') {
      leave()
      return true
    }
    return ['KeyM', 'KeyP', 'KeyR', 'KeyF', 'KeyG'].includes(k) || /^Digit/.test(k)
  }
  return {
    update,
    input,
    message,
    get browsing() {
      return box.open && !session
    },
    get busy() {
      return !!session || box.open
    },
    get active() {
      return !!session
    },
    get hold() {
      return !!session && (session.seconds() < 0 || !!session.me.finish)
    },
    connect(key) {
      id = key
      ping = Infinity
      sync()
      update()
      if (invited || direct) browse()
      direct = false
    },
    disconnect() {
      id = null
      if (box.open || session) leave('Connection lost', false)
      button.hidden = true
    },
  }
}
