import { gameControls } from './gameControls.js'
import { angle, parkPoint } from './deckPlan.js'
import { lanePos, leisureY, foulLine } from './leisurePlan.js'
import { bowl, clamp, scorecard } from './tenpin.js'
import { laneSound } from './audio.js'
const recordKey = 'brighton.tenpin.best'
export function bestScore() {
  try {
    return clamp(Number(localStorage.getItem(recordKey)) || 0, 0, 300)
  } catch {
    return 0
  }
}
function save(score) {
  try {
    localStorage.setItem(recordKey, String(score))
  } catch {
    /* private mode */
  }
}
const curve = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
function panel(lane, leave) {
  const ui = gameControls({
    score: ` <div id="frames" aria-label="Ten-pin scorecard">
 <div><small>Lane</small><b>${String(lane + 1).padStart(2, '0')}</b></div>
 ${Array.from({ length: 10 }, (_, i) => '<div><small>' + (i + 1) + '</small><b></b><span></span></div>').join('')}
 <div><small>Total</small><b>0</b></div>
 </div>
`,
    action: 'Hold to bowl',
    modifier: 'Straight',
    instructions: 'Spin',
    aimLabel: 'Aim across lane',
    range: 800,
    leave,
  })
  const { one } = ui,
    frames = one('#frames')
  function update(card, best) {
    for (let i = 0; i < 10; i++) {
      const f = card.frames[i],
        cell = frames.children[i + 1]
      cell.classList.toggle('next', i + 1 === card.frame && !card.done)
      cell.children[1].textContent = f?.marks.join(' ') || ''
      cell.children[2].textContent = f?.total ?? ''
    }
    frames.lastElementChild.lastElementChild.textContent = card.total
    one('#pinLine b').textContent = card.done
      ? 'Final score  ·  ' + card.total
      : 'Frame ' + card.frame + ' / 10   ·   Ball ' + card.ball
    one('#pinLine span').textContent = 'Best ' + best
  }
  return { ...ui, update }
}
export function playBowling(lane, rack, driver) {
  const u = lanePos(lane)
  const pos = parkPoint(u, 111.42)
  const yaw = angle + Math.PI
  driver.g.position.set(pos[0], leisureY + 0.02, pos[1])
  driver.g.rotation.y = -yaw
  let best = bestScore(),
    card,
    rolls = []
  let held = false,
    down = false,
    charging = 0,
    fire = false,
    blocked = true,
    follow = 0
  let age = 0
  const ui = panel(lane, () => {
    ride.done = true
  })
  const frame = { mask: 1023, phase: 'aim', aim: 0, offset: 0, hook: 0, progress: 0, rolling: false }
  const ride = { name: 'Hollywood Bowl', key, step, leave, camera, look() {}, done: false, bowling: true }
  const tell = (s) => {
    ui.throwButton.lastElementChild.textContent = s
  }
  function begin() {
    rolls = []
    card = scorecard(rolls)
    ui.update(card, best)
    frame.mask = 1023
    frame.hook = frame.aim = 0
    ui.hook.textContent = 'Straight'
    aim()
  }
  function aim() {
    ui.banner('', '')
    frame.phase = 'aim'
    frame.progress = 0
    frame.shot = null
    age = 0
    frame.rolling = false
    follow = 0
    blocked = true
    down = held = fire = false
    charging = 0
    ui.board.dataset.turn = 'aim'
    ui.throwButton.style.setProperty('--power', '0%')
    tell('Hold to bowl')
    ui.aim.value = String(frame.aim * 1000)
    ui.aim.disabled = false
    rack.show(frame)
  }
  function launch() {
    const power = 0.19 + 0.81 * (1 - Math.cos(charging * 3.66)) * 0.5
    frame.shot = bowl({ aim: frame.aim, offset: frame.offset, power, hook: frame.hook, mask: frame.mask })
    frame.phase = 'roll'
    age = 0
    frame.rolling = true
    held = down = fire = false
    ui.board.dataset.turn = 'roll'
    ui.aim.disabled = true
    tell(Math.round((5.28 + power * 5.69) * 2.237) + ' mph')
  }
  function finishThrow() {
    const shot = frame.shot
    rolls.push(shot.down)
    card = scorecard(rolls)
    const mark = card.frames.at(-1).marks.at(-1)
    const made = card.done && card.total > best
    if (made) {
      best = card.total
      save(best)
    }
    ui.update(card, best)
    const result =
      mark === 'X'
        ? 'Strike!'
        : mark === '/'
          ? 'Spare!'
          : shot.down
            ? shot.down + (shot.down === 1 ? ' pin' : ' pins')
            : shot.ball.gutter
              ? 'Gutter ball'
              : 'Miss'
    frame.rolling = false
    if (card.done) {
      frame.phase = 'done'
      ui.banner(made ? 'New best' : 'Game over', card.total + ' points  ·  ' + result)
      ui.board.dataset.turn = 'done'
      tell('Play again')
      blocked = true
      down = held = fire = false
    } else {
      frame.phase = 'result'
      age = 0
      ui.banner(result, card.fresh ? 'Next rack' : card.left + ' still standing')
    }
  }
  function change() {
    if (frame.phase !== 'aim') return
    frame.hook = frame.hook === 0 ? 0.64 : frame.hook > 0 ? -0.64 : 0
    ui.hook.textContent = frame.hook === 0 ? 'Straight' : frame.hook > 0 ? 'Curl  ↗' : '↖  Curl'
  }
  function key(code) {
    if (code === 'KeyE' || code === 'KeyF' || code === 'Escape') return true
    if (code === 'KeyC') change()
    if (code === 'Enter' && frame.phase === 'done') begin()
    return false
  }
  const button = ui.throwButton
  button.onpointerdown = (e) => {
    e.preventDefault()
    if (frame.phase === 'done') {
      begin()
      return
    }
    if (frame.phase !== 'aim') return
    button.setPointerCapture(e.pointerId)
    blocked = false
    down = true
  }
  button.onpointerup = () => {
    if (down) fire = true
    down = false
  }
  button.onpointercancel = () => {
    down = held = fire = false
    charging = 0
    tell('Hold to bowl')
  }
  button.onclick = (e) => {
    if (e.detail === 0) {
      if (frame.phase === 'done') begin()
      else if (frame.phase === 'aim') fire = true
    }
  }
  ui.aim.oninput = () => {
    frame.aim = Number(ui.aim.value) / 1000
  }
  ui.hook.onclick = change
  function step(keys, dt) {
    age += dt
    const pressed = !!(keys.w || keys.brake || down)
    if (!pressed) blocked = false
    const shot = frame.shot
    if (frame.phase === 'aim') {
      const move = +!!keys.d - +!!keys.a
      if (move) {
        frame.aim = clamp(frame.aim + move * (keys.boost ? 0.12 : 0.434) * dt, -0.8, 0.8)
        ui.aim.value = String(Math.round(frame.aim * 1000))
      }
      if (!blocked && pressed) {
        if (!held) tell('Release')
        held = true
        charging += dt
        const power = 0.19 + 0.81 * (1 - Math.cos(charging * 3.66)) * 0.5
        button.style.setProperty('--power', Math.round(power * 100) + '%')
      } else if (held || fire) launch()
    } else if (frame.phase === 'roll') {
      shot.step(dt)
      laneSound(shot.ball.removed ? 0 : Math.max(0, shot.ball.vz), shot.sound)
      if (shot.finished) {
        laneSound(0)
        finishThrow()
      }
    } else if (frame.phase === 'result') {
      if (age > 0.92) {
        frame.phase = 'sweep'
        age = 0
        ui.banner('', '')
      }
    } else if (frame.phase === 'sweep') {
      frame.progress = clamp(age / 0.84, 0, 1)
      if (age > 0.84) {
        frame.mask = card.fresh ? 1023 : shot.remaining
        frame.aim = 0
        aim()
      }
    } else if (frame.phase === 'done' && !blocked && pressed) begin()
    const d = frame.shot?.ball.z ?? 0
    const advance =
      frame.phase === 'aim' ? 0 : frame.phase === 'sweep' ? 1 - curve(0.04, 0.98, frame.progress) : 1
    const target = advance * clamp(d - 0.4, 0, 16.95)
    follow += (target - follow) * (1 - Math.exp(-8.5 * dt))
    rack.show(frame)
    return 'Hollywood Bowl'
  }
  function camera(cam) {
    const a = frame.shot?.ball
    const t = curve(0, 15.97, follow)
    const aimX = u - frame.aim * curve(0, 1, 1 - t) * 0.218
    const [x, z] = parkPoint(aimX - (a?.x ?? 0) * 0.38, foulLine - 2.46 + follow)
    const [X, Z] = parkPoint(u - frame.aim * 0.43, foulLine + Math.min(18.62, 3.79 + follow))
    cam.position.set(x, leisureY + 1.03 - t * 0.44, z)
    cam.fov = 57 - t * 27 + (innerWidth < innerHeight ? 10 : 0)
    cam.lookAt(X, leisureY + 0.018 + t * 0.155, Z)
  }
  function leave() {
    laneSound(0)
    ui.clear()
    rack.set(-1)
    return [...parkPoint(u, 110.66), yaw]
  }
  rack.set(lane)
  begin()
  return ride
}
