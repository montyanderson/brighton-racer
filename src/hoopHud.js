import { gameControls } from './gameControls.js'
import { spots } from './hoops.js'
import './hoopHud.css'

const key = 'brighton.beach-hoops'
function personalBest(score) {
  try {
    const prior = Math.max(0, Math.min(26, Number(localStorage.getItem(key)) || 0))
    if (score > prior) localStorage.setItem(key, String(score))
    return Math.max(prior, score)
  } catch {
    return score
  }
}
const write = (node, s) => {
  if (node.textContent !== s) node.textContent = s
}
export function hoopsHud(leave) {
  const ui = gameControls({
    action: 'Hold to shoot',
    modifier: 'Direct',
    aimLabel: 'Aim left or right',
    range: 140,
    step: 1,
    leave,
    instructions: 'Bank shot',
    score: `<header class="hoopsCard">
    <div class="hoopsPoints"><small>Beach hoops</small><b>0</b></div>
    <div class="hoopsShots"><span></span><div>${spots.map(() => '<i></i>').join('')}</div></div>
    <div class="hoopsBest"><small>Best</small><b>0</b></div>
   </header>`,
  })
  const { board, one, throwButton: button, hook } = ui
  board.classList.add('hoopsBoard')
  one('#pinLine').insertAdjacentHTML(
    'afterend',
    `<div class="hoopMeter" role="meter" aria-label="Power" aria-valuemin="0" aria-valuemax="100"><i></i><b></b><span></span></div>`,
  )
  const meter = one('.hoopMeter')
  const hint = one('#pinLine b'),
    wind = one('#pinLine span'),
    score = one('.hoopsPoints b'),
    best = one('.hoopsBest b')
  const cells = one('.hoopsShots div').children,
    title = one('.hoopsShots span')
  const instructions = one('#instructions'),
    normal = instructions.textContent
  let record = personalBest(0),
    state = ''
  function paint(m) {
    const live = m.phase === 'ready'
    const current = [m.index, m.phase, m.bank, m.pressed].join()
    if (current !== state) {
      state = current
      if (m.phase === 'over') record = personalBest(m.score)
      write(score, String(m.score))
      write(best, String(record))
      write(
        title,
        m.phase === 'over'
          ? m.made + ' of 10 made'
          : 'Shot ' + (m.index + 1) + ' / 10    ·    ' + m.value + ' pts',
      )
      for (let j = 0; j < cells.length; j++)
        cells[j].className = m.record[j] != null ? (m.record[j] ? 'hit' : 'miss') : j === m.index ? 'now' : ''
      board.dataset.turn = live ? 'aim' : 'roll'
      const over = m.phase === 'over'
      if (over)
        ui.banner(
          m.score + ' / 26',
          m.swishes + ' clean · ' + m.banks + ' banked · ' + m.bestRun + ' best streak',
        )
      else if (m.phase === 'result') ui.banner(m.toast, m.detail)
      else ui.banner('', '')
      write(hook, m.bank ? 'Bank' : 'Direct')
      hook.setAttribute('aria-pressed', String(m.bank))
      hook.disabled = ui.aim.disabled = !live
      write(
        button.lastElementChild,
        over
          ? 'Play again'
          : live
            ? m.pressed
              ? 'Release'
              : 'Hold to shoot'
            : m.phase === 'air'
              ? 'In flight'
              : m.scored
                ? '+' + m.value
                : 'Miss',
      )
      write(instructions, over ? 'Space   Play again     ·     E   Leave court' : normal)
      write(
        hint,
        over
          ? 'Round complete'
          : m.pressed
            ? 'Release in green'
            : live
              ? 'Aim for the centre'
              : m.distance.toFixed(1) + ' m',
      )
      board.style.setProperty('--target', (m.target * 100).toFixed(2) + '%')
    }
    const power = (m.power * 100).toFixed(1) + '%'
    if (board.style.getPropertyValue('--power') !== power) {
      board.style.setProperty('--power', power)
      meter.setAttribute('aria-valuenow', String(Math.round(m.power * 100)))
    }
    // The slider is the intended lateral displacement in centimetres.
    // The simulated crosswind pushes it away from that point in flight.
    const offset = Math.round((m.aim + m.windShift) * 100)
    const direction = m.wind > 0 ? '→' : '←'
    write(
      wind,
      m.phase === 'over'
        ? 'Best ' + record + ' / 26'
        : (m.wind ? 'Wind ' + direction + '   ·   ' : '') +
            (Math.abs(offset) <= 6 ? 'On line' : Math.abs(offset) + ' cm ' + (offset > 0 ? 'right' : 'left')),
    )
    wind.classList.toggle('centred', Math.abs(offset) <= 6 && m.phase === 'ready')
    if (!ui.aim.matches(':active')) ui.aim.value = String(Math.round(m.aim * 100))
  }
  return { ...ui, paint }
}
