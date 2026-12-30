import { Vector3 } from 'three'
import { carMatch, playBall, jump, endLine, halfGoal, boosts } from './carball.js'
import { arena, rivalSpec, pitch } from './carPitch.js'
import { point } from './esplanadePlan.js'
import { impact, raceSignal, courtSound, start } from './audio.js'
import './carFootball.css'

const trackKey = 'brighton.football.v1'
const levels = ['Kick-off', 'Semi-final', 'Cup final']
const tint = ['#6ae5f5', '#ff7952']
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const degrees = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const mph = (x) => Math.round(x * 2.236936)
function write(el, s) {
  if (el.textContent !== s) el.textContent = s
}
function result(m) {
  let level = 0,
    wins = 0,
    record = 0,
    cups = 0
  try {
    const row = JSON.parse(localStorage.getItem(trackKey) || '{}')
    level = clamp(row.level | 0, 0, 2)
    wins = clamp(row.wins | 0, 0, 99999)
    record = clamp(row.record | 0, 0, 200)
    cups = clamp(row.cups | 0, 0, 99999)
    if (m) {
      if (m.winner > 0) {
        level = (m.level + 1) % 3
        wins++
        if (level === 0) cups++
      }
      record = Math.max(record, mph(m.best))
      localStorage.setItem(trackKey, JSON.stringify({ level, wins, record, cups }))
    }
  } catch {
    // A blocked storage partition can still run the entire cup.
  }
  return { level, wins, record, cups }
}
function radar(c, m) {
  c.clearRect(0, 0, 400, 244)
  c.save()
  c.translate(200, 122)
  c.scale(4, 4)
  c.fillStyle = '#081e30ca'
  c.beginPath()
  c.roundRect(-49.8, -30.42, 99.6, 60.84, 4.6)
  c.fill()
  c.lineWidth = 0.39
  c.strokeStyle = '#f4ffed7d'
  c.strokeRect(-endLine, -27.4, 91.4, 54.8)
  c.beginPath()
  c.moveTo(0, -27.4)
  c.lineTo(0, 27.4)
  c.stroke()
  const dot = (x, z, r, col) => {
    c.fillStyle = col
    c.beginPath()
    c.arc(x, z, r, 0, Math.PI * 2)
    c.fill()
  }
  for (let i = 0; i < boosts.length; i++) if (!m.cool[i]) dot(...boosts[i], 1.011, '#ffdd66')
  for (const p of m.cars) {
    const side = p.side
    const col = tint[side === 1 ? 0 : 1]
    c.fillStyle = col
    c.fillRect(-side * endLine - 1, -halfGoal, 2, halfGoal * 2)
    c.save()
    c.translate(p.x, p.z)
    c.rotate(p.angle)
    c.beginPath()
    c.moveTo(0, -4.19)
    c.lineTo(3, 3)
    c.lineTo(0, 2)
    c.lineTo(-3, 3)
    c.closePath()
    c.fill()
    c.restore()
  }
  dot(m.ball.x, m.ball.z, 2.673, '#081728')
  dot(m.ball.x, m.ball.z, 1.95, '#fffefa')
  c.restore()
}
function controls(on) {
  for (const [code, during, normal] of [
    ['Space', 'JUMP', 'DRIFT'],
    ['KeyE', 'EXIT', 'E'],
    ['KeyC', 'CAM', 'C'],
    ['KeyR', 'RETRY', 'R'],
  ]) {
    const btn = document.querySelector('#touch [data-key=' + code + ']')
    btn.textContent = on ? during : normal
  }
}
function panel() {
  const el = document.createElement('div')
  el.id = 'carball'
  el.setAttribute('aria-label', 'Car Football')
  el.innerHTML = `
 <div class="cbHeader">
   <div class="cbTime"><span>YOU</span><b>0</b><time>2:00</time><b>0</b><span>CPU</span></div>
   <div class="cbTitle"></div>
 </div>
 <div class="cbGuide"><canvas width="400" height="244" aria-label="Pitch radar"></canvas><small></small></div>
 <div class="cbPower"><span>BOOST</span><i></i><b></b></div>
 <div class="cbCall" role="status"><strong></strong><small></small></div>
 <div class="cbEnd" hidden><article><span></span><strong></strong><p></p><div><button>Leave</button><button></button></div></article></div>
 `
  document.querySelector('#hud').append(el)
  document.body.classList.add('football')
  controls(true)
  const [title, guide, power, call, end] = el.children
  const radarCtx = guide.firstChild.getContext('2d')
  const [home, h, time, a, away] = title.firstElementChild.children
  let tip = 0,
    label = ''
  const [leave, again] = end.querySelectorAll('button')
  function toast(t, s) {
    tip = t
    label = s
  }
  function paint(m, camera, dt) {
    tip = Math.max(0, tip - dt)
    write(home, 'YOU')
    write(away, ['RS', 'GT', 'SOL'][m.level])
    write(h, '' + m.score[0])
    write(a, '' + m.score[1])
    const t = Math.ceil(m.clock)
    write(time, m.overtime ? 'OT' : Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'))
    write(title.lastElementChild, levels[m.level] + ' · ' + m.away.spec.name)
    write(guide.lastElementChild, ['Ball camera', 'Chase camera', 'Tactical camera'][camera])
    const gas = Math.round(m.home.boost * 100)
    write(power.lastElementChild, '' + gas)
    power.style.setProperty('--fill', gas + '%')
    const [big, sub] = call.children
    let line = '',
      help = ''
    switch (m.phase) {
      case 'ready':
        line = 'Car Football'
        help = matchMedia('(pointer:coarse)').matches
          ? 'Hold ↑ + BOOST · Score in orange'
          : 'W + Shift to kick off · Score in orange'
        break
      case 'set':
        line = m.wait > 0.915 ? '2' : '1'
        help = 'First to 3 · Two minutes'
        break
      case 'goal':
        line = m.scored > 0 ? 'Goal!' : 'Conceded'
        help = (m.last === -m.scored ? 'Own goal · ' : '') + mph(m.speed) + ' mph'
        break
      case 'play':
        if (tip > 0) line = label
        break
    }
    call.dataset.phase = m.phase
    call.hidden = !line
    write(big, line)
    write(sub, help)
    end.hidden = m.phase !== 'done'
    radar(radarCtx, m)
  }
  function final(m) {
    const book = result(m)
    const win = m.winner > 0,
      champ = win && m.level === 2
    const [kicker, head, stats] = end.firstChild.children
    write(kicker, 'Roedean · ' + levels[m.level] + ' · ' + m.score.join(' – '))
    write(head, champ ? 'Cup winners' : win ? 'You win' : 'Full time')
    write(stats, m.shots + ' on target · ' + m.saves + ' saved · ' + mph(m.best) + ' mph best hit')
    write(again, champ ? 'New cup' : win ? levels[m.level + 1] : 'Rematch')
    if (champ && book.cups) write(kicker, 'Roedean · Cup ' + book.cups + ' · ' + m.score.join(' – '))
  }
  return {
    paint,
    toast,
    final,
    leave,
    again,
    clear() {
      el.remove()
      controls(false)
      document.body.classList.remove('football')
    },
  }
}

export function carFootball(scene, spec, exit) {
  const ui = panel(),
    field = arena(scene)
  let m,
    cam = 0,
    yaw = 0,
    snap = true,
    dt = 0,
    cool = 0,
    active = true
  const target = new Vector3()
  function restart(level) {
    m = carMatch(spec, level, rivalSpec(level))
    snap = true
    ui.toast(0, '')
    ui.paint(m, cam, 0)
  }
  restart(result().level)
  function next() {
    if (m.phase === 'done') restart(m.winner > 0 ? (m.level + 1) % 3 : m.level)
  }
  function key(code) {
    if (code === 'KeyC') {
      cam = (cam + 1) % 3
      snap = true
    }
    if (code === 'KeyR') restart(m.level)
    if (code === 'Enter') next()
    return ['KeyE', 'KeyF', 'Escape'].includes(code)
  }
  ui.again.onclick = () => {
    start()
    ui.again.blur()
    next()
  }
  ui.leave.onclick = () => {
    if (active) exit()
  }
  function step(keys, delta, P) {
    dt = delta
    cool -= dt
    playBall(m, keys, dt)
    for (const { name, side, amount } of m.events) {
      if (name === 'go') {
        raceSignal(true)
        ui.toast(0.45, 'Go!')
      }
      if (name === 'kickoff' && m.count) raceSignal(false)
      if (name === 'goal') courtSound(side > 0 ? 'score' : 'lost')
      if (name === 'boost' && side > 0) raceSignal(true)
      if (name === 'touch' && cool <= 0) {
        courtSound(amount > 12 ? 'spike' : 'dig')
        cool = 0.087
      }
      if (name === 'crash' && cool <= 0) {
        impact(Math.min(amount, 12))
        cool = 0.185
      }
      if (name === 'wall' && amount > 10 && cool <= 0) {
        courtSound('toss')
        cool = 0.116
      }
      if (name === 'bounce' && amount > 4 && cool <= 0) {
        courtSound('toss')
        cool = 0.149
      }
      if (name === 'overtime') ui.toast(1.867, 'Golden goal')
      if (name === 'end') {
        ui.final(m)
        courtSound(m.winner > 0 ? 'score' : 'lost')
      }
    }
    m.events.length = 0
    field.update(m, P, dt)
    ui.paint(m, cam, dt)
    return 'WASD  Drive  ·  Shift  Boost  ·  Space  Jump  ·  C  View  ·  E  Leave'
  }
  function camera(view) {
    const p = m.home,
      b = m.ball
    const dx = b.x - p.x,
      dz = b.z - p.z,
      d = Math.hypot(dx, dz)
    const toward = Math.atan2(dx, -dz)
    const aim = cam === 1 ? p.angle : cam === 2 ? Math.PI * 0.5 : d < 1.4 && !snap ? yaw : toward
    yaw = snap ? aim : yaw + degrees(aim - yaw) * (1 - Math.exp(-dt * (cam === 1 ? 12 : 7)))
    const vertical = innerHeight > innerWidth
    const follow = cam === 2 ? 12.6 : cam === 1 ? 9.4 : (vertical ? 11.6 : 10.25) + Math.min(4, d * 0.057)
    const height = cam === 2 ? (vertical ? 53 : 41) : cam === 1 ? 5.22 : 6.96 + Math.min(3, d * 0.069)
    const look = cam === 2 ? 1.5 : cam === 1 ? 5 : clamp(d * 0.346, 3, 13)
    const u = Math.sin(yaw),
      v = -Math.cos(yaw)
    const at = point(pitch, p.x + look * u, p.z + look * v)
    const from = point(pitch, p.x - follow * u, p.z - follow * v)
    view.position.set(from[0], pitch.y + height + (cam !== 2 ? p.y * 0.51 : 0), from[1])
    target.set(at[0], pitch.y + (cam !== 2 ? Math.min(3.65, 0.76 + b.y * 0.283) : 0), at[1])
    view.lookAt(target)
    view.fov = (vertical ? 78 : 61) + Math.min(8, p.speed * 0.183)
    snap = false
  }
  function leave() {
    active = false
    ui.clear()
    field.dispose()
  }
  return {
    carball: true,
    name: 'Roedean · Car Football',
    get game() {
      return m
    },
    key,
    step,
    camera,
    leave,
    input(code) {
      if (code === 'Space') jump(m)
      if (m.phase === 'ready' && ['KeyW', 'ArrowUp', 'ShiftLeft', 'ShiftRight'].includes(code))
        playBall(m, { w: true }, 1 / 120)
    },
    look() {},
  }
}
