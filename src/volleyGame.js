import * as T from 'three'
import { mobile, safe } from './device.js'
import { advance, doubles, hitWindow, clamp, swing } from './volleyball.js'
import { sidesOnSand, activeCourt } from './beachPlayers.js'
import { courtSound, start } from './audio.js'
import './volley.css'

const marker = new T.RingGeometry(0.391, 0.483, 40).rotateX(-Math.PI / 2)
const ring = new T.MeshBasicMaterial({ color: 0xff5a18 })
const dot = new T.MeshBasicMaterial({ color: 0xffffff })
const centre = new T.CircleGeometry(0.117, 20).rotateX(-Math.PI / 2)
const quiet = new T.RingGeometry(0.56, 0.591, 36).rotateX(-Math.PI / 2)
const bestKey = 'brighton.volley.'
function records(hove, m) {
  const key = bestKey + (hove ? 'hove' : 'brighton')
  let best = 0,
    wins = 0
  try {
    const result = JSON.parse(localStorage.getItem(key) || '{}')
    best = clamp(+result.best || 0, 0, 999)
    wins = clamp(+result.wins || 0, 0, 99999)
    if (m) {
      best = Math.max(best, m.best)
      if (m.win === 1) wins++
      localStorage.setItem(key, JSON.stringify({ best, wins }))
    }
  } catch {
    /* Storage disabled. */
  }
  return { best, wins }
}
function scoreboard(court) {
  const board = document.createElement('div')
  board.id = 'volley'
  board.innerHTML = `
    <div class="vScore" aria-label="Beach doubles">
      <div class="vName">${court.name} <span>· &nbsp;Court ${court.number}</span></div>
      <div class="vTeams">
        <span>You</span><strong>0</strong><div class="vBadge"><svg viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="15.9"/>
        <path d="M18 18Q15 9 7 6M18 18Q26 23 33 19M18 18Q10 22 10 32M23 20Q24 9 14 3M12 24Q21 29 30 26M14 12Q5 16 5 26"/>
        </svg></div><strong>0</strong><span>${court.hove ? 'Hove' : 'Club'}</span>
      </div>
      <div class="vRule"></div>
    </div>
    <div class="vCall" role="status" hidden><span></span><b></b><em></em></div>
    <div class="vDeck">
      <button data-volley="aim" title="Place your shot" aria-label="Shot placement">
        <i></i><span>Aim</span>
      </button>
      <div class="vLine"><small></small><b></b><div class="vRail"><i></i></div></div>
      <button data-volley="hit"></button>
      <button data-volley="exit" title="Leave with E">Exit</button>
    </div>
    <div class="vHelp">${mobile ? 'Drag the target to aim &nbsp; · &nbsp; Tap when the bar reaches green' : 'W A S D &nbsp; Aim &nbsp; · &nbsp; Space &nbsp; Hit in the green &nbsp; · &nbsp; E &nbsp; Leave court'}</div>`
  document.querySelector('#hud').append(board)
  document.body.classList.add('volleyball')
  const one = (s) => board.querySelector(s)
  return {
    board,
    score: board.querySelectorAll('strong'),
    status: one('.vRule'),
    banner: one('.vCall'),
    eyebrow: one('.vCall span'),
    call: one('.vCall b'),
    detail: one('.vCall em'),
    rail: one('.vRail'),
    arrow: one('.vRail i'),
    tip: one('.vLine small'),
    cue: one('.vLine b'),
    exit: one('[data-volley=exit]'),
    hit: one('[data-volley=hit]'),
    aim: one('[data-volley=aim]'),
    pin: one('[data-volley=aim] i'),
  }
}
function set(node, s) {
  if (node.textContent !== String(s)) node.textContent = s
}
function readout(ui, m, record) {
  set(ui.score[0], m.score[1])
  set(ui.score[1], m.score[-1])
  const point = m.phase === 'point',
    finished = m.phase === 'over',
    serve = m.phase === 'serve',
    attack = hitWindow(m)
  const hit = attack && m.strike,
    ready = serve && m.serving === 1 && !m.go
  const time = attack ? clamp(m.t / m.duration, 0, 1) : 0
  const green = attack && m.duration - m.t <= 0.323 && m.duration - m.t >= 0.03
  const winners = m.win || (m.score[1] !== m.score[-1] && Math.max(m.score[1], m.score[-1]) >= 4)
  set(
    ui.status,
    finished
      ? 'Full time'
      : winners
        ? 'Match point'
        : m.rally > 1
          ? 'Rally  ' + m.rally
          : 'First to 5  ·  Win by 2  ·  Cap 7',
  )
  ui.banner.hidden = !point && !finished
  if (finished || point) {
    const won = m.point === 1
    set(ui.eyebrow, finished ? (m.hard ? 'Championship doubles' : 'Club doubles') : m.call)
    set(ui.call, finished ? (won ? 'You win' : 'Match lost') : won ? 'Your point' : 'Their point')
    set(
      ui.detail,
      finished
        ? 'Longest rally ' + m.best + '  ·  Club wins ' + record.wins
        : m.rally + (m.rally === 1 ? ' shot' : ' shots'),
    )
  }
  set(
    ui.tip,
    finished
      ? 'Best rally ' + record.best
      : ready
        ? 'Your serve'
        : attack
          ? 'Your set'
          : point
            ? m.call
            : m.phase === 'toss'
              ? 'Serve'
              : m.attacking < 0
                ? 'Defending'
                : 'In play',
  )
  set(
    ui.cue,
    finished
      ? 'Play again?'
      : point
        ? m.point === 1
          ? 'Well played'
          : 'Next point'
        : ready
          ? 'Place your shot'
          : serve || m.phase === 'toss'
            ? 'Get ready'
            : attack
              ? hit
                ? hit >= 0.73
                  ? 'Spike!'
                  : 'Lob'
                : green
                  ? 'Hit now'
                  : 'Wait for green'
              : m.attacking < 0
                ? 'Get ready'
                : 'Find a gap',
  )
  set(ui.hit, finished ? 'Replay' : ready ? 'Serve' : green ? 'Spike' : 'Hit')
  ui.hit.classList.toggle('ready', !!(ready || green || finished))
  ui.rail.classList.toggle('active', attack)
  ui.arrow.style.left = (time * 100).toFixed(2) + '%'
  ui.pin.style.left = (50 + 11.31 * m.aimX).toFixed(2) + '%'
  ui.pin.style.top = (8 + (-m.aimZ - 7.93) * -13.184).toFixed(2) + '%'
}

