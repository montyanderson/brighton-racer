import { roundOfHoops, chooseShot, hold, stepShots, startShot } from './hoops.js'
import { eastHoop } from './beachCourt.js'
import { hoopPlayer } from './hoopPlayer.js'
import { hoopsHud } from './hoopHud.js'
import { courtSound } from './audio.js'

export function shootaround(scene, player) {
  const origin = player.g.position
  const entry = [origin.x, origin.z, eastHoop, origin.y]
  const actor = hoopPlayer(scene, player)
  const ride = { name: 'Beach basketball', hoops: true, key, look() {}, step, camera, leave }
  const ui = hoopsHud(() => {
    ride.done = true
  })
  const button = ui.throwButton
  let m = (ride.round = roundOfHoops()),
    down = false,
    locked = true,
    fire = 0
  function restart() {
    m = ride.round = roundOfHoops()
    locked = true
    down = false
    fire = 0
  }
  function key(code) {
    if (code === 'KeyR' || (code === 'Enter' && m.phase === 'over')) restart()
    if (code === 'KeyC') chooseShot(m, !m.bank)
    return ['Escape', 'KeyE', 'KeyF'].includes(code)
  }
  ui.hook.onclick = () => chooseShot(m, !m.bank)
  ui.aim.oninput = () => {
    if (m.phase === 'ready') m.aim = Number(ui.aim.value) / 100
  }
  button.onpointerdown = (e) => {
    if (e.button !== 0 || !e.isPrimary) return
    e.preventDefault()
    if (m.phase === 'over') return restart()
    if (m.phase !== 'ready') return
    button.setPointerCapture(e.pointerId)
    down = true
    locked = false
  }
  button.onpointerup = () => {
    down = false
  }
  button.onpointercancel = () => {
    down = false
    if (m.phase === 'ready') {
      m.pressed = false
      m.held = m.power = 0
    }
  }
  button.onlostpointercapture = () => {
    down = false
  }
  function step(keys, dt) {
    const pressed = !!(keys.w || keys.brake || down)
    if (!pressed) locked = false
    if (m.phase === 'ready') {
      const axis = Number(!!keys.d) - Number(!!keys.a)
      m.aim = Math.max(-1.4, Math.min(1.4, m.aim + axis * dt * 0.842))
      if (!locked && pressed) hold(m, dt)
      if (m.pressed && !pressed) {
        startShot(m)
        locked = true
        fire = 0.12
      }
      stepShots(m, dt)
    } else if (m.phase === 'over') {
      if (pressed && !locked) restart()
    } else {
      const hit = m.contact,
        made = m.made
      if (pressed) locked = true
      const remaining = dt - fire
      fire = Math.max(0, fire - dt)
      if (remaining > 0) stepShots(m, remaining)
      if (m.contact !== hit && m.force > 0.8) courtSound(m.hit === 'floor' ? 'toss' : 'spike')
      if (m.made > made) courtSound('toss')
    }
    actor.draw(m, dt, fire)
    ui.paint(m)
  }
  function camera(cam) {
    actor.camera(cam, m)
  }
  function leave() {
    ui.clear()
    actor.dispose()
    return entry
  }
  step({}, 0)
  return ride
}
