import { newTrack, capture, loadTrack, storeTrack } from './ghostTrack.js'
import { ghostCar } from './ghostCar.js'
import { standing } from './trialMedals.js'
import './trialPace.css'

const option = 'brighton.ghost.enabled'
function preference() {
  try {
    return localStorage.getItem(option) !== 'off'
  } catch {
    return true
  }
}
function comparison(value) {
  const sign = Math.abs(value) < 0.005 ? '±' : value < 0 ? '−' : '+'
  return sign + Math.abs(value).toFixed(2)
}

export function trialPace(scene, state, clock, start) {
  const hud = document.querySelector('#race')
  const button = document.createElement('button')
  button.type = 'button'
  button.id = 'ghostSwitch'
  button.innerHTML = '<kbd>Y</kbd><i></i><strong></strong>'
  button.setAttribute('aria-label', 'Show best run ghost')
  button.title = 'Y · Show or hide your fastest recorded run'
  button.hidden = true
  const target = document.createElement('div')
  target.id = 'trialTarget'
  target.hidden = true
  target.innerHTML = '<i></i><strong></strong>'
  hud.append(button, target)
  const [, title, delta] = button.children
  let enabled = preference(),
    result = null

  const finish = document.createElement('section')
  finish.id = 'trialFinish'
  finish.hidden = true
  finish.setAttribute('aria-label', 'Time trial result')
  finish.innerHTML =
    '<div><i></i><div><small></small><strong></strong></div><time></time></div>' +
    '<button type="button"><kbd>↵</kbd><span></span></button>'
  document.querySelector('#hud').append(finish)
  const emblem = finish.querySelector('i')
  emblem.setAttribute('aria-hidden', 'true')
  const note = finish.querySelector('small'),
    name = finish.querySelector('strong')
  const time = finish.querySelector('time'),
    retry = finish.querySelector('button')

  function update(run) {
    const pace = run.pace
    button.hidden = !pace.best
    hud.classList.add('ghostRace')
    target.hidden = !!pace.best
    if (!pace.best) {
      const rank = standing(run.course, run.prior)
      target.dataset.medal = rank.next
      target.firstChild.textContent = rank.next
      target.lastChild.textContent = clock(rank.target)
      return
    }
    button.setAttribute('aria-pressed', String(enabled))
    const gap = pace.delta
    const compared = gap != null
    title.textContent = enabled ? (compared ? 'Split' : 'Ghost') : 'Off'
    delta.textContent = compared ? comparison(gap) : clock(pace.best.time)
    delta.classList.toggle('ahead', compared && gap <= 0)
    delta.classList.toggle('behind', compared && gap > 0)
  }

  function toggle() {
    const run = state.trial
    if (!run?.pace?.best || state.paused) return false
    enabled = !enabled
    try {
      localStorage.setItem(option, enabled ? 'on' : 'off')
    } catch {}
    update(run)
    return true
  }
  button.onclick = () => {
    button.blur()
    toggle()
  }
  function clear() {
    const run = state.trial
    run?.pace?.car?.dispose()
    if (run) run.ghost = null
    button.hidden = target.hidden = finish.hidden = true
    hud.classList.remove('ghostRace')
    result = null
  }
  function available() {
    return (
      result &&
      state.time < result.until &&
      state.epoch === result.epoch &&
      !state.P.walk &&
      !state.P.heat &&
      !state.ride &&
      !state.work &&
      !state.shop &&
      !state.job &&
      !state.garage &&
      !state.drift &&
      !state.live?.active &&
      !state.trial
    )
  }
  function key(code) {
    if (code === 'KeyY') return toggle()
    if (code !== 'Enter' || !available() || state.paused) return false
    start(result.course)
    return true
  }
  retry.onclick = () => {
    retry.blur()
    key('Enter')
  }

  return {
    clear,
    key,
    begin(run, kind) {
      const best = loadTrack(run.course)
      run.pace = {
        best,
        car: best ? ghostCar(scene, best) : null,
        tape: newTrack(run.course, kind, state.P),
      }
      update(run)
    },
    sample(run) {
      capture(run.pace.tape, run.time, state.P)
    },
    split(run) {
      const { tape, best } = run.pace
      const i = tape.splits.length
      tape.splits.push(run.time)
      if (best) {
        run.pace.delta = run.time - best.splits[i]
        update(run)
      }
    },
    end(run, record) {
      const { course, pace } = run
      const saved = storeTrack(course, pace.tape)
      result = { course, until: state.time + 8, epoch: state.epoch }
      const prior = run.prior ? '   ·   ' + comparison(run.time - run.prior) + ' s' : ''
      const { medal } = standing(course, run.time)
      finish.dataset.medal = medal
      emblem.textContent = medal ? '★' : ''
      const status = record ? 'Personal best' : 'Finish'
      note.textContent = (medal ? medal + ' · ' : '') + status + prior
      name.textContent = course.name
      time.textContent = clock(run.time)
      retry.querySelector('span').textContent = enabled && (pace.best || saved) ? 'Race ghost' : 'Try again'
      document.querySelector('#announce').style.opacity = 0
      finish.hidden = false
    },
    draw(run) {
      if (result && !available()) {
        result = null
        finish.hidden = true
      }
      if (run?.pace?.car) run.ghost = run.pace.car.draw(run.time, state.P, enabled)
    },
  }
}
