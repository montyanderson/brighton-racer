import { moves, targets, totalBadges } from './tricks.js'
import { doubleJump, stuntRamps as jumps } from './roofRuns.js'
import './airPanel.css'

const text = (n, s) => {
  if (n.textContent !== s) n.textContent = s
}
const cap = (n) => n.toLocaleString('en-GB')
function describe(sequence) {
  const names = sequence.map((m) => m.short)
  return names.length > 1 && names.every((label) => label === names[0])
    ? names.length + '× ' + names[0]
    : names.join(' + ')
}
export function airPanel(state, starts) {
  const { P, airShow: show, jumpBook: book } = state
  const root = document.createElement('div')
  root.id = 'airPanel'
  root.hidden = true
  root.innerHTML = `
    <div class="aRibbon"><b></b><span></span></div>
    <div class="aBody">
      <div class="aNow"><strong></strong><i></i></div>
      <div class="aGoals"><span>Clean</span><span>Long</span><span>Trick</span></div>
      <div class="aProgress"><i></i></div>
      <div class="aButtons">
        ${moves.map((m) => '<button data-air="' + m.key + '"><kbd>' + m.key.slice(-1) + '</kbd>' + m.short + '</button>').join('')}
        <button data-air="Backspace" aria-label="Undo last trick" title="Undo last trick">↶</button>
      </div>
      <div class="aFinish">
        <button data-air="KeyR"><kbd>R</kbd>Retry</button><button data-air="Enter"><kbd>↵</kbd>Next ramp ›</button>
      </div>
    </div>`
  document.getElementById('hud').append(root)
  const one = (q) => root.querySelector(q)
  const title = one('.aRibbon b'),
    total = one('.aRibbon span'),
    line = one('.aNow strong'),
    sub = one('.aNow i')
  const buttons = one('.aButtons'),
    finish = one('.aFinish'),
    undo = one('[data-air=Backspace]')
  const goals = one('.aGoals'),
    marks = goals.querySelectorAll('span'),
    bar = one('.aProgress i')
  for (const button of root.querySelectorAll('button'))
    button.onclick = () => {
      button.blur()
      state.action(button.dataset.air, true)
    }
  function navigate(code) {
    if (
      !show.result ||
      P.walk ||
      state.job ||
      state.shop ||
      state.work ||
      state.trial ||
      state.drift ||
      state.live?.active ||
      state.ride ||
      state.garage ||
      P.heat
    )
      return false
    const { until } = show.result
    const index = show.result.transfer ?? show.result.index
    if (index < 0 || until < state.time || !['KeyR', 'Enter'].includes(code)) return false
    state.coast(starts[code === 'Enter' ? (index + 1) % starts.length : index])
    return true
  }
  function draw() {
    const f = state.flight,
      r = show.result && show.result.until > state.time ? show.result : null
    const i = r?.index ?? f?.index ?? show.ramp
    const transfer = (r || f)?.transfer
    const retry = transfer ?? i
    const free =
      transfer != null || show.queue.length || f?.plan.length || f?.finished.length || show.refused || r
    const available =
      !P.walk &&
      !P.spec.boat &&
      !P.spec.bus &&
      !state.shop &&
      !state.work &&
      !state.trial &&
      !state.drift &&
      !state.job &&
      !state.ride &&
      !state.garage &&
      !state.live?.active
    const near =
      (i >= 0 && (P.speed > 8 || jumps[i]?.high || state.launch || P.air || r)) ||
      !!(f && P.air > 0.11 && P.vy > 3.16)
    root.hidden = !available || P.heat > 0 || (!near && !free)
    if (root.hidden) return
    root.classList.toggle('result', !!r)
    root.classList.toggle('up', !!f)
    const target = targets[i]
    const earned = book[i]?.badges || 0
    text(title, retry >= 0 ? jumps[retry].name : 'Free ride')
    const gap = book[transfer]?.gap
    text(
      total,
      transfer != null
        ? gap
          ? 'Best ' + gap.toFixed(1) + ' m'
          : 'Bonus jump'
        : '★ ' + totalBadges(book) + ' / ' + jumps.length * 3,
    )
    goals.hidden = i < 0
    buttons.hidden = !!r
    finish.hidden = !r || retry < 0
    undo.hidden = !show.queue.length
    const distance = f ? Math.hypot(P.x - P.takeoffX, P.z - P.takeoffZ) : r?.metres || 0
    if (i >= 0) {
      text(marks[1], target + ' m')
      for (let k = 0; k < 3; k++) {
        const mark = 1 << k
        marks[k].classList.toggle('won', !!(earned & mark))
        marks[k].classList.toggle('new', !!(r?.gained & mark))
      }
    }
    bar.style.transform = 'scaleX(' + Math.min(1, distance / (target || 75)) + ')'
    if (r) {
      const landed = r.missed
        ? 'Missed roof'
        : !r.clean
          ? 'Rough landing'
          : r.linked
            ? 'Roof to roof'
            : transfer != null
              ? 'Missed roof'
              : r.short || (r.rooftop ? 'Roof landing' : 'Clean landing')
      const stat = r.next ? 'Keep going ↑' : r.record ? 'New best' : cap(r.score) + ' pts'
      text(line, landed)
      text(sub, stat + ' · ' + distance.toFixed(1) + ' m')
    } else {
      const names = describe([...(f?.finished || []), ...(f?.plan.map((q) => q.move) || []), ...show.queue])
      text(
        line,
        names ||
          (transfer != null
            ? 'Roof to roof'
            : f
              ? 'In the air'
              : jumps[i]?.roof
                ? 'Aim for the roof'
                : 'Choose a trick'),
      )
      text(
        sub,
        show.refused
          ? 'Need more air'
          : f
            ? distance.toFixed(1) + ' m'
            : show.queue.length
              ? 'Ready to launch'
              : jumps[i] && doubleJump(jumps[i])
                ? 'Hold ↑ for two roofs'
                : jumps[i]?.roof
                  ? 'Brake on landing'
                  : 'Boost to launch',
      )
    }
  }
  return { draw, navigate }
}