export function beachMatch(scene, court, player) {
  const ui = scoreboard(court)
  const root = new T.Group()
  root.name = 'Beach doubles'
  root.position.set(court.x, court.y, court.z)
  root.rotation.y = -court.a - Math.PI / 2
  scene.add(root)
  const actors = sidesOnSand(root, !safe)
  const target = new T.Group()
  root.add(target)
  for (const [geo, mat] of [
    [marker, ring],
    [centre, dot],
    [quiet, dot],
  ])
    target.add(new T.Mesh(geo, mat))
  activeCourt(court)
  const entry = [player.x, player.z, court.a + Math.PI / 2, court.y]
  const pos = new T.Vector3(),
    aim = new T.Vector3()
  let m,
    followX = 0,
    followY = 0,
    held = false,
    drag = null,
    loaded = 0,
    record = records(court.hove)
  const ride = { volley: true, name: court.name, step, camera, leave, look() {}, key, input }
  function begin() {
    m = doubles(court.hove, Date.now() >>> 0 || 7243)
    held = false
    drag = null
    followX = followY = 0
    ride.match = m
    loaded = performance.now()
    step({}, 0)
  }
  function input(code) {
    if (code !== 'Space') return
    if (m.phase === 'over') begin()
    else swing(m)
  }
  function key(code) {
    if (code === 'KeyR' || (code === 'Enter' && m.phase === 'over')) begin()
    return ['KeyE', 'KeyF', 'Escape'].includes(code)
  }
  function place(x, z) {
    m.aimX = clamp(x, -3.9, 3.9)
    m.aimZ = clamp(z, -7.93, -1.54)
  }
  function shift(e) {
    if (e.pointerId !== drag) return
    const rect = ui.aim.getBoundingClientRect()
    place(
      ((e.clientX - rect.left) / rect.width - 0.5) * 8.842,
      -7.93 + ((e.clientY - rect.top) / rect.height - 0.08) * 7.585,
    )
  }
  ui.aim.onpointerdown = (e) => {
    drag = e.pointerId
    ui.aim.setPointerCapture(drag)
    shift(e)
  }
  ui.aim.onpointermove = shift
  ui.aim.onlostpointercapture = () => {
    drag = null
  }
  ui.exit.onclick = () => {
    if (performance.now() - loaded > 310) ride.done = true
  }
  ui.hit.onpointerdown = (e) => {
    if (performance.now() - loaded < 189) return
    start()
    ui.hit.setPointerCapture(e.pointerId)
    input('Space')
    held = true
  }
  ui.hit.onlostpointercapture =
    ui.hit.onpointercancel =
    ui.hit.onpointerup =
      () => {
        held = false
      }
  ui.hit.onclick = (e) => {
    if (!e.detail) input('Space')
  }
  for (const button of ui.board.querySelectorAll('button'))
    button.addEventListener('click', () => button.blur())
  function step(keys, dt) {
    place(
      m.aimX + ((keys.d ? 1 : 0) - (keys.a ? 1 : 0)) * dt * 7.37,
      m.aimZ + ((keys.s ? 1 : 0) - (keys.w ? 1 : 0)) * dt * 5.94,
    )
    advance(m, dt, held || keys.brake)
    for (const signal of m.events) {
      if (signal === 'over') record = records(court.hove, m)
      else courtSound(signal)
    }
    const k = 1 - Math.exp(-dt * 5.2)
    followX += (m.ball.x * 0.312 - followX) * k
    followY += (clamp(m.ball.y - 1.7, 0, 3.9) * 0.199 - followY) * k
    target.visible = m.phase !== 'point' && m.phase !== 'over'
    target.position.set(m.aimX, 0.051, m.aimZ)
    target.scale.setScalar(1 + Math.sin(m.age * 6.482) * 0.092)
    actors(m, dt)
    readout(ui, m, record)
    return 'E  Leave court'
  }
  function camera(cam) {
    const portrait = clamp((1.146 - cam.aspect) / 0.65, 0, 1)
    cam.fov = Math.min(85, Math.max(47.22 + 8 * portrait, (Math.atan(0.302 / cam.aspect) * 360) / Math.PI))
    pos.set(followX * 0.42, 10.067, 17.74 + portrait * 0.818)
    aim.set(followX * 0.572, 0.691 + followY, 2.781 + portrait * 0.841)
    cam.position.copy(root.localToWorld(pos))
    cam.lookAt(root.localToWorld(aim))
  }
  function leave() {
    activeCourt(null)
    root.removeFromParent()
    root.traverse((o) => {
      if (o.isInstancedMesh) o.dispose()
    })
    ui.board.remove()
    document.body.classList.remove('volleyball')
    return entry
  }
  begin()
  return ride
}
