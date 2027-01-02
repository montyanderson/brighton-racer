import { mainBeam, brakesOn, backingUp } from '../worker/vehicles.mjs'

const stalk = { Comma: 1, Period: 2, KeyU: 3 }
export const blink = (time, start) => (time - start) % 0.688 < 0.354

// Cancel after a real turn followed by straightening the wheels. Reversing,
// steering at a standstill and crossing the +/- PI boundary shouldn't trip it.
export function switches(state) {
  const p = state.P
  let requested = 0,
    turn = 0,
    armed = false,
    bag = false,
    until = 0,
    lastAngle,
    lastTime
  const active = () => !p.walk && !p.spec?.boat && !state.ride && !state.shop
  function indicate(direction) {
    turn = direction
    armed = false
    until = 0
    lastAngle = p.angle
    lastTime = state.blinkAt = state.time
  }
  function clear() {
    indicate(0)
    bag = false
    requested = state.lights = 0
  }
  function key(code) {
    if (!active()) return false
    if (code === 'KeyI') requested ^= mainBeam
    else if (stalk[code]) indicate(turn === stalk[code] ? 0 : stalk[code])
    else return false
    step()
    return true
  }
  function step() {
    if (!active()) {
      if (turn || requested || state.lights || bag) clear()
      return
    }
    if (p.bag > 0 && !bag && turn !== 3) {
      indicate(3)
      until = state.time + 6
    }
    bag = p.bag > 0
    if (until && state.time >= until) indicate(0)
    if (turn === 1 || turn === 2) {
      const dir = turn === 1 ? -1 : 1
      if (p.speed > 0.42 && p.gear !== 'R' && !p.air) {
        const angle = p.angle - lastAngle
        if (dir * Math.atan2(Math.sin(angle), Math.cos(angle)) > 0.24 && dir * p.steer > 0.2) armed = true
        if (armed && dir * p.steer < 0.11) indicate(0)
      }
      if (state.time - lastTime > 28) indicate(0)
    }
    state.lights = requested | turn | (p.stopping ? brakesOn : 0) | (p.gear === 'R' ? backingUp : 0)
  }
  return { key, step, clear }
}

export function lightingPanel(state) {
  const panel = document.getElementById('roadLights')
  const switcher = document.getElementById('lampMenu')
  const controls = document.getElementById('lampKeys')
  const keys = [...controls.querySelectorAll('button')]
  let hideAt = 0,
    shown = -1
  function open(value) {
    controls.hidden = !value
    hideAt = state.time + 4
    switcher.setAttribute('aria-expanded', String(value))
  }
  switcher.onclick = () => {
    open(controls.hidden)
    switcher.blur()
  }
  panel.addEventListener('click', (e) => {
    if (controls.contains(e.target)) open(false)
  })
  document.addEventListener('pointerdown', (e) => {
    if (!controls.hidden && !panel.contains(e.target)) open(false)
  })
  return function update(available, night) {
    if (panel.hidden === available) panel.hidden = !available
    if (!controls.hidden && (!available || state.time > hideAt)) open(false)
    if (!available) return
    const flags = state.lights & 7
    const on = flags & 3 && blink(state.time, state.blinkAt) ? flags & 3 : 0
    const next = flags + on * 8 + (night ? 32 : 0)
    if (next === shown) return
    shown = next
    panel.dataset.beam = flags & mainBeam ? 'main' : night ? 'dipped' : 'day'
    panel.dataset.blink = on
    for (const k of keys) {
      const code = k.dataset.key
      k.setAttribute(
        'aria-pressed',
        String(code === 'KeyI' ? !!(flags & mainBeam) : (flags & 3) === stalk[code]),
      )
    }
  }
}
