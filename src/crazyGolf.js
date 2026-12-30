import { angle, parkPoint } from './deckPlan.js'
import { leisureY, golfStart } from './leisurePlan.js'
import { aimAtCup, ballFor, holes, coursePar, putt, roll } from './putting.js'
import { gameControls } from './gameControls.js'
import { puttSound } from './audio.js'

const record = 'brighton.golf.v1'
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const degrees = 180 / Math.PI
const maxShots = 7
const relative = (n) => (n === 0 ? 'Even' : n > 0 ? '+' + n : String(n))
function bestRound() {
  try {
    const v = Number(localStorage.getItem(record))
    if (v >= holes.length && v <= holes.length * maxShots) return v
  } catch {}
  return null
}
export function playGolf(view) {
  let hole,
    ball,
    aim,
    offset,
    phase,
    power,
    age,
    score,
    hits,
    time,
    release = false,
    press = false,
    down = false,
    blocked = true
  let best = bestRound()
  const ride = { name: 'Pirates Cave', key, step, camera, leave, look() {}, golf: true, done: false }
  const ui = gameControls({
    score: `<div id="golfRound" aria-label="Crazy golf scorecard">
    <div><small>Hole</small><b></b></div>
    <div><small></small><strong></strong></div>
    <div><small>Shots</small><b></b></div>
    <div><small>Total</small><b></b></div>
   </div>`,
    modifier: 'Centre',
    instructions: 'Centre on cup',
    range: 180,
    step: 0.5,
    action: 'Hold to putt',
    aimLabel: 'Aim left or right of cup',
    leave: () => {
      ride.done = true
    },
  })
  const card = ui.one('#golfRound').children
  const button = ui.throwButton
  const tell = (text) => {
    button.lastElementChild.textContent = text
  }
  const display = () => {
    card[0].lastElementChild.textContent = hole.i + 1 + ' / 12'
    card[1].firstElementChild.textContent = 'Pirates Cave  ·  Par ' + hole.par
    card[1].lastElementChild.textContent = hole.name
    card[2].lastElementChild.textContent = hits
    card[3].lastElementChild.textContent = score + hits
    ui.one('#pinLine b').textContent =
      'Putt ' + Math.min(maxShots, phase === 'aim' ? hits + 1 : hits) + ' / ' + maxShots
    ui.one('#pinLine span').textContent = 'Course par ' + coursePar + (best ? '  ·  Best ' + best : '')
  }
  function resetControl() {
    press = down = release = false
    blocked = true
    time = power = 0
    button.style.setProperty('--power', '0%')
    ui.aim.value = '0'
    offset = 0
    ui.aim.disabled = ui.hook.disabled = false
  }
  function prepare() {
    age = 0
    ui.board.dataset.turn = phase = 'aim'
    resetControl()
    aim = aimAtCup(ball)
    ui.banner('', '')
    tell('Hold to putt')
    display()
    view.update(ball, aim, true, 0)
  }
  function start(i) {
    if (i === 0) score = 0
    hole = holes[i]
    ball = ballFor(hole)
    hits = 0
    prepare()
  }
  function finish() {
    const points = hits - hole.par
    const name = !ball.sunk
      ? 'Shot limit'
      : hits === 1
        ? 'Hole in one!'
        : points === 0
          ? 'Par'
          : points === -1
            ? 'Birdie'
            : points === 1
              ? 'Bogey'
              : relative(points)
    if (ball.sunk) puttSound('cup')
    const total = score + hits
    if (hole.i === holes.length - 1) {
      const high = !best || total < best
      if (high) {
        best = total
        try {
          localStorage.setItem(record, String(total))
        } catch {}
      }
      phase = 'done'
      ui.board.dataset.turn = 'done'
      ui.banner(high ? 'New best' : 'Round complete', total + ' shots  ·  ' + relative(total - coursePar))
      ui.one('#pinLine b').textContent = 'Finished  ·  ' + total + ' shots'
      ui.one('#pinLine span').textContent = 'Best ' + best
      tell('Play again')
      return
    }
    ui.banner(name, 'Hole ' + (hole.i + 1) + '  ·  ' + hits + (hits === 1 ? ' shot' : ' shots'))
    tell('Next hole')
    age = 0
    phase = 'result'
  }
  function centre() {
    if (phase === 'aim') {
      offset = 0
      ui.aim.value = 0
    }
  }
  function key(code) {
    if (['KeyE', 'Escape', 'KeyF'].includes(code)) return true
    if (code === 'KeyC') centre()
    if (code === 'Enter' && phase === 'done') start(0)
    return false
  }
  ui.aim.oninput = () => {
    offset = Number(ui.aim.value) / degrees
  }
  ui.hook.onclick = centre
  button.onpointerdown = (e) => {
    e.preventDefault()
    if (phase === 'done') {
      start(0)
      return
    }
    if (phase !== 'aim') return
    button.setPointerCapture(e.pointerId)
    blocked = false
    down = true
  }
  button.onpointerup = () => {
    if (down) release = true
    down = false
  }
  button.onpointercancel = () => {
    if (phase === 'aim') prepare()
  }
  button.onclick = (e) => {
    if (e.detail !== 0) return
    if (phase === 'done') start(0)
    else if (phase === 'aim') {
      power = 0.601
      release = true
    }
  }
  function step(keys, dt) {
    const pressing = !!(keys.w || keys.brake || down)
    if (!pressing) blocked = false
    age += dt
    if (phase === 'aim') {
      const steer = Number(!!keys.d) - Number(!!keys.a)
      if (steer) {
        offset = turn(offset + steer * (keys.boost ? 0.241 : 1.618) * dt)
        ui.aim.value = String(offset * degrees)
      }
      aim = aimAtCup(ball) + offset
      if (pressing && !blocked) {
        press = true
        time += dt
        power = 0.063 + 0.937 * (1 - Math.cos(time * 3.307)) * 0.5
        button.style.setProperty('--power', power * 100 + '%')
        tell(Math.round(power * 100) + '%')
      }
      if (release || (!pressing && press)) {
        down = release = press = false
        if (power === 0) power = 0.074
        ui.board.dataset.turn = phase = 'roll'
        hits++
        display()
        ui.aim.disabled = ui.hook.disabled = true
        putt(ball, aim, power)
        puttSound('putt')
        tell('Rolling')
      }
    } else if (phase === 'roll') {
      const previous = ball.hits
      roll(ball, dt)
      if (ball.hits > previous) puttSound('cushion')
      if (!ball.rolling) {
        if (ball.sunk || hits === maxShots) finish()
        else prepare()
      }
    } else if (phase === 'result' && age > 1.45) {
      score += hits
      start(hole.i + 1)
    }
    view.update(ball, aim, phase === 'aim', power)
  }
  function camera(cam) {
    const [x, z] = parkPoint(hole.u, hole.v + 2.21 * hole.dir)
    const [u, v] = parkPoint(hole.u, hole.v - 2.47 * hole.dir)
    const narrow = innerWidth / innerHeight < 0.62
    cam.position.set(x, leisureY + 8.67, z)
    cam.fov = narrow ? 54 : 48
    cam.lookAt(u, leisureY, v)
  }
  function leave() {
    view.live.visible = false
    ui.clear()
    return [golfStart[2], golfStart[3], angle]
  }
  view.live.visible = true
  start(0)
  return ride
}
